// Handles daily, month-to-date, and previous-month report endpoints.
import { prisma } from '../db.js';
import { reportTypeSchema, reportQuerySchema } from '../validators/reportValidator.js';
import { getReportRange, calculateStats } from '../services/reportRanges.js';
import { toDbDate, formatDbDate } from '../services/readingRules.js';

// Format a database reading row for API responses.
function formatReading(reading) {
  return {
    id: reading.id,
    date: formatDbDate(reading.date),
    slot: reading.slot,
    value: reading.value,
  };
}

export async function getReport(req, res) {
  const type = reportTypeSchema.parse(req.params.type);
  const { date } = reportQuerySchema.parse(req.query);

  const { start, end } = getReportRange(type, date);

  // Scope readings to the logged-in user within the inclusive date range.
  const rows = await prisma.reading.findMany({
    where: {
      userId: req.userId,
      date: {
        gte: toDbDate(start),
        lte: toDbDate(end),
      },
    },
    orderBy: [{ date: 'asc' }, { slot: 'asc' }],
  });

  const stats = calculateStats(rows);

  return res.json({
    type,
    start,
    end,
    stats,
    readings: rows.map(formatReading),
  });
}
