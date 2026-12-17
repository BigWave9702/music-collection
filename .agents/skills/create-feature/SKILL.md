---
name: create-feature
description: Workflow for creating a new business feature package or adding a new feature route/module in monorepo core-fe. Use this skill whenever creating a new feature or scaffolding feature code.
---

# Feature Development Skill — Monorepo `core-fe`

Skill này hướng dẫn chi tiết các bước tạo mới hoặc mở rộng 1 tính năng nghiệp vụ.

## 1. Xác định Package sở hữu
- Mỗi domain nghiệp vụ = 1 `packages/feature-<name>` (1 chủ sở hữu). Chưa có thì copy
  `packages/feature-example`, đổi `name` trong `package.json` thành `@core/feature-<name>`, thêm vào
  `FEATURE_PACKAGES` trong `eslint.config.mjs`.

## 2. Quy trình Thực hiện (5 Bước)

### Bước 1 — Chuẩn bị Cấu trúc Feature Package
Đảm bảo package sở hữu có đầy đủ 6 thư mục con (tham chiếu `packages/feature-example`):
- `src/components/`: Component UI địa phương của feature.
- `src/hooks/`: Custom React Hooks.
- `src/services/`: Service gọi API.
- `src/stores/`: Zustand store địa phương (nếu có).
- `src/types/`: Typescript Interfaces / Types.
- `src/validations/`: Zod validation schemas.
- `src/index.ts`: Barrel export duy nhất.

### Bước 2 — Viết UI & Business Logic trong Feature Package
- Đọc `docs/architecture/coding-conventions.md` để tuân thủ quy chuẩn.
- Dùng `useTableParams()` từ `@core/ui` nếu có phân trang/tìm kiếm bảng (URL-driven state `nuqs`).
- Dùng `toast.success()` / `toast.fromError()` từ `@core/ui` cho thông báo.

### Bước 3 — Tạo Route mỏng tại `apps/web`
- Đường dẫn: trang công khai `apps/web/src/app/(site)/<route>/page.tsx` (theo quy tắc SEO — ADR-007), trang quản trị `apps/web/src/app/(admin)/admin/<route>/page.tsx`
- **Chỉ import component từ `@core/feature-<name>` và render**, không viết business logic trực tiếp tại đây.

### Bước 4 — Kích hoạt Menu Navigation
- Cập nhật `apps/web/src/config/navigation.ts` (thêm item cho trang quản trị).

### Bước 5 — Chạy Pre-completion Checklist
Chạy và đảm bảo pass 100%:
1. `pnpm check:catalog`
2. `pnpm lint`
3. `pnpm typecheck`
4. `pnpm test`
5. `pnpm build`
