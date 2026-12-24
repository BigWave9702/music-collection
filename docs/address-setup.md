# Địa chỉ tài khoản

Mỗi tài khoản có thể lưu một địa chỉ Việt Nam. Danh mục hành chính lấy từ tinhthanhpho.com (CC BY 4.0), được backend lưu cache trong bộ nhớ 24 giờ.

## Thiết lập

1. Áp dụng migration bằng `pnpm --filter @music/api db:migrate` và chạy `pnpm --filter @music/api db:generate` nếu Prisma Client cần cập nhật.
2. Chạy API và web. Mở Hồ sơ tài khoản → Địa chỉ của bạn, chọn tỉnh, phường và nhập địa chỉ chi tiết.
3. Chọn vị trí trên bản đồ nếu muốn: bấm trên bản đồ hoặc kéo ghim. Kiểm tra vị trí khớp địa chỉ trước khi lưu.

Bản đồ dùng MapLibre GL JS (tải phiên bản cố định từ unpkg) và OpenFreeMap; trình duyệt cần kết nối đến `unpkg.com` và `tiles.openfreemap.org`. Không cần Google Maps API key. Bản đồ có ghi nguồn dữ liệu OpenStreetMap.

Để bật tìm địa chỉ, đăng ký VIETMAP Maps API và điền service key vào `VIETMAP_API_KEY` trong `apps/api/.env`, rồi khởi động lại API. Key chỉ dùng ở backend. Backend cần kết nối HTTPS đến `maps.vietmap.vn`. Autocomplete và Place v4 tiêu thụ transaction theo hạn mức VIETMAP; theo dõi hạn mức của tài khoản trước khi triển khai. Các endpoint tìm kiếm yêu cầu đăng nhập và giới hạn số lần gọi. Nếu không cấu hình key hoặc hết hạn mức, người dùng vẫn có thể nhập địa chỉ và chọn ghim thủ công. Kéo ghim không tự tra ngược địa chỉ; cần tự kiểm tra tỉnh/phường và địa chỉ đã nhập.

Backend cung cấp `GET /api/profile/address-units/provinces`, `GET /api/profile/address-units/provinces/:code/wards` và `GET`, `PUT`, `DELETE /api/profile/me/address`. Tọa độ tiếp tục được lưu tối đa 29 ngày và xóa bởi tác vụ chạy trong API; địa chỉ nhập thủ công được giữ lại. Khi API ngừng hoạt động, việc dọn dữ liệu tiếp tục ở lần khởi động sau.

Quốc gia được đọc và chỉnh sửa qua API địa chỉ. `PUT /api/profile/me/address` yêu cầu `country` là mã hai chữ cái viết hoa; `GET` trả `country` cả trong `address` và ở cấp ngoài để bảo toàn thông tin tài khoản chưa tạo địa chỉ. Để giữ dữ liệu cũ, trường này vẫn được lưu ở `users.country`, còn địa chỉ nằm ở `user_addresses`; khi lưu hoặc xóa, hai phần được cập nhật trong cùng giao dịch. API cập nhật hồ sơ không nhận trường này. Trang quản trị người dùng chỉ hiển thị quốc gia; việc sửa được thực hiện trong địa chỉ tài khoản.
