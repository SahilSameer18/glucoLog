// Displays summary stats (average, highest, lowest, count) for one report range.
import { formatDateRange } from '../utils/date.js';

export function ReportCard({ title, report }) {
  const { start, end, stats } = report;

  return (
    <section className="rounded-2xl bg-[var(--surface)] p-6 flex flex-col justify-between gap-6">
      <div>
        <h2 className="text-xl font-medium tracking-[-0.015em] text-[var(--ink)]">
          {title}
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)] tabular-nums">
          {formatDateRange(start, end)}
        </p>
      </div>

      {stats.count === 0 ? (
        <div className="py-4">
          <p className="text-base font-medium text-[var(--ink)]">No readings yet</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            No glucose readings were logged in this range.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div>
            <p className="text-sm text-[var(--muted)]">Average</p>
            <p className="mt-1 text-[2.75rem] font-normal leading-[0.98] tracking-[-0.03em] tabular-nums text-[var(--ink)]">
              {stats.average.toFixed(1)}{' '}
              <span className="text-sm font-normal text-[var(--muted)] tracking-normal">
                mg/dl
              </span>
            </p>
          </div>

          <dl className="grid grid-cols-3 gap-4">
            <div>
              <dt className="text-xs text-[var(--muted)]">Highest</dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums text-[var(--ink)]">
                {stats.highest}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--muted)]">Lowest</dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums text-[var(--ink)]">
                {stats.lowest}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--muted)]">Readings</dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums text-[var(--ink)]">
                {stats.count}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </section>
  );
}
