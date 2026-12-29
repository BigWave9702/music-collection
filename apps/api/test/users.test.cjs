/* eslint-disable @typescript-eslint/no-require-imports -- tests exercise compiled Nest services. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
require('reflect-metadata');
const { UsersService } = require('../dist/modules/users/users.service');
const { UsersController } = require('../dist/modules/users/users.controller');
const { ValidationPipe } = require('@nestjs/common');
const { UpdateProfileDto } = require('../dist/modules/profile/profile.controller');

test('users list applies search, status, role, sorting and pagination without sensitive fields', async () => {
  let countQuery, listQuery;
  const db = {
    user: {
      count: async (input) => {
        countQuery = input;
        return 13;
      },
      findMany: async (input) => {
        listQuery = input;
        return [
          {
            id: 'u1',
            displayName: 'Example',
            email: 'example@example.com',
            avatarUrl: null,
            status: 'ACTIVE',
            createdAt: new Date('2026-01-01T00:00:00Z'),
            roles: [{ role: { code: 'user', displayName: 'Người dùng' } }],
          },
        ];
      },
    },
  };
  const result = await new UsersService(db).list({
    search: ' example ',
    status: 'ACTIVE',
    role: 'user',
    sortBy: 'email',
    order: 'asc',
    page: 9,
    pageSize: 10,
  });
  assert.deepEqual(countQuery.where, {
    OR: [
      { displayName: { contains: 'example', mode: 'insensitive' } },
      { email: { contains: 'example', mode: 'insensitive' } },
    ],
    status: 'ACTIVE',
    roles: { some: { roleCode: 'user', role: { deletedAt: null } } },
  });
  assert.deepEqual(listQuery.orderBy, [{ email: 'asc' }, { id: 'asc' }]);
  assert.equal(listQuery.skip, 10);
  assert.equal(listQuery.take, 10);
  assert.equal(listQuery.select.identities, undefined);
  assert.equal(listQuery.select.sessions, undefined);
  assert.deepEqual(result.items[0].roles, [{ code: 'user', displayName: 'Người dùng' }]);
  assert.equal(result.page, 2);
  assert.equal(result.total, 13);
});

test('users endpoint requires an authenticated admin', async () => {
  let calls = 0;
  const controller = new UsersController(
    {
      list: async () => {
        calls++;
        return { items: [] };
      },
    },
    {
      authenticate: async (token) => {
        if (!token) throw new Error('unauthorized');
        return { user: { roles: token === 'admin-token' ? ['admin'] : ['user'] } };
      },
    },
  );
  await assert.rejects(controller.list({}, { headers: {} }), /unauthorized/);
  await assert.rejects(
    controller.list({}, { headers: { cookie: 'mcollection_session=user-token' } }),
    (error) => error.status === 403,
  );
  await controller.list({}, { headers: { cookie: 'mcollection_session=admin-token' } });
  assert.equal(calls, 1);
});

test('admin registration requires both an admin session and an allowed origin at every step', async () => {
  const calls = [];
  const registration = {
    register: async (body) => {
      calls.push(['register', body.email]);
      return { registrationSecret: 'secret' };
    },
    verify: async (secret, code) => {
      calls.push(['verify', secret, code]);
      return { message: 'ok' };
    },
    resend: async (secret) => {
      calls.push(['resend', secret]);
      return { resendAvailableAt: 1 };
    },
  };
  const login = {
    authenticate: async (token) => {
      if (!token) throw new Error('unauthorized');
      return { user: { roles: token === 'admin-token' ? ['admin'] : ['user'] } };
    },
  };
  const controller = new UsersController({}, login, registration);
  const origin = (process.env.CORS_ORIGINS ?? 'http://localhost:5173').split(',')[0].trim();
  const admin = { headers: { origin, cookie: 'mcollection_session=admin-token' } };
  const regular = { headers: { origin, cookie: 'mcollection_session=user-token' } };
  await assert.rejects(
    controller.register({ email: 'example@example.com' }, { headers: {} }),
    (error) => error.status === 403,
  );
  await assert.rejects(
    controller.register({ email: 'example@example.com' }, regular),
    (error) => error.status === 403,
  );
  await assert.rejects(
    controller.verify({ registrationSecret: 'secret', code: '123456' }, regular),
    (error) => error.status === 403,
  );
  await assert.rejects(
    controller.resend({ registrationSecret: 'secret' }, regular),
    (error) => error.status === 403,
  );
  await controller.register({ email: 'example@example.com' }, admin);
  await controller.verify({ registrationSecret: 'secret', code: '123456' }, admin);
  await controller.resend({ registrationSecret: 'secret' }, admin);
  assert.deepEqual(calls, [
    ['register', 'example@example.com'],
    ['verify', 'secret', '123456'],
    ['resend', 'secret'],
  ]);
});

test('user detail selects profile fields without password identities or sessions', async () => {
  let selected;
  const db = {
    user: {
      findUnique: async (query) => {
        selected = query.select;
        return {
          id: 'id',
          displayName: 'Example',
          email: 'example@example.com',
          roles: [{ role: { code: 'user', displayName: null } }],
        };
      },
    },
  };
  const result = await new UsersService(db).get('id');
  assert.equal(selected.identities, undefined);
  assert.equal(selected.sessions, undefined);
  assert.equal(selected.passwordHash, undefined);
  assert.deepEqual(result.user.roles, [{ code: 'user', displayName: 'user' }]);
  await assert.rejects(
    new UsersService({ user: { findUnique: async () => null } }).get('missing'),
    (error) => error.status === 404,
  );
});

test('user detail and editing require an admin and writes require an allowed origin', async () => {
  const calls = [];
  const users = {
    get: async (id) => {
      calls.push(['get', id]);
      return { user: { id } };
    },
  };
  const login = {
    authenticate: async (token) => {
      if (!token) throw new Error('unauthorized');
      return { user: { roles: token === 'admin-token' ? ['admin'] : ['user'] } };
    },
  };
  const profile = {
    update: async (id, body) => {
      calls.push(['update', id, body]);
      return { profile: body };
    },
  };
  const controller = new UsersController(users, login, {}, profile);
  const origin = (process.env.CORS_ORIGINS ?? 'http://localhost:5173').split(',')[0].trim();
  const admin = { headers: { origin, cookie: 'mcollection_session=admin-token' } };
  const regular = { headers: { origin, cookie: 'mcollection_session=user-token' } };
  await assert.rejects(controller.get('id', regular), (error) => error.status === 403);
  await assert.rejects(
    controller.update('id', { displayName: 'New' }, regular),
    (error) => error.status === 403,
  );
  await assert.rejects(
    controller.update(
      'id',
      { displayName: 'New' },
      { headers: { cookie: 'mcollection_session=admin-token' } },
    ),
    (error) => error.status === 403,
  );
  await controller.get('id', admin);
  await controller.update('id', { displayName: 'New' }, admin);
  assert.deepEqual(calls, [
    ['get', 'id'],
    ['get', 'id'],
    ['update', 'id', { displayName: 'New' }],
  ]);
});

test('user profile update rejects password and other non-profile fields', async () => {
  const pipe = new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true });
  const metadata = { type: 'body', metatype: UpdateProfileDto };
  await assert.rejects(
    pipe.transform({ displayName: 'Example', password: 'secret' }, metadata),
    (error) => error.status === 400,
  );
  await assert.rejects(
    pipe.transform({ roles: ['admin'] }, metadata),
    (error) => error.status === 400,
  );
  assert.equal((await pipe.transform({ displayName: 'Example' }, metadata)).displayName, 'Example');
});

test('admin address endpoints require authorization and use the requested user id', async () => {
  const calls = [];
  const users = {
    get: async (id) => {
      calls.push(['user', id]);
      return { user: { id } };
    },
  };
  const login = {
    authenticate: async (token) => ({ user: { roles: token === 'admin' ? ['admin'] : ['user'] } }),
  };
  const addresses = {
    list: async (id) => {
      calls.push(['list', id]);
      return { addresses: [] };
    },
    save: async (...args) => {
      calls.push(['save', ...args]);
      return { addresses: [] };
    },
    setDefault: async (...args) => {
      calls.push(['default', ...args]);
    },
    remove: async (...args) => {
      calls.push(['remove', ...args]);
    },
  };
  const controller = new UsersController(users, login, {}, {}, addresses);
  const origin = (process.env.CORS_ORIGINS ?? 'http://localhost:5173').split(',')[0].trim();
  const admin = { headers: { origin, cookie: 'mcollection_session=admin' } };
  const regular = { headers: { origin, cookie: 'mcollection_session=user' } };
  const headers = {};
  const res = {
    setHeader: (key, value) => {
      headers[key] = value;
    },
  };
  await assert.rejects(
    controller.listAddresses('target', regular, res),
    (error) => error.status === 403,
  );
  await assert.rejects(
    controller.createAddress('target', {}, { headers: { cookie: 'mcollection_session=admin' } }),
    (error) => error.status === 403,
  );
  assert.equal(calls.length, 0);
  await controller.listAddresses('target', admin, res);
  assert.equal(headers['Cache-Control'], 'no-store');
  await controller.updateAddress('target', 'address', { country: 'VN' }, admin);
  await controller.setDefaultAddress('target', 'address', admin);
  await controller.deleteAddress('target', 'address', admin);
  assert.ok(
    calls.some((call) => call[0] === 'save' && call[1] === 'target' && call[3] === 'address'),
  );
  assert.ok(
    calls.some((call) => call[0] === 'default' && call[1] === 'target' && call[2] === 'address'),
  );
  assert.ok(
    calls.some((call) => call[0] === 'remove' && call[1] === 'target' && call[2] === 'address'),
  );
});
