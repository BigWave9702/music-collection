# Tổng quan API dự kiến — Music Collection

**Trạng thái:** Bản thống kê sơ bộ để thảo luận, chưa phải API contract hoặc danh sách đã triển khai.  
**Nguồn:** `docs/SRS_Music_Collection.md`, yêu cầu của chủ dự án và cấu trúc API hiện có.  
**Phạm vi:** Toàn bộ ứng dụng, gồm người dùng, nghệ sĩ, người bán và quản trị.

## 1. Cách đọc

Các đường dẫn và phương thức bên dưới là **đề xuất**, có thể thay đổi sau khi chốt nghiệp vụ, phân quyền và hợp đồng API. Chúng không tạo cam kết về phiên bản đầu tiên hoặc số lượng endpoint cuối cùng. Không mặc định API, module, database hay tích hợp đã được lập trình.

Prefix hiện có của NestJS là `/api`; các đường dẫn dưới đây được viết tương đối với prefix này, ví dụ `GET /artists` tương ứng `/api/artists`. Versioning chưa được quyết định.

Quyền truy cập: **Công khai** = theo chính sách công khai cần chốt; **Đăng nhập** = tài khoản đã xác thực và/hoặc điều kiện cụ thể được xác định sau; **Chủ sở hữu** = có kiểm tra dữ liệu của chính mình; **Artist** = đã duyệt và được cấp quyền trên tài nguyên; **Seller** = đã duyệt và có quyền đối với cửa hàng; **Admin** = có quyền quản trị phù hợp; **Nhà cung cấp** = callback phải được xác thực.

### Đang hoạt động trong mã

| Phương thức | Đường dẫn | Nội dung                                                                            |
| ----------- | --------- | ----------------------------------------------------------------------------------- |
| GET         | `/health` | Trả trạng thái tiến trình API. Không kiểm tra kết nối PostgreSQL, Redis hoặc Kafka. |

Những API còn lại trong tài liệu đều **chưa được xác nhận là đã triển khai**. Mục thống kê bên dưới thể hiện các thao tác cần cân nhắc, không có nghĩa yêu cầu tất cả phải phát triển ngay.

## 2. Xác thực và quản lý phiên

| Phương thức | API đề xuất                       | Quyền                | Mục đích và lưu ý                                                               |
| ----------- | --------------------------------- | -------------------- | ------------------------------------------------------------------------------- |
| POST        | `/auth/register`                  | Công khai            | Đăng ký email/mật khẩu; tạo luồng xác nhận email.                               |
| POST        | `/auth/login`                     | Công khai            | Đăng nhập email/mật khẩu; điều kiện email xác nhận và mô hình phiên chưa chốt.  |
| POST        | `/auth/email-verification`        | Công khai theo token | Xác nhận email bằng token hoặc mã phù hợp.                                      |
| POST        | `/auth/email-verification/resend` | Theo chính sách      | Yêu cầu gửi lại; cần giới hạn tần suất, không lộ tài khoản.                     |
| POST        | `/auth/google`                    | Công khai            | Trao đổi thông tin OAuth Google an toàn theo nền tảng. Cơ chế cụ thể chưa chốt. |
| POST        | `/auth/logout`                    | Đăng nhập            | Kết thúc/thu hồi phiên theo mô hình được chọn.                                  |
| POST        | `/auth/refresh`                   | Theo phiên           | Làm mới phiên nếu chọn mô hình access/refresh token; chưa chốt.                 |
| POST        | `/auth/password-reset-requests`   | Công khai            | Đề xuất: yêu cầu khôi phục; chính sách reset chưa chốt.                         |
| POST        | `/auth/password-resets`           | Theo token           | Đề xuất: đặt lại mật khẩu; thời hạn và cách thu hồi phiên chưa chốt.            |

Google và tài khoản mật khẩu trùng email **không tự động gộp**. Các API liên kết danh tính chỉ được bổ sung khi đã chốt quy trình xác minh quyền sở hữu.

## 3. Tài khoản và địa chỉ

