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
const { RegistrationService } = require('../dist/modules/auth/registration.service');
const { LoginService } = require('../dist/modules/auth/login.service');
const { ProfileService } = require('../dist/modules/profile/profile.service');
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
  const swagger = await fetch(`${base}/api/docs-json`);
  assert.equal(swagger.status, 200);
  const documentation = await swagger.json();
  for (const [path, method] of [
    ['/api/auth/register', 'post'],
    ['/api/auth/email-verification', 'post'],
    ['/api/auth/email-verification/resend', 'post'],
    ['/api/auth/login', 'post'],
    ['/api/auth/logout', 'post'],
    ['/api/auth/me', 'get'],
    ['/api/auth/sessions', 'get'],
    ['/api/auth/sessions/{id}', 'delete'],
    ['/api/auth/forgot-password', 'post'],
    ['/api/auth/reset-password', 'post'],
  ]) {
    assert.deepEqual(documentation.paths[path][method].tags, ['Authentication']);
  }
  for (const password of [' Abcd1!xy', 'Abcd 1!xy', 'Abcd1!xy ']) {
    const response = await fetch(`${base}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: 'a'.repeat(64), password }),
    });
    assert.equal(response.status, 400);
  }
  const missing = await fetch(`${base}/api/missing?token=secret`);
  assert.equal(missing.status, 404);
  const body = await missing.json();
  assert.equal(body.statusCode, 404);
  assert.equal(JSON.stringify(body).includes('secret'), false);
  // Exercise the real validation pipe without connecting to the database or mail server.
  app.get(RegistrationService).register = async () => ({ accepted: true });
  const register = (password) =>
    fetch(`${base}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ displayName: 'Example', email: 'user@example.com', password }),
    });
  for (const password of [
    'Ab1!xyz',
    'Ab1!abcdefghijkl',
    'abcdefgh1!',
    'ABCDEFGH1!',
    'Abcdefgh!',
    'Abcdefg1',
    'Abcdef1é',
    'Abc def1!',
  ]) {
    assert.equal((await register(password)).status, 400, `invalid password accepted: ${password}`);
  }
  assert.equal((await register('Abcdef1!')).status, 201);
  assert.equal((await register('Abcdefghijk12!Z')).status, 201);
  app.get(LoginService).authenticate = async (token) => {
    if (token !== 'session') throw new Error('bad token');
    return { user: { id: 'test-user' } };
  };
  let savedPreference;
  app.get(ProfileService).updateNotifications = async (id, body) => {
    savedPreference = { id, body };
    return { preferences: body };
  };
  const preferenceRequest = (body, origin = 'http://localhost:5173') =>
    fetch(`${base}/api/profile/me/notification-preferences`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Origin: origin,
        Cookie: 'mcollection_session=session',
      },
      body: JSON.stringify(body),
    });
  assert.equal((await preferenceRequest({ emailOnFollow: true })).status, 200);
  assert.equal(savedPreference.id, 'test-user');
  assert.equal(savedPreference.body.emailOnFollow, true);
  assert.equal((await preferenceRequest({ emailOnFollow: null })).status, 400);
  assert.equal((await preferenceRequest({ emailOnFollow: 'true' })).status, 400);
  assert.equal((await preferenceRequest({ emailOnFollow: true, userId: 'another' })).status, 400);
  assert.equal(
    (await preferenceRequest({ emailOnFollow: true }, 'http://bad.invalid')).status,
    403,
  );
  const responses = [];
  for (let i = 0; i < 125; i++) responses.push((await fetch(`${base}/api/health`)).status);
  assert.ok(responses.includes(429), 'rate limiting should reject excessive requests');
});
