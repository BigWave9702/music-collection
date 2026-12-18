# Rà soát ERD và SQL: Auth và Account

**Trạng thái:** Đề xuất thiết kế dữ liệu để thảo luận; chưa phải migration, schema Prisma hoặc thiết kế đã phê duyệt.  
**Phạm vi:** Đăng ký, xác nhận email bằng mã 6 chữ số, đăng nhập, phiên theo thiết bị và quên mật khẩu; xét vai trò người dùng và khả năng Google OAuth về sau.  
**Nguồn trong dự án:** `docs/database/schema-reference.sql`, `docs/database/ERD.drawio`, `apps/api/prisma/schema.prisma`, `docs/Phan_Tich_Auth_Account.md` và yêu cầu chủ dự án.

**Cập nhật sau rà soát:** Chủ dự án chọn hoàn tất nhập mã trong cùng thiết bị/phiên mở màn hình đăng ký và dùng tài khoản Gmail cá nhân làm bên gửi SMTP cho môi trường phát triển. Schema Prisma và migration khởi tạo auth đã được chuẩn bị sau khi rà soát; migration này giả định schema ứng dụng trống, chưa được áp dụng hay kiểm thử PostgreSQL trong môi trường của trợ lý. API auth và SMTP chưa được triển khai.

## 1. Kết luận chính

SQL và ERD tham khảo có nền tảng để biểu diễn tài khoản, phương thức đăng nhập, token, role và hồ sơ xét duyệt. Tuy nhiên, chúng chưa mô hình hóa đủ yêu cầu **mã xác minh 6 số, hết hạn 60 giây, tối đa 3 lần sai, gửi lại sau 60 giây và một phiên riêng theo thiết bị**.

Đề xuất giữ các khái niệm `users`, `auth_identities`, `roles`, `user_roles`; thiết kế thêm một vùng dữ liệu cho **yêu cầu đăng ký chờ**, **thử thách mã xác minh**, **phiên đăng nhập** và cơ chế reset mật khẩu. Tên bảng và lựa chọn tách/gộp dưới đây là thiết kế đề xuất, chưa áp dụng.

**Giới hạn rà soát:** Đã đọc định nghĩa SQL của các bảng liên quan và kiểm tra nội dung, đường nối bảng tương ứng trong tệp draw.io. Chưa kiểm tra toàn bộ các chi tiết biểu diễn hoặc chạy SQL trên PostgreSQL. ERD và SQL là bản tham khảo, không phải cơ sở dữ liệu đang được bảo đảm áp dụng. Prisma schema hiện có datasource/generator nhưng chưa có model nghiệp vụ.

## 2. Các yêu cầu đã xác nhận

1. Người dùng nhập họ tên, email, mật khẩu, nhập lại mật khẩu rồi nhấn đăng ký; hệ thống gửi mã **6 chữ số** qua email thật bằng SMTP.
2. Mã xác minh đăng ký có hiệu lực **60 giây**; thời gian chờ gửi lại **60 giây**; tối đa **3 lần nhập sai** theo mã/yêu cầu.
3. Sau khi xác minh, người dùng được chuyển sang màn hình đăng nhập; không đăng nhập tự động.
4. Mật khẩu được băm; mỗi thiết bị có phiên riêng. Thuật toán, thời hạn và chính sách phiên chưa chốt.
5. Một tài khoản có thể có nhiều quyền. Artist/seller xét duyệt riêng; xác minh email không đồng nghĩa được duyệt.
6. Google OAuth dự kiến về sau; không tự gộp tài khoản chỉ vì email trùng.

Các thông số OTP này áp dụng cho **xác minh đăng ký**. Chính sách khôi phục mật khẩu và thời hạn token reset chưa được xác nhận.

## 3. Hiện trạng SQL và ERD

