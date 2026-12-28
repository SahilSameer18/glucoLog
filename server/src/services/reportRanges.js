// Pure date-range and summary-stat helpers for reports (no Express or Prisma).

// Format a UTC year/monthIndex/day tuple as YYYY-MM-DD.
function formatUtcDate(year, monthIndex, day) {
  return new Date(Date.UTC(year, monthIndex, day)).toISOString().slice(0, 10);
}

// Return the inclusive { start, end } YYYY-MM-DD range for a report type.
export function getReportRange(type, dateStr) {
  const [year, month] = dateStr.split('-').map(Number);

  if (type === 'daily') {
    return { start: dateStr, end: dateStr };
  }

  if (type === 'mtd') {
    return {
      start: formatUtcDate(year, month - 1, 1),
      end: dateStr,
    };
  }

  // Day 0 of the current month gives the last day of the previous month.
  return {
    start: formatUtcDate(year, month - 2, 1),
    end: formatUtcDate(year, month - 1, 0),
  };
}

// Calculate count, highest, lowest, and average (rounded to 1 decimal).
export function calculateStats(readings) {
  if (readings.length === 0) {
    return { count: 0, highest: null, lowest: null, average: null };
  }

  let highest = readings[0].value;
  let lowest = readings[0].value;
  let sum = 0;

  for (const reading of readings) {
    if (reading.value > highest) highest = reading.value;
    if (reading.value < lowest) lowest = reading.value;
    sum += reading.value;
  }

  const average = Math.round((sum / readings.length) * 10) / 10;

  return {
    count: readings.length,
    highest,
    lowest,
    average,
  };
}
