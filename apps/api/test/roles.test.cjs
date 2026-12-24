/* eslint-disable @typescript-eslint/no-require-imports -- tests exercise compiled Nest services. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
require('reflect-metadata');
const { RolesService } = require('../dist/modules/roles/roles.service');
const { RolesController } = require('../dist/modules/roles/roles.controller');

test('roles list applies search, assignment, ordering and bounded pagination', async () => {
  let countQuery, listQuery;
  const db = {
    role: {
      count: async (query) => {
        countQuery = query;
        return 12;
      },
      findMany: async (query) => {
        listQuery = query;
        return [{ code: 'seller', displayName: 'Người bán', _count: { users: 3 } }];
      },
    },
  };
  const result = await new RolesService(db).list({
    search: ' sell ',
    assignment: 'assigned',
    order: 'desc',
    page: 9,
    pageSize: 10,
  });
  assert.deepEqual(countQuery.where, {
    deletedAt: null,
    OR: [
      { code: { contains: 'sell', mode: 'insensitive' } },
      { displayName: { contains: 'sell', mode: 'insensitive' } },
    ],
    users: { some: {} },
  });
  assert.deepEqual(listQuery.orderBy, [{ code: 'desc' }]);
  assert.equal(listQuery.skip, 10);
  assert.equal(listQuery.take, 10);
  assert.deepEqual(result, {
    items: [{ code: 'seller', displayName: 'Người bán', userCount: 3 }],
    page: 2,
    pageSize: 10,
    total: 12,
  });
  await new RolesService(db).list({ assignment: 'unassigned' });
  assert.deepEqual(countQuery.where, { deletedAt: null, users: { none: {} } });
  await new RolesService(db).list({ sortBy: 'users', order: 'desc' });
  assert.deepEqual(listQuery.orderBy, [{ users: { _count: 'desc' } }, { code: 'asc' }]);
  await new RolesService(db).list({ sortBy: 'assignment', order: 'asc' });
  assert.deepEqual(listQuery.orderBy, [{ users: { _count: 'asc' } }, { code: 'asc' }]);
});

test('roles endpoint requires an authenticated admin', async () => {
  let calls = 0;
  const roles = {
    list: async () => {
      calls++;
      return { items: [] };
    },
  };
  const login = {
    authenticate: async (token) => {
      if (!token) throw new Error('unauthorized');
      return { user: { roles: token === 'admin-token' ? ['admin'] : ['user'] } };
    },
  };
  const controller = new RolesController(roles, login);
  await assert.rejects(controller.list({}, { headers: {} }), /unauthorized/);
  await assert.rejects(
    controller.list({}, { headers: { cookie: 'mcollection_session=user-token' } }),
    (error) => error.status === 403,
  );
  await controller.list({}, { headers: { cookie: 'mcollection_session=admin-token' } });
  assert.equal(calls, 1);
});

test('role names can be edited without changing role codes or assignments', async () => {
  let query;
  const db = {
    role: {
      updateMany: async (input) => {
        query = input;
        return { count: 1 };
      },
    },
  };
  const service = new RolesService(db);
  assert.deepEqual(await service.rename('admin', ' Quản trị '), {
    code: 'admin',
    displayName: 'Quản trị',
  });
  assert.deepEqual(query, {
    where: { code: 'admin', deletedAt: null },
    data: { displayName: 'Quản trị' },
  });
});

test('system roles and roles assigned to users cannot be deleted', async () => {
  const db = {
    $transaction: async (fn) => fn({ role: { updateMany: async () => ({ count: 0 }) } }),
  };
  const service = new RolesService(db);
  await assert.rejects(service.remove(['seller']), (error) => error.status === 409);
  await assert.rejects(service.remove(['custom']), (error) => error.status === 409);
});

test('role mutations require an allowed origin as well as admin authentication', async () => {
  const controller = new RolesController(
    { create: async (code) => ({ code }) },
    { authenticate: async () => ({ user: { roles: ['admin'] } }) },
  );
  await assert.rejects(
    controller.create({ code: 'moderator' }, { headers: {} }),
    (error) => error.status === 403,
  );
  const origin = (process.env.CORS_ORIGINS ?? 'http://localhost:5173').split(',')[0].trim();
  assert.deepEqual(await controller.create({ code: 'moderator' }, { headers: { origin } }), {
    code: 'moderator',
  });
});
