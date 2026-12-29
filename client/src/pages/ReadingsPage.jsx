// Main readings page with date picker, add/edit form, and daily readings list.
import { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar.jsx';
import { ReadingForm } from '../components/ReadingForm.jsx';
import { ReadingList } from '../components/ReadingList.jsx';
import { readingsApi } from '../api/readingsApi.js';
import { getErrorMessage } from '../api/axios.js';
import { getTodayDate, isValidDateStr } from '../utils/date.js';

export function ReadingsPage() {
  const [date, setDate] = useState(getTodayDate());
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  async function refreshReadings(targetDate) {
    if (!isValidDateStr(targetDate)) {
      setReadings([]);
      setLoading(false);
      setLoadError('Please select a valid date.');
      return;
    }

    setLoading(true);
    setLoadError('');

    try {
      const data = await readingsApi.list(targetDate);
      setReadings(data.readings);
    } catch (err) {
      setReadings([]);
      setLoadError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!isValidDateStr(date)) {
      return;
    }

    let active = true;

    async function load() {
      try {
        const data = await readingsApi.list(date);
        if (active) setReadings(data.readings);
      } catch (err) {
        if (active) {
          // Clear stale readings so the previous date's list never stays on screen.
          setReadings([]);
          setLoadError(getErrorMessage(err));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [date]);

  function handleDateChange(nextDate) {
    setDate(nextDate);
    setReadings([]);
    setFormError('');
    setEditingReading(null);
    if (!isValidDateStr(nextDate)) {
      setLoading(false);
      setLoadError('Please select a valid date.');
      return;
    }
    setLoading(true);
    setLoadError('');
  }

  async function handleSubmit({ slot, value }) {
    setFormError('');
    setSubmitting(true);

    try {
      if (editingReading) {
        await readingsApi.update(editingReading.id, { date, slot, value });
        setEditingReading(null);
      } else {
        await readingsApi.create({ date, slot, value });
      }
      await refreshReadings(date);
      return true;
    } catch (err) {
      setFormError(getErrorMessage(err));
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    setLoadError('');
    setDeletingId(id);

    try {
      await readingsApi.remove(id);
      if (editingReading?.id === id) {
        setEditingReading(null);
      }
      await refreshReadings(date);
    } catch (err) {
      setLoadError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  }

  function handleEdit(reading) {
    setFormError('');
    setEditingReading(reading);
  }

  function handleCancelEdit() {
    setFormError('');
    setEditingReading(null);
  }

  const average =
    readings.length > 0
      ? (readings.reduce((sum, item) => sum + item.value, 0) / readings.length).toFixed(1)
      : null;

  return (
    <div className="min-h-[100dvh]">
      <Navbar />

      <main className="px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <h1 className="text-[clamp(2rem,4vw,2.5rem)] font-normal leading-[1.1] tracking-[-0.025em] text-[var(--ink)]">
                Readings
              </h1>
              <p className="mt-2 text-sm text-[var(--muted)] tabular-nums">
                {readings.length} of 4 logged
                {average !== null ? ` · Average ${average} mg/dl` : ''}
              </p>
            </div>

            <div className="flex flex-col gap-2 w-full sm:w-auto">
              <label htmlFor="reading-date" className="text-sm font-medium text-[var(--ink)]">
                Date
              </label>
              <input
                id="reading-date"
                type="date"
                value={date}
                onChange={(e) => handleDateChange(e.target.value)}
                className="rounded-lg bg-[var(--surface)] px-3.5 py-2 text-base tabular-nums text-[var(--ink)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              {/* Remount when switching between add and edit so state resets cleanly. */}
              <ReadingForm
                key={editingReading ? editingReading.id : 'new'}
                editingReading={editingReading}
                onSubmit={handleSubmit}
                onCancel={handleCancelEdit}
                error={formError}
                submitting={submitting}
              />
            </div>

            <div className="lg:col-span-7 space-y-4">
              {loadError && (
                <p
                  role="alert"
                  className="rounded-lg bg-[var(--danger-bg)] px-4 py-3 text-sm text-[var(--danger)]"
                >
                  {loadError}
                </p>
              )}

              <ReadingList
                readings={readings}
                loading={loading}
                deletingId={deletingId}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
