# Địa chỉ tài khoản

Mỗi tài khoản có thể lưu nhiều địa chỉ Việt Nam, cùng tên và số điện thoại người nhận. Địa chỉ đầu tiên là mặc định; người dùng có thể đổi mặc định, sửa hoặc xóa. Khi xóa địa chỉ mặc định, địa chỉ cũ nhất còn lại trở thành mặc định. Địa chỉ đã lưu trước migration được giữ lại và đặt làm mặc định. Danh mục hành chính lấy từ tinhthanhpho.com (CC BY 4.0), được backend lưu cache trong bộ nhớ 24 giờ.

## Thiết lập

1. Áp dụng migration bằng `pnpm --filter @music/api db:migrate` và chạy `pnpm --filter @music/api db:generate` nếu Prisma Client cần cập nhật.
2. Chạy API và web. Mở Hồ sơ tài khoản → Địa chỉ của bạn, chọn tỉnh, phường và nhập địa chỉ chi tiết.
3. Chọn vị trí trên bản đồ nếu muốn: bấm trên bản đồ hoặc kéo ghim. Kiểm tra vị trí khớp địa chỉ trước khi lưu.

Bản đồ dùng MapLibre GL JS (tải phiên bản cố định từ unpkg) và OpenFreeMap; trình duyệt cần kết nối đến `unpkg.com` và `tiles.openfreemap.org`. Không cần Google Maps API key. Bản đồ có ghi nguồn dữ liệu OpenStreetMap.

Để bật tìm địa chỉ, đăng ký VIETMAP Maps API và điền service key vào `VIETMAP_API_KEY` trong `apps/api/.env`, rồi khởi động lại API. Key chỉ dùng ở backend. Backend cần kết nối HTTPS đến `maps.vietmap.vn`. Autocomplete, Place v4 và Reverse v4 tiêu thụ transaction theo hạn mức VIETMAP; theo dõi hạn mức của tài khoản trước khi triển khai. Các endpoint tìm kiếm yêu cầu đăng nhập và giới hạn số lần gọi. Sau khi xác nhận điểm, Reverse v4 được gọi một lần để gợi ý địa chỉ chi tiết; người dùng cần kiểm tra lại địa chỉ, tỉnh và phường. Nếu không cấu hình key hoặc hết hạn mức, người dùng vẫn có thể chọn ghim và nhập địa chỉ thủ công.

Backend cung cấp `GET /api/profile/address-units/provinces`, `GET /api/profile/address-units/provinces/:code/wards`, `GET` và `POST /api/profile/me/addresses`, `PUT` và `DELETE /api/profile/me/addresses/:id`, cùng `PUT /api/profile/me/addresses/:id/default`. Các API cũ `/api/profile/me/address` tiếp tục thao tác trên địa chỉ mặc định. Tọa độ tiếp tục được lưu tối đa 29 ngày và xóa bởi tác vụ chạy trong API; địa chỉ nhập thủ công được giữ lại. Khi API ngừng hoạt động, việc dọn dữ liệu tiếp tục ở lần khởi động sau.

Quốc gia thuộc từng địa chỉ; hiện chỉ hỗ trợ Việt Nam (`VN`). Để giữ khả năng tương thích, `users.country` được đồng bộ với địa chỉ mặc định. API cập nhật hồ sơ không nhận trường này. Trang quản trị người dùng chỉ hiển thị quốc gia; việc sửa được thực hiện trong địa chỉ tài khoản. Danh sách này chưa kết nối với quy trình đặt hàng.
