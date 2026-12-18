# Phân tích yêu cầu chi tiết: Auth và Account

**Phiên bản:** 0.2 — cập nhật quyết định của chủ dự án  
**Phạm vi:** Đăng ký email/mật khẩu, xác nhận email, đăng nhập email/mật khẩu và quên mật khẩu.  
**Trạng thái:** Phân tích yêu cầu; chưa phê duyệt, chưa khẳng định các chức năng đã được triển khai.

Tài liệu làm rõ SRS và `API_Tong_Quan.md`. Các nội dung gắn nhãn **đề xuất** cần chủ dự án xác nhận trước khi chuyển thành database, API contract hoặc mã nguồn. Google OAuth, liên kết tài khoản, chỉnh sửa hồ sơ chi tiết, quản lý địa chỉ và đăng ký artist/seller sẽ phân tích riêng; tài liệu này chỉ xét những ranh giới cần thiết để tránh xung đột với chúng.

## 1. Mục tiêu và ranh giới

Người dùng có thể tạo tài khoản bằng email và mật khẩu, chứng minh quyền truy cập địa chỉ email, đăng nhập an toàn và tự đặt lại mật khẩu khi quên. Một tài khoản sau này có thể có nhiều quyền như người dùng, nghệ sĩ hoặc người bán; xác nhận email không đồng nghĩa hồ sơ artist/seller đã được duyệt.

**Auth** chịu trách nhiệm xác minh danh tính, xác nhận email, chứng thực, quản lý phiên và phục hồi mật khẩu. **Account** quản lý danh tính/hồ sơ tài khoản và trạng thái cơ bản. Đây là ranh giới nghiệp vụ dự kiến, không bắt buộc mỗi module truy cập trực tiếp bảng riêng; cách phối hợp sẽ được thiết kế sau.

Các luồng này chưa bao gồm Google OAuth, MFA, số điện thoại hay mật khẩu một lần qua SMS. Không mặc định hệ thống đã có các tính năng đó.

## 2. Các khái niệm và trạng thái

| Khái niệm                 | Giải thích                                                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Tài khoản                 | Danh tính người dùng trong hệ thống, bao gồm email, tên hiển thị và trạng thái hoạt động.                                             |
| Phương thức đăng nhập     | Thông tin xác thực gắn với tài khoản; trong phạm vi này là email/mật khẩu. Google là phương thức dự kiến riêng.                       |
| Email đã xác nhận         | Người dùng đã hoàn tất xác minh quyền truy cập địa chỉ đó; lưu thời điểm xác nhận nếu thiết kế chấp thuận.                            |
| Tài khoản bị đình chỉ/xóa | Trạng thái quản trị hoặc vòng đời tài khoản, độc lập với việc email được xác nhận hay chưa. Quy trình xóa và tái kích hoạt chưa chốt. |
| Token xác nhận/khôi phục  | Bí mật ngẫu nhiên cho một mục đích, thời hạn và điều kiện sử dụng cụ thể. Không nhầm với token phiên đăng nhập.                       |
| Phiên đăng nhập           | Trạng thái cho phép người dùng thực hiện yêu cầu đã xác thực; cách biểu diễn, thời hạn và thu hồi chưa chốt.                          |

Trạng thái **email**, **tài khoản**, **phiên**, **artist application** và **seller application** cần được phân biệt. Ví dụ, một tài khoản email đã xác nhận vẫn có thể chưa từng đăng ký artist; một tài khoản bị đình chỉ không được đăng nhập chỉ vì email đã xác nhận.

## 3. Quyết định đề xuất để thảo luận

