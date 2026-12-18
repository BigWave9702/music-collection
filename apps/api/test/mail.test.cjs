/* eslint-disable @typescript-eslint/no-require-imports -- Tests compiled CommonJS modules. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
require('reflect-metadata');
const { validateEnvironment } = require('../dist/common/config/environment');
const { createSmtpTransport } = require('../dist/infrastructure/mail/smtp.config');
const { MailService } = require('../dist/infrastructure/mail/mail.service');

test('SMTP settings are optional until explicitly enabled and do not disclose credentials', () => {
  const base = { DATABASE_URL: 'postgresql://localhost/test' };
  assert.doesNotThrow(() => validateEnvironment(base));
  assert.throws(
    () => validateEnvironment({ ...base, SMTP_ENABLED: 'true', SMTP_PASSWORD: 'example-secret' }),
    (err) => !err.message.includes('example-secret'),
  );
  assert.throws(() => createSmtpTransport({ SMTP_ENABLED: 'false' }), /disabled/);
});

test('verification email contains a six-digit string and handles SMTP rejection', async () => {
  const mail = new MailService();
  const previous = process.env.SMTP_FROM;
  process.env.SMTP_FROM = 'sender@example.invalid';
  let sent;
  mail.transport = {
    sendMail: async (message) => {
      sent = message;
      return { accepted: ['recipient'], rejected: [] };
    },
    close() {},
  };
  try {
    await mail.sendVerificationCode('recipient@example.invalid', '000007');
    assert.match(sent.text, /000007/);
    await assert.rejects(
      () => mail.sendVerificationCode('recipient@example.invalid', '1234'),
      /six digits/,
    );
    mail.transport.sendMail = async () => ({ accepted: [], rejected: ['recipient'] });
    await assert.rejects(
      () => mail.sendVerificationCode('recipient@example.invalid', '000007'),
      /did not accept/,
    );
  } finally {
    mail.onModuleDestroy();
    if (previous === undefined) delete process.env.SMTP_FROM;
    else process.env.SMTP_FROM = previous;
  }
});
