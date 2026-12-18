# Design tokens

`index.ts` chứa các giá trị thiết kế không phụ thuộc nền tảng: màu, khoảng cách và bo góc. Các số dùng làm CSS pixel trên web và đơn vị layout của React Native. Web admin-preview ánh xạ các giá trị này sang CSS custom properties; mobile có thể import cùng module và dùng trong `StyleSheet.create`.

```ts
import { designTokens } from '../../../packages/design-tokens'; // Điều chỉnh đường dẫn theo vị trí file.

const card = { backgroundColor: designTokens.colors.surface, padding: designTokens.spacing.md };
```

Component web và CSS Modules sử dụng DOM/CSS nên không chạy trực tiếp trong React Native. Mobile cần component và style riêng; tokens là phần dùng chung. Đây là bảng màu của bản xem thử admin, chưa áp dụng vào toàn bộ ứng dụng hay giao diện mobile.
