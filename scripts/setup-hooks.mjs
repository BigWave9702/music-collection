import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

if (process.env.CI === 'true' || !existsSync('.git')) {
  console.log('Bỏ qua cài Git hooks: CI hoặc chưa có Git repository.');
} else {
  const result = spawnSync('pnpm', ['exec', 'husky'], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
