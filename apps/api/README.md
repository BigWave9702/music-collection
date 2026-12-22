# Music Collection API

Backend NestJS được tổ chức theo hướng **modular monolith**. Tài liệu này mô tả cấu trúc hiện tại và ranh giới nghiệp vụ dự kiến; không mặc định các module dự kiến đã có chức năng.

## Cấu trúc hiện tại

- `src/main.ts`: khởi tạo ứng dụng.
- `src/setup-app.ts`: thiết lập HTTP chung, CORS, validation, xử lý lỗi, security headers và Swagger theo cấu hình.
- `src/routes.ts`: tiền tố API và các đường dẫn đã cấu hình; route nghiệp vụ được khai báo trong controller của module tương ứng.
- `src/common/`: phần dùng chung nội bộ backend, hiện gồm kiểm tra cấu hình và xử lý lỗi HTTP.
- `src/infrastructure/`: tích hợp Prisma, Redis và Kafka ở mức khởi đầu.
- `src/modules/health/`: module health hiện được đăng ký trong `AppModule`.
- `prisma/`: schema tài khoản, phương thức đăng nhập, vai trò và phiên.
- `test/`: kiểm thử nền tảng, gửi email và các luồng đăng ký/đăng nhập với dữ liệu giả lập.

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

Sau khi cài dependencies và tạo Prisma Client, từ thư mục gốc chạy `pnpm --filter @music/api smtp:test you@example.com` (thay bằng hộp thư do bạn kiểm soát). Đây là email kiểm tra độc lập, không chứa mã xác minh và không tạo tài khoản. SMTP chấp nhận không đảm bảo thư đã đến inbox. API đăng ký dùng module SMTP để gửi mã xác minh.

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

Web có form đăng ký và xác minh email tại `/register`. API cung cấp `POST /api/auth/register`, `POST /api/auth/email-verification` và `POST /api/auth/email-verification/resend`. Mã có 6 chữ số, hiệu lực 3 phút, chờ gửi lại 60 giây và tối đa 3 lần sai cho một mã. Tổng số lần phát hành mã được giới hạn theo email. Mật khẩu được băm bằng scrypt. Xác minh thành công tạo tài khoản với quyền `user`, sau đó chuyển tới trang đăng nhập.

Mật khẩu đăng ký có từ 8 đến 15 ký tự và bắt buộc gồm chữ thường `a-z`, chữ hoa `A-Z`, số `0-9` và ít nhất một dấu câu hoặc ký hiệu như `!`, `@`, `#`. Quy tắc này được kiểm tra ở cả web và API. Đăng nhập vẫn chấp nhận mật khẩu cũ theo giới hạn cũ để không khóa tài khoản đã được tạo trước thay đổi. Trang đặt lại mật khẩu hiện chỉ là giao diện xem trước, chưa có API xử lý.

Cần PostgreSQL, Redis và SMTP hoạt động; thiết lập biến môi trường trong `.env` theo `.env.example`. Xem xét migration và dữ liệu trước khi áp dụng: migration hiện có xóa các bảng `registration_requests`, `verification_challenges`, `auth_tokens` và dữ liệu trong đó. Bí mật phiên đăng ký chỉ tồn tại trong bộ nhớ trang: tải lại trang hoặc đóng tab sẽ yêu cầu bắt đầu lại. Khi Redis mất dữ liệu đang chờ, cần đăng ký lại.

### Đăng nhập và phiên

Đăng nhập Google (web): bật `GOOGLE_AUTH_ENABLED=true`, cấu hình `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` và `WEB_ORIGIN`. Trong Google Cloud tạo OAuth client loại Web application, thêm redirect URI khớp chính xác với `GOOGLE_REDIRECT_URI` (local: `http://localhost:3001/api/auth/google/callback`), cấu hình consent screen và test users khi app ở chế độ thử nghiệm. Redis cần chạy để lưu state/PKCE tạm thời. Không commit secret. Luồng Google dùng session cookie thông thường, chưa hỗ trợ Remember this Device. Userinfo xác minh qua Google; tài khoản cũ chỉ tự liên kết nếu email đã xác minh là Gmail và tài khoản đang hoạt động. Email miền khác trùng tài khoản cũ không tự liên kết. Production cần HTTPS và frontend/API cùng hostname qua reverse proxy để cookie host-only hoạt động.

Tùy chọn email theo tài khoản: `GET /api/profile/me/notification-preferences` và `PATCH /api/profile/me/notification-preferences`. Các trường boolean `emailOnFollow`, `emailOnReply`, `emailOnMention`, `emailProductNews` mặc định `false`. API chỉ lưu lựa chọn; chưa gửi email theo sự kiện. Email xác thực và bảo mật không phụ thuộc các lựa chọn này.

### ImageKit

Ảnh hồ sơ: `POST /api/profile/me/images/avatar` và `POST /api/profile/me/images/banner`, dùng cookie phiên, header Origin hợp lệ và multipart/form-data với trường `file`. Hỗ trợ JPEG, PNG, WebP tối đa 5 MB; tên file và thư mục trên ImageKit bắt đầu bằng `mcollection`. API lưu URL và file ID cho tài khoản hiện tại. Khi upload thay ảnh, file cũ chưa tự xóa để tránh mất dữ liệu trong các trường hợp cập nhật đồng thời; cần có quy trình dọn ảnh cũ riêng.

