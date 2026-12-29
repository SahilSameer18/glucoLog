// Reports page showing daily, month-to-date, and previous-month summaries.
import { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar.jsx';
import { ReportCard } from '../components/ReportCard.jsx';
import { ReportChart } from '../components/ReportChart.jsx';
import { reportsApi } from '../api/reportsApi.js';
import { getErrorMessage } from '../api/axios.js';
import { getTodayDate, formatDisplayDate, isValidDateStr } from '../utils/date.js';
import { SLOT_LABELS } from '../utils/constants.js';

export function ReportsPage() {
  const [date, setDate] = useState(getTodayDate());
  const [chartRange, setChartRange] = useState('mtd');
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isValidDateStr(date)) {
      return;
    }

    let active = true;

    async function loadReports() {
      try {
        const [daily, mtd, monthly] = await Promise.all([
          reportsApi.get('daily', date),
          reportsApi.get('mtd', date),
          reportsApi.get('monthly', date),
        ]);
        if (active) {
          setReports({ daily, mtd, monthly });
        }
      } catch (err) {
        if (active) {
          // Clear stale reports so the previous date's data never stays on screen.
          setReports(null);
          setError(getErrorMessage(err));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadReports();

    return () => {
      active = false;
    };
  }, [date]);

  function handleDateChange(nextDate) {
    setDate(nextDate);
    setReports(null);
    if (!isValidDateStr(nextDate)) {
      setLoading(false);
      setError('Please select a valid date.');
      return;
    }
    setLoading(true);
    setError('');
  }

  return (
    <div className="min-h-[100dvh]">
      <Navbar />

      <main className="px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <h1 className="text-[clamp(2rem,4vw,2.5rem)] font-normal leading-[1.1] tracking-[-0.025em] text-[var(--ink)]">
                Reports
              </h1>
              <p className="mt-2 text-sm text-[var(--muted)] tabular-nums">
                {isValidDateStr(date)
                  ? `Summaries anchored to ${formatDisplayDate(date)}`
                  : 'Select a date to view summaries'}
              </p>
            </div>

            <div className="flex flex-col gap-2 w-full sm:w-auto">
              <label htmlFor="report-date" className="text-sm font-medium text-[var(--ink)]">
                Date
              </label>
              <input
                id="report-date"
                type="date"
                value={date}
                onChange={(e) => handleDateChange(e.target.value)}
                className="rounded-lg bg-[var(--surface)] px-3.5 py-2 text-base tabular-nums text-[var(--ink)]"
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-[var(--danger-bg)] px-4 py-3 text-sm text-[var(--danger)]"
            >
              {error}
            </p>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse" aria-busy="true">
              <div className="h-56 rounded-2xl bg-[var(--surface)]" />
              <div className="h-56 rounded-2xl bg-[var(--surface)]" />
              <div className="h-56 rounded-2xl bg-[var(--surface)]" />
            </div>
          ) : (
            reports && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <ReportCard title="Daily" report={reports.daily} />
                  <ReportCard title="Month-to-date" report={reports.mtd} />
                  <ReportCard title="Previous month" report={reports.monthly} />
                </div>

                <section className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h2 className="text-xl font-medium tracking-[-0.015em] text-[var(--ink)]">
                      Glucose trend
                    </h2>

                    <div className="inline-flex rounded-lg bg-[var(--surface)] p-1 self-start">
                      <button
                        type="button"
                        onClick={() => setChartRange('mtd')}
                        className={`press-btn rounded-md px-3 py-1.5 text-sm font-medium cursor-pointer whitespace-nowrap ${
                          chartRange === 'mtd'
                            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'text-[var(--muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        Month-to-date
                      </button>
                      <button
                        type="button"
                        onClick={() => setChartRange('monthly')}
                        className={`press-btn rounded-md px-3 py-1.5 text-sm font-medium cursor-pointer whitespace-nowrap ${
                          chartRange === 'monthly'
                            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'text-[var(--muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        Previous month
                      </button>
                    </div>
                  </div>

                  <ReportChart
                    readings={reports[chartRange].readings}
                    title={chartRange === 'mtd' ? 'Month-to-date' : 'Previous month'}
                  />
                </section>

                <section className="space-y-4">
                  <h2 className="text-xl font-medium tracking-[-0.015em] text-[var(--ink)]">
                    Readings for {formatDisplayDate(reports.daily.start)}
                  </h2>

                  {reports.daily.readings.length === 0 ? (
                    <div className="rounded-2xl bg-[var(--surface)] p-8 text-center">
                      <p className="text-base font-medium text-[var(--ink)]">
                        No readings for this date
                      </p>
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        Select another date or add a reading on the Readings page.
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {reports.daily.readings.map((reading) => (
                        <li
                          key={reading.id}
                          className="rounded-2xl bg-[var(--surface)] px-5 py-4 flex items-center justify-between gap-4"
                        >
                          <span className="text-base font-medium text-[var(--ink)]">
                            {SLOT_LABELS[reading.slot] || reading.slot}
                          </span>
                          <span className="text-xl font-semibold tabular-nums text-[var(--ink)]">
                            {reading.value}{' '}
                            <span className="text-sm font-normal text-[var(--muted)]">
                              mg/dl
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </>
            )
          )}
        </div>
      </main>
    </div>
  );
}