| Mã   | Vấn đề                        | Đề xuất ban đầu                                                                                                                     | Trạng thái                                                                |
| ---- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| D-01 | Khi nào được đăng nhập?       | Chỉ cấp phiên sau khi email đã xác nhận. Nếu mật khẩu đúng nhưng chưa xác nhận, hướng dẫn gửi lại email mà không cấp phiên.         | Chưa chốt; ảnh hưởng trải nghiệm, bảo vệ thông tin tài khoản và các test. |
| D-02 | Cách xác nhận email           | Mã gồm đúng 6 chữ số gửi qua email.                                                                                                 | Đã chốt.                                                                  |
| D-03 | Gửi lại xác nhận              | Thời hạn mã 60 giây, chờ gửi lại 60 giây, tối đa 3 lần nhập sai. Cần thêm giới hạn chống lạm dụng theo thời gian.                   | Các thông số trên đã chốt; phạm vi và chính sách khóa cần thiết kế.       |
| D-04 | Quên mật khẩu                 | Gửi liên kết đặt lại một lần, có hạn; sau khi đổi thành công yêu cầu đăng nhập lại.                                                 | Đề xuất; thời gian hết hạn và xử lý phiên cần chốt.                       |
| D-05 | Phiên sau khi đổi mật khẩu    | Đề xuất thu hồi mọi refresh token/phiên có thể thu hồi và ngăn dùng lại token cũ theo cơ chế phiên được chọn.                       | Chưa chốt kỹ thuật và trải nghiệm đa thiết bị.                            |
| D-06 | Đăng ký email đã tồn tại      | Không thay mật khẩu hoặc tiếp quản tài khoản đã có; phản hồi công khai thận trọng và hướng dẫn đăng nhập/khôi phục.                 | Chưa chốt cách trình bày.                                                 |
| D-07 | Email chưa xác nhận           | Thiết kế quy trình để chủ email có thể chứng minh quyền sở hữu và tiếp tục một cách an toàn; không tự cấp quyền từ việc nhập email. | Chưa chốt: hết hạn đăng ký chờ hay quy trình nhận lại riêng.              |
| D-08 | Mật khẩu                      | Mật khẩu được băm; đề xuất Argon2id.                                                                                                | Đã chốt băm; thuật toán và thông số chưa chốt.                            |
| D-09 | Vai trò ban đầu               | Tạo tài khoản người dùng thông thường; quyền artist/seller chỉ được cấp riêng sau duyệt.                                            | Đề xuất thiết kế cách cấp role, phù hợp SRS.                              |
| D-10 | Email chỉ có đăng nhập Google | Không tự tạo hay gắn mật khẩu chỉ vì trùng email; cần quy trình xác minh/liên kết riêng.                                            | Chưa chốt khi thiết kế Google OAuth.                                      |

## 4. Đăng ký email và mật khẩu

### 4.1. Mục đích và dữ liệu

**Tác nhân:** Người chưa có phiên đăng nhập.  
**Mục tiêu:** Tạo một tài khoản và khởi động quy trình xác nhận email.  
**API dự kiến:** `POST /api/auth/register`.

| Dữ liệu           | Dự kiến                                                                      | Cần xác nhận                                                  |
| ----------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `email`           | Bắt buộc, kiểm tra định dạng và chuẩn hóa nhất quán trước kiểm tra duy nhất. | Chính sách chữ hoa/thường, giới hạn độ dài và thay đổi email. |
| `password`        | Bắt buộc, chỉ gửi qua kết nối an toàn; xử lý băm trước khi lưu.              | Độ dài tối thiểu/tối đa, mật khẩu bị lộ và thông báo lỗi.     |
| `displayName`     | Họ tên là bắt buộc để đăng ký.                                               | Giới hạn độ dài và ký tự hợp lệ chưa chốt.                    |
| `confirmPassword` | Bắt buộc nhập lại trên giao diện.                                            | Không bắt buộc gửi backend; backend không lưu trường này.     |

Không tùy tiện thay đổi ý nghĩa địa chỉ email như xóa dấu chấm hay phần cộng tên miền; quy tắc chuẩn hóa cần nhất quán giữa đăng ký, đăng nhập và khôi phục. Duy nhất email cần được đảm bảo cả ở database để xử lý các yêu cầu đồng thời, không chỉ kiểm tra trước bằng code.

### 4.2. Luồng chính đề xuất

1. Người dùng nhập họ tên, email, mật khẩu và nhập lại mật khẩu; giao diện kiểm tra hai mật khẩu trùng khớp trước khi gửi yêu cầu đăng ký.
2. Backend kiểm tra định dạng, chính sách mật khẩu, giới hạn yêu cầu và điều kiện tạo tài khoản.
3. Nếu có thể tạo, backend lưu tài khoản với email chưa xác nhận, phương thức đăng nhập mật khẩu đã được băm và quyền người dùng ban đầu theo thiết kế.
4. Hệ thống tạo mã xác minh gồm 6 chữ số, có hiệu lực 60 giây; cách lưu an toàn và ràng buộc mã với yêu cầu đăng ký cần thiết kế.
5. Hệ thống gửi email xác nhận thông qua nhà cung cấp được cấu hình; không giả định email đã tới hộp thư chỉ vì yêu cầu gửi thành công.
6. Trả thông báo phù hợp và chuyển sang màn hình nhập mã. Sau khi xác minh thành công, chuyển sang màn hình đăng nhập, không tự đăng nhập.

