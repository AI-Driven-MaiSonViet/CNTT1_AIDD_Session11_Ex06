# Bài 06 · Chỉ hủy được cuộc họp chưa bắt đầu

## Đỏ

Commit `7960c64` chỉ thêm `tests/cancel-start-time.test.js`. Bộ test chạy với mốc **10:00 ngày 10/04/2031 theo giờ địa phương của máy chủ**, cố định riêng trong tiến trình con, và dùng SQLite tạm.

| Ca mới | Phiên bản ban đầu | Kết quả mong đợi |
| --- | --- | --- |
| Lịch bắt đầu lúc 10:01 | Đạt ngay. Bản cũ cho phép hủy mọi lịch đang đặt, bao gồm lịch tương lai. | HTTP 200, giữ dòng lịch với trạng thái `cancelled`. |
| Lịch hôm qua, lịch sớm hơn trong ngày và lịch bắt đầu đúng 10:00 | Dừng ở trường hợp hôm qua vì API trả 200 thay vì 409. | Cả ba trả 409, giữ nguyên dữ liệu. |
| Hủy từ buổi đầu của chuỗi có lịch cũ lẫn lịch tương lai | API đưa cả ID 8 của buổi cũ vào `cancelledIds`; phải chỉ trả 9, 10, 11. | Giữ buổi cũ. Hủy từng buổi chưa bắt đầu, kể cả buổi hôm nay còn ở phía trước. |
| Hủy chuỗi toàn lịch đã qua | API trả 200 và hủy cả hai buổi. | Trả 409 và giữ các buổi ở trạng thái `booked`. |

[Xem kết quả Đỏ 9 đạt, 3 lỗi](evidence/02-red.txt).

## Xanh và Dọn

- Xanh dùng một mốc giờ máy chủ cho mỗi yêu cầu. Đến đúng phút bắt đầu là quá hạn hủy. Với chuỗi, chỉ cập nhật những ID đã lọc được.
- Dọn tách bước lấy ngày giờ địa phương và hàm so sánh khỏi nhánh API. Hai commit chỉ sửa `server/index.js`. Tệp test giữ nguyên từ bước Đỏ.
- `npm test` đạt 12/12 ở cả [Xanh](evidence/03-green.txt) và [Dọn](evidence/04-refactor.txt).

## Kiểm trên web

Đặt hai lịch Phòng Mai từ giao diện rồi thử hủy trong **Lịch của tôi**.

| Lịch | Quan sát | Ảnh |
| --- | --- | --- |
| 29/12/2026, 09:00–10:00 | Web báo “Không thể hủy lịch đã bắt đầu hoặc đã qua”. Thẻ vẫn hiện **Đã đặt**. | [Lịch hôm qua bị từ chối](evidence/05-lich-hom-qua-bi-tu-choi.jpg) |
| 31/12/2026, 09:00–10:00 | Sau xác nhận, thẻ chuyển sang **Đã hủy** và vẫn xuất hiện trong danh sách. | [Lịch ngày mai đã hủy](evidence/06-lich-ngay-mai-da-huy.jpg) |
