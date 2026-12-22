/* eslint-disable @typescript-eslint/no-require-imports -- Tests compiled adapter. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
require('reflect-metadata');
const { validateEnvironment } = require('../dist/common/config/environment');
const { ImageStorageService } = require('../dist/infrastructure/storage/image-storage.service');

test('ImageKit configuration is optional and validates enabled settings without exposing secrets', () => {
  const base = { DATABASE_URL: 'postgresql://localhost/test' };
  assert.doesNotThrow(() => validateEnvironment(base));
  assert.throws(
    () =>
      validateEnvironment({
        ...base,
        IMAGEKIT_ENABLED: 'true',
        IMAGEKIT_PRIVATE_KEY: 'example-secret',
      }),
    (error) => !error.message.includes('example-secret'),
  );
  assert.throws(() =>
    validateEnvironment({
      ...base,
      IMAGEKIT_ENABLED: 'true',
      IMAGEKIT_PRIVATE_KEY: 'example-secret',
      IMAGEKIT_URL_ENDPOINT: 'http://example.com',
    }),
  );
  assert.doesNotThrow(() =>
    validateEnvironment({
      ...base,
      IMAGEKIT_ENABLED: 'true',
      IMAGEKIT_PRIVATE_KEY: 'example-secret',
      IMAGEKIT_URL_ENDPOINT: 'https://ik.imagekit.io/example',
    }),
  );
});

test('storage adapter sends a file and deletes by file ID; it hides provider errors', async () => {
  const oldFetch = global.fetch;
  const oldEnabled = process.env.IMAGEKIT_ENABLED;
  const oldKey = process.env.IMAGEKIT_PRIVATE_KEY;
  process.env.IMAGEKIT_ENABLED = 'true';
  process.env.IMAGEKIT_PRIVATE_KEY = 'example-secret';
  const calls = [];
  global.fetch = async (url, options) => {
    calls.push({ url, options });
    return {
      ok: true,
      json: async () => ({
        fileId: 'file123',
        url: 'https://ik.imagekit.io/example/a.png',
        filePath: '/a.png',
      }),
    };
  };
  try {
    const service = new ImageStorageService();
    const image = await service.upload(Buffer.from('sample'), 'a.png', 'avatars', 'image/png');
    assert.equal(image.fileId, 'file123');
    assert.equal(calls[0].options.body.get('folder'), '/mcollection/mcollection-avatars');
    await service.delete(image.fileId);
    assert.equal(calls[1].options.method, 'DELETE');
    await assert.rejects(service.delete('../file'));
    global.fetch = async () => {
      throw new Error('example-secret');
    };
    await assert.rejects(
      service.upload(Buffer.from('x'), 'a.png', 'avatars', 'image/png'),
      (error) => !error.message.includes('example-secret'),
    );
  } finally {
    global.fetch = oldFetch;
    if (oldEnabled === undefined) delete process.env.IMAGEKIT_ENABLED;
    else process.env.IMAGEKIT_ENABLED = oldEnabled;
    if (oldKey === undefined) delete process.env.IMAGEKIT_PRIVATE_KEY;
    else process.env.IMAGEKIT_PRIVATE_KEY = oldKey;
  }
});
