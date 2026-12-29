// Unit tests for reading rules and Zod validators (no database required).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getTodayInTimezone,
  isFutureDate,
  toDbDate,
  formatDbDate,
  checkDailyRules,
} from '../src/services/readingRules.js';
import { readingSchema } from '../src/validators/readingValidator.js';

test('getTodayInTimezone returns YYYY-MM-DD format', () => {
  const today = getTodayInTimezone('Asia/Kolkata');
  assert.match(today, /^\d{4}-\d{2}-\d{2}$/);
});

test('isFutureDate detects dates after today', () => {
  assert.equal(isFutureDate('2026-10-16', '2026-10-15'), true);
  assert.equal(isFutureDate('2026-10-15', '2026-10-15'), false);
  assert.equal(isFutureDate('2026-10-14', '2026-10-15'), false);
});

test('toDbDate and formatDbDate keep the exact calendar day', () => {
  assert.equal(formatDbDate(toDbDate('2026-10-15')), '2026-10-15');
});

test('checkDailyRules blocks a 5th reading on a full day', () => {
  const fullDay = [
    { id: 1, slot: 'FASTING' },
    { id: 2, slot: 'AFTER_BREAKFAST' },
    { id: 3, slot: 'AFTER_LUNCH' },
    { id: 4, slot: 'AFTER_DINNER' },
  ];

  assert.equal(
    checkDailyRules({ existingReadings: fullDay, slot: 'AFTER_LUNCH' }),
    'You can add only 4 readings per day.'
  );
});

test('checkDailyRules allows editing an existing reading on a full day', () => {
  const fullDay = [
    { id: 1, slot: 'FASTING' },
    { id: 2, slot: 'AFTER_BREAKFAST' },
    { id: 3, slot: 'AFTER_LUNCH' },
    { id: 4, slot: 'AFTER_DINNER' },
  ];

  assert.equal(
    checkDailyRules({ existingReadings: fullDay, slot: 'AFTER_LUNCH', excludeId: 3 }),
    null
  );
});

test('checkDailyRules blocks duplicate slots with the right message', () => {
  assert.equal(
    checkDailyRules({ existingReadings: [{ id: 1, slot: 'AFTER_LUNCH' }], slot: 'AFTER_LUNCH' }),
    'You already have an After lunch reading for this date.'
  );
  assert.equal(
    checkDailyRules({ existingReadings: [{ id: 1, slot: 'FASTING' }], slot: 'FASTING' }),
    'You already have a Morning (fasting) reading for this date.'
  );
});

test('readingSchema accepts boundary values 40 and 600', () => {
  assert.equal(readingSchema.parse({ date: '2026-10-15', slot: 'FASTING', value: 40 }).value, 40);
  assert.equal(readingSchema.parse({ date: '2026-10-15', slot: 'FASTING', value: 600 }).value, 600);
});

test('readingSchema rejects missing glucose values', () => {
  for (const value of [undefined, null, '']) {
    const result = readingSchema.safeParse({ date: '2026-10-15', slot: 'FASTING', value });
    assert.equal(result.success, false);
    assert.equal(result.error.issues[0].message, 'Please enter a glucose value.');
  }
});

test('readingSchema rejects values 39, 601, and decimals like 99.5', () => {
  for (const value of [39, 601, 99.5]) {
    const result = readingSchema.safeParse({ date: '2026-10-15', slot: 'FASTING', value });
    assert.equal(result.success, false);
    assert.equal(result.error.issues[0].message, 'Value must be between 40 and 600 mg/dl.');
  }
});

test('readingSchema rejects impossible calendar dates like 2026-02-31', () => {
  const result = readingSchema.safeParse({ date: '2026-02-31', slot: 'FASTING', value: 100 });
  assert.equal(result.success, false);
});