| Thành phần             | Hiện có trong SQL/ERD                                                                                                                     | Nhận xét                                                                                                                                                                            |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`                | UUID, email, display name, `email_verified_at`, trạng thái `active/suspended/deleted`, thời gian tạo. SQL có unique index `lower(email)`. | Phân biệt email xác minh và trạng thái hoạt động là hữu ích. Chưa định nghĩa đầy đủ hành vi email chưa xác minh, xóa tài khoản, cập nhật hồ sơ và vòng đời email đã dùng.           |
| `auth_identities`      | Thuộc user; provider `password` hoặc `google`, password hash/provider subject; ràng buộc phù hợp từng provider.                           | Có thể biểu diễn nhiều phương thức, nhưng ràng buộc email trùng không phải quy trình liên kết an toàn. Cần xác định điều kiện tạo password identity và xử lý tài khoản Google-only. |
| `auth_tokens`          | Thuộc user bắt buộc; purpose xác minh/reset; token hash, email đích, hết hạn, đã dùng.                                                    | Hỗ trợ khái niệm token có hạn nhưng chưa có số lần sai, thời gian gửi lại, ràng buộc yêu cầu đăng ký hoặc chính sách phát hành; không giải quyết phiên thiết bị.                    |
| `roles` / `user_roles` | Vai trò và quan hệ nhiều-nhiều, có trạng thái role; SQL seed user/artist/seller/admin.                                                    | Phù hợp ý tưởng một tài khoản nhiều quyền. Chưa tự đảm bảo xét duyệt hoặc quyền sửa tài nguyên.                                                                                     |
| `applications`         | Loại artist/seller và trạng thái xét duyệt; SQL giới hạn một đơn đang mở theo user/type.                                                  | Có thể xét duyệt độc lập; nằm ngoài phạm vi triển khai auth lần này.                                                                                                                |
| `addresses`            | Địa chỉ thuộc user.                                                                                                                       | Có thể dùng sau cho account/checkout; không bắt buộc để đăng ký hoặc xác minh email.                                                                                                |

ERD thể hiện các cạnh `auth_identities → users`, `auth_tokens → users`, `user_roles → users/roles`, `applications → users` và `addresses → users`. Việc có các cạnh hoặc cột trên sơ đồ không chứng minh các ràng buộc, giao dịch và quyền truy cập đã được kiểm thử.

### 3.1. Các khoảng trống ảnh hưởng trực tiếp

- `auth_tokens.token_hash` hiện **unique toàn bảng**. Mã 6 số chỉ có 1.000.000 giá trị, hai yêu cầu hợp lệ có thể trùng mã; không thể dùng giá trị hash thuần của OTP làm định danh duy nhất toàn cục.
- OTP entropy thấp: nếu database bị lộ, hash thuần của mã 6 số có thể bị dò rất nhanh. Cần lưu mã xác thực có khóa/HMAC gắn với challenge và secret được giữ ngoài database, song song giới hạn thử; điều đó không thay thế các kiểm soát truy cập hoặc giới hạn online.
- `auth_tokens.user_id NOT NULL` giả định đã có user trước xác minh. Có thể thiết kế đăng ký chờ có user hoặc tách thành yêu cầu đăng ký riêng; cần xử lý an toàn việc chiếm trước email, tránh kích hoạt mật khẩu do kẻ khác cài.
- SQL tham khảo chưa có cơ chế khóa sau số lần sai, kiểm soát gửi lại hoặc chống thử liên tục qua nhiều yêu cầu. Theo quyết định mới, bộ đếm sai sẽ do Redis quản lý, không lưu vào PostgreSQL.
- Chưa có phiên theo thiết bị, lưu hash thông tin làm mới, thu hồi, hết hạn hoặc bảo vệ truy cập của thiết bị khác.
- Tên `users.status = active` và `email_verified_at = NULL` không định nghĩa rõ tài khoản có được đăng nhập không; cần quyết định chính sách độc lập cho từng điều kiện.

## 4. Thiết kế dữ liệu đề xuất

### 4.1. Tài khoản và phương thức xác thực

**`users` — tài khoản chính**

| Trường khái niệm                   | Mục đích                                                                                    |
| ---------------------------------- | ------------------------------------------------------------------------------------------- |
| `id`                               | Định danh không đoán được.                                                                  |
| `email`, giá trị so sánh chuẩn hóa | Email đăng nhập và kiểm tra trùng; lưu ý thay đổi email và xóa tài khoản cần quy tắc riêng. |
| `full_name` hoặc `display_name`    | Họ tên người dùng nhập. Tên cột hiện dùng `display_name`; xác nhận ý nghĩa trước đổi tên.   |
| `email_verified_at`                | Thời điểm email hiện tại được xác nhận.                                                     |
| `status`                           | Trạng thái hoạt động/đình chỉ/xóa theo chính sách đã chốt; độc lập trạng thái email.        |
| `created_at`, `updated_at`         | Phục vụ quản lý vòng đời và thay đổi.                                                       |

SQL hiện dùng unique `lower(email)`; chính sách canonicalization phải thống nhất ở mọi luồng và được bảo đảm bởi database. Không tự xóa dấu chấm hay phần `+` của địa chỉ Gmail. Quy tắc khôi phục/xóa/giải phóng email chưa chốt.

**`auth_identities` — cách đăng nhập**

Giữ phân biệt identity mật khẩu với Google subject: mật khẩu chỉ lưu **password hash** bằng thuật toán chậm phù hợp, không lưu mật khẩu hoặc xác nhận mật khẩu dạng rõ. Quy tắc gộp và liên kết Google khi trùng email phải là luồng xác minh riêng. Cần quyết định khi nào tạo identity và liệu được phép nhiều identity cùng provider hay không; SQL hiện ràng buộc một provider trên mỗi user.

### 4.2. `registration_requests` — yêu cầu đăng ký chờ

Một phương án tách dữ liệu đăng ký chưa hoàn tất khỏi user chính thức:

| Trường khái niệm                     | Mục đích                                                                                                                                                               |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`                                 | Định danh ngẫu nhiên của yêu cầu, không dùng làm bằng chứng bí mật duy nhất.                                                                                           |
| `email`, giá trị chuẩn hóa           | Địa chỉ cần xác minh.                                                                                                                                                  |
| `full_name`                          | Họ tên cho lần đăng ký.                                                                                                                                                |
| `pending_password_hash`              | Hash mật khẩu của yêu cầu đó, không lưu plaintext; chỉ được kích hoạt khi yêu cầu và quyền sở hữu được xác minh đúng.                                                  |
| `registration_secret_hash`           | Hash của bí mật phiên đăng ký entropy cao gửi riêng cho client khởi tạo; kiểm tra khi xác minh để ràng buộc yêu cầu. Cách cấp/lưu client cần thiết kế theo web/mobile. |
| `status`, `created_at`, `expires_at` | Quản lý yêu cầu và thời gian dọn dẹp; thời hạn của yêu cầu đăng ký là khái niệm khác với 60 giây của mã, chưa chốt.                                                    |
| `completed_at` / `cancelled_at`      | Ghi nhận trạng thái nếu cần.                                                                                                                                           |

