/* eslint-disable @typescript-eslint/no-require-imports -- Node test exercises the compiled service. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
require('reflect-metadata');
const { RegistrationService } = require('../dist/modules/auth/registration.service');

function fixtures() {
  const hashes = new Map();
  const limits = new Map();
  const users = [];
  let sent;
  const client = {
    hset: async (key, value) => hashes.set(key, { ...value }),
    expire: async () => 1,
    del: async (key) => hashes.delete(key),
    eval: async (script, _keys, key, ...args) => {
      if (script.includes("redis.call('INCR',KEYS[1])")) {
        const value = (limits.get(key) ?? 0) + 1;
        limits.set(key, value);
        return value;
      }
      const data = hashes.get(key);
      if (script.includes("redis.call('HDEL'")) {
        if (data?.verifyingClaim === args[0]) {
          delete data.verifyingClaim;
          delete data.verifyingUntil;
        }
        return 1;
      }
      if (script.includes("redis.call('DEL'")) {
        if (data?.verifyingClaim === args[0]) hashes.delete(key);
        return 1;
      }
      if (
        !data ||
        data.expiresAt <= args[0] ||
        (data.verifyingUntil ?? 0) > args[0] ||
        data.attempts >= 3
      )
        return null;
      if (data.codeMac !== args[1]) {
        data.attempts++;
        return null;
      }
      data.verifyingClaim = args[2];
      data.verifyingUntil = args[3];
      return [data.email, data.displayName, data.passwordHash];
    },
  };
  let fail = false;
  const db = {
    user: {
      findUnique: async ({ where }) => users.find((user) => user.email === where.email) ?? null,
    },
    $transaction: async (callback) => {
      if (fail) throw new Error('database unavailable');
      await callback({
        role: { upsert: async () => ({}) },
        user: { create: async ({ data }) => users.push(data) },
      });
    },
  };
  const mail = {
    sendVerificationCode: async (email, otp) => {
      sent = { email, otp };
    },
  };
  return {
    service: new RegistrationService(db, { getClient: () => client }, mail),
    users,
    sent: () => sent,
    fail: (value) => {
      fail = value;
    },
  };
}

test('registration sends a six-digit code and creates a verified user only after verification', async () => {
  const f = fixtures();
  const result = await f.service.register({
    email: ' TEST@example.com ',
    displayName: 'Example',
    password: 'Password1!',
  });
  assert.match(f.sent().otp, /^\d{6}$/);
  assert.equal(result.expiresAt - result.resendAvailableAt, 120000);
  assert.equal(f.users.length, 0);
  await assert.rejects(
    f.service.verify(result.registrationSecret, f.sent().otp === '000000' ? '000001' : '000000'),
  );
  await f.service.verify(result.registrationSecret, f.sent().otp);
  assert.equal(f.users[0].email, 'test@example.com');
  assert.match(f.users[0].identities.create.passwordHash, /^scrypt\$/);
  await assert.rejects(f.service.verify(result.registrationSecret, f.sent().otp));
});

test('a database failure does not consume a valid registration code', async () => {
  const f = fixtures();
  const result = await f.service.register({
    email: 'retry@example.com',
    displayName: 'Example',
    password: 'Password1!',
  });
  f.fail(true);
  await assert.rejects(f.service.verify(result.registrationSecret, f.sent().otp));
  f.fail(false);
  await f.service.verify(result.registrationSecret, f.sent().otp);
  assert.equal(f.users.length, 1);
});
