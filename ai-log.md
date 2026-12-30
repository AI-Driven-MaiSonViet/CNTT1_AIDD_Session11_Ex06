# Nhật ký giao việc

Codex thực hiện bài theo lời yêu cầu “Hãy làm bài tập buổi 11” và đề trên LMS. Các mốc dưới đây ghi việc Codex thực hiện và kết quả kiểm tra đã chạy.

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
| --- | --- | --- | --- |
| 1 | “Hãy làm bài tập buổi 11” | Làm Bài 06 qua ba mốc Đỏ, Xanh, Dọn. | Codex chạy lệnh kiểm ở từng mốc và thử hủy lịch trên web. |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết | Dòng lỗi chính | Commit |
| --- | --- | --- | --- | --- |
| Trước khi làm | `node --test tests/booking-basics.test.js` | 8 tests, 8 pass, 0 fail | — | `f6b8ace` |
| Đỏ | `npm test` | 12 tests, 9 pass, 3 fail | Lịch đã qua trả 200 thay vì 409. Hủy chuỗi còn làm đổi các buổi cũ. | `7960c64` |
| Xanh | `npm test` | 12 tests, 12 pass, 0 fail | — | `1004ad2` |
| Dọn | `npm test` | 12 tests, 12 pass, 0 fail | — | `5ac7224` |

## 3. Thử làm hỏng

Dùng chính bản khởi đầu để kiểm bước Đỏ. Luồng lịch tương lai đã đúng, còn ba ca giới hạn thời điểm bắt được lỗi. Bài 06 không cần tạo đột biến riêng.

## 4. Một chỗ agent làm lệch hoặc làm thiếu

Không thấy chỗ lệch ở bản hoàn tất. Đã đối chiếu ngưỡng đúng giờ bắt đầu, mã 409, dữ liệu vẫn giữ nguyên khi bị từ chối và danh sách ID trong phản hồi hủy chuỗi. Diff của `tests/` giữa Đỏ và Dọn rỗng.

## 5. Giải thích bằng lời của mình

- Test dùng API để tạo dữ liệu rồi hủy và đọc lại từng hàng. Nhờ vậy, một phản hồi có mã đúng nhưng vẫn đổi trạng thái sai cũng sẽ bị phát hiện.
- Chưa có test tự động cho thao tác xác nhận trên web. Hai đường hủy đã được kiểm trực tiếp và chụp trong `evidence/`.
