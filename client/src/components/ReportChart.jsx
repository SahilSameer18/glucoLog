// Line chart showing glucose readings over the selected report period.
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { formatDisplayDate, formatShortDate } from '../utils/date.js';
import { SLOT_LABELS } from '../utils/constants.js';

// Custom tooltip showing date, time slot, and exact mg/dl value.
function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) {
    return null;
  }

  const point = payload[0].payload;

  return (
    <div className="rounded-lg bg-[var(--ink)] px-3.5 py-2.5 text-[var(--surface)]">
      <p className="text-xs opacity-80">{point.fullDate}</p>
      <p className="text-xs font-medium mt-0.5">{point.slotLabel}</p>
      <p className="text-base font-semibold tabular-nums mt-1">
        {point.value} <span className="text-xs font-normal opacity-80">mg/dl</span>
      </p>
    </div>
  );
}

export function ReportChart({ readings, title }) {
  const data = readings.map((reading) => ({
    id: reading.id,
    shortDate: formatShortDate(reading.date),
    fullDate: formatDisplayDate(reading.date),
    slotLabel: SLOT_LABELS[reading.slot] || reading.slot,
    value: reading.value,
  }));

  if (data.length === 0) {
    return (
      <section className="rounded-2xl bg-[var(--surface)] p-6 text-center">
        <p className="text-base font-medium text-[var(--ink)]">No chart data yet</p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Add readings in the {title.toLowerCase()} range to see your trend line.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl bg-[var(--surface)] p-6">
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 4 }}>
            <CartesianGrid
              stroke="#c4cdd3"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="shortDate"
              tick={{ fill: '#47555f', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              minTickGap={24}
            />
            <YAxis
              domain={['auto', 'auto']}
              tick={{ fill: '#47555f', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<ChartTooltip />} />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#355068"
              strokeWidth={2.5}
              dot={{ r: 3.5, fill: '#355068', strokeWidth: 0 }}
              activeDot={{ r: 5.5, fill: '#182026', strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
