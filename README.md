# Music Collection Monorepo

## Nền tảng API

API xác thực định dạng cấu hình môi trường khi khởi động: `DATABASE_URL` bắt buộc; `PORT`, `NODE_ENV`, `CORS_ORIGINS` và `REDIS_URL` nếu có phải hợp lệ. Với production, cần đặt rõ `CORS_ORIGINS`; tuyệt đối không đưa credentials vào mã nguồn. Kiểm tra cú pháp không chứng minh dịch vụ đang kết nối.

Swagger tại `http://localhost:3001/api/docs` chỉ bật khi `NODE_ENV` khác `production`. API có security headers, phản hồi lỗi chuẩn hóa không lộ chi tiết ngoại lệ và log HTTP không ghi query string hay body. Giới hạn chung mặc định 120 yêu cầu/phút/IP dùng bộ nhớ tiến trình; điều chỉnh riêng cho đăng nhập, gửi lại email và khôi phục mật khẩu khi triển khai auth. Giới hạn này chưa được chia sẻ giữa nhiều instance và chưa đủ cho môi trường production nhiều replica. Không bật tin tưởng proxy nếu chưa cấu hình chính xác chuỗi proxy tin cậy.

Chạy `pnpm --filter @music/api test` để build và kiểm tra nền tảng API bằng Node test runner. Test dùng URL database giả và không thực hiện truy vấn database. Trước đó chạy `pnpm install` và `pnpm db:generate`. Không ghi nhận test auth là đã có khi chưa xây dựng tính năng.

## Quy ước và công cụ phát triển

Xem [STRUCTURE.md](STRUCTURE.md) để hiểu cấu trúc, [CLAUDE.md](CLAUDE.md) để biết định hướng cộng tác. Cấu hình ESLint, Prettier, TypeScript và các Git hook được thiết kế cho monorepo này; không sao chép cấu hình Next.js hay nghiệp vụ dự án mẫu.

- `pnpm lint`: kiểm tra ESLint; `pnpm lint:fix` tự sửa các lỗi có thể sửa.
- `pnpm typecheck`: kiểm tra TypeScript theo từng workspace.
- `pnpm format:check`: kiểm tra định dạng; `pnpm format` ghi lại file theo Prettier.
- `pnpm check:workspace`: kiểm tra sự hiện diện và cú pháp JSON của các package cơ bản, không thay thế kiểm thử ứng dụng.
- `pnpm test`: chạy các script test của workspace nếu có; hiện chưa có test nghiệp vụ.

Sau khi có Git repository, `pnpm install` chạy script `prepare` để thiết lập Husky. Nếu cài dependencies trước khi khởi tạo Git, chạy `pnpm exec husky` sau khi khởi tạo Git. Hook trước commit dùng lint-staged để lint/format các file được stage; hook commit-msg kiểm tra Conventional Commits, ví dụ `feat: add collection screen`. Hooks yêu cầu cài thành công dependencies. Script prepare bỏ qua cài hook trong CI hoặc khi chưa có Git repository.

Cấu hình mới chưa được xác nhận chạy thành công cho tới khi cài được dependencies và kiểm tra lint, typecheck và build. Không sao chép lockfile từ dự án khác; tạo lockfile bằng lần cài thành công rồi đưa vào Git.

Khung dự án độc lập dựa trên cách tổ chức pnpm workspaces/Turborepo của monorepo tham khảo. Gồm Expo (`apps/mobile`), Next.js App Router (`apps/web`) và NestJS (`apps/api`). Đây là **bộ khung**, chưa có đăng nhập, CRUD album, giỏ hàng, admin hay hệ thống thanh toán.

## Chuẩn bị

- Node.js 22.12+ thuộc nhánh 22, Corepack/pnpm 10.18.3; Android emulator hoặc điện thoại cho Expo. iOS local cần macOS; trên Windows có thể dùng thiết bị iOS/Expo Go hoặc dịch vụ build phù hợp.
- Docker Desktop khi chạy PostgreSQL, Redis hoặc Kafka tại máy. Redis/Kafka chỉ là cấu hình học tập, không dùng trực tiếp cho production.
- Nếu dùng Neon, lấy PostgreSQL connection string trong Neon Console; không đưa chuỗi thật lên Git hoặc frontend.