| Phương thức | API đề xuất                 | Quyền      | Mục đích                                          |
| ----------- | --------------------------- | ---------- | ------------------------------------------------- |
| GET         | `/me`                       | Chủ sở hữu | Xem hồ sơ, trạng thái và quyền được phép trả về.  |
| PATCH       | `/me`                       | Chủ sở hữu | Cập nhật thông tin cá nhân được phép.             |
| GET         | `/me/addresses`             | Chủ sở hữu | Xem địa chỉ của mình.                             |
| POST        | `/me/addresses`             | Chủ sở hữu | Thêm địa chỉ.                                     |
| PATCH       | `/me/addresses/{addressId}` | Chủ sở hữu | Cập nhật địa chỉ thuộc tài khoản.                 |
| DELETE      | `/me/addresses/{addressId}` | Chủ sở hữu | Xóa địa chỉ theo chính sách lưu lịch sử đơn hàng. |

Đổi email, đổi mật khẩu, quản lý phiên/thiết bị và xóa tài khoản cần chốt yêu cầu và quy trình an toàn trước khi xác định thêm API.

## 4. Khám phá và danh mục chung

| Phương thức | API đề xuất                               | Quyền     | Mục đích                                                       |
| ----------- | ----------------------------------------- | --------- | -------------------------------------------------------------- |
| GET         | `/search`                                 | Công khai | Tìm kiếm tổng hợp; loại dữ liệu, bộ lọc và xếp hạng chưa chốt. |
| GET         | `/artists`                                | Công khai | Danh sách/tìm kiếm nghệ sĩ.                                    |
| GET         | `/artists/{artistId}`                     | Công khai | Chi tiết nghệ sĩ.                                              |
| GET         | `/artists/{artistId}/master-releases`     | Công khai | Nhóm phát hành liên quan nghệ sĩ.                              |
| GET         | `/artists/{artistId}/merchandise`         | Công khai | Merchandise liên quan nghệ sĩ.                                 |
| GET         | `/master-releases`                        | Công khai | Danh sách nhóm phát hành.                                      |
| GET         | `/master-releases/{masterId}`             | Công khai | Chi tiết master release.                                       |
| GET         | `/master-releases/{masterId}/releases`    | Công khai | Các phiên bản phát hành thuộc nhóm.                            |
| GET         | `/releases`                               | Công khai | Tìm/list release theo bộ lọc được chốt.                        |
| GET         | `/releases/{releaseId}`                   | Công khai | Chi tiết release, gồm các ảnh chung nếu có.                    |
| GET         | `/releases/{releaseId}/tracks`            | Công khai | Tracklist theo release.                                        |
| GET         | `/merchandise`                            | Công khai | Danh sách/tìm kiếm merchandise.                                |
| GET         | `/merchandise/{merchandiseId}`            | Công khai | Chi tiết merchandise.                                          |
| GET         | `/catalog-items/{catalogItemId}`          | Công khai | Mục danh mục đại diện release hoặc merchandise.                |
| GET         | `/catalog-items/{catalogItemId}/products` | Công khai | Các tin bán đủ điều kiện cho cùng mục danh mục.                |

Danh mục tồn tại độc lập với tin bán. Chưa giả định bài hát là thực thể độc lập, chưa cung cấp API lời bài hát, chưa mặc định có quyền sử dụng dữ liệu/hình ảnh Discogs.

## 5. Bộ sưu tập và wishlist