Việc tạo tài khoản/token và gửi email vượt qua ranh giới database–dịch vụ ngoài: cần thiết kế để khi gửi thất bại người dùng vẫn có đường gửi lại, tránh khẳng định đăng ký chưa xảy ra khi thực tế database đã ghi. Không tự nhận có queue, Kafka hoặc outbox khi chưa triển khai.

**Điểm cần giải quyết trước khi triển khai:** người dùng đã chọn nhập mật khẩu trước khi nhận mã. Không được chỉ dựa vào việc nhập đúng mã để kích hoạt mật khẩu do một người khác đặt trước. Cần ràng buộc mã với yêu cầu đăng ký và thiết kế an toàn quy trình chủ email bắt đầu lại; các chi tiết kỹ thuật, xử lý nhiều yêu cầu và nhiều thiết bị chưa chốt. Không thay đổi thứ tự trải nghiệm đã được chọn.

### 4.3. Tình huống cần xử lý

| Tình huống                        | Kết quả mong muốn hoặc câu hỏi mở                                                          |
| --------------------------------- | ------------------------------------------------------------------------------------------ |
| Email hoặc mật khẩu sai định dạng | Báo trường không hợp lệ mà không trả mật khẩu/token.                                       |
| Email đã có tài khoản xác nhận    | Không thay đổi tài khoản sẵn có; tránh lộ thông tin nhạy cảm qua phản hồi công khai.       |
| Email tồn tại nhưng chưa xác nhận | Không thay mật khẩu chỉ vì có yêu cầu đăng ký mới; cần quy trình phục hồi cho chủ hộp thư. |
| Hai yêu cầu cùng email            | Không tạo hai tài khoản trùng; xử lý lỗi ràng buộc database an toàn.                       |
| Gửi email thất bại                | Tài khoản không bị kẹt vĩnh viễn; có cách yêu cầu gửi lại và log an toàn cho vận hành.     |
| Tài khoản bị đình chỉ/xóa         | Không dùng đăng ký để tự vượt qua đình chỉ; chính sách email sau xóa chưa chốt.            |

## 5. Xác nhận email

### 5.1. Mục đích và API

**Tác nhân:** Người dùng có quyền truy cập hộp thư.  
**API dự kiến:** `POST /api/auth/email-verification` để xác nhận; `POST /api/auth/email-verification/resend` để yêu cầu gửi lại.

### 5.2. Luồng xác nhận đã lựa chọn

1. Người dùng nhận mã gồm đúng 6 chữ số qua email và nhập mã trên màn hình xác minh của yêu cầu đăng ký. Mã được giữ dưới dạng chuỗi để không mất số 0 ở đầu.
2. Backend kiểm tra mã, mục đích, thời hạn 60 giây, số lần nhập sai và ràng buộc với yêu cầu đăng ký.
3. Khi hợp lệ, backend hoàn tất đăng ký an toàn, đánh dấu mã đã dùng và ghi nhận email đã xác nhận theo cơ chế nhất quán.
4. Ứng dụng chuyển sang màn hình đăng nhập; không tự cấp phiên.
5. Mỗi mã/yêu cầu cho phép tối đa 3 lần nhập sai; khi hết lượt, mã không còn được chấp nhận. Quy trình nhận lại mã và giới hạn tổng cần thiết kế chống lạm dụng.

### 5.3. Gửi lại và tình huống lỗi

- Thời gian chờ gửi lại là 60 giây. Thời điểm bắt đầu tính phải do server xác định và trả đủ thông tin để ứng dụng hiển thị.
- Mã có hiệu lực 60 giây; khi mã hết hạn hoặc người dùng hết 3 lần nhập sai, giao diện hướng dẫn yêu cầu mã mới khi đủ điều kiện.
- Đề xuất: mã cũ hết hiệu lực khi mã mới được phát hành; cần thiết kế nhất quán khi gửi email thất bại và thư đến chậm.
- Bổ sung giới hạn theo email/yêu cầu và IP qua nhiều lần gửi lại; 3 lần cho mỗi mã không đủ nếu kẻ tấn công có thể yêu cầu mã mới vô hạn. Con số và phạm vi cụ thể chưa chốt.
- Không ghi mã vào log, response hay analytics; xác minh và tiêu thụ mã phải an toàn khi nhiều yêu cầu đồng thời.
- Cách ràng buộc mã với phiên đăng ký và giải quyết đăng ký trước bằng email của người khác phải được thiết kế trước khi lập trình.