## Cài đặt

```sh
corepack enable
pnpm install
```

Sao chép `.env.example` thành `.env` trong `apps/api`, `apps/web` và `apps/mobile`, sau đó chỉnh giá trị phù hợp. File `.env` không commit. Chưa có lockfile do môi trường tạo dự án không cho truy cập registry; lần cài đầu sẽ sinh `pnpm-lock.yaml`, hãy commit sau khi kiểm tra.

## Khởi động local

```sh
docker compose up -d redis kafka
docker compose --profile local-db up -d postgres  # Chỉ khi dùng PostgreSQL local
pnpm dev:api
pnpm dev:web
pnpm dev:mobile
```

Chạy các lệnh dev trong terminal riêng. API `http://localhost:3001/api/health` chỉ kiểm tra tiến trình API, không xác nhận Redis, Kafka hay PostgreSQL. Web ở `http://localhost:5173`. Mobile: dùng Expo Go/dev build phù hợp SDK; khi dùng điện thoại thực, `localhost` là điện thoại: đặt `EXPO_PUBLIC_API_URL` theo IP LAN của máy chạy API. Android emulator có thể dùng `10.0.2.2`; iOS simulator có thể dùng localhost. Mobile hiện chỉ là màn hình mẫu, chưa gọi API.

## Neon, PostgreSQL và ERD

Đặt `DATABASE_URL` trong `apps/api/.env`: Neon dùng chuỗi TLS từ Neon Console; local dùng URL trong `.env.example`. `prisma/schema.prisma` hiện chưa có model; `pnpm db:generate` tạo client, còn `pnpm db:migrate` chỉ dùng sau khi thiết kế model/migration. Bản SQL trong `docs/database` là tài liệu dự thảo 33 bảng chưa được chạy thử, không tự động thực thi hay ghi đè dữ liệu. Trước khi áp dụng: rà quyền, schema, cách migration và thử trên database thử nghiệm. Không chạy nguyên SQL nhiều lần trên database đang có bảng.

## Redis, Kafka và Docker

Compose cung cấp Redis và Kafka KRaft một broker cho phát triển. NestJS có provider kết nối lazy và một Kafka producer, nhưng chưa có consumer, queue BullMQ, event nghiệp vụ, outbox, cache hay bảo đảm idempotency. Không tự động gửi sự kiện khi đặt hàng. Broker local `localhost:9092` dùng cho API chạy trên máy; nếu API chạy trong cùng mạng Compose cần `kafka:29092`, Redis `redis://redis:6379`. Kafka listener và kết nối cần kiểm tra theo mạng, host và nền tảng triển khai.

Dockerfiles dùng context thư mục gốc: `docker build -f apps/api/Dockerfile -t music-api .` hoặc `docker build -f apps/web/Dockerfile -t music-admin .`. Có thể chạy stack local `docker compose --profile app --profile local-db up --build`; web tại cổng 8080. Các Dockerfile chưa được kiểm thử trong môi trường hiện tại. Khi triển khai cloud hãy cấu hình biến môi trường, port, health/readiness, TLS, secrets và dịch vụ Redis/Kafka bên ngoài; không dùng mật khẩu local trong production. Web có thể triển khai lên Vercel bằng root directory `apps/web` và cấu hình `NEXT_PUBLIC_API_URL`; Các biến `NEXT_PUBLIC_` được đưa vào mã frontend khi build; không đặt thông tin bí mật trong các biến này.

## Lệnh kiểm tra

```sh
pnpm typecheck
pnpm build
pnpm test
```

`pnpm lint` hiện chạy kiểm tra TypeScript, chưa cấu hình ESLint; không coi là lint đầy đủ. Chưa có bộ test nghiệp vụ: `pnpm test` chưa chứng minh chức năng đã chạy. Cần bổ sung kiểm thử API, xác thực, phân quyền, migrate và giao dịch trước khi dùng thật. Hạ tầng Kafka/Redis và Docker chưa được kiểm thử end-to-end. Dự án không sao chép nghiệp vụ hoặc thông tin môi trường của ứng dụng tham khảo.