Đây là phương án đề xuất, không bắt buộc là bảng riêng. **OTP không đủ entropy để làm registration secret**. Không trả secret trong log, URL hay email; phải lưu và truyền theo thiết kế phù hợp từng nền tảng.

### 4.3. `verification_challenges` — mã xác minh

| Trường khái niệm                | Mục đích                                                                                                                                           |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`, `registration_request_id` | Định danh challenge và yêu cầu cụ thể; không lấy OTP làm khóa.                                                                                     |
| `purpose`                       | Xác định mục đích đăng ký, không dùng lẫn với password reset hoặc đăng nhập.                                                                       |
| `code_mac`, `key_version`       | Giá trị HMAC tính từ secret phía server, challenge ID, mục đích và chuỗi mã; secret giữ ngoài DB. Thiết kế phiên bản khóa và cách so sánh an toàn. |
| `created_at`, `expires_at`      | Hiệu lực mã 60 giây; thời điểm bắt đầu phải do server quy định nhất quán.                                                                          |
| `resend_available_at`           | Kiểm soát gửi lại sau 60 giây theo yêu cầu.                                                                                                        |
| `used_at`, `invalidated_at`     | Một lần dùng, hết hiệu lực khi thay thế hoặc xử lý theo chính sách được xác nhận.                                                                  |
| `delivery_status` nếu cần       | Ghi nhận tiến trình gửi/failed theo thiết kế SMTP; không nhầm SMTP chấp nhận với email đã được đọc.                                                |

Mã phải được xử lý dưới dạng chuỗi 6 ký tự (`000007` hợp lệ). Cần dùng nguồn ngẫu nhiên mật mã và phân phối đồng đều. Không tạo unique toàn cục trên `code_mac`/OTP chỉ để ngăn trùng số. `code_mac` không được ghi log hoặc trả API.

**Chống thử sai qua nhiều mã:** giới hạn 3 lần cho một challenge chưa đủ vì có thể xin mã mới liên tục. Cần bucket riêng theo email chuẩn hóa/yêu cầu và IP trên nhiều lần phát hành; số lượng, cửa sổ thời gian và cách giảm nguy cơ khóa tài khoản bị lợi dụng chưa chốt. Cơ chế phải atomic và dùng chung giữa các instance khi triển khai nhiều server.

### 4.4. Bộ đếm xác minh trong Redis

Theo quyết định của chủ dự án, số lần nhập sai không lưu trong PostgreSQL. Backend quản lý số lần sai và trạng thái giới hạn trong Redis theo challenge; khi đạt 3 lần sai, từ chối mã đó. TTL được đặt theo thời gian hiệu lực còn lại của challenge; không tự động reset lượt khi key bị mất hoặc bị xóa sớm.

Backend phải khởi tạo và cập nhật giới hạn bằng thao tác atomic, xử lý nhiều yêu cầu đồng thời; thiết kế phối hợp Redis và PostgreSQL phải bảo đảm challenge chỉ dùng một lần mà không giả định có giao dịch chung. Nếu Redis không sẵn sàng hoặc key bị mất khi challenge còn hạn, từ chối xác minh an toàn và hướng dẫn yêu cầu mã mới khi có thể.

Ngoài giới hạn ba lần cho mỗi mã, cần giới hạn tổng theo email/yêu cầu và IP qua các lần gửi lại; số lượng và khoảng thời gian cần chốt. Cấu hình Redis tránh eviction cho dữ liệu giới hạn và có giám sát phù hợp; trong production nhiều instance cần dùng cùng kho giới hạn. Đây là thiết kế, chưa được code hoặc kiểm thử.

### 4.5. `auth_sessions` — phiên theo thiết bị

**Đã thống nhất:** lưu mỗi phiên thành một dòng riêng trong bảng `auth_sessions` liên kết với `users`. API có thể trả danh sách phiên dưới dạng mảng `devices` cho frontend; đây không phải một trường JSON chứa các phiên trong bảng user.

| Trường khái niệm                                | Mục đích                                                                                                                                              |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`, `user_id`                                 | Định danh phiên và chủ tài khoản.                                                                                                                     |
| `refresh_token_hash` hoặc tham chiếu credential | Xác thực làm mới/thu hồi theo mô hình được chọn; không lưu refresh token thô. Nếu dùng rotation cần thiết kế chuỗi token và xử lý concurrent refresh. |
| `created_at`, `expires_at`, `last_seen_at`      | Vòng đời và quan sát phiên.                                                                                                                           |
| `revoked_at`, `revocation_reason`               | Đăng xuất một phiên hoặc tất cả và kiểm tra hiệu lực.                                                                                                 |
| `device_label`/`platform` tùy chọn              | Giúp người dùng nhận biết phiên; không coi nhãn hay device ID do client gửi là bằng chứng bảo mật.                                                    |