ImageKit mặc định tắt. Để bật, đặt `IMAGEKIT_ENABLED=true`, `IMAGEKIT_URL_ENDPOINT` và `IMAGEKIT_PRIVATE_KEY` trong `apps/api/.env`; lấy thông tin trong ImageKit Dashboard. Private key chỉ dùng ở backend, không commit hoặc đưa vào biến `NEXT_PUBLIC_*`. Khởi động lại API sau khi cấu hình. Lớp `ImageStorageService` cung cấp upload và xóa theo file ID, nhưng chưa có endpoint upload hay giao diện thay avatar/banner. Các chức năng gọi lớp này phải xác thực người dùng, kiểm tra quyền sở hữu, định dạng và kích thước file trước khi upload hoặc xóa. Không tái sử dụng khóa của dự án khác khi chưa chủ động chọn tài khoản đó.

Hồ sơ cá nhân: `GET /api/profile/me` và `PATCH /api/profile/me` dùng phiên đăng nhập hiện tại. PATCH nhận `displayName`, `gender` (`male`, `female`, `other`), `dateOfBirth` (`YYYY-MM-DD`), `country` (mã hai chữ cái), `phone` và `socialUrl`; các trường tùy chọn nhận `null` để xóa. Email được xem nhưng không chỉnh sửa qua API này. PATCH yêu cầu Origin thuộc `CORS_ORIGINS`.

Khôi phục mật khẩu dùng `POST /api/auth/forgot-password` (email) và `POST /api/auth/reset-password` (token, password). Cấu hình `WEB_ORIGIN` là origin của frontend (ví dụ `http://localhost:5173`; production bắt buộc dùng HTTPS). Redis và SMTP phải hoạt động. Liên kết qua email có hiệu lực 15 phút, chỉ sử dụng một lần; sau khi đổi mật khẩu các phiên đăng nhập hiện có bị thu hồi. Thông báo yêu cầu khôi phục không xác nhận email có tài khoản hay không. Nếu đặt lại thất bại sau khi liên kết đã được sử dụng, cần yêu cầu liên kết mới.

`POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`, `GET /api/auth/sessions` và `DELETE /api/auth/sessions/:id` dùng phiên web với cookie HttpOnly, SameSite=Lax; cookie có Secure trong production. `AUTH_SESSION_SECONDS` mặc định 43200 giây; `AUTH_REMEMBER_SESSION_SECONDS` mặc định 2592000 giây. Khi không chọn ghi nhớ, cookie không có thời hạn lưu cố định; thời hạn trên server vẫn được áp dụng. Không có refresh token hay API refresh riêng; hết hạn phải đăng nhập lại. Các thao tác thay đổi phiên yêu cầu `Origin` khớp `CORS_ORIGINS`.

Trình duyệt cần truy cập frontend và API qua cùng hostname (ví dụ đều là `localhost`); `localhost` và `127.0.0.1` là hai host khác nhau. Trong production, dùng HTTPS và cùng hostname qua reverse proxy để cookie host-only đến được cả API và trang `/admin`. `API_INTERNAL_URL` là URL mà server Next.js dùng để gọi API; `NEXT_PUBLIC_API_URL` là URL trình duyệt dùng. Cấu hình các origin cụ thể, không dùng ký tự đại diện với cookie.

Tài khoản mới chỉ có vai trò `user`; trang `/admin` yêu cầu vai trò `admin` và dữ liệu dashboard vẫn là mẫu. Để cấp admin đầu tiên, người quản trị cơ sở dữ liệu cần chủ động chọn tài khoản đã xác minh và cấp vai trò theo quy trình của dự án; hệ thống không tự nâng quyền khi đăng ký. Không đưa lệnh cấp quyền vào luồng công khai hoặc tự chạy trên database.

Ví dụ cấp quyền thủ công trên **database phát triển**, sau khi đăng ký và xác minh email: thay `admin@example.com` bằng email đã chọn, kiểm tra kết quả `SELECT` trước khi chạy giao dịch. Lệnh không tự chạy khi khởi động ứng dụng.

```sql
SELECT id, email, status, email_verified_at
FROM users WHERE email = 'admin@example.com';

BEGIN;
INSERT INTO roles (code) VALUES ('admin') ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_code)
SELECT id, 'admin' FROM users
WHERE email = 'admin@example.com' AND status = 'ACTIVE' AND email_verified_at IS NOT NULL
ON CONFLICT DO NOTHING;
COMMIT;
```

Sau khi cấp quyền, đăng nhập lại và truy cập `/admin`. Trong môi trường phát triển, `/admin-preview` vẫn là trang dữ liệu mẫu có thể mở riêng; route xem trước bị vô hiệu hóa ở production. Các API quản trị thực tế trong tương lai phải kiểm tra quyền ở backend, không chỉ dựa vào kiểm tra trang Next.js.
