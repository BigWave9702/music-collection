/* eslint-disable @typescript-eslint/no-require-imports -- Tests compiled service. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
require('reflect-metadata');
const { GoogleAuthService } = require('../dist/modules/auth/google-auth.service');

test('Google OAuth uses one-time state and PKCE, and links a verified Gmail to the existing user', async () => {
  const previous = { ...process.env };
  const originalFetch = global.fetch;
  process.env.GOOGLE_AUTH_ENABLED = 'true';
  process.env.GOOGLE_CLIENT_ID = 'client';
  process.env.GOOGLE_CLIENT_SECRET = 'secret';
  process.env.GOOGLE_REDIRECT_URI = 'http://localhost:3001/api/auth/google/callback';
  const values = new Map();
  let tokenBody,
    link,
    createdUser = false;
  const redis = {
    getClient: () => ({
      set: async (key, value) => values.set(key, value),
      getdel: async (key) => {
        const value = values.get(key);
        values.delete(key);
        return value;
      },
    }),
  };
  const db = {
    authIdentity: {
      findUnique: async () => null,
      create: async ({ data }) => {
        link = data;
      },
    },
    user: {
      findUnique: async () => ({
        id: 'existing',
        status: 'ACTIVE',
        emailVerifiedAt: new Date(),
        identities: [{ provider: 'PASSWORD' }],
      }),
    },
    $transaction: async () => {
      createdUser = true;
    },
  };
  const service = new GoogleAuthService(db, redis, {
    createSession: async (id, remember) => ({ id, remember }),
  });
  global.fetch = async (url, options) =>
    url.includes('/token')
      ? ((tokenBody = options.body),
        { ok: true, json: async () => ({ access_token: 'access', token_type: 'Bearer' }) })
      : {
          ok: true,
          json: async () => ({ sub: 'google-id', email: 'test@gmail.com', email_verified: true }),
        };
  try {
    const start = await service.start();
    const auth = new URL(start.url);
    assert.equal(auth.searchParams.get('code_challenge_method'), 'S256');
    await assert.rejects(service.finish(start.state, 'a'.repeat(64), 'code'));
    const session = await service.finish(start.state, start.state, 'code');
    assert.equal(
      createHash('sha256').update(tokenBody.get('code_verifier')).digest('base64url'),
      auth.searchParams.get('code_challenge'),
    );
    assert.deepEqual(session, { id: 'existing', remember: false });
    assert.equal(link.userId, 'existing');
    assert.equal(link.providerSubject, 'google-id');
    assert.equal(createdUser, false);
    await assert.rejects(service.finish(start.state, start.state, 'code'));
  } finally {
    global.fetch = originalFetch;
    for (const key of [
      'GOOGLE_AUTH_ENABLED',
      'GOOGLE_CLIENT_ID',
      'GOOGLE_CLIENT_SECRET',
      'GOOGLE_REDIRECT_URI',
    ]) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
});

test('Google sign-in rejects unverified email and does not link non-Gmail existing accounts', async () => {
  const previous = process.env.GOOGLE_AUTH_ENABLED;
  const originalFetch = global.fetch;
  process.env.GOOGLE_AUTH_ENABLED = 'true';
  const redis = { getClient: () => ({ getdel: async () => 'verifier' }) };
  let linked = false;
  let emailVerified = false;
  const db = {
    authIdentity: {
      findUnique: async () => null,
      create: async () => {
        linked = true;
      },
    },
    user: {
      findUnique: async () => ({
        id: 'u',
        status: 'ACTIVE',
        emailVerifiedAt: new Date(),
        identities: [],
      }),
    },
  };
  const service = new GoogleAuthService(db, redis, {});
  global.fetch = async (url) =>
    url.includes('/token')
      ? { ok: true, json: async () => ({ access_token: 'access', token_type: 'Bearer' }) }
      : {
          ok: true,
          json: async () => ({
            sub: 's',
            email: 'user@example.com',
            email_verified: emailVerified,
          }),
        };
  try {
    await assert.rejects(service.finish('a'.repeat(64), 'a'.repeat(64), 'code'));
    emailVerified = true;
    await assert.rejects(service.finish('a'.repeat(64), 'a'.repeat(64), 'code'));
    assert.equal(linked, false);
  } finally {
    global.fetch = originalFetch;
    if (previous === undefined) delete process.env.GOOGLE_AUTH_ENABLED;
    else process.env.GOOGLE_AUTH_ENABLED = previous;
  }
});

test('Google sign-in creates a user when no account exists', async () => {
  const previous = process.env.GOOGLE_AUTH_ENABLED;
  const originalFetch = global.fetch;
  process.env.GOOGLE_AUTH_ENABLED = 'true';
  let created;
  const db = {
    authIdentity: { findUnique: async () => null },
    user: { findUnique: async () => null },
    $transaction: async (callback) =>
      callback({
        role: { upsert: async () => ({}) },
        user: {
          create: async ({ data }) => {
            created = data;
            return { id: 'new-user' };
          },
        },
      }),
  };
  const redis = { getClient: () => ({ getdel: async () => 'verifier' }) };
  const service = new GoogleAuthService(db, redis, { createSession: async (id) => ({ id }) });
  global.fetch = async (url) =>
    url.includes('/token')
      ? { ok: true, json: async () => ({ access_token: 'access', token_type: 'Bearer' }) }
      : {
          ok: true,
          json: async () => ({
            sub: 'google-new',
            email: 'new@gmail.com',
            email_verified: true,
            name: 'New user',
          }),
        };
  try {
    assert.deepEqual(await service.finish('a'.repeat(64), 'a'.repeat(64), 'code'), {
      id: 'new-user',
    });
    assert.equal(created.identities.create.providerSubject, 'google-new');
    assert.equal(created.roles.create.roleCode, 'user');
  } finally {
    global.fetch = originalFetch;
    if (previous === undefined) delete process.env.GOOGLE_AUTH_ENABLED;
    else process.env.GOOGLE_AUTH_ENABLED = previous;
  }
});
