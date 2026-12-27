// Lists the selected day's readings with Edit and Delete actions.
import { SLOT_LABELS } from '../utils/constants.js';

export function ReadingList({ readings, loading, deletingId, onEdit, onDelete }) {
  if (loading) {
    return (
      <div className="space-y-3 animate-pulse" aria-busy="true">
        <div className="h-[68px] rounded-2xl bg-[var(--surface)]" />
        <div className="h-[68px] rounded-2xl bg-[var(--surface)]" />
        <div className="h-[68px] rounded-2xl bg-[var(--surface)]" />
      </div>
    );
  }

  if (readings.length === 0) {
    return (
      <div className="rounded-2xl bg-[var(--surface)] p-8 text-center space-y-2">
        <p className="text-lg font-medium text-[var(--ink)]">No readings for this date</p>
        <p className="text-sm text-[var(--muted)]">
          Use the form to add your first reading for this day.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {readings.map((reading) => (
        <li
          key={reading.id}
          className="rounded-2xl bg-[var(--surface)] px-5 py-4 flex items-center justify-between gap-4"
        >
          <div className="min-w-0">
            <p className="text-sm font-medium text-[var(--muted)]">
              {SLOT_LABELS[reading.slot] || reading.slot}
            </p>
            <p className="text-2xl font-semibold tracking-tight tabular-nums text-[var(--ink)] leading-tight mt-0.5">
              {reading.value}{' '}
              <span className="text-sm font-normal text-[var(--muted)]">mg/dl</span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onEdit(reading)}
              className="press-btn rounded-lg bg-[var(--field)] px-3 py-1.5 text-sm font-medium text-[var(--ink)] cursor-pointer whitespace-nowrap"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(reading.id)}
              disabled={deletingId === reading.id}
              className="press-btn rounded-lg bg-[var(--danger-bg)] px-3 py-1.5 text-sm font-medium text-[var(--danger)] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {deletingId === reading.id ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
