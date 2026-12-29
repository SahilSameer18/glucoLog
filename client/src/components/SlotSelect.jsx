// Custom accessible dropdown styled to match the Deeper Mist Slate theme.
import { useEffect, useRef, useState } from 'react';
import { SLOT_LABELS, SLOT_OPTIONS } from '../utils/constants.js';

export function SlotSelect({ id, value, onChange }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  // Close the menu when clicking outside or pressing Escape.
  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  function handleSelect(nextValue) {
    onChange(nextValue);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full rounded-lg bg-[var(--field)] px-3.5 py-2.5 text-base text-[var(--ink)] flex items-center justify-between gap-3 cursor-pointer text-left"
      >
        <span>{SLOT_LABELS[value] || value}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`w-4 h-4 text-[var(--muted)] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        >
          <path d="M6 8l4 4 4-4" />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          aria-labelledby={id}
          className="absolute left-0 right-0 z-20 mt-2 rounded-xl bg-[var(--surface)] p-1.5 ring-1 ring-[#182026]/10 space-y-0.5"
        >
          {SLOT_OPTIONS.map((option) => {
            const isSelected = option.value === value;
            return (
              <li key={option.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => handleSelect(option.value)}
                  className={`w-full rounded-lg px-3 py-2 text-left text-base cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-medium'
                      : 'text-[var(--ink)] hover:bg-[var(--field)]'
                  }`}
                >
                  {option.label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
