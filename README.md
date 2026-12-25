# UTC Auto Survey 📝

Script JavaScript tự động hoàn thành phiếu khảo sát **Lấy ý kiến phản hồi từ người học về hoạt động giảng dạy của giảng viên** trên hệ thống SIS - Trường ĐH Giao thông vận tải (`sis.utc.edu.vn`).

> **Lưu ý:** Công cụ chỉ mang tính chất hỗ trợ thao tác nhanh. Khuyến khích sinh viên tự đọc và đánh giá khách quan đối với các học phần thực sự cần đóng góp ý kiến.

## ✨ Tính năng
- Tự động chọn đáp án theo tỷ lệ ngẫu nhiên: **80% Mức 5 (Rất tốt)**, **20% Mức 3 (Khá) hoặc Mức 4 (Tốt)**. Nếu muốn thay đổi tỷ lệ này hãy đọc file [`userscript.user.js`](./userscript.user.js),
- Tự động bấm nút **Hoàn thành** và xử lý popup xác nhận (nếu có).
- Tự động mở dropdown Vuestic UI và chuyển sang lớp học phần **(Chưa đánh giá)** tiếp theo cho đến khi hoàn tất toàn bộ.
- Hỗ trợ dừng khẩn cấp giữa chừng.

## 🚀 Cách sử dụng
1. Đăng nhập vào hệ thống SIS UTC và mở trang **Phiếu khảo sát** của học kỳ hiện tại.
2. Nhấn **F12** (hoặc chuột phải → **Kiểm tra / Inspect**) → chuyển sang tab **Console**.
3. Copy toàn bộ nội dung file [`auto-survey.js`](./auto-survey.js), dán vào Console và nhấn **Enter**.
   - *Lưu ý:* Nếu trình duyệt chặn dán, gõ `allow pasting` rồi nhấn **Enter** trước, sau đó dán lại code.
4. Giữ nguyên tab trình duyệt và theo dõi tiến độ chạy trực tiếp trong khung Console.

## 🛑 Cách dừng giữa chừng
Gõ lệnh sau vào Console rồi nhấn **Enter**:
```js
window.__STOP_SURVEY__ = true;
