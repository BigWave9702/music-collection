import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calendarDays, formatDate, parseDate } from '../src/components/ui/date-picker-utils.ts';

test('validates calendar dates, including leap years', () => {
  assert.deepEqual(parseDate('2024-02-29'), { year: 2024, month: 2, day: 29 });
  assert.equal(parseDate('2023-02-29'), null);
  assert.equal(parseDate('2024-04-31'), null);
  assert.equal(parseDate('0000-01-01'), null);
  assert.equal(formatDate({ year: 2002, month: 7, day: 9 }), '2002-07-09');
});

test('builds six weeks using the requested start of week across year boundaries', () => {
  const monday = calendarDays(2026, 1, 1);
  const sunday = calendarDays(2026, 1, 0);
  assert.equal(monday.length, 42);
  assert.equal(formatDate(monday[0]), '2025-12-29');
  assert.equal(formatDate(sunday[0]), '2025-12-28');
  assert.equal(formatDate(monday[41]), '2026-02-08');
});
