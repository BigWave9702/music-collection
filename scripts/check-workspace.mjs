import { existsSync, readFileSync } from 'node:fs';

const required = [
  'apps/api/package.json',
  'apps/web/package.json',
  'apps/mobile/package.json',
  'packages/contracts/package.json',
  'pnpm-workspace.yaml',
  'turbo.json',
];
const missing = required.filter((path) => !existsSync(path));
for (const path of required.filter((item) => item.endsWith('.json') && existsSync(item)))
  JSON.parse(readFileSync(path, 'utf8'));
if (missing.length) {
  console.error(`Thiếu file workspace: ${missing.join(', ')}`);
  process.exitCode = 1;
} else console.log('Các file workspace cơ bản đã tồn tại và package.json hợp lệ.');
