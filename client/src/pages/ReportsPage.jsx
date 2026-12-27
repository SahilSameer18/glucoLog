// Placeholder Reports page (built in Phase 5).
import { Navbar } from '../components/Navbar.jsx';

export function ReportsPage() {
  return (
    <div className="min-h-[100dvh]">
      <Navbar />

      <main className="px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-[clamp(2rem,4vw,2.5rem)] font-normal leading-[1.1] tracking-[-0.025em] text-[var(--ink)]">
            Reports
          </h1>
          <div className="mt-8 rounded-2xl bg-[var(--surface)] p-8">
            <p className="text-base text-[var(--muted)]">
              Daily, month-to-date, and previous month reports are coming next in Phase 5.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
