# Cấu trúc Music Collection

```text
apps/
  api/                 NestJS: modules nghiệp vụ, infrastructure và Prisma
  mobile/              Expo và Expo Router
  web/                 React + Vite, giao diện quản trị
packages/
  contracts/           Kiểu dữ liệu dùng chung, hiện có health response
docs/database/         ERD và SQL tham khảo, chưa áp dụng tự động
scripts/               Kiểm tra cấu trúc và thiết lập Git hooks
.husky/                Các hook commit
.claude/               Hướng dẫn cho Claude
```

API hiện có health controller và các provider Prisma, Redis, Kafka. Tính năng nghiệp vụ, model Prisma, consumer Kafka và outbox chưa triển khai. Không mặc định các thư mục hay file trong sơ đồ đã chứa chức năng hoàn chỉnh.

Backend dự kiến chia theo `src/modules`, dùng `src/common` cho phần chung nội bộ khi cần và `src/infrastructure` cho tích hợp kỹ thuật. Chưa tách mỗi module thành microservice. Tránh đưa nghiệp vụ backend vào packages dùng chung frontend.

`tsconfig.base.json` giữ cấu hình TypeScript chung tối thiểu; từng app giữ thiết lập module, môi trường và Expo cần thiết. `eslint.config.mjs` là cấu hình chung, còn typecheck chạy riêng cho từng workspace. `compose.yaml` và các Dockerfile phục vụ môi trường phát triển và cần được kiểm thử trước khi sử dụng.

Đọc `README.md` để cài đặt và chạy. Không chạy SQL tham khảo hay migration vào Neon hoặc database có dữ liệu thật khi chưa xác minh môi trường và được yêu cầu.
