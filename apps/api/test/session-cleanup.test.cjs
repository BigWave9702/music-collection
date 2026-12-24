/* eslint-disable @typescript-eslint/no-require-imports -- Tests compiled services. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
require('reflect-metadata');
const { LoginService } = require('../dist/modules/auth/login.service');
const {
  SessionCleanupService,
  sessionRetentionMs,
} = require('../dist/modules/auth/session-cleanup.service');

test('cleanup respects the seven-day boundary and uses revocation time for revoked sessions', async () => {
  const now = new Date('2026-12-23T00:00:00Z');
  const ago = (ms) => new Date(now.getTime() - ms);
  const rows = [
    { id: 'expired-old', expiresAt: ago(sessionRetentionMs), revokedAt: null },
    { id: 'expired-new', expiresAt: ago(sessionRetentionMs - 1), revokedAt: null },
    { id: 'revoked-old', expiresAt: ago(1000), revokedAt: ago(sessionRetentionMs) },
    { id: 'revoked-recent', expiresAt: ago(sessionRetentionMs + 1000), revokedAt: ago(1000) },
    { id: 'active', expiresAt: new Date(now.getTime() + 1000), revokedAt: null },
  ];
  const db = {
    authSession: {
      deleteMany: async ({ where }) => {
        const [revoked, expired] = where.OR;
        const removed = rows.filter(
          (row) =>
            (row.revokedAt && row.revokedAt <= revoked.revokedAt.lte) ||
            (!row.revokedAt && row.expiresAt <= expired.expiresAt.lte),
        );
        for (const row of removed) rows.splice(rows.indexOf(row), 1);
        return { count: removed.length };
      },
    },
  };
  assert.equal((await new SessionCleanupService(db).cleanup(now)).count, 2);
  assert.deepEqual(
    rows.map((row) => row.id),
    ['expired-new', 'revoked-recent', 'active'],
  );
});

test('manual deletion is restricted to inactive sessions owned by the current user', async () => {
  const now = Date.now();
  const rows = [
    { id: 'current', userId: 'a', expiresAt: new Date(now + 10000), revokedAt: null },
    { id: 'expired', userId: 'a', expiresAt: new Date(now - 10000), revokedAt: null },
    { id: 'revoked', userId: 'a', expiresAt: new Date(now + 10000), revokedAt: new Date() },
    { id: 'other', userId: 'b', expiresAt: new Date(now - 10000), revokedAt: null },
  ];
  const db = {
    authSession: {
      deleteMany: async ({ where }) => {
        const row = rows.find(
          (item) =>
            item.id === where.id &&
            item.userId === where.userId &&
            (item.revokedAt || (!item.revokedAt && item.expiresAt <= where.OR[1].expiresAt.lte)),
        );
        if (!row) return { count: 0 };
        rows.splice(rows.indexOf(row), 1);
        return { count: 1 };
      },
    },
  };
  const service = new LoginService(db);
  service.authenticate = async (token) => {
    if (!token) throw new Error('unauthorized');
    return { user: { id: 'a' }, session: { id: 'current' } };
  };
  await assert.rejects(service.deleteInactiveSession(undefined, 'expired'));
  await assert.rejects(service.deleteInactiveSession('valid', 'current'));
  await assert.rejects(service.deleteInactiveSession('valid', 'other'));
  await service.deleteInactiveSession('valid', 'expired');
  await service.deleteInactiveSession('valid', 'revoked');
  await assert.rejects(service.deleteInactiveSession('valid', 'expired'));
  assert.deepEqual(
    rows.map((row) => row.id),
    ['current', 'other'],
  );
});

test('bulk deletion is atomic and only deletes the current user inactive sessions', async () => {
  const now = Date.now();
  const rows = [
    { id: 'expired', userId: 'a', expiresAt: new Date(now - 10000), revokedAt: null },
    { id: 'revoked', userId: 'a', expiresAt: new Date(now + 10000), revokedAt: new Date() },
    { id: 'active', userId: 'a', expiresAt: new Date(now + 10000), revokedAt: null },
    { id: 'other', userId: 'b', expiresAt: new Date(now - 10000), revokedAt: null },
  ];
  const db = {
    $transaction: async (callback) => {
      const draft = [...rows];
      const tx = {
        authSession: {
          deleteMany: async ({ where }) => {
            const matches = draft.filter(
              (row) =>
                where.id.in.includes(row.id) &&
                row.userId === where.userId &&
                (row.revokedAt || row.expiresAt <= where.OR[1].expiresAt.lte),
            );
            for (const row of matches) draft.splice(draft.indexOf(row), 1);
            return { count: matches.length };
          },
        },
      };
      const result = await callback(tx);
      rows.splice(0, rows.length, ...draft);
      return result;
    },
  };
  const service = new LoginService(db);
  service.authenticate = async (token) => {
    if (!token) throw new Error('unauthorized');
    return { user: { id: 'a' } };
  };
  await assert.rejects(service.deleteInactiveSessions(undefined, ['expired']));
  await assert.rejects(service.deleteInactiveSessions('valid', ['expired', 'active']));
  await assert.rejects(service.deleteInactiveSessions('valid', ['expired', 'other']));
  await assert.rejects(service.deleteInactiveSessions('valid', ['expired', 'expired']));
  assert.equal(rows.length, 4);
  assert.equal(await service.deleteInactiveSessions('valid', ['expired', 'revoked']), 2);
  assert.deepEqual(
    rows.map((row) => row.id),
    ['active', 'other'],
  );
});