| Phương thức | API đề xuất                               | Quyền      | Mục đích                                                |
| ----------- | ----------------------------------------- | ---------- | ------------------------------------------------------- |
| GET         | `/me/collection-items`                    | Chủ sở hữu | Xem bộ sưu tập.                                         |
| POST        | `/me/collection-items`                    | Chủ sở hữu | Thêm catalog item hoặc mục tự nhập nếu được chấp thuận. |
| GET         | `/me/collection-items/{collectionItemId}` | Chủ sở hữu | Xem thông tin một vật phẩm của mình.                    |
| PATCH       | `/me/collection-items/{collectionItemId}` | Chủ sở hữu | Cập nhật thông tin và quyền riêng tư theo chính sách.   |
| DELETE      | `/me/collection-items/{collectionItemId}` | Chủ sở hữu | Xóa mục khỏi bộ sưu tập, không xóa catalog.             |
| GET         | `/me/wishlist-items`                      | Chủ sở hữu | Xem danh sách mong muốn.                                |
| POST        | `/me/wishlist-items`                      | Chủ sở hữu | Thêm mục mong muốn.                                     |
| DELETE      | `/me/wishlist-items/{wishlistItemId}`     | Chủ sở hữu | Xóa mục mong muốn.                                      |

Chia sẻ công khai, cập nhật wishlist, trùng mục và thông tin tự nhập cần thống nhất trước khi chốt endpoint/contract.

## 6. Đăng ký nghệ sĩ và người bán

| Phương thức | API đề xuất                               | Quyền      | Mục đích                                                      |
| ----------- | ----------------------------------------- | ---------- | ------------------------------------------------------------- |
| POST        | `/me/artist-applications`                 | Đăng nhập  | Nộp đăng ký nghệ sĩ.                                          |
| GET         | `/me/artist-applications`                 | Chủ sở hữu | Xem các đơn nghệ sĩ của mình.                                 |
| GET         | `/me/artist-applications/{applicationId}` | Chủ sở hữu | Xem chi tiết và phản hồi.                                     |
| POST        | `/me/seller-applications`                 | Đăng nhập  | Nộp đăng ký người bán độc lập.                                |
| GET         | `/me/seller-applications`                 | Chủ sở hữu | Xem các đơn người bán của mình.                               |
| GET         | `/me/seller-applications/{applicationId}` | Chủ sở hữu | Xem chi tiết và phản hồi.                                     |
| PATCH       | `/me/applications/{applicationId}`        | Chủ sở hữu | Đề xuất: bổ sung hồ sơ khi được yêu cầu, tùy quy trình duyệt. |

Một tài khoản có thể nộp hai loại; hồ sơ và quyết định xét duyệt độc lập. Đăng ký artist kèm seller có thể là một thao tác giao diện nhưng cách gửi hồ sơ và đảm bảo kết quả nhất quán cần thiết kế.

## 7. Quản lý nghệ sĩ và tác phẩm

| Phương thức | API đề xuất                                   | Quyền  | Mục đích                                                                               |
| ----------- | --------------------------------------------- | ------ | -------------------------------------------------------------------------------------- |
| GET         | `/artist-management/artists`                  | Artist | Danh sách hồ sơ nghệ sĩ được phép quản lý.                                             |
| PATCH       | `/artist-management/artists/{artistId}`       | Artist | Sửa hồ sơ trong phạm vi được cấp.                                                      |
| GET         | `/artist-management/artists/{artistId}/works` | Artist | Danh sách tác phẩm được phép quản lý.                                                  |
| PATCH       | `/artist-management/works/{workId}`           | Artist | Đề xuất: chỉnh sửa tác phẩm được cấp quyền; mô hình work và quy trình duyệt chưa chốt. |

Không giả định artist được quyền tạo hoặc chỉnh sửa trực tiếp mọi bản phát hành công khai. Quy trình cấp quyền, đề xuất chỉnh sửa và phê duyệt cần được quyết định.

## 8. Cửa hàng và tin bán