**Mỗi thiết bị có phiên riêng**; mỗi lần đăng nhập thành công dự kiến tạo phiên mới, kể cả trên cùng một trình duyệt. Vì vậy một thiết bị có thể xuất hiện nhiều dòng phiên. Người dùng có thể xem và thu hồi từng phiên thuộc tài khoản; đăng xuất tất cả và giới hạn số phiên cần làm rõ khi thiết kế chi tiết. Nhãn thiết bị chỉ dùng để hiển thị, không phải bằng chứng xác thực.

Access token, refresh token, opaque session hay JWT chưa được chốt. Nếu access token JWT được xác minh độc lập, thu hồi một hàng session không tự vô hiệu token đã cấp; cần kiểm tra session/phiên bản hoặc chấp nhận độ trễ tối đa bằng TTL theo chính sách đã chọn. Không khẳng định cơ chế thu hồi đã được triển khai.

### 4.6. Quên mật khẩu

Giữ `auth_tokens` cho token reset có entropy cao hoặc thiết kế thực thể riêng; cần `purpose`, `user_id`, hash, `expires_at`, `used_at`, tình trạng thu hồi và thời gian tạo nếu cần. Xác minh token, tiêu thụ một lần, cập nhật hash mật khẩu và thu hồi phiên theo chính sách cần xử lý nhất quán. Không áp 60 giây/6 số của xác minh đăng ký vào reset khi chưa được quyết định.

