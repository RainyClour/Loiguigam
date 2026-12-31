# Cây Nêu Ước Nguyện — SSC

> **Lưu trữ kí ức · Gợi nhắc nỗ lực · Đồng hành phát triển cùng SSC**

Trang web tương tác kết hợp truyền thống dựng **Cây Nêu ngày Tết Việt Nam** (bảo vệ bình an, cầu mong năm mới an lành thịnh vượng, kết nối trời đất) với phong tục **treo thẻ ước nguyện đầu năm Nhật Bản (Tanabata Tanzaku)** cùng pháo hoa đêm xuân.

🌐 **Trải nghiệm trực tiếp (Live Web):** https://cay-neu-ssc-525121720288.asia-east1.run.app

---

## Tính năng nổi bật

- **3 không gian chiêm ngưỡng chuyển đổi mượt mà:**
  - **Cây Nêu Ước Nguyện:** Cây nêu tre đung đưa trong gió xuân với đèn lồng đỉnh, vòng khánh đất, phướn đỏ SSC, dây đèn đom đóm, hoa mai/hoa đào rơi, pháo hoa vật lý tương tác và các thẻ ước nguyện thời gian thực có thể bấm đọc trực tiếp.
  - **Đèn Lồng Khát Vọng:** Đèn trời phát sáng bay lên từ mặt hồ đêm phản chiếu lung linh, mỗi chiếc đèn mang theo lời chúc của từng thành viên.
  - **Triển Lãm Kí Ức SSC:** Không gian trưng bày quy mô gồm khu di sản *Ý nghĩa Cây Nêu ngày Tết*, *Sảnh Vinh Danh* các thông điệp ghim nổi bật, *Chế độ Tham quan Trình chiếu*, tìm kiếm/lọc theo chủ đề và *Gieo Quẻ Đầu Xuân SSC*.
- **Thời gian thực & Lưu trữ bền vững:** Mọi lời chúc, biểu tượng emoji, màu giấy và lượt *Chúc lành* được đồng bộ tức thì giữa mọi người dùng.
- **Đăng nhập nhanh & lưu phiên tự động:** Đăng nhập OAuth 2.0 qua tài khoản Google (`browserLocalPersistence`), tự động nhớ tài khoản cho những lần quay lại tiếp theo.
- **Tài khoản Admin riêng & Khoảnh Khắc Cao Trào:**
  - Quản trị viên (`seltstudycommunity@gmail.com`) có bảng điều khiển riêng để ghim nổi bật, ẩn/hiện, xóa, đăng thông điệp chính thức SSC hoặc thêm lời chúc mở màn.
  - Nút **Kích Hoạt Cao Trào Toàn Màn Hình** phát đồng bộ tới mọi thiết bị đang mở web: đếm ngược 3-2-1, đại tiệc pháo hoa đa tầng và trình chiếu toàn bộ thông điệp của cộng đồng SSC.
- **Tối giản tập trung đồ họa:** Nút **Ẩn giao diện (Zen Mode / phím `H`)**, **Zoom phóng to/thu nhỏ (`+` / `-` / `0` / cuộn chuột / kéo thả)**, **Âm thanh chuông gió tre & pháo hoa**, **Ngẫu nhiên 1 điều ước**, **Gieo quẻ đầu xuân**, và **Lưu thẻ ước nguyện thành ảnh PNG kỉ niệm**.

---

## Kiến trúc bảo mật (Hoàn toàn miễn phí)

| Lớp bảo vệ | Cơ chế triển khai |
| --- | --- |
| **Đường truyền** | HTTPS (TLS 1.3) tự động + `Strict-Transport-Security` (HSTS 1 năm, preload) |
| **Tuyến đầu & Chống DDoS** | Google Front End (L3/L4/L7 DDoS protection miễn phí) + Application Rate Limiter theo IP & giới hạn kích thước payload (`16kb`) |
| **Trình duyệt (Client)** | Strict `Content-Security-Policy` (CSP), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, DOM chống XSS |
| **Xác thực (Auth)** | OAuth 2.0 Google Sign-In tích hợp sẵn MFA & Passkey của tài khoản Google (không lưu mật khẩu thô) |
| **Dữ liệu & Zero Trust** | Firestore Parameterized SDK + Firestore Security Rules Default-Deny (kiểm định 5/5) + Firebase Admin SDK `verifyIdToken()` trên toàn bộ API |

---

## Chạy mã nguồn cục bộ

```bash
npm install
npm run build
npm start
```

Mở `http://localhost:8080` trong trình duyệt.