| Phương thức | API đề xuất                                         | Quyền     | Mục đích                                                          |
| ----------- | --------------------------------------------------- | --------- | ----------------------------------------------------------------- |
| GET         | `/stores`                                           | Công khai | Tìm/xem cửa hàng được công khai.                                  |
| GET         | `/stores/{storeId}`                                 | Công khai | Xem chi tiết cửa hàng.                                            |
| GET         | `/stores/{storeId}/products`                        | Công khai | Danh sách tin bán hợp lệ của cửa hàng.                            |
| GET         | `/products`                                         | Công khai | Tìm/list tin bán.                                                 |
| GET         | `/products/{productId}`                             | Công khai | Chi tiết listing, biến thể và ảnh công khai.                      |
| POST        | `/seller/stores`                                    | Seller    | Tạo cửa hàng nếu thỏa điều kiện; số cửa hàng/tài khoản chưa chốt. |
| GET         | `/seller/stores`                                    | Seller    | Danh sách cửa hàng được phép quản lý.                             |
| PATCH       | `/seller/stores/{storeId}`                          | Seller    | Cập nhật cửa hàng thuộc quyền.                                    |
| POST        | `/seller/stores/{storeId}/products`                 | Seller    | Tạo tin bán thuộc cửa hàng.                                       |
| GET         | `/seller/stores/{storeId}/products`                 | Seller    | Xem listing của cửa hàng, kể cả nháp nếu có quyền.                |
| PATCH       | `/seller/stores/{storeId}/products/{productId}`     | Seller    | Sửa mô tả/trạng thái theo quy trình được chốt.                    |
| POST        | `/seller/products/{productId}/variants`             | Seller    | Thêm biến thể.                                                    |
| PATCH       | `/seller/products/{productId}/variants/{variantId}` | Seller    | Cập nhật giá/tồn/thuộc tính biến thể theo quyền.                  |
| POST        | `/seller/products/{productId}/images`               | Seller    | Đăng ký ảnh listing sau upload theo quy trình storage được chọn.  |
| DELETE      | `/seller/products/{productId}/images/{imageId}`     | Seller    | Xóa ảnh listing theo quyền và chính sách lưu trữ.                 |

Luồng upload, sắp xếp ảnh, xóa/ẩn listing, kiểm duyệt và lịch sử tồn kho cần thiết kế tiếp. Ảnh sản phẩm là ảnh của tin bán, không thay thế bốn ảnh release.

## 9. Giỏ hàng, checkout và đơn mua

| Phương thức | API đề xuất                                      | Quyền      | Mục đích                                                                      |
| ----------- | ------------------------------------------------ | ---------- | ----------------------------------------------------------------------------- |
| GET         | `/me/cart`                                       | Chủ sở hữu | Xem giỏ hàng của người dùng.                                                  |
| POST        | `/me/cart/items`                                 | Chủ sở hữu | Thêm biến thể vào giỏ.                                                        |
| PATCH       | `/me/cart/items/{variantId}`                     | Chủ sở hữu | Cập nhật số lượng.                                                            |
| DELETE      | `/me/cart/items/{variantId}`                     | Chủ sở hữu | Xóa một mục khỏi giỏ.                                                         |
| POST        | `/checkout/preview`                              | Đăng nhập  | Đề xuất: kiểm tra giá, tồn và tạm tính trước xác nhận; quy tắc phí chưa chốt. |
| POST        | `/orders`                                        | Đăng nhập  | Tạo đơn sau khi xác nhận; cần chống trùng và kiểm soát tồn.                   |
| GET         | `/me/orders`                                     | Chủ sở hữu | Danh sách đơn mua của mình.                                                   |
| GET         | `/me/orders/{orderId}`                           | Chủ sở hữu | Chi tiết đơn mua của mình.                                                    |
| POST        | `/me/orders/{orderId}/cancellation-requests`     | Chủ sở hữu | Đề xuất: yêu cầu hủy; quy tắc và trạng thái chưa chốt.                        |
| GET         | `/seller/stores/{storeId}/orders`                | Seller     | Danh sách đơn con của cửa hàng.                                               |
| GET         | `/seller/stores/{storeId}/orders/{storeOrderId}` | Seller     | Chi tiết phần đơn thuộc cửa hàng.                                             |
| PATCH       | `/seller/stores/{storeId}/orders/{storeOrderId}` | Seller     | Cập nhật phần đơn theo chuyển trạng thái được chấp thuận.                     |

Chưa chốt loại đơn, giữ tồn, tách đơn, hủy hoặc giao vận. Không mặc định có API hoàn tiền/đổi trả hoặc triển khai thanh toán ngay.

