/* eslint-disable @typescript-eslint/no-require-imports -- Node test exercises the compiled service. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { scryptSync, createHash } = require('node:crypto');
require('reflect-metadata');
const { LoginService } = require('../dist/modules/auth/login.service');
const { LoginController } = require('../dist/modules/auth/login.controller');

function fakeDb() {
  const salt = 'ab'.repeat(16);
  const hash = `scrypt$${salt}$${scryptSync('correct password', salt, 64).toString('hex')}`;
  const user = {
    id: 'user-1',
    email: 'user@example.com',
    displayName: 'Example',
    status: 'ACTIVE',
    emailVerifiedAt: new Date(),
    identities: [{ provider: 'PASSWORD', passwordHash: hash }],
    roles: [{ roleCode: 'user' }],
  };
  const rows = [];
  return {
    rows,
    userDb: user,
    db: {
      user: {
        findUnique: async ({ where }) =>
          where.email === user.email || where.id === user.id ? user : null,
      },
      authSession: {
        create: async ({ data }) => {
          rows.push({ ...data, id: `session-${rows.length + 1}`, revokedAt: null, user });
        },
        findUnique: async ({ where }) =>
          rows.find((row) => row.refreshTokenHash === where.refreshTokenHash) ?? null,
        findMany: async ({ where }) =>
          rows.filter(
            (row) =>
              row.userId === where.userId &&
              (where.revokedAt !== null || !row.revokedAt) &&
              (!where.expiresAt || row.expiresAt > where.expiresAt.gt),
          ),
        updateMany: async ({ where, data }) => {
          let count = 0;
          for (const row of rows)
            if (
              (!where.id ||
                (typeof where.id === 'object' ? row.id !== where.id.not : row.id === where.id)) &&
              (!where.userId || row.userId === where.userId) &&
              (!where.refreshTokenHash || row.refreshTokenHash === where.refreshTokenHash) &&
              (!where.expiresAt || row.expiresAt > where.expiresAt.gt) &&
              !row.revokedAt
            ) {
              Object.assign(row, data);
              count++;
            }
          return { count };
        },
      },
    },
  };
}

test('login validates credentials and keeps only a hash of each session token', async () => {
  const { db, rows, userDb } = fakeDb();
  const service = new LoginService(db);
  await assert.rejects(service.login('user@example.com', 'wrong', false));
  await assert.rejects(service.login('missing@example.com', 'wrong', false));
  assert.equal(rows.length, 0);
  const result = await service.login(
    ' USER@example.com ',
    'correct password',
    true,
    'Test browser',
  );
  assert.equal(result.user.id, userDb.id);
  assert.equal(rows[0].refreshTokenHash, createHash('sha256').update(result.token).digest('hex'));
  assert.notEqual(rows[0].refreshTokenHash, result.token);
  assert.equal((await service.authenticate(result.token)).user.email, userDb.email);
  assert.equal((await service.sessions(result.token))[0].current, true);
  await service.logout(result.token);
  await assert.rejects(service.authenticate(result.token));
});

test('revoke other sessions preserves current session and other users sessions', async () => {
  const { db, rows, userDb } = fakeDb();
  const service = new LoginService(db);
  const current = await service.login(userDb.email, 'correct password', false);
  const other = await service.login(userDb.email, 'correct password', false);
  rows.push({
    id: 'different-user-session',
    userId: 'different-user',
    revokedAt: null,
    expiresAt: new Date(Date.now() + 10000),
  });
  assert.equal(await service.revokeOthers(current.token), 1);
  assert.equal(rows[0].revokedAt, null);
  assert.ok(rows[1].revokedAt);
  assert.equal(rows[2].revokedAt, null);
  await service.authenticate(current.token);
  await assert.rejects(service.authenticate(other.token));
  await assert.rejects(service.revokeOthers('invalid'));
});

test('password change verifies the current password, updates the hash and revokes only other sessions', async () => {
  const { db, rows, userDb } = fakeDb();
  const identity = userDb.identities[0];
  db.authIdentity = {
    findFirst: async () => ({ passwordHash: identity.passwordHash }),
    updateMany: async ({ where, data }) => {
      if (where.userId !== userDb.id || where.passwordHash !== identity.passwordHash)
        return { count: 0 };
      identity.passwordHash = data.passwordHash;
      return { count: 1 };
    },
  };
  db.$transaction = async (fn) => fn(db);
  const service = new LoginService(db);
  const current = await service.login(userDb.email, 'correct password', false);
  const other = await service.login(userDb.email, 'correct password', false);
  rows.push({ id: 'other-user', userId: 'other-user', revokedAt: null });
  await assert.rejects(service.changePassword(current.token, 'wrong', 'NewPassword1!'));
  await assert.rejects(
    service.changePassword(current.token, 'correct password', 'correct password'),
  );
  assert.equal(rows[1].revokedAt, null);
  await service.changePassword(current.token, 'correct password', 'NewPassword1!');
  await service.authenticate(current.token);
  await assert.rejects(service.authenticate(other.token));
  assert.equal(rows[2].revokedAt, null);
  await assert.rejects(service.login(userDb.email, 'correct password', false));
  await service.login(userDb.email, 'NewPassword1!', false);
  identity.passwordHash = null;
  await assert.rejects(service.changePassword(current.token, 'anything', 'NewPassword2!'));
});

test('session list includes expired and revoked sessions for the owner but excludes other users sessions', async () => {
  const { db, rows, userDb } = fakeDb();
  const service = new LoginService(db);
  const current = await service.login(userDb.email, 'correct password', false);
  const other = await service.login(userDb.email, 'correct password', false);
  rows.push({
    id: 'expired',
    userId: userDb.id,
    revokedAt: null,
    expiresAt: new Date(Date.now() - 10000),
  });
  rows.push({
    id: 'revoked',
    userId: userDb.id,
    revokedAt: new Date(),
    expiresAt: new Date(Date.now() + 10000),
  });
  rows.push({
    id: 'other-user',
    userId: 'different-user',
    revokedAt: null,
    expiresAt: new Date(Date.now() - 10000),
  });
  rows.push({
    id: 'revoked-and-expired',
    userId: userDb.id,
    revokedAt: new Date(),
    expiresAt: new Date(Date.now() - 10000),
  });
  const sessions = await service.sessions(current.token);
  assert.deepEqual(
    sessions.map((item) => item.status),
    ['current', 'active', 'expired', 'revoked', 'revoked'],
  );
  assert.equal(
    sessions.some((item) => item.id === 'other-user'),
    false,
  );
  await service.revoke(current.token, 'expired');
  assert.equal(rows[2].revokedAt, null);
  assert.equal(await service.revokeOthers(current.token), 1);
  assert.ok(rows[1].revokedAt);
  assert.equal(rows[2].revokedAt, null);
  await assert.rejects(service.authenticate(other.token));
});

test('rejects suspended and expired sessions and keeps session revocation scoped to owner', async () => {
  const { db, rows, userDb } = fakeDb();
  const service = new LoginService(db);
  userDb.status = 'SUSPENDED';
  await assert.rejects(service.login(userDb.email, 'correct password', false));
  userDb.status = 'ACTIVE';
  const result = await service.login(userDb.email, 'correct password', false);
  rows.push({
    id: 'other-session',
    userId: 'different-user',
    revokedAt: null,
    expiresAt: new Date(Date.now() + 10000),
  });
  await service.revoke(result.token, 'other-session');
  assert.equal(rows[1].revokedAt, null);
  rows[0].expiresAt = new Date(Date.now() - 1);
  await assert.rejects(service.authenticate(result.token));
});

test('login controller sets HTTP-only session cookie and rejects an untrusted origin', async () => {
  const { db } = fakeDb();
  const controller = new LoginController(new LoginService(db));
  process.env.CORS_ORIGINS = 'http://localhost:5173';
  const headers = {};
  const res = {
    cookie: (name, value, options) => {
      headers.cookie = { name, value, options };
    },
    setHeader: (key, value) => {
      headers[key] = value;
    },
  };
  const req = { headers: { origin: 'http://localhost:5173', 'user-agent': 'Browser' } };
  const result = await controller.login(
    { email: 'user@example.com', password: 'correct password', rememberMe: true },
    req,
    res,
  );
  assert.equal(result.user.email, 'user@example.com');
  assert.equal(headers.cookie.options.httpOnly, true);
  assert.ok(headers.cookie.options.expires instanceof Date);
  assert.equal(headers['Cache-Control'], 'no-store');
  assert.equal(Object.hasOwn(result, 'token'), false);
  await controller.login(
    { email: 'user@example.com', password: 'correct password', rememberMe: false },
    req,
    res,
  );
  assert.equal(headers.cookie.options.expires, undefined);
  await assert.rejects(
    controller.login(
      { email: 'user@example.com', password: 'correct password' },
      { headers: { origin: 'https://untrusted.example' } },
      res,
    ),
  );
  await assert.rejects(
    controller.login(
      { email: 'user@example.com', password: 'correct password' },
      { headers: {} },
      res,
    ),
  );
});