Không tự tạo password identity cho tài khoản Google-only chỉ vì email trùng. Chính sách khôi phục tài khoản chưa xác nhận và tài khoản bị đình chỉ cần xác định trước khi triển khai reset.

## 5. Sơ đồ quan hệ khái niệm đề xuất

```mermaid
erDiagram
    USERS ||--o{ AUTH_IDENTITIES : "có"
    USERS ||--o{ AUTH_SESSIONS : "đăng nhập"
    USERS ||--o{ AUTH_TOKENS : "khôi phục"
    USERS ||--o{ USER_ROLES : "được cấp"
    ROLES ||--o{ USER_ROLES : "phân loại"
    REGISTRATION_REQUESTS ||--o{ VERIFICATION_CHALLENGES : "phát hành"
```

Sơ đồ chỉ diễn tả các quan hệ chính. Yêu cầu đăng ký có thể tồn tại trước khi có `users`; liên kết tùy chọn sau khi hoàn tất, chính sách dọn dẹp và các ràng buộc sẽ được quyết định trong thiết kế chi tiết. Không xem đây là bản thay thế ERD toàn dự án.

## 6. Luồng đăng ký an toàn dự kiến

1. Người dùng nhập họ tên, email, mật khẩu, nhập lại mật khẩu rồi đăng ký. Backend kiểm tra và băm mật khẩu; tạo yêu cầu chờ và bí mật phiên đăng ký ngẫu nhiên. Trường nhập lại không lưu.
2. Backend phát hành challenge 6 chữ số, lưu MAC có khóa gắn challenge và gửi mã qua SMTP. Client lưu giữ bí mật phiên theo thiết kế phù hợp cho web/mobile; không đưa bí mật này vào email.
3. Người dùng nhập mã trong **chính phiên đăng ký mà họ khởi tạo**. Backend kiểm tra cả mã lẫn bằng chứng phiên, thời hạn 60 giây, mục đích, số lần sai và giới hạn tổng. Một email được chuyển tiếp hoặc mã bị nhập vào phiên của kẻ tấn công vẫn là rủi ro lừa đảo; cần giao diện và nội dung email không hướng dẫn chia sẻ mã.
4. Khi hợp lệ, giao dịch khóa/kiểm tra challenge và yêu cầu, tiêu thụ challenge một lần, kiểm tra lại email chưa được tài khoản xác nhận khác chiếm, tạo user và password identity đúng yêu cầu, gán quyền user theo cơ chế được chốt. Nếu có tranh chấp, ràng buộc unique database là hàng rào cuối.
5. Trả thành công và chuyển người dùng sang đăng nhập; không tạo phiên đăng nhập.

