export const SPECIALIZATIONS = [
  'Cardiology',
  'Dermatology',
  'Endocrinology',
  'ENT',
  'Gastroenterology',
  'General Medicine',
  'Gynecology',
  'Nephrology',
  'Neurology',
  'Oncology',
  'Ophthalmology',
  'Orthopedics',
  'Pediatrics',
  'Psychiatry',
  'Pulmonology',
  'Urology',
] as const;

/**
 * The condition colours are the app's visual vocabulary: the same colour
 * means the same thing on the dashboard band, badges, filter chips and charts.
 */
export const CONDITIONS = [
  { value: 'critical', label: 'Critical', color: 'var(--c-critical)' },
  { value: 'under_observation', label: 'Under observation', color: 'var(--c-observation)' },
  { value: 'recovering', label: 'Recovering', color: 'var(--c-recovering)' },
  { value: 'stable', label: 'Stable', color: 'var(--c-stable)' },
  { value: 'discharged', label: 'Discharged', color: 'var(--c-discharged)' },
] as const;

export const CONDITION_MAP = Object.fromEntries(CONDITIONS.map((c) => [c.value, c])) as Record<
  (typeof CONDITIONS)[number]['value'],
  (typeof CONDITIONS)[number]
>;

export const GENDERS = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'other', label: 'Other' },
] as const;

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'name_asc', label: 'Name A–Z' },
  { value: 'name_desc', label: 'Name Z–A' },
] as const;

export const PAGE_SIZES = [10, 20, 50] as const;
