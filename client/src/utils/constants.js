// Shared time slot options and display labels.

export const SLOT_OPTIONS = [
  { value: 'FASTING', label: 'Morning (fasting)' },
  { value: 'AFTER_BREAKFAST', label: 'After breakfast' },
  { value: 'AFTER_LUNCH', label: 'After lunch' },
  { value: 'AFTER_DINNER', label: 'After dinner' },
];

export const SLOT_LABELS = Object.fromEntries(
  SLOT_OPTIONS.map((option) => [option.value, option.label])
);