### 6.1. Người khác đã bắt đầu đăng ký bằng email của tôi

Đề xuất: chủ email bắt đầu một **yêu cầu đăng ký mới của chính mình** với mật khẩu họ chọn và mã/secret gắn yêu cầu mới; không xác nhận yêu cầu cũ của người khác. Thách thức nhiều yêu cầu đồng thời, chặn spam và xử lý email đã xác minh cần được thiết kế cụ thể. Không cho một yêu cầu đang chờ thay đổi user đã xác minh hoặc thay thế identity đã xác minh.

Việc chỉ gắn mã vào challenge ID công khai là chưa đủ; cần bằng chứng phiên không đoán được và giao diện không mời người dùng đưa mã cho người khác. Nếu cho phép xác minh từ thiết bị khác, cần thiết kế một luồng chuyển tiếp an toàn riêng; không mặc định áp dụng cách xác minh cùng phiên.

### 6.2. Hết hạn, gửi lại và SMTP

Một mã sống 60 giây có thể hết hạn trước khi email tới. Khi gửi lại, yêu cầu chờ 60 giây; UI cần hiển thị hướng dẫn cho thư tới chậm. Đề xuất tính thời hạn và cooldown theo đồng hồ server và ghi chính xác `expires_at`/`resend_available_at`; cần chốt thời điểm bắt đầu và hành vi khi SMTP lỗi.

Không giữ giao dịch database mở trong khi chờ SMTP. Nếu tạo mã thành công nhưng gửi thất bại, không báo đã gửi thành công; cung cấp đường thử lại và giới hạn hợp lý. Vì DB và SMTP không có giao dịch chung, cần phân tích các trường hợp server dừng giữa các bước. Nếu dùng retry nền, tuyệt đối không khẳng định lưu được code thô an toàn hay có outbox; cách chuyển mã cho worker và bảo vệ bí mật phải thiết kế trước. Đối với giai đoạn đầu có thể bắt đầu bằng gửi đồng bộ có timeout và cơ chế phát hành lại rõ ràng, chấp nhận chưa bảo đảm gửi đúng một lần.

## 7. SMTP gửi tới Gmail thật

Gmail của **người nhận** không bắt buộc ứng dụng phải dùng Gmail SMTP: bất kỳ nhà cung cấp SMTP phù hợp nào cũng có thể gửi đến địa chỉ Gmail. Cần chọn **tài khoản/dịch vụ gửi**, ví dụ Gmail SMTP dùng cho thử nghiệm hoặc nhà cung cấp email giao dịch. Đây là hai quyết định khác nhau.

Khi cấu hình thực tế cần `SMTP_HOST`, `SMTP_PORT`, chế độ TLS/STARTTLS, tài khoản, secret, địa chỉ gửi và timeout; biến bí mật chỉ nằm trong môi trường/secret manager, không đưa vào source, log hoặc chat. Nếu dùng Gmail làm bên gửi, cơ chế xác thực và quyền tài khoản phụ thuộc loại tài khoản/chính sách Google; kiểm tra tài liệu Google hiện hành, không dùng mật khẩu Gmail thông thường trong mã. Địa chỉ gửi, giới hạn nhà cung cấp, deliverability và SPF/DKIM/DMARC cho domain thật cần xem xét khi triển khai.

