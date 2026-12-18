/* eslint-disable @typescript-eslint/no-require-imports -- Node test loads the compiled CommonJS Nest application. */
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
require('reflect-metadata');

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test';
process.env.CORS_ORIGINS = 'http://localhost:5173';
process.env.SMTP_ENABLED = 'false';
const { validateEnvironment } = require('../dist/common/config/environment');
const { NestFactory } = require('@nestjs/core');
const { AppModule } = require('../dist/app.module');
const { setupApp } = require('../dist/setup-app');
let app;
after(async () => {
  if (app) await app.close();
});

test('environment rejects missing or malformed values without leaking credentials', () => {
  assert.throws(() => validateEnvironment({ DATABASE_URL: 'not-a-url' }), /DATABASE_URL/);
  assert.throws(
    () =>
      validateEnvironment({ DATABASE_URL: 'postgresql://user:secret@localhost/db', PORT: 'abc' }),
    (error) => !error.message.includes('secret'),
  );
  assert.throws(
    () =>
      validateEnvironment({ DATABASE_URL: 'postgresql://localhost/db', NODE_ENV: 'production' }),
    /CORS_ORIGINS/,
  );
});

test('HTTP foundation exposes health and Swagger, sets headers, CORS and safe errors', async () => {
  app = await NestFactory.create(AppModule, { logger: false, abortOnError: false });
  setupApp(app);
  await app.listen(0, '127.0.0.1');
  const base = await app.getUrl();
  const health = await fetch(`${base}/api/health`, {
    headers: { Origin: 'http://localhost:5173' },
  });
  assert.equal(health.status, 200);
  assert.equal((await health.json()).status, 'ok');
  assert.equal(health.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  assert.equal(health.headers.get('x-content-type-options'), 'nosniff');
  const blocked = await fetch(`${base}/api/health`, {
    headers: { Origin: 'http://example.invalid' },
  });
  assert.equal(blocked.headers.get('access-control-allow-origin'), null);
  assert.equal((await fetch(`${base}/api/docs-json`)).status, 200);
  const missing = await fetch(`${base}/api/missing?token=secret`);
  assert.equal(missing.status, 404);
  const body = await missing.json();
  assert.equal(body.statusCode, 404);
  assert.equal(JSON.stringify(body).includes('secret'), false);
  const responses = [];
  for (let i = 0; i < 125; i++) responses.push((await fetch(`${base}/api/health`)).status);
  assert.ok(responses.includes(429), 'rate limiting should reject excessive requests');
});
