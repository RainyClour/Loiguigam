# Cây Nêu Ước Nguyện SSC

Trang web kết hợp truyền thống dựng cây nêu ngày Tết của Việt Nam với phong tục treo thẻ điều ước đầu năm của Nhật Bản. Thành viên SSC có thể gửi lời chúc, lưu lại kỉ niệm và xem trình chiếu pháo hoa cùng 
## Các chức năng chính

Ứng dụng có ba không gian chuyển đổi trực tiếp:
- Cây Nêu: thân tre đung đưa cùng đèn lồng đỉnh, vòng khánh đất, phướn SSC, hoa mai hoa đào rơi và các thẻ điều ước cập nhật theo thời gian thực. Bấm vào bầu trời để bắn pháo hoa hoặc bấm vào từng thẻ để đọc.
- Đèn Lồng: các thẻ lời chúc biến thành đèn trời bay lên trên mặt nước đêm.
- Triển Lãm: giới thiệu ý nghĩa Cây Nêu ngày Tết, trưng bày lời chúc được ghim, hỗ trợ lọc theo chủ đề, tìm kiếm, xem trình chiếu và gieo 36 quẻ đầu năm khác nhau.

Mọi lời chúc, biểu tượng và lượt chúc lành được lưu và đồng bộ theo thời gian thực. Người dùng đăng nhập bằng tài khoản Google và trình duyệt tự giữ phiên cho lần quay lại sau.

## Bảo mật (miễn phí)

| Lớp bảo vệ | Cách triển khai |
| --- | --- |
| Đường truyền | HTTPS (TLS 1.3) kèm HSTS (1 năm, preload) |
| Tuyến đầu và chống DDoS | Google Front End bảo vệ L3/L4/L7 kèm giới hạn tần suất theo IP và giới hạn payload 16kb |
| Trình duyệt | Content-Security-Policy (CSP), X-Frame-Options: DENY, X-Content-Type-Options: nosniff |
| Xác thực | Google OAuth 2.0 (tận dụng sẵn MFA và Passkey của tài khoản Google, không lưu mật khẩu) |
| Dữ liệu | Firestore SDK tham số hóa, Firestore Security Rules chặn mặc định và xác thực ID Token trên mọi API |

## Chạy thử trên máy

```bash
npm install
npm run build
npm start
```

Sau đó mở `http://localhost:8080`.
