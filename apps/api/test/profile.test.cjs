/* eslint-disable @typescript-eslint/no-require-imports -- Tests compiled services. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
require('reflect-metadata');
const { ProfileService } = require('../dist/modules/profile/profile.service');
const { ProfileController } = require('../dist/modules/profile/profile.controller');

test('profile validates date and URL, trims names and preserves explicit null', async () => {
  let update;
  const service = new ProfileService({
    user: {
      update: async (value) => {
        update = value;
        return value.data;
      },
    },
  });
  await assert.rejects(service.update('user-1', { displayName: '  ' }));
  await assert.rejects(service.update('user-1', { dateOfBirth: '2024-02-30' }));
  await assert.rejects(service.update('user-1', { socialUrl: 'javascript:alert(1)' }));
  await service.update('user-1', { displayName: '  Example  ', phone: null });
  assert.equal(update.where.id, 'user-1');
  assert.equal(update.data.displayName, 'Example');
  assert.equal(update.data.phone, null);
  assert.equal(update.data.country, undefined);
  assert.equal(update.select.email, true);
});

test('profile writes use authenticated session identity and require an allowed origin', async () => {
  const previous = process.env.CORS_ORIGINS;
  process.env.CORS_ORIGINS = 'http://localhost:5173';
  let called;
  const controller = new ProfileController(
    {
      authenticate: async (token) => {
        assert.equal(token, 'session');
        return { user: { id: 'current-user' } };
      },
    },
    {
      update: async (id, body) => {
        called = { id, body };
        return called;
      },
    },
  );
  const res = { setHeader() {} };
  try {
    await assert.rejects(
      controller.update(
        { headers: { cookie: 'mcollection_session=session', origin: 'http://bad.invalid' } },
        res,
        { displayName: 'Test' },
      ),
    );
    await controller.update(
      { headers: { cookie: 'mcollection_session=session', origin: 'http://localhost:5173' } },
      res,
      { displayName: 'Test' },
    );
    assert.equal(called.id, 'current-user');
  } finally {
    if (previous === undefined) delete process.env.CORS_ORIGINS;
    else process.env.CORS_ORIGINS = previous;
  }
});

test('profile images validate content, use mcollection names and save to the current user', async () => {
  let upload, update;
  const images = {
    upload: async (...args) => {
      upload = args;
      return { fileId: 'file123', url: 'https://example.invalid/a', filePath: '/a' };
    },
    delete: async () => {},
  };
  const service = new ProfileService(
    {
      user: {
        update: async (value) => {
          update = value;
          return value.data;
        },
      },
    },
    images,
  );
  await assert.rejects(
    service.uploadImage('user-1', 'avatar', {
      buffer: Buffer.from('not an image'),
      mimetype: 'image/png',
    }),
  );
  await assert.rejects(
    service.uploadImage('user-1', 'other', { buffer: Buffer.from('x'), mimetype: 'image/png' }),
  );
  await service.uploadImage('user-1', 'avatar', {
    buffer: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    mimetype: 'image/png',
  });
  assert.match(upload[1], /^mcollection-avatar-/);
  assert.equal(upload[2], 'avatars');
  assert.equal(update.where.id, 'user-1');
  assert.equal(update.data.avatarFileId, 'file123');
});

test('newly uploaded file is cleaned up if saving the profile fails', async () => {
  let deleted;
  const images = {
    upload: async () => ({ fileId: 'file123', url: 'https://example.invalid/a', filePath: '/a' }),
    delete: async (id) => {
      deleted = id;
    },
  };
  const service = new ProfileService(
    {
      user: {
        update: async () => {
          throw new Error('db failed');
        },
      },
    },
    images,
  );
  await assert.rejects(
    service.uploadImage('user-1', 'banner', {
      buffer: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      mimetype: 'image/png',
    }),
  );
  assert.equal(deleted, 'file123');
});