Kết nối SMTP gửi thành công chỉ cho thấy server SMTP chấp nhận yêu cầu, **không bảo đảm thư tới inbox trong vòng 60 giây**. Cần theo dõi gửi thất bại, thư rác và thời gian đến thực tế. Kiểm thử gửi mail thật chỉ nên thực hiện với hộp thư mà chủ dự án kiểm soát; không thu thập mật khẩu hay app password của người dùng qua chat.

## 8. Ràng buộc và kiểm thử cần có trước migration

| Nhóm          | Điểm phải xác nhận/kiểm thử                                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Tài khoản     | Chuẩn hóa email nhất quán, uniqueness trong database, không cho pending request chiếm user đã xác minh.                         |
| OTP           | `000000`–`999999`; hết hạn đúng 60 giây theo server; tối đa 3 lần sai; không brute force qua nhiều lần resend; so sánh an toàn. |
| Đồng thời     | Hai yêu cầu dùng một mã chỉ hoàn tất một lần; hai đăng ký cùng email không tạo hai user; tăng số lần sai atomic.                |
| Trước đăng ký | Kẻ tấn công không kích hoạt mật khẩu do họ đặt khi chủ email tự đăng ký trên phiên khác; không được chặn vĩnh viễn chủ email.   |
| SMTP          | Gửi lỗi, timeout, gửi hai lần, email đến muộn hoặc không đến; không tiết lộ tài khoản hoặc mã.                                  |
| Phiên         | Thu hồi đúng phiên, không ảnh hưởng phiên khác nếu không yêu cầu; reset/đình chỉ áp dụng chính sách thu hồi đã chốt.            |
| Bí mật        | Mật khẩu, registration secret, OTP, refresh token, SMTP credential không xuất hiện trong log hay response ngoài mục đích.       |

## 9. Quyết định cần chốt trước khi thiết kế Prisma

1. **Bên gửi SMTP:** Gmail cá nhân/Workspace để thử hay dịch vụ SMTP giao dịch? Email người nhận có thể là Gmail trong cả hai trường hợp.
2. **Xác minh trên thiết bị khác:** đăng ký và nhập mã có bắt buộc diễn ra trong cùng phiên/thiết bị không? Nếu hỗ trợ thiết bị khác phải thiết kế chuyển tiếp an toàn riêng.
3. **Mốc 60 giây:** bắt đầu tính thời hạn/cooldown từ lúc phát hành challenge hay một sự kiện khác? SMTP không xác nhận chính xác lúc thư tới hộp thư.
4. **Nhiều yêu cầu đăng ký:** chính sách tạo mới/resend, giới hạn theo email/IP và cách để chủ email bắt đầu lại mà không thể bị chặn bởi người khác.
5. **Phiên:** thời hạn, rotation, thu hồi khi đổi mật khẩu, giới hạn số phiên, lưu an toàn trên mobile/web và cách vô hiệu access token đã cấp.
6. **Khôi phục:** dùng mã hay liên kết, thời hạn, số lần, hành vi với user chưa xác nhận và identity Google-only.
7. **Quyền và dữ liệu:** định nghĩa họ tên/display name, role `user`, chính sách xóa và duy nhất email; thuật toán băm mật khẩu.

Sau khi chốt, bước kế tiếp là thiết kế Prisma model và migration **trên PostgreSQL local**, kèm kiểm thử trên dữ liệu thử. Tài liệu này chưa thay đổi SQL, ERD, Prisma schema hoặc database.

## 10. Tài liệu tham khảo

- [OWASP Email Validation and Verification](https://cheatsheetseries.owasp.org/cheatsheets/Email_Validation_and_Verification_Cheat_Sheet.html): xác minh email và nguy cơ chiếm tài khoản được đăng ký trước.
- [OWASP Multifactor Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html): không gian mã OTP nhỏ và giới hạn bảo vệ offline của hash OTP.
- [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html): lưu mật khẩu bằng thuật toán băm phù hợp.
- [OWASP Forgot Password](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html): khôi phục tài khoản, thông báo chung, token một lần.
