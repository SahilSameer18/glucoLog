// Handles listing, adding, editing, and deleting blood glucose readings.
import { prisma } from '../db.js';
import { env } from '../config/env.js';
import {
  readingSchema,
  readingQuerySchema,
  readingIdSchema,
} from '../validators/readingValidator.js';
import {
  getTodayInTimezone,
  isFutureDate,
  toDbDate,
  formatDbDate,
  checkDailyRules,
  SLOT_LABELS,
} from '../services/readingRules.js';


// Format a database reading row for API responses.
function formatReading(reading) {
  return {
    id: reading.id,
    date: formatDbDate(reading.date),
    slot: reading.slot,
    value: reading.value,
  };
}


// Build the duplicate-slot message when two requests hit the DB at the same time.
function duplicateSlotMessage(slot) {
  const label = SLOT_LABELS[slot];
  const article = label.startsWith('After') ? 'an' : 'a';
  return `You already have ${article} ${label} reading for this date.`;
}


export async function listReadings(req, res) {
  const { date, page, limit } = readingQuerySchema.parse(req.query);

  const where = { userId: req.userId };
  if (date) {
    where.date = toDbDate(date);
  }

  const skip = (page - 1) * limit;

  // Fetch the requested page and total count together.
  // PostgreSQL sorts Slot enums in declaration order (Fasting -> Dinner).
  const [readings, total] = await Promise.all([
    prisma.reading.findMany({
      where,
      orderBy: [{ date: 'desc' }, { slot: 'asc' }],
      skip,
      take: limit,
    }),
    prisma.reading.count({ where }),
  ]);

  return res.json({
    readings: readings.map(formatReading),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}


export async function createReading(req, res, next) {
  const { date, slot, value } = readingSchema.parse(req.body);

  const today = getTodayInTimezone(env.APP_TIMEZONE);
  if (isFutureDate(date, today)) {
    return res.status(400).json({ message: 'Date cannot be in the future.' });
  }

  const dbDate = toDbDate(date);
  const existingReadings = await prisma.reading.findMany({
    where: { userId: req.userId, date: dbDate },
    select: { id: true, slot: true },
  });

  const ruleError = checkDailyRules({ existingReadings, slot });
  if (ruleError) {
    return res.status(400).json({ message: ruleError });
  }

  try {
    const reading = await prisma.reading.create({
      data: { userId: req.userId, date: dbDate, slot, value },
    });

    return res.status(201).json({ reading: formatReading(reading) });
  } catch (err) {
    // Handle race conditions where two identical requests arrive at once.
    if (err.code === 'P2002') {
      return res.status(409).json({ message: duplicateSlotMessage(slot) });
    }
    return next(err);
  }
}


export async function updateReading(req, res, next) {
  const id = readingIdSchema.parse(req.params.id);
  const { date, slot, value } = readingSchema.parse(req.body);

  // Return 404 whether the reading is missing or belongs to another user.
  const existing = await prisma.reading.findFirst({
    where: { id, userId: req.userId },
    select: { id: true },
  });
  if (!existing) {
    return res.status(404).json({ message: 'Reading not found.' });
  }

  const today = getTodayInTimezone(env.APP_TIMEZONE);
  if (isFutureDate(date, today)) {
    return res.status(400).json({ message: 'Date cannot be in the future.' });
  }

  const dbDate = toDbDate(date);
  const existingReadings = await prisma.reading.findMany({
    where: { userId: req.userId, date: dbDate },
    select: { id: true, slot: true },
  });

  // Leave out the current reading so editing it on a full day still works.
  const ruleError = checkDailyRules({ existingReadings, slot, excludeId: id });
  if (ruleError) {
    return res.status(400).json({ message: ruleError });
  }

  try {
    const reading = await prisma.reading.update({
      where: { id },
      data: { date: dbDate, slot, value },
    });

    return res.json({ reading: formatReading(reading) });
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({ message: duplicateSlotMessage(slot) });
    }
    return next(err);
  }
}


export async function deleteReading(req, res) {
  const id = readingIdSchema.parse(req.params.id);

  // Scope the delete to req.userId so users can only delete their own readings.
  const result = await prisma.reading.deleteMany({
    where: { id, userId: req.userId },
  });

  if (result.count === 0) {
    return res.status(404).json({ message: 'Reading not found.' });
  }

  return res.json({ message: 'Reading deleted.' });
}

