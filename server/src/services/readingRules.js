// Pure business rules and date helpers for blood glucose readings (no Express or Prisma).

export const SLOT_LABELS = {
  FASTING: 'Morning (fasting)',
  AFTER_BREAKFAST: 'After breakfast',
  AFTER_LUNCH: 'After lunch',
  AFTER_DINNER: 'After dinner',
};

// Return today's date as YYYY-MM-DD in the given timezone.
export function getTodayInTimezone(timeZone) {
  return new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date());
}

// Compare two YYYY-MM-DD strings to check if the date is after today.
export function isFutureDate(dateStr, todayStr) {
  return dateStr > todayStr;
}

// Convert YYYY-MM-DD to a UTC Date so Prisma @db.Date stores the exact day.
export function toDbDate(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

// Convert a Prisma Date back to a YYYY-MM-DD string.
export function formatDbDate(dateObj) {
  return dateObj.toISOString().slice(0, 10);
}

// Check daily limit (max 4) and duplicate slot. Returns an error message or null.
export function checkDailyRules({ existingReadings, slot, excludeId = null }) {
  const others = excludeId === null
    ? existingReadings
    : existingReadings.filter((reading) => reading.id !== excludeId);

  // Check the 4-readings limit before duplicate slot so this error can be reached.
  if (others.length >= 4) {
    return 'You can add only 4 readings per day.';
  }

  const slotTaken = others.some((reading) => reading.slot === slot);
  if (slotTaken) {
    const label = SLOT_LABELS[slot];
    const article = label.startsWith('After') ? 'an' : 'a';
    return `You already have ${article} ${label} reading for this date.`;
  }

  return null;
}

