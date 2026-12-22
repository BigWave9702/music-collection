/* eslint-disable @typescript-eslint/no-require-imports -- Tests compiled service. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { scryptSync } = require('node:crypto');
require('reflect-metadata');
const { PasswordRecoveryService } = require('../dist/modules/auth/password-recovery.service');

function fixture() {
  const values = new Map();
  let sent;
  let storedHash;
  let revoked = 0;
  const user = {
    id: 'user-1',
    status: 'ACTIVE',
    emailVerifiedAt: new Date(),
    identities: [{ provider: 'PASSWORD' }],
  };
  const client = {
    set: async (key, value, _ex, _ttl, nx) => {
      if (nx && values.has(key)) return null;
      values.set(key, value);
      return 'OK';
    },
    get: async (key) => values.get(key) ?? null,
    multi() {
      const commands = [];
      return {
        set(key, value) {
          commands.push([key, value]);
          return this;
        },
        async exec() {
          for (const [key, value] of commands) values.set(key, value);
          return [];
        },
      };
    },
    eval: async (_script, _count, first, second, firstValue, secondValue) => {
      if (values.get(first) !== firstValue || values.get(second) !== secondValue) return 0;
      values.delete(first);
      values.delete(second);
      return 1;
    },
  };
  const db = {
    user: { findUnique: async ({ where }) => (where.email === 'user@example.com' ? user : null) },
    $transaction: async (callback) =>
      callback({
        user: { findUnique: async () => user },
        authIdentity: {
          updateMany: async ({ data }) => {
            storedHash = data.passwordHash;
            return { count: 1 };
          },
        },
        authSession: {
          updateMany: async () => {
            revoked++;
            return { count: 1 };
          },
        },
      }),
  };
  const service = new PasswordRecoveryService(
    db,
    { getClient: () => client },
    {
      sendPasswordResetLink: async (email, url) => {
        sent = { email, url };
      },
    },
  );
  return {
    service,
    values,
    sent: () => sent,
    storedHash: () => storedHash,
    revoked: () => revoked,
  };
}

test('reset link is single-use, updates password and revokes existing sessions', async () => {
  const f = fixture();
  await f.service.request(' USER@example.com ');
  const token = new URL(f.sent().url).hash.slice('#token='.length);
  assert.match(token, /^[a-f0-9]{64}$/);
  assert.equal([...f.values.values()].includes(token), false);
  await f.service.reset(token, 'Password1!');
  const [algorithm, salt, hash] = f.storedHash().split('$');
  assert.equal(algorithm, 'scrypt');
  assert.equal(scryptSync('Password1!', salt, 64).toString('hex'), hash);
  assert.equal(f.revoked(), 1);
  await assert.rejects(f.service.reset(token, 'Password2!'));
});

test('missing account gets the same response and expired or invalid links are rejected', async () => {
  const known = fixture();
  const unknown = fixture();
  assert.deepEqual(
    await known.service.request('user@example.com'),
    await unknown.service.request('missing@example.com'),
  );
  assert.equal(unknown.sent(), undefined);
  const token = new URL(known.sent().url).hash.slice('#token='.length);
  known.values.clear();
  await assert.rejects(known.service.reset(token, 'Password1!'));
  assert.equal(known.revoked(), 0);
});