## 6. Đăng nhập email và mật khẩu

### 6.1. Mục đích và API

**Tác nhân:** Người dùng đã đăng ký.  
**API dự kiến:** `POST /api/auth/login`; các API `refresh` và `logout` phụ thuộc thiết kế phiên, không mặc định đã chốt.

### 6.2. Luồng chính đề xuất

1. Người dùng nhập email và mật khẩu.
2. Backend chuẩn hóa email theo quy tắc thống nhất, kiểm tra giới hạn yêu cầu và tìm phương thức xác thực mật khẩu phù hợp.
3. Backend xác minh mật khẩu bằng thuật toán băm được chọn; không trả password hash hoặc dữ liệu xác thực khác.
4. Kiểm tra trạng thái tài khoản, trạng thái email và các điều kiện đăng nhập được duyệt.
5. Nếu đạt điều kiện, tạo phiên/token theo mô hình được chọn và trả thông tin cần thiết tối thiểu.
6. Ghi nhận sự kiện cần thiết cho vận hành mà không ghi mật khẩu, token hoặc thông tin nhạy cảm.

### 6.3. Chính sách phiên cần chốt

| Câu hỏi                         | Hướng thiết kế cần xem xét                                                                                                  |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Phiên hay access/refresh token? | So sánh cách dùng cho Expo và React web, cơ chế thu hồi, thời hạn và triển khai nhiều thiết bị.                             |
| Lưu thông tin đăng nhập ở đâu?  | Mobile và web có bề mặt rủi ro khác nhau; chọn cơ chế bảo vệ phù hợp theo nền tảng, không lưu bí mật backend trên frontend. |
| Đăng xuất                       | Xác định thu hồi một thiết bị hay tất cả và hiệu lực của access token đã phát hành.                                         |
| Tài khoản bị đình chỉ           | Chặn tạo phiên mới và xác định cách thu hồi các phiên đang hoạt động.                                                       |
| Đổi mật khẩu                    | Xác định cách vô hiệu các phiên/token cũ, bao gồm token ngắn hạn đã cấp.                                                    |

Không coi JWT tự động có thể thu hồi ngay: điều đó phụ thuộc thiết kế thời gian sống và cơ chế kiểm tra trạng thái phiên hoặc danh sách thu hồi.

### 6.4. Thất bại và bảo vệ

Đăng nhập sai email hoặc mật khẩu nên trả thông báo chung; thời gian phản hồi và cách xử lý cần tránh để lộ tài khoản có tồn tại hay không. Hạn chế thử sai cần cân bằng giữa bảo vệ tài khoản và tránh tạo cơ chế khóa tài khoản có thể bị lợi dụng. Nếu chọn hiển thị trạng thái chưa xác nhận, cần đánh giá rủi ro lộ tài khoản và chỉ hiển thị trong ngữ cảnh được chấp thuận.

Giới hạn chung hiện có 120 yêu cầu/phút/IP chỉ là nền tảng chạy trong bộ nhớ một tiến trình; không đủ thay thế chính sách giới hạn riêng cho login hoặc bảo vệ trong nhiều instance/proxy. Chưa có các endpoint auth để áp dụng hay kiểm thử chính sách riêng.

## 7. Quên mật khẩu và đặt lại

### 7.1. Mục đích và API

**Tác nhân:** Người dùng mất mật khẩu nhưng còn quyền truy cập email.  
**API dự kiến:** `POST /api/auth/password-reset-requests` và `POST /api/auth/password-resets`.

### 7.2. Luồng yêu cầu khôi phục

