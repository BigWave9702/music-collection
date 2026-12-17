---
name: pre-commit-check
description: Workflow for running verification, linting, typechecking, catalog sync, and build checks before committing or opening a PR in monorepo core-fe. Use this skill before completing any task or PR.
---

# Pre-Commit & Verification Skill — Monorepo `core-fe`

Skill này hướng dẫn quy trình 6 bước tự động kiểm tra chất lượng code trước khi mở Pull Request hoặc báo hoàn thành task.

## Lệnh Kiểm tra 6 Bước Bắt buộc

Hãy chạy 100% các lệnh sau từ thư mục gốc của monorepo:

### 1. Đồng bộ Catalog
```bash
pnpm check:catalog
```
*Nếu lỗi*: Mở `packages/<package>/CLAUDE.md` và thêm tên export từ `src/index.ts` vào mục "Catalog nội bộ".

### 2. Kiểm tra TypeScript
```bash
pnpm typecheck
```
*Đảm bảo*: 0 lỗi TypeScript toàn workspace.

### 3. Kiểm tra ESLint & Ranh giới Import (Boundaries)
```bash
pnpm lint
```
*Đảm bảo*: 0 lỗi ESLint & 0 lỗi import chéo giữa các feature packages.

### 4. Kiểm tra Unit Tests
```bash
pnpm test
```
*Đảm bảo*: Tất cả test suites đều pass.

### 5. Kiểm tra Build Production
```bash
pnpm build
```
*Đảm bảo*: Turborepo build thành công 100% các packages và app `web`.
