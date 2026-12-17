# Music Collection: hướng dẫn cộng tác

Đọc `README.md` và `STRUCTURE.md`, sau đó kiểm tra mã nguồn thực tế trước khi thay đổi. Trình bày giải pháp rõ ràng để người dùng có thể học theo.

- Monorepo gồm Expo mobile, React + Vite web, NestJS API và contracts; backend là modular monolith.
- Phân biệt master release, release, merchandise, catalog item, product, variant và collection item. Release có thể tồn tại mà không có tin bán.
- Xét duyệt artist và seller độc lập; kiểm tra cả role và quyền đối với tài nguyên trong backend.
- Không thêm chat hoặc bảng ảnh review khi chưa thống nhất. Release có bốn trường ảnh cố định; product có thể có nhiều ảnh.
- SQL và ERD là tham khảo; Prisma chưa có model. Không chạy migration hoặc SQL lên dữ liệu thật khi chưa được yêu cầu và xác minh môi trường.
- Không sao chép secrets hoặc cấu hình triển khai của dự án khác. Không giả định quyền sử dụng dữ liệu Discogs hay lời bài hát.
- Redis/Kafka chưa có luồng nghiệp vụ, consumer hay outbox; thiết kế độ tin cậy trước khi áp dụng cho sự kiện quan trọng.
- Kiểm thử phù hợp, báo cáo giới hạn; không nhận các tính năng chưa triển khai là đã hoạt động.