1. Người dùng nhập email, không cần đăng nhập.
2. Backend áp dụng giới hạn theo IP và theo định danh phù hợp; không cho phép kẻ xấu gửi email liên tục.
3. Nếu tài khoản/phương thức mật khẩu đủ điều kiện, hệ thống tạo token ngẫu nhiên an toàn, giới hạn mục đích, thời gian và số lần dùng; gửi liên kết qua email.
4. Dù email có tồn tại hoặc không, trả phản hồi chung như: “Nếu địa chỉ phù hợp, hướng dẫn sẽ được gửi tới email.” Cần giảm khác biệt thời gian/phản hồi giữa các trường hợp.
5. Không khóa tài khoản hoặc thay đổi mật khẩu chỉ vì có người gửi yêu cầu khôi phục.

### 7.3. Luồng đặt lại mật khẩu

1. Người dùng mở liên kết, nhập mật khẩu mới và xác nhận thao tác.
2. Backend kiểm tra token đúng mục đích, còn hạn, chưa dùng, tài khoản đủ điều kiện và mật khẩu mới đáp ứng chính sách.
3. Backend băm mật khẩu mới; cập nhật mật khẩu, tiêu thụ token và thu hồi phiên theo chính sách trong giao dịch/cơ chế nhất quán phù hợp.
4. Thông báo hoàn tất; gửi email thông báo thay đổi mật khẩu nếu lựa chọn được duyệt, không chứa mật khẩu.
5. Yêu cầu người dùng đăng nhập lại theo đề xuất D-04; không tự đăng nhập sau reset.

### 7.4. Các trường hợp cần quyết định

| Tình huống                             | Hướng xử lý                                                                                                                                                                                              |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Email chưa được xác nhận               | Chưa chốt có cho reset hay không. Quy trình phải xử lý an toàn tài khoản bị đăng ký trước bằng email của người khác, không để người đăng ký ban đầu giữ mật khẩu có thể dùng sau khi chủ email xác nhận. |
| Tài khoản chỉ có Google                | Phản hồi công khai vẫn chung; không âm thầm tạo mật khẩu/phương thức mới nếu chưa có quy trình liên kết được chốt.                                                                                       |
| Token hết hạn, sai hoặc đã dùng        | Từ chối và hướng dẫn yêu cầu liên kết mới; không làm lộ token.                                                                                                                                           |
| Token khác loại được đưa vào           | Từ chối token xác nhận email khi API yêu cầu token reset, và ngược lại.                                                                                                                                  |
| Hai yêu cầu dùng cùng token đồng thời  | Chỉ một yêu cầu được phép đổi mật khẩu; thao tác còn lại thất bại an toàn.                                                                                                                               |
| Tạo yêu cầu mới khi token cũ chưa dùng | Chính sách thu hồi token cũ và cách xử lý lỗi gửi email chưa chốt.                                                                                                                                       |
| Tài khoản bị đình chỉ/xóa              | Quy định khôi phục/chặn và phản hồi công khai phải được admin/sản phẩm xác nhận; không dùng reset để tự bỏ đình chỉ.                                                                                     |

## 8. Ràng buộc bảo mật và vận hành

1. Không lưu mật khẩu rõ; sử dụng thuật toán băm chậm phù hợp cho mật khẩu với muối riêng. Argon2id là đề xuất; không dùng hash nhanh như SHA-256 đơn lẻ để băm mật khẩu.
2. Token email/reset sinh từ nguồn ngẫu nhiên mật mã, chỉ sử dụng một lần, có hạn và mục đích riêng; không lưu token thô nếu có thể chỉ lưu hash phù hợp.
3. Không trả password hash, token email/reset hoặc nội dung email trong response; không ghi mật khẩu, token, cookie hoặc connection string vào log.
4. Các endpoint nhạy cảm cần giới hạn riêng theo IP và tài khoản/định danh; thiết kế atomic và storage chia sẻ khi có nhiều instance. Cấu hình proxy tin cậy đúng thực tế, không tin tùy tiện header do client gửi.
5. Token trong liên kết có nguy cơ rò rỉ qua history/referrer/log; cần HTTPS, hạn chế referrer, không đưa vào analytics và thiết kế deep link phù hợp.
6. Email provider, khả năng gửi lại, cấu hình môi trường, secret và template sẽ được thiết kế; phân biệt lỗi dịch vụ gửi thư với kết quả xác thực người dùng, không tiết lộ thông tin tài khoản.
7. API/Swagger phải mô tả lỗi, giới hạn, trạng thái và yêu cầu bảo mật thực tế; validation toàn cục hiện tại vẫn cần DTO/rules cho từng endpoint.

## 9. API dự kiến và dữ liệu vào/ra

