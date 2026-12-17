# Database ứng dụng sưu tầm âm nhạc — bản bốn ảnh release

Tài liệu áp dụng cho `Database_Am_Nhac_Anh_Release.sql` và `ERD_Am_Nhac_Anh_Release.drawio`. Đây là bản đề xuất dựa trên ERD 33 bảng trước đó, không tạo thêm bảng ảnh. SQL tạo database schema mới trên PostgreSQL; không chạy nguyên file để thay đổi database đã có dữ liệu.

## Quy định ảnh release

| Cột trong releases    | Ý nghĩa                       | Bắt buộc |
| --------------------- | ----------------------------- | -------- |
| front_cover_image_key | Ảnh bìa trước                 | Không    |
| back_cover_image_key  | Ảnh bìa sau                   | Không    |
| disc_image_key        | Ảnh đĩa CD hoặc vinyl         | Không    |
| overview_image_key    | Ảnh tổng quan tất cả vật phẩm | Không    |

Mỗi cột chứa một text key hoặc mã tài nguyên theo storage provider do dự án lựa chọn. NULL biểu thị chưa có ảnh; mỗi loại tối đa một ảnh. Provider và cách xây dựng URL xem ảnh chưa được chọn. Không lưu token hoặc presigned URL có thời hạn như định danh lâu dài. Backend chịu trách nhiệm xác thực upload, loại file, dung lượng, quyền xem và chính sách xóa file; database không tự xử lý các bước đó. Ảnh catalog dùng công khai phải có quyền sử dụng phù hợp.

## Ảnh sản phẩm và đánh giá

`product_images` là bảng đã có, cho phép nhiều ảnh theo từng tin bán `products`; `sort_order` quy định thứ tự. Bảng hiện lưu trường `url` (text), chưa đổi thành object_key và chưa tự đảm bảo cơ chế quản lý ảnh riêng tư. Hai người bán có thể đăng ảnh riêng dù cùng một release.

`product_reviews` và `release_ratings` giữ nguyên, chưa có trường ảnh hoặc bảng ảnh: bạn chưa xác định cách hỗ trợ ảnh đánh giá. Ảnh đại diện master và ảnh merchandise trong catalog cũng chưa được bổ sung; hình ảnh sản phẩm tin bán vẫn có `product_images`.

## Các nhóm bảng và chức năng

| Nhóm                    | Bảng                                                                                                                         |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Tài khoản và phân quyền | users, auth_identities, auth_tokens, roles, user_roles, applications, addresses                                              |
| Nghệ sĩ và âm nhạc      | artists, artist_managers, master_releases, master_artists, releases, release_tracks, release_artists, labels, release_labels |
| Danh mục và sưu tầm     | merchandise, catalog_items, collection_items, wishlist_items, release_ratings                                                |
| Cửa hàng và sản phẩm    | stores, products, product_variants, product_images, cart_items                                                               |
| Đơn hàng                | orders, store_orders, order_items, payments, product_reviews                                                                 |
| Tương tác               | notifications, reports                                                                                                       |

Một master có nhiều release; release có danh sách bài riêng. Một catalog_item đại diện chính xác một release hoặc merchandise. Collection/wishlist và product có thể không tham chiếu catalog_item để hỗ trợ mục tự nhập. Tin bán thuộc cửa hàng; product_variants lưu giá và tồn. Đơn cha có nhiều đơn con theo cửa hàng. Xác thực email/Google và xét duyệt artist/seller phải được backend thực hiện; tự có bảng không có nghĩa chức năng đã hoạt động.

## Phạm vi hiện tại

Chưa có bảng chat theo yêu cầu của bạn. Ngoài ra schema chưa bao gồm upload review, voucher, theo dõi, push device token, outbox Kafka, giao vận, trả hàng, hoàn tiền và đối soát; những chức năng này phải thiết kế thêm khi bạn xác nhận. Redis không yêu cầu tạo bảng riêng. SRS trước có phạm vi rộng hơn schema này và cần được đồng bộ khi chốt yêu cầu.

## Chạy SQL và lưu ý

Trên PostgreSQL 15+ với database rỗng và quyền tạo pgcrypto: `psql -v ON_ERROR_STOP=1 -d ten_database -f Database_Am_Nhac_Anh_Release.sql`. File có `BEGIN`/`COMMIT`, không cài đặt PostgreSQL hay NestJS. Không công bố quyền, mật khẩu, token hoặc URL upload dài hạn trong app.

Backend cần kiểm tra user được quản lý nghệ sĩ/cửa hàng, đảm bảo người khác không đọc bộ sưu tập riêng, kiểm tra giao dịch tồn kho và phân quyền đơn hàng. Schema chưa áp dụng RLS hay tự đảm bảo mọi ràng buộc liên bảng và sự kiện thanh toán. Sơ đồ đã được kiểm tra tĩnh số bảng, khóa ngoại và tọa độ đường nối, chưa kiểm tra trực tiếp trong draw.io; PostgreSQL chưa được kiểm thử thực thi trong bản này.

Nếu đã có database cũ thực sự và muốn áp dụng thay đổi, tham khảo file `Migration_Them_Anh_Release.sql` và sao lưu, kiểm tra trạng thái trước khi chạy; không chạy file khởi tạo mới chồng lên database cũ. Bản cũ trước đây cũng chưa được xác nhận đã triển khai.
