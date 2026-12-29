/* eslint-disable @typescript-eslint/no-require-imports -- tests exercise compiled Nest services. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
require('reflect-metadata');
const { AddressService } = require('../dist/modules/profile/address.service');
const { AddressController } = require('../dist/modules/profile/address.controller');

test('administrative lookup reads all pages and caches the result', async () => {
  const previous = global.fetch;
  let calls = 0;
  global.fetch = async (url) => {
    calls++;
    const page = Number(new URL(url).searchParams.get('page'));
    return {
      ok: true,
      json: async () => ({
        data: [{ code: `0${page}`, name: `Province ${page}`, type: 'Tỉnh' }],
        metadata: { total: 2, page, limit: 1 },
      }),
    };
  };
  try {
    const service = new AddressService({});
    assert.deepEqual(
      (await service.units()).map((x) => x.code),
      ['01', '02'],
    );
    assert.equal((await service.units()).length, 2);
    assert.equal(calls, 2);
    await assert.rejects(service.units('../test'), (error) => error.status === 400);
  } finally {
    global.fetch = previous;
  }
});

test('saving verifies ward ownership, requires address and validates paired coordinates', async () => {
  let writes = 0;
  const db = {
    $executeRaw: async () => {
      writes++;
    },
    $queryRaw: async () => [],
    user: { update: async () => {}, findUniqueOrThrow: async () => ({ country: 'VN' }) },
  };
  db.$transaction = async (fn) => fn(db);
  const service = new AddressService(db);
  service.units = async (province) =>
    province
      ? [{ code: '00001', name: 'Ba Đình', type: 'Phường' }]
      : [{ code: '01', name: 'Hà Nội', type: 'Thành phố' }];
  const input = {
    country: 'VN',
    provinceCode: '01',
    wardCode: '00001',
    streetAddress: '123 Đường A',
    latitude: 21,
    longitude: 105,
  };
  await assert.rejects(
    service.save('user', { ...input, country: 'invalid' }),
    (error) => error.status === 400,
  );
  await assert.rejects(
    service.save('user', { ...input, wardCode: '99999' }),
    (error) => error.status === 400,
  );
  await assert.rejects(
    service.save('user', { ...input, streetAddress: '  ' }),
    (error) => error.status === 400,
  );
  await assert.rejects(
    service.save('user', { ...input, longitude: null }),
    (error) => error.status === 400,
  );
  await service.save('user', input);
  assert.equal(writes, 1);
});

test('address endpoints require authentication and writes require a trusted origin', async () => {
  const service = { save: async (id) => id };
  const login = {
    authenticate: async (token) => {
      if (token !== 'good') throw new Error('unauthorized');
      return { user: { id: 'user-1' } };
    },
  };
  const controller = new AddressController(login, service);
  await assert.rejects(controller.get({ headers: {} }, { setHeader() {} }), /unauthorized/);
  await assert.rejects(
    controller.save({ headers: { cookie: 'mcollection_session=good' } }, {}),
    (error) => error.status === 403,
  );
  const origin = (process.env.CORS_ORIGINS ?? 'http://localhost:5173').split(',')[0].trim();
  assert.equal(
    await controller.save({ headers: { cookie: 'mcollection_session=good', origin } }, {}),
    'user-1',
  );
});

test('address response preserves country without an address', async () => {
  const db = {
    user: { findUniqueOrThrow: async () => ({ country: 'VN' }) },
    $queryRaw: async () => [],
  };
  assert.deepEqual(await new AddressService(db).get('user'), { country: 'VN', address: null });
});

test('country and address are saved in one transaction', async () => {
  const operations = [];
  const tx = {
    user: { update: async ({ data }) => operations.push(['country', data.country]) },
    $queryRaw: async () => [],
    $executeRaw: async () => operations.push(['address']),
  };
  const db = {
    $transaction: async (fn) => {
      operations.push(['begin']);
      await fn(tx);
      operations.push(['commit']);
    },
    user: { findUniqueOrThrow: async () => ({ country: 'VN' }) },
    $queryRaw: async () => [],
  };
  const service = new AddressService(db);
  service.units = async (province) =>
    province
      ? [{ code: '00001', name: 'Ward', type: 'Ward' }]
      : [{ code: '01', name: 'City', type: 'City' }];
  await service.save('user', {
    country: 'VN',
    provinceCode: '01',
    wardCode: '00001',
    streetAddress: '123 Street',
  });
  assert.deepEqual(operations, [['begin'], ['address'], ['country', 'VN'], ['commit']]);
});

test('address mutations enforce ownership and choose a replacement default', async () => {
  const writes = [];
  let rows = [
    { id: 'first', isDefault: true, country: 'VN' },
    { id: 'second', isDefault: false, country: 'VN' },
  ];
  const tx = {
    $queryRaw: async (sql) => (sql.join('?').includes('FROM users') ? [] : rows),
    $executeRaw: async (sql, ...args) => {
      writes.push([sql.join('?'), args]);
    },
    user: { update: async () => {} },
  };
  const db = { $transaction: async (fn) => fn(tx), $queryRaw: async () => [] };
  const service = new AddressService(db);
  await assert.rejects(
    service.remove('user', 'other-user-address'),
    (error) => error.status === 404,
  );
  assert.equal(writes.length, 0);
  await service.remove('user', 'first');
  assert.equal(writes.length, 2);
  assert.match(writes[0][0], /DELETE FROM user_addresses/);
  assert.match(writes[1][0], /is_default = true/);
  assert.ok(writes[1][1].includes('second'));
  rows = [];
  await assert.rejects(
    service.setDefault('user', 'other-user-address'),
    (error) => error.status === 404,
  );
});

test('profile updates reject the country field', async () => {
  const { plainToInstance } = require('class-transformer');
  const { validate } = require('class-validator');
  const { UpdateProfileDto } = require('../dist/modules/profile/profile.controller');
  const errors = await validate(plainToInstance(UpdateProfileDto, { country: 'VN' }), {
    whitelist: true,
    forbidNonWhitelisted: true,
  });
  assert.ok(errors.some((error) => error.property === 'country'));
});