Chỉ là phác thảo nghiệp vụ; field, mã HTTP và thông điệp cụ thể sẽ được chốt ở tài liệu API contract.

| Phương thức | Đường dẫn                             | Dữ liệu vào dự kiến                                            | Kết quả nghiệp vụ                                        |
| ----------- | ------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------- |
| POST        | `/api/auth/register`                  | `email`, `password`, `displayName`                             | Tiếp nhận đăng ký, xử lý xác nhận email theo quy trình.  |
| POST        | `/api/auth/email-verification`        | `code` gồm 6 chữ số và định danh yêu cầu đăng ký theo thiết kế | Xác nhận địa chỉ nếu token hợp lệ.                       |
| POST        | `/api/auth/email-verification/resend` | `email` hoặc định danh theo phương án chốt                     | Tiếp nhận yêu cầu gửi lại có giới hạn, phản hồi an toàn. |
| POST        | `/api/auth/login`                     | `email`, `password`                                            | Tạo phiên nếu đủ điều kiện theo mô hình phiên được chọn. |
| POST        | `/api/auth/password-reset-requests`   | `email`                                                        | Phản hồi chung và gửi hướng dẫn nếu đủ điều kiện.        |
| POST        | `/api/auth/password-resets`           | `token`, `newPassword`                                         | Đổi mật khẩu và xử lý phiên theo chính sách.             |

`/api/me`, logout, refresh và các API account khác cần thiết kế tiếp khi chốt phạm vi phiên/hồ sơ. Chưa gán loại token, HTTP status chi tiết hoặc response chứa dữ liệu người dùng khi chưa quyết định.

## 10. Dữ liệu và đối chiếu sơ bộ SQL hiện có

SQL tham khảo đã có `users` với `email_verified_at` và trạng thái, `auth_identities` với provider/password hash, `auth_tokens` với mục đích/xác nhận thời hạn/sử dụng, cùng `roles` và `user_roles`. Prisma schema hiện chưa có model nghiệp vụ. Đây là xuất phát điểm để rà soát, **không xác nhận SQL hiện tại đã đủ hoặc đã được triển khai**.

Những điểm cần thiết kế thêm hoặc đánh giá: quy tắc lưu nhiều token và thu hồi, giao dịch dùng token một lần, xử lý gửi thư thất bại, phiên/thu hồi phiên, nhật ký bảo mật vừa đủ, giới hạn yêu cầu, tài khoản chưa xác nhận, quyền truy cập dữ liệu riêng và tương thích Google OAuth về sau. Ranh giới xóa tài khoản và lưu vết cần xác nhận. Không thêm bảng cụ thể chỉ vì danh sách này: mô hình sẽ được chọn sau khi chốt nghiệp vụ.

## 11. Tiêu chí nghiệm thu

| Mã    | Tình huống                                    | Kết quả kỳ vọng                                                                                                |
| ----- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| AC-01 | Đăng ký hợp lệ                                | Tạo không quá một tài khoản cho email theo quy tắc duy nhất; không lưu mật khẩu thô; có đường xác nhận.        |
| AC-02 | Hai đăng ký cùng email đồng thời              | Không có hai tài khoản trùng; không thay mật khẩu của tài khoản đã tồn tại.                                    |
| AC-03 | Đăng ký trước bằng email của người khác       | Chủ email có đường khôi phục quyền hợp lý mà không kích hoạt mật khẩu do người lạ đặt; cơ chế cụ thể cần chốt. |
| AC-04 | Xác nhận hợp lệ                               | Chỉ email tương ứng được đánh dấu xác nhận; token dùng lại bị xử lý theo chính sách.                           |
| AC-05 | Token sai mục đích/hết hạn                    | Không thay đổi trạng thái email hoặc mật khẩu.                                                                 |
| AC-06 | Gửi thư thất bại                              | Không báo email đã xác nhận; người dùng có thể tiếp tục thông qua quy trình phục hồi/gửi lại.                  |
| AC-07 | Đăng nhập sai                                 | Không tạo phiên; thông báo và thời gian xử lý hạn chế tiết lộ tài khoản.                                       |
| AC-08 | Đăng nhập chưa xác nhận                       | Thực hiện theo quyết định D-01, chưa được xem là đã chốt.                                                      |
| AC-09 | Yêu cầu reset với email có/không có tài khoản | Phản hồi công khai nhất quán; áp dụng giới hạn để giảm lạm dụng.                                               |
| AC-10 | Reset hợp lệ                                  | Mật khẩu cũ không đăng nhập được; token không dùng lại; phiên cũ xử lý theo chính sách được duyệt.             |
| AC-11 | Reset đồng thời bằng cùng token               | Tối đa một yêu cầu thành công và trạng thái nhất quán.                                                         |
| AC-12 | Bị đình chỉ hoặc chỉ có Google                | Không vượt qua trạng thái đình chỉ hay âm thầm thêm password identity thông qua reset.                         |
| AC-13 | Bảo vệ dữ liệu                                | Response và log không chứa mật khẩu, token hoặc password hash.                                                 |
| AC-14 | Nhiều quyền                                   | Xác nhận email không tự động cấp quyền artist/seller hoặc thay đổi trạng thái duyệt.                           |

