# Music Collection API

Backend NestJS được tổ chức theo hướng **modular monolith**. Tài liệu này mô tả cấu trúc hiện tại và ranh giới nghiệp vụ dự kiến; không mặc định các module dự kiến đã có chức năng.

## Cấu trúc hiện tại

- `src/main.ts`: khởi tạo ứng dụng.
- `src/setup-app.ts`: thiết lập HTTP chung, CORS, validation, xử lý lỗi, security headers và Swagger theo cấu hình.
- `src/routes.ts`: tiền tố API và các đường dẫn đã cấu hình; route nghiệp vụ được khai báo trong controller của module tương ứng.
- `src/common/`: phần dùng chung nội bộ backend, hiện gồm kiểm tra cấu hình và xử lý lỗi HTTP.
- `src/infrastructure/`: tích hợp Prisma, Redis và Kafka ở mức khởi đầu.
- `src/modules/health/`: module health hiện được đăng ký trong `AppModule`.
- `prisma/`: Prisma schema; chưa có model nghiệp vụ.
- `test/`: kiểm thử nền tảng API. Test nghiệp vụ sẽ được bổ sung cùng chức năng.

## Các module nghiệp vụ dự kiến

| Module              | Trách nhiệm dự kiến                                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------------------- |
| `auth`              | Đăng ký, xác nhận email, đăng nhập, phiên và khôi phục mật khẩu. Google OAuth được phân tích riêng.            |
| `account`           | Hồ sơ, thông tin tài khoản và địa chỉ của người dùng theo quyền.                                               |
| `catalog`           | Nghệ sĩ, master release, release, tracklist, merchandise và catalog item; không đồng nhất catalog với tin bán. |
| `collection`        | Vật phẩm người dùng sở hữu và quyền riêng tư.                                                                  |
| `wishlist`          | Danh sách mong muốn của người dùng, độc lập với giỏ hàng.                                                      |
| `applications`      | Đăng ký và xét duyệt artist, seller theo từng loại độc lập.                                                    |
| `artist-management` | Hồ sơ nghệ sĩ và tác phẩm mà tài khoản được duyệt có quyền quản lý.                                            |
| `stores`            | Cửa hàng và phạm vi quản lý của người bán được duyệt.                                                          |
| `products`          | Tin bán của cửa hàng, biến thể, giá, tồn và ảnh sản phẩm.                                                      |
| `cart`              | Giỏ hàng và các biến thể người dùng chọn.                                                                      |
| `orders`            | Đơn mua và phần đơn của từng cửa hàng.                                                                         |
| `payments`          | Các luồng thanh toán khi nhà cung cấp và quy trình được chốt.                                                  |
| `reviews`           | Đánh giá release và đánh giá product sau mua; hai nghiệp vụ riêng.                                             |
| `notifications`     | Thông báo và trạng thái đọc. Realtime sẽ được xem xét sau.                                                     |
| `reports`           | Báo cáo nội dung và quy trình xử lý.                                                                           |
| `admin`             | Các thao tác quản trị theo quyền, phối hợp với các module nghiệp vụ.                                           |

Các tên và ranh giới trên là phương án sơ bộ, có thể thay đổi sau khi phân tích và đối chiếu database. Chỉ tạo controller, service, DTO và đăng ký module khi triển khai nghiệp vụ; không tự tạo API rỗng. Không thêm chat hoặc ảnh review khi chưa thống nhất.

## Chạy và kiểm tra

Từ thư mục gốc monorepo, sau khi cấu hình `apps/api/.env` phù hợp:

```powershell
pnpm install
pnpm db:generate
pnpm dev:api
```

Health hiện tại: `GET http://localhost:3001/api/health`. Swagger dự kiến tại `http://localhost:3001/api/docs` trong môi trường không phải production. Health chỉ phản ánh tiến trình, không xác nhận các dịch vụ phụ thuộc đã kết nối.

## SMTP gửi email thật

SMTP tắt mặc định. Để thử Gmail SMTP, tự thêm `SMTP_ENABLED=true`, `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_SECURE=false`, `SMTP_USER`, `SMTP_PASSWORD` và `SMTP_FROM` vào `apps/api/.env`. Với Gmail, dùng tài khoản gửi và phương thức xác thực Google hỗ trợ, như App Password nếu đủ điều kiện; không dùng mật khẩu Google thông thường. Không commit hoặc gửi thông tin xác thực qua chat. Không sử dụng TLS giả hoặc tắt xác minh chứng chỉ.

Sau khi cài dependencies và tạo Prisma Client, từ thư mục gốc chạy `pnpm --filter @music/api smtp:test you@example.com` (thay bằng hộp thư do bạn kiểm soát). Đây là email kiểm tra độc lập, không chứa mã xác minh và không tạo tài khoản. SMTP chấp nhận không đảm bảo thư đã đến inbox. Module gửi mã 6 chữ số đã chuẩn bị nhưng chưa được kết nối với API đăng ký; không có endpoint gửi mail công khai.

```powershell
pnpm --filter @music/api typecheck
pnpm --filter @music/api lint
pnpm --filter @music/api test
pnpm --filter @music/api build
```

Các lệnh cần dependencies và Prisma Client đã được tạo. Không chạy SQL tham khảo hoặc migration lên database thật khi chưa xác minh môi trường và phạm vi.

## Tài liệu liên quan

- `docs/SRS_Music_Collection.md`: yêu cầu tổng thể.
- `docs/API_Tong_Quan.md`: API đề xuất cho toàn dự án, chưa phải danh sách đã triển khai.
- `docs/Phan_Tich_Auth_Account.md`: phân tích chi tiết bốn luồng auth đầu tiên.
- `docs/database/`: SQL và ERD tham khảo.

### Đăng ký tài khoản

Web hiện có form đăng ký và xác minh email tại trang gốc. API cung cấp `POST /api/auth/register`, `POST /api/auth/email-verification` và `POST /api/auth/email-verification/resend`. Mã có 6 chữ số, hiệu lực 3 phút, chờ gửi lại 60 giây và tối đa 3 lần sai cho một mã. Tổng số lần phát hành mã được giới hạn theo email. Mật khẩu được băm bằng scrypt. Xác minh thành công tạo tài khoản với quyền `user`, chưa tự đăng nhập.

Cần PostgreSQL, Redis và SMTP hoạt động; thiết lập biến môi trường trong `.env` theo `.env.example`. Áp dụng migration bằng `pnpm --filter @music/api db:migrate` sau khi xem xét dữ liệu: migration mới xóa các bảng `registration_requests`, `verification_challenges`, `auth_tokens` và dữ liệu trong đó. Chưa có giao diện đăng nhập. Bí mật phiên đăng ký chỉ tồn tại trong bộ nhớ trang: tải lại trang hoặc đóng tab sẽ yêu cầu bắt đầu lại. Khi Redis mất dữ liệu đang chờ, cần đăng ký lại. Nếu lỗi xảy ra sau khi mã đã được tiêu thụ mà trước khi tạo tài khoản thành công, cần đăng ký lại.
