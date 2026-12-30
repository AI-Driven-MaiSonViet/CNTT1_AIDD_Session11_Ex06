import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

const clock = `
  const RealDate = Date;
  const fixed = new RealDate(2031, 3, 10, 10, 0).getTime();
  globalThis.Date = class extends RealDate {
    constructor(...args) { super(...(args.length ? args : [fixed])); }
    static now() { return fixed; }
  };
`;

let app;
before(async () => {
  app = await startTestServer({NODE_OPTIONS: '--import=data:text/javascript,' + encodeURIComponent(clock)});
});
after(async () => { if (app) await app.stop(); });

const cancel = (id, scope = 'single') => app.api(`/api/bookings/${id}/cancel`, 'PATCH', {scope});
const error = {error: 'Không thể hủy lịch đã bắt đầu hoặc đã qua'};

async function bookAndFind(options) {
  assert.equal((await app.book(options)).status, 201);
  return (await app.listBookings()).find((item) => item.title === options.title);
}

test('lịch chưa bắt đầu được hủy và vẫn còn trong danh sách', async () => {
  const target = await bookAndFind({title: 'Buổi chưa bắt đầu', date: '2031-04-10', startTime: '10:01', endTime: '11:00'});
  assert.deepEqual(await cancel(target.id), {
    status: 200,
    body: {ok: true, id: target.id, status: 'cancelled', cancelledIds: [target.id]},
  });
  assert.deepEqual((await app.listBookings()).find((item) => item.id === target.id), {...target, status: 'cancelled'});
});

test('lịch đã qua hoặc vừa tới giờ bắt đầu trả 409 và giữ nguyên', async () => {
  const cases = [
    {title: 'Buổi hôm qua', date: '2031-04-09'},
    {title: 'Buổi trước 10h', date: '2031-04-10', startTime: '08:00', endTime: '09:00'},
    {title: 'Buổi đúng 10h', date: '2031-04-10', startTime: '10:00', endTime: '10:01'},
  ];
  const bookings = [];
  for (const options of cases) bookings.push(await bookAndFind(options));
  for (const item of bookings) {
    assert.deepEqual(await cancel(item.id), {status: 409, body: error}, item.title);
    assert.deepEqual((await app.listBookings()).find((row) => row.id === item.id), item);
  }
});

test('hủy các buổi còn lại giữ buổi cũ và chỉ hủy các buổi tương lai', async () => {
  const title = 'Chuỗi gồm cả lịch cũ';
  const options = {title, date: '2031-04-03', startTime: '13:00', endTime: '14:00', repeatWeekly: true, weeks: 4};
  const first = await bookAndFind(options);
  const before = (await app.listBookings()).filter((row) => row.seriesId === first.seriesId);
  assert.equal(before.length, 4);
  const futureIds = before.slice(1).map((row) => row.id);

  assert.deepEqual(await cancel(first.id, 'following'), {
    status: 200,
    body: {ok: true, id: first.id, status: 'cancelled', cancelledIds: futureIds},
  });
  const after = (await app.listBookings()).filter((row) => row.seriesId === first.seriesId);
  assert.deepEqual(after, before.map((row) =>
    futureIds.includes(row.id) ? {...row, status: 'cancelled'} : row));
});

test('hủy chuỗi chỉ có các buổi đã bắt đầu bị từ chối', async () => {
  const first = await bookAndFind({
    title: 'Chuỗi đã qua', date: '2031-03-20', repeatWeekly: true, weeks: 2,
  });
  const before = (await app.listBookings()).filter((row) => row.seriesId === first.seriesId);
  assert.deepEqual(await cancel(first.id, 'following'), {status: 409, body: error});
  assert.deepEqual((await app.listBookings()).filter((row) => row.seriesId === first.seriesId), before);
});
