---
name: create-ui-component
description: Workflow for creating, styling, or promoting a UI component in monorepo core-fe according to 3-tier component architecture and styling guidelines. Use this skill whenever writing or modifying UI components.
---

# UI Component Development Skill — Monorepo `core-fe`

Skill này hướng dẫn quy trình tạo và quản lý UI Component chuẩn kiến trúc 3-Tier và Design System.

## Các Quy tắc Cứng (`[HARD] Rules`)
1. **CẤM sửa đổi trực tiếp `packages/ui/src/ui/*.tsx`**: Tier 1 Primitives (Button, Dialog, Select...) sinh từ CLI phải giữ nguyên bản.
2. **CẤM dùng Tailwind class arbitrary `-[...]`**: Không dùng `w-[200px]`, `bg-[#123456]`. Bắt buộc dùng utility classes tiêu chuẩn hoặc Design Tokens / CSS variables trong `packages/ui/src/globals.css`.
3. **CẤM import api-client/seo/feature vào `packages/ui`**: Package UI hoàn toàn pure UI.

## Flow 3 Bước Chọn & Tái sử dụng Component

### Bước 1 — Kiểm tra Shared UI Tier 2
Tìm trong `packages/ui/src/common/` (`DataTable`, `FormField`, `PageHeader`, `FormSheet`, `ConfirmDialog`, `StatCard`...). Dùng ngay từ `@core/ui` nếu đã có.

### Bước 2 — Ghép Primitive trong Feature Package
Nếu chưa có ở Tier 2 và chỉ dùng cho 1 feature, ghép các Primitives từ `@core/ui` (`Button`, `Card`, `Input`, `Select`...) bên trong `packages/feature-*/src/components/`.

### Bước 3 — Promote Component dùng chung
Nếu Component được dùng ở ≥ 2 feature packages trở lên:
1. Chuyển component lên `packages/ui/src/common/<nhóm>/` (actions, data, forms, feedback, layout, overlay, navigation).
2. Export component tại `packages/ui/src/index.ts`.
3. Cập nhật tên component vào mục "Catalog nội bộ" trong `packages/ui/CLAUDE.md`.
