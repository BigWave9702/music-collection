/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { VietmapService } = require('../dist/modules/profile/vietmap.service');

test('address lookup validates inputs and calls Vietmap without exposing its key', async () => {
  const originalFetch = global.fetch;
  const originalKey = process.env.VIETMAP_API_KEY;
  process.env.VIETMAP_API_KEY = 'test-key';
  const requests = [];
  global.fetch = async (url) => {
    requests.push(new URL(url));
    return {
      ok: true,
      json: async () =>
        url.pathname.includes('autocomplete')
          ? [{ ref_id: 'auto:abc_123', display: '123 Example', ignored: 'private' }]
          : { lat: 21.01, lng: 105.8 },
    };
  };
  try {
    const service = new VietmapService();
    await assert.rejects(service.search('a'), (error) => error.status === 400);
    await assert.rejects(service.place('https://example.com'), (error) => error.status === 400);
    assert.deepEqual(await service.search('123 Example'), {
      suggestions: [{ id: 'auto:abc_123', label: '123 Example' }],
    });
    assert.deepEqual(await service.place('auto:abc_123'), { lat: 21.01, lng: 105.8 });
    assert.equal(requests[0].searchParams.get('text'), '123 Example');
    assert.equal(requests[1].searchParams.get('refid'), 'auto:abc_123');
    global.fetch = async () => {
      throw new Error('secret test-key');
    };
    await assert.rejects(
      service.search('Example'),
      (error) => error.status === 502 && !error.message.includes('test-key'),
    );
  } finally {
    global.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.VIETMAP_API_KEY;
    else process.env.VIETMAP_API_KEY = originalKey;
  }
});

test('reverse lookup validates coordinates and returns only the selected address and administrative names', async () => {
  const originalFetch = global.fetch;
  const originalKey = process.env.VIETMAP_API_KEY;
  process.env.VIETMAP_API_KEY = 'test-key';
  let requested;
  global.fetch = async (url) => {
    requested = new URL(url);
    return {
      ok: true,
      json: async () => [
        {
          name: '197 Trần Phú',
          display: '197 Trần Phú, ...',
          boundaries: [
            { type: 0, full_name: 'Thành phố Hồ Chí Minh' },
            { type: 2, full_name: 'Phường Chợ Quán' },
          ],
        },
      ],
    };
  };
  try {
    const service = new VietmapService();
    await assert.rejects(service.reverse('', '106'), (error) => error.status === 400);
    await assert.rejects(service.reverse('91', '106'), (error) => error.status === 400);
    await assert.rejects(service.reverse('10', 'Infinity'), (error) => error.status === 400);
    assert.deepEqual(await service.reverse('10.75', '106.67'), {
      streetAddress: '197 Trần Phú',
      province: 'Thành phố Hồ Chí Minh',
      ward: 'Phường Chợ Quán',
    });
    assert.equal(requested.pathname, '/api/reverse/v4');
    assert.equal(requested.searchParams.get('lat'), '10.75');
    global.fetch = async () => ({ ok: true, json: async () => [] });
    assert.deepEqual(await service.reverse('10', '106'), {
      streetAddress: null,
      province: null,
      ward: null,
    });
  } finally {
    global.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.VIETMAP_API_KEY;
    else process.env.VIETMAP_API_KEY = originalKey;
  }
});