## 10. Thanh toán và callback

| Phương thức | API đề xuất                          | Quyền        | Mục đích                                                               |
| ----------- | ------------------------------------ | ------------ | ---------------------------------------------------------------------- |
| POST        | `/orders/{orderId}/payment-attempts` | Chủ sở hữu   | Đề xuất: tạo yêu cầu thanh toán cho đơn đủ điều kiện.                  |
| GET         | `/orders/{orderId}/payments`         | Chủ sở hữu   | Xem trạng thái thanh toán được phép.                                   |
| POST        | `/webhooks/payments/{provider}`      | Nhà cung cấp | Nhận callback đã xác thực; xác minh chữ ký, nguồn và xử lý idempotent. |

Nhà cung cấp, phương thức thanh toán, chuyển trạng thái và xử lý callback chưa chốt. Tên endpoint và API liên quan sẽ thay đổi theo thiết kế tích hợp thực tế; thông báo từ frontend không tự chứng minh thanh toán thành công.

## 11. Đánh giá, báo cáo và thông báo

| Phương thức | API đề xuất                            | Quyền      | Mục đích                                                              |
| ----------- | -------------------------------------- | ---------- | --------------------------------------------------------------------- |
| GET         | `/releases/{releaseId}/ratings`        | Công khai  | Xem đánh giá release theo chính sách.                                 |
| PUT         | `/releases/{releaseId}/my-rating`      | Đăng nhập  | Tạo/cập nhật đánh giá release của chính mình, theo quy tắc được chốt. |
| GET         | `/products/{productId}/reviews`        | Công khai  | Xem đánh giá tin bán theo chính sách.                                 |
| POST        | `/me/order-items/{orderItemId}/review` | Chủ sở hữu | Đánh giá product gắn dòng hàng và điều kiện sau mua.                  |
| POST        | `/reports`                             | Đăng nhập  | Gửi báo cáo về tài nguyên được hỗ trợ.                                |
| GET         | `/me/notifications`                    | Chủ sở hữu | Xem thông báo của mình.                                               |
| PATCH       | `/me/notifications/{notificationId}`   | Chủ sở hữu | Đánh dấu đã đọc theo chính sách.                                      |

Release rating và product review là hai nghiệp vụ riêng; chưa chốt ảnh review. Chưa có API chat hoặc Socket.IO; realtime để xem xét khi có nhu cầu cụ thể.

## 12. API quản trị

| Phương thức | API đề xuất                                     | Quyền | Mục đích                                                               |
| ----------- | ----------------------------------------------- | ----- | ---------------------------------------------------------------------- |
| GET         | `/admin/applications`                           | Admin | Tìm/lọc hồ sơ artist và seller.                                        |
| GET         | `/admin/applications/{applicationId}`           | Admin | Xem hồ sơ và lịch sử phù hợp.                                          |
| POST        | `/admin/applications/{applicationId}/decisions` | Admin | Duyệt, từ chối hoặc yêu cầu bổ sung theo trạng thái hợp lệ.            |
| GET         | `/admin/users`                                  | Admin | Xem danh sách tài khoản theo quyền.                                    |
| PATCH       | `/admin/users/{userId}/status`                  | Admin | Thay đổi trạng thái theo chính sách và lưu vết.                        |
| POST        | `/admin/artists`                                | Admin | Tạo artist trong catalog.                                              |
| PATCH       | `/admin/artists/{artistId}`                     | Admin | Cập nhật artist.                                                       |
| POST        | `/admin/master-releases`                        | Admin | Tạo master release.                                                    |
| PATCH       | `/admin/master-releases/{masterId}`             | Admin | Cập nhật master release.                                               |
| POST        | `/admin/releases`                               | Admin | Tạo release.                                                           |
| PATCH       | `/admin/releases/{releaseId}`                   | Admin | Cập nhật release, bao gồm quy trình bốn ảnh được chốt.                 |
| PUT         | `/admin/releases/{releaseId}/tracks`            | Admin | Đề xuất: quản lý tracklist; quy tắc cập nhật và tránh ghi đè cần chốt. |
| POST        | `/admin/merchandise`                            | Admin | Tạo merchandise trong catalog.                                         |
| PATCH       | `/admin/merchandise/{merchandiseId}`            | Admin | Cập nhật merchandise.                                                  |
| GET         | `/admin/products`                               | Admin | Tìm và kiểm duyệt tin bán theo quyền.                                  |
| PATCH       | `/admin/products/{productId}/status`            | Admin | Xử lý trạng thái listing theo quy trình được xác nhận.                 |
| GET         | `/admin/orders`                                 | Admin | Tra cứu đơn theo quyền.                                                |
| GET         | `/admin/reports`                                | Admin | Xem báo cáo.                                                           |
| PATCH       | `/admin/reports/{reportId}`                     | Admin | Xử lý báo cáo và ghi nhận quyết định.                                  |

