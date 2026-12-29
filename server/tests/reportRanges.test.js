// Unit tests for report date ranges and summary stats (no database required).
import test from 'node:test';
import assert from 'node:assert/strict';
import { getReportRange, calculateStats } from '../src/services/reportRanges.js';

test('getReportRange calculates daily, mtd, and monthly ranges', () => {
  assert.deepEqual(getReportRange('daily', '2026-10-15'), {
    start: '2026-10-15',
    end: '2026-10-15',
  });
  assert.deepEqual(getReportRange('mtd', '2026-10-15'), {
    start: '2026-10-01',
    end: '2026-10-15',
  });
  assert.deepEqual(getReportRange('monthly', '2026-10-15'), {
    start: '2026-09-01',
    end: '2026-09-30',
  });
});

test('getReportRange handles January rollover to previous December', () => {
  assert.deepEqual(getReportRange('monthly', '2026-01-15'), {
    start: '2025-12-01',
    end: '2025-12-31',
  });
});

test('getReportRange handles February in leap and non-leap years', () => {
  assert.deepEqual(getReportRange('monthly', '2024-03-10'), {
    start: '2024-02-01',
    end: '2024-02-29',
  });
  assert.deepEqual(getReportRange('monthly', '2026-03-10'), {
    start: '2026-02-01',
    end: '2026-02-28',
  });
});

test('getReportRange handles the 1st day of a month for mtd', () => {
  assert.deepEqual(getReportRange('mtd', '2026-10-01'), {
    start: '2026-10-01',
    end: '2026-10-01',
  });
});

test('calculateStats returns nulls when there are no readings', () => {
  assert.deepEqual(calculateStats([]), {
    count: 0,
    highest: null,
    lowest: null,
    average: null,
  });
});

test('calculateStats rounds average to 1 decimal place', () => {
  assert.deepEqual(
    calculateStats([{ value: 100 }, { value: 101 }, { value: 101 }]),
    { count: 3, highest: 101, lowest: 100, average: 100.7 }
  );
});
