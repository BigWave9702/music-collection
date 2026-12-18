# Component giao diện web

Các component xuất từ `src/components/ui/index.tsx`, sử dụng React và CSS Modules. Ví dụ `form-custom` và `orders-table` trong `/admin-preview/components/` minh họa cách sử dụng; dữ liệu trên các trang này là dữ liệu giả.

- `Button`: các biến thể `solid`, `outline`, `ghost`; màu qua `tone`; hỗ trợ thuộc tính button gốc.
- `Badge`: nhãn trạng thái với `tone` và `outline`.
- `Card`: khung nội dung với tiêu đề tùy chọn.
- `Input`, `Textarea`, `Select`: điều khiển form gốc, nhận props HTML tương ứng.
- `FormField`: nhãn, input, gợi ý/lỗi và liên kết truy cập bằng `aria-describedby`.
- `Checkbox`, `Radio`, `Switch`: điều khiển có nhãn, dùng được dạng controlled hoặc uncontrolled.
- `DataTable`: cột do trang cung cấp; lọc và sắp xếp trong bộ nhớ, phân trang phía client. Không tự gọi API, không có phân trang phía server, chọn dòng, lọc theo cột hay thao tác hàng; cần mở rộng khi có yêu cầu nghiệp vụ.

Các component hiện dùng màu tối cố định tương ứng giao diện xem thử. Chúng chưa tích hợp với Tailwind, shadcn/ui, chưa áp dụng toàn bộ cho các form đăng nhập/đăng ký và không chạy trực tiếp trên React Native. Mobile có thể dùng các giá trị thiết kế tại `packages/design-tokens` và cần component native riêng.

- `Breadcrumb`: nhận danh sách `{ label, href? }`, phần tử cuối là trang hiện tại. Ví dụ: `<Breadcrumb items={[{ label: 'Dashboard', href: '/admin-preview' }, { label: 'Orders' }]} />`.