Các API xóa vĩnh viễn, gộp trùng catalog, quản lý vai trò chi tiết và nhật ký kiểm toán cần được làm rõ trước khi thiết kế.

## 13. Media, sức khỏe và hạ tầng

| Phương thức | API đề xuất  | Quyền           | Mục đích                                                                                                   |
| ----------- | ------------ | --------------- | ---------------------------------------------------------------------------------------------------------- |
| POST        | `/uploads`   | Theo tài nguyên | Đề xuất khái quát cho upload; hình thức upload trực tiếp/presigned phụ thuộc nhà cung cấp và phân quyền.   |
| GET         | `/health`    | Theo cấu hình   | Endpoint đã có, chỉ cho biết tiến trình.                                                                   |
| GET         | `/readiness` | Theo cấu hình   | Đề xuất tương lai: kiểm tra những phụ thuộc cần thiết; phạm vi, quyền truy cập và thời gian chờ chưa chốt. |

Không tạo API riêng cho Kafka hoặc Redis chỉ để chứng minh đã tích hợp. Kafka, Socket.IO và realtime để sau khi có nghiệp vụ cụ thể. Không đưa secret hoặc URL truy cập dài hạn vào frontend.

## 14. Quy ước thiết kế và bảo mật cần chốt

- Dùng HTTPS trong môi trường triển khai; kiểm tra dữ liệu đầu vào và quyền trên backend, không tin vào dữ liệu client.
- Danh sách nên xem xét phân trang, lọc, sắp xếp và định dạng lỗi thống nhất; chưa quyết định offset/cursor hay schema phản hồi.
- Trạng thái HTTP, DTO, response, version, giới hạn tốc độ và OpenAPI sẽ thiết kế theo từng luồng. Không tiết lộ thông tin tài khoản qua luồng xác thực/khôi phục.
- Mỗi thao tác seller/artist kiểm tra cả trạng thái duyệt và quyền đối với tài nguyên cụ thể; admin kiểm tra quyền chức năng và dữ liệu tương ứng.
- Khóa bí mật và token không đưa vào URL trả công khai hoặc log. Callback thanh toán và upload phải xác thực theo thiết kế được duyệt.
- Chống gửi lặp và đồng thời đối với tạo đơn, cập nhật tồn và callback; chưa giả định có outbox hoặc Kafka idempotency.

## 15. Thứ tự đề xuất tiếp theo

1. Xác nhận nghĩa của `author` trong tên nhánh và phạm vi mong muốn; tài liệu này dùng **auth** cho xác thực, **artist** cho nghệ sĩ.
2. Phân tích chi tiết nghiệp vụ auth và account: đăng ký, email, đăng nhập Google, phiên, cập nhật hồ sơ, xử lý trùng email và phân quyền.
3. Đối chiếu SQL/ERD với các yêu cầu đã chốt, rồi thiết kế Prisma model và migration thử nghiệm.
4. Viết API contract chi tiết, DTO, lỗi, test và triển khai theo từng lát cắt. Các API khác tiếp tục được tinh chỉnh khi từng phân hệ đến giai đoạn phát triển.
