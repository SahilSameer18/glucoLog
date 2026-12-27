// Form for adding a new reading or editing an existing one.
import { useState } from 'react';
import { SLOT_OPTIONS } from '../utils/constants.js';

export function ReadingForm({ editingReading, onSubmit, onCancel, error, submitting }) {
  const [slot, setSlot] = useState(editingReading?.slot || 'FASTING');
  const [value, setValue] = useState(editingReading ? String(editingReading.value) : '');

  async function handleSubmit(event) {
    event.preventDefault();

    // Send empty string as-is so the server returns the required-value message.
    const parsedValue = value.trim() === '' ? '' : Number(value);
    const saved = await onSubmit({ slot, value: parsedValue });

    if (saved && !editingReading) {
      setValue('');
    }
  }

  return (
    <section className="rounded-2xl bg-[var(--surface)] p-6">
      <h2 className="text-xl font-medium tracking-[-0.015em] text-[var(--ink)] mb-5">
        {editingReading ? 'Edit reading' : 'Add reading'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="flex flex-col gap-2">
          <label htmlFor="reading-slot" className="text-sm font-medium text-[var(--ink)]">
            Time slot
          </label>
          <select
            id="reading-slot"
            value={slot}
            onChange={(e) => setSlot(e.target.value)}
            className="w-full rounded-lg bg-[var(--field)] px-3.5 py-2.5 text-base text-[var(--ink)]"
          >
            {SLOT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="reading-value" className="text-sm font-medium text-[var(--ink)]">
            Glucose value (mg/dl)
          </label>
          <input
            id="reading-value"
            type="number"
            step="any"
            inputMode="numeric"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="40 to 600"
            className="w-full rounded-lg bg-[var(--field)] px-3.5 py-2.5 text-base tabular-nums text-[var(--ink)] placeholder:text-[var(--muted)]"
          />
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-[var(--danger-bg)] px-3.5 py-2.5 text-sm text-[var(--danger)]"
          >
            {error}
          </p>
        )}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="press-btn rounded-lg bg-[var(--accent)] px-5 py-2.5 text-base font-medium text-[var(--accent-ink)] hover:opacity-95 disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            {submitting
              ? 'Saving...'
              : editingReading
                ? 'Save changes'
                : 'Add reading'}
          </button>

          {editingReading && (
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="press-btn rounded-lg bg-[var(--field)] px-4 py-2.5 text-base font-medium text-[var(--ink)] cursor-pointer whitespace-nowrap"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
