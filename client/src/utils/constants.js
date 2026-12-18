export const TRAVEL_STYLES = ['BUDGET', 'STANDARD', 'LUXURY'];

export const DESTINATION_CATEGORIES = [
  'NATURE',
  'CULTURE',
  'ADVENTURE',
  'RELIGIOUS',
  'CITY',
];

export const ALLOWED_INTERESTS = [
  'Trekking',
  'Culture & Heritage',
  'Wildlife & Safari',
  'Pilgrimage & Spiritual',
  'Mountain Views',
  'Adventure Sports',
  'Photography',
  'Food & Tea',
  'Wellness & Yoga',
  'City & Shopping',
];

export const ALLOWED_ACTIVITIES = [
  'Hiking',
  'Paragliding',
  'Jungle Safari',
  'Boating',
  'Temple Tour',
  'Mountain Flight',
  'Cycling',
  'Photography Walk',
  'Village Homestay',
  'Tea Garden Tour',
  'Rafting',
  'Sunrise Viewing',
];

export const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

export function formatNPR(amount) {
  return `NPR ${Number(amount || 0).toLocaleString('en-NP')}`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
