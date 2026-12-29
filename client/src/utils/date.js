// Local date helpers formatted as YYYY-MM-DD and readable labels.

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// Return true only for real calendar dates in YYYY-MM-DD format.
export function isValidDateStr(dateStr) {
  if (!dateStr || !ISO_DATE_RE.test(dateStr)) {
    return false;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.toISOString().slice(0, 10) === dateStr;
}

export function getTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Format YYYY-MM-DD as "15 Oct 2026" using UTC to avoid timezone shifts.
export function formatDisplayDate(dateStr) {
  if (!isValidDateStr(dateStr)) {
    return '';
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

// Format YYYY-MM-DD as "15 Oct" for compact chart axis labels.
export function formatShortDate(dateStr) {
  if (!isValidDateStr(dateStr)) {
    return '';
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

// Format a report date range cleanly ("15 Oct 2026" or "1 Oct – 15 Oct 2026").
export function formatDateRange(start, end) {
  if (!isValidDateStr(start) || !isValidDateStr(end)) {
    return '';
  }
  if (start === end) {
    return formatDisplayDate(start);
  }
  return `${formatDisplayDate(start)} – ${formatDisplayDate(end)}`;
}
