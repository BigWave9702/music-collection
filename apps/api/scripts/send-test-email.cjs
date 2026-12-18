/* eslint-disable @typescript-eslint/no-require-imports -- Standalone Node.js CLI. */
const { existsSync } = require('node:fs');
const { createSmtpTransport } = require('../dist/infrastructure/mail/smtp.config');

async function main() {
  const recipient = process.argv[2];
  if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
    throw new Error('Cung cấp một địa chỉ email nhận hợp lệ');
  }
  if (existsSync('.env')) process.loadEnvFile('.env');
  if (process.env.SMTP_ENABLED !== 'true') {
    throw new Error('SMTP_DISABLED');
  }
  const required = [
    'SMTP_HOST',
    'SMTP_PORT',
    'SMTP_SECURE',
    'SMTP_USER',
    'SMTP_PASSWORD',
    'SMTP_FROM',
  ];
  const missing = required.filter((name) => !process.env[name]?.trim());
  if (missing.length) {
    const error = new Error('SMTP_MISSING');
    error.missingFields = missing;
    throw error;
  }
  const transport = createSmtpTransport(process.env);
  try {
    await transport.verify();
    const result = await transport.sendMail({
      from: process.env.SMTP_FROM,
      to: recipient,
      subject: 'Music Collection - kiểm tra SMTP',
      text: 'Đây là email kiểm tra kết nối SMTP của Music Collection. Không có mã xác minh trong email này.',
    });
    if (!result.accepted.length || result.rejected.length)
      throw new Error('SMTP không chấp nhận người nhận');
    console.log('SMTP đã chấp nhận email kiểm tra. Hãy kiểm tra hộp thư đến và thư rác.');
  } finally {
    transport.close();
  }
}

main().catch((error) => {
  if (error.message === 'SMTP_DISABLED') {
    console.error('SMTP chưa bật. Đặt SMTP_ENABLED=true trong apps/api/.env.');
    process.exitCode = 1;
    return;
  }
  if (error.message === 'SMTP_MISSING') {
    console.error(`Thiếu cấu hình SMTP: ${error.missingFields.join(', ')}.`);
    process.exitCode = 1;
    return;
  }
  console.error(
    `Không gửi được email kiểm tra (${error.code ?? 'CONFIG_OR_SMTP_ERROR'}). Kiểm tra cấu hình SMTP, quyền tài khoản và kết nối mạng.`,
  );
  process.exitCode = 1;
});
