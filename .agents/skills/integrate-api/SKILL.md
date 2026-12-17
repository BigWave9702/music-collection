---
name: integrate-api
description: Workflow for integrating a new REST API endpoint into any feature package in monorepo core-fe. Use this skill whenever connecting a new API endpoint, creating service functions, or connecting TanStack Query.
---

# API Integration Skill — Monorepo `core-fe`

Skill này hướng dẫn quy trình 6 bước chuẩn hóa tích hợp API backend vào dự án.

## Quy trình 6 Bước Tích hợp API

### 1. Định nghĩa Types (`src/types/<domain>.type.ts`)
Khai báo Interface cho Request Params, Payload, và Response DTO trong feature package.

### 2. Khai báo Endpoint (`packages/api-client/src/endpoints.ts`)
Thêm path URL mới vào hằng số `ENDPOINTS` dưới đúng phân hệ domain:
```typescript
export const ENDPOINTS = {
  DOMAIN_NAME: { LIST: "/domain/danh-sach", CREATE: "/domain/tao-moi" },
} as const;
```

### 3. Viết Service Function (`src/services/<domain>.service.ts`)
Dùng `nestjsClient` (auth, core business) hoặc `goClient` (reports, stats):
```typescript
import { nestjsClient, ENDPOINTS } from "@core/api-client";
import type { QueryFunctionContext } from "@tanstack/react-query";

export async function getDomainList(params: FilterParams, ctx?: QueryFunctionContext) {
  return nestjsClient.request(ENDPOINTS.DOMAIN_NAME.LIST, {
    method: "GET",
    params,
    signal: ctx?.signal, // Forward signal cho cancellation
  });
}
```

### 4. Khai báo Zod Schema (`src/validations/<domain>.schema.ts`)
Viết Zod validation schema cho dữ liệu Form (nếu có POST/PUT). Co-locate trong feature package.

### 5. Tích hợp Hook TanStack Query (`src/hooks/` hoặc component)
- Query: `useQuery({ queryKey: [...], queryFn: (ctx) => getDomainList(params, ctx) })`
- Mutation: `useMutation({ mutationFn: createDomain, onSuccess: () => queryClient.invalidateQueries(...) })`

### 6. Gắn vào UI Component & Phản hồi Người dùng
- Dùng `useTableParams()` từ `@core/ui` cho URL-driven table state.
- Thông báo lỗi/thành công bằng `toast.success()` hoặc `toast.fromError(error, "...")` từ `@core/ui`.