## 12. Bước tiếp theo

1. Xác nhận các quyết định D-01 đến D-10, ưu tiên điều kiện đăng nhập khi chưa xác nhận, phương thức xác nhận và phiên sau reset.
2. Phân tích cụ thể trường hợp đăng ký chiếm trước email, chính sách reset cho email chưa xác nhận và người dùng chỉ có Google.
3. Đối chiếu chi tiết SQL/ERD; đề xuất mô hình dữ liệu và giao dịch trước khi viết Prisma/migration.
4. Sau khi chốt, thiết kế DTO, response, lỗi, giới hạn và test cho từng API; lựa chọn nhà cung cấp email và môi trường thử.

## Tài liệu tham khảo

- SRS nội bộ: `docs/SRS_Music_Collection.md`; API sơ bộ: `docs/API_Tong_Quan.md`.
- [OWASP Forgot Password Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html): phản hồi chống dò tài khoản, token một lần và quy trình khôi phục.
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html): lưu mật khẩu an toàn.
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html): thông báo lỗi và kiểm soát xác thực.
- [OWASP Email Validation and Verification Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Email_Validation_and_Verification_Cheat_Sheet.html): xác minh email và các tình huống đăng ký trước.

## 13. Các quyết định bổ sung đã xác nhận

- Đăng ký yêu cầu họ tên, email, mật khẩu và nhập lại mật khẩu trước khi gửi mã xác minh.
- Xác minh bằng mã 6 chữ số; hiệu lực 60 giây; tối đa 3 lần nhập sai; thời gian chờ gửi lại 60 giây.
- Xác minh thành công chuyển tới màn hình đăng nhập, không đăng nhập tự động.
- Mỗi phiên được lưu thành một dòng trong bảng `auth_sessions` liên kết với tài khoản. Mỗi lần đăng nhập thành công dự kiến tạo phiên mới; cùng một thiết bị có thể có nhiều phiên. API có thể trả danh sách dưới dạng mảng `devices`. Người dùng có thể xem và thu hồi từng phiên; chi tiết token, thời hạn và hiệu lực thu hồi chưa chốt.
- Người dùng nhập mã trên cùng thiết bị/phiên đang mở màn hình đăng ký; có thể đọc email trên thiết bị khác rồi nhập mã vào thiết bị ban đầu.
- Dùng Gmail của chủ dự án làm tài khoản gửi SMTP cho giai đoạn phát triển; thông tin xác thực được chủ tài khoản tự cấu hình trong môi trường, không gửi qua chat.
- Mật khẩu được băm trước khi lưu; thuật toán và thông số chưa chốt.
- Những thông số này áp dụng cho mã xác minh đăng ký; không mặc định áp dụng cho mã/token quên mật khẩu.

## 14. Quyết định lưu bộ đếm xác minh

- Số lần nhập sai mã xác minh được quản lý tạm thời bằng Redis; không lưu `attemptCount` vào PostgreSQL.
- Redis phải xử lý đồng thời an toàn và có TTL phù hợp. Nếu Redis không khả dụng hoặc mất key khi mã còn hạn, hệ thống từ chối xác minh an toàn, không đặt lại số lượt.
- Cần giới hạn tổng qua các lần gửi lại theo email/yêu cầu và IP; thông số chưa chốt. OTP có thời hạn 60 giây, ba lần sai và chờ gửi lại 60 giây vẫn giữ nguyên.
- Phần này là thiết kế, chưa có mã chạy hoặc kiểm thử.
