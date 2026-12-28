// Seeds a demo user with sample readings in the current and previous month.
import 'dotenv/config';
import bcrypt from 'bcrypt';
import { prisma } from '../src/db.js';
import { getTodayInTimezone, toDbDate } from '../src/services/readingRules.js';
import { getReportRange } from '../src/services/reportRanges.js';

const DEMO_EMAIL = 'demo@sweety.app';
const DEMO_PASSWORD = 'password123';

// Helper to shift a YYYY-MM-DD date string by a number of days.
function addDays(dateStr, days) {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

// Build realistic sample readings anchored to today so reports always have data.
function buildSampleReadings(today) {
  const prevMonth = getReportRange('monthly', today);
  const readings = [];

  // Previous month sample entries across 5 spread-out days.
  const prevOffsets = [2, 8, 14, 20, 26];
  const prevValues = [
    [94, 132, 121, 138],
    [98, 128, 118, 142],
    [92, 124, 115, 129],
    [101, 136, 126, 144],
    [96, 130, 119, 135],
  ];
  const slots = ['FASTING', 'AFTER_BREAKFAST', 'AFTER_LUNCH', 'AFTER_DINNER'];

  prevOffsets.forEach((offset, index) => {
    const dateStr = addDays(prevMonth.start, offset);
    if (dateStr <= prevMonth.end) {
      slots.forEach((slot, slotIndex) => {
        readings.push({ date: dateStr, slot, value: prevValues[index][slotIndex] });
      });
    }
  });

  // Current month entries up to today (skip future dates if early in the month).
  const currentMonthStart = `${today.slice(0, 7)}-01`;
  const currentValues = [
    [95, 126, 118, 134],
    [99, 131, 122, 140],
    [93, 122, 116, 128],
    [97, 129, 120, 136],
  ];

  // Add today's first 3 readings so the user can test adding the 4th.
  readings.push({ date: today, slot: 'FASTING', value: 96 });
  readings.push({ date: today, slot: 'AFTER_BREAKFAST', value: 124 });
  readings.push({ date: today, slot: 'AFTER_LUNCH', value: 118 });

  // Add earlier days in the current month.
  for (let i = 1; i <= 4; i++) {
    const dateStr = addDays(today, -i);
    if (dateStr >= currentMonthStart) {
      slots.forEach((slot, slotIndex) => {
        readings.push({ date: dateStr, slot, value: currentValues[i - 1][slotIndex] });
      });
    }
  }

  return readings;
}

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {},
    create: {
      name: 'Demo User',
      email: DEMO_EMAIL,
      passwordHash,
    },
  });

  const timeZone = process.env.APP_TIMEZONE || 'Asia/Kolkata';
  const today = getTodayInTimezone(timeZone);
  const sampleReadings = buildSampleReadings(today);

  // Upsert each reading so running the seed script twice stays safe.
  for (const item of sampleReadings) {
    const dbDate = toDbDate(item.date);
    await prisma.reading.upsert({
      where: {
        userId_date_slot: {
          userId: user.id,
          date: dbDate,
          slot: item.slot,
        },
      },
      update: {},
      create: {
        userId: user.id,
        date: dbDate,
        slot: item.slot,
        value: item.value,
      },
    });
  }

  console.log(`Seeded ${sampleReadings.length} readings for ${DEMO_EMAIL}`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
