export const PERIOD_OPTIONS = [
  {
    id: 'morning',
    label: 'Morning',
    defaultTime: '08:00',
    hint: 'Example: 6:00 AM – 11:59 AM',
  },
  {
    id: 'afternoon',
    label: 'Afternoon',
    defaultTime: '13:00',
    hint: 'Example: 12:00 PM – 4:59 PM',
  },
  {
    id: 'evening',
    label: 'Evening',
    defaultTime: '20:00',
    hint: 'Example: 5:00 PM – 11:59 PM',
  },
];

export const PERIOD_LABELS = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
};

export function pad2(num) {
  return String(num).padStart(2, '0');
}

export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  return `${year}-${month}-${day}`;
}

export function getLocalTimeString(date = new Date()) {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

export function parseLocalDate(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr || '')) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  if (
    parsed.getFullYear() !== y ||
    parsed.getMonth() !== m - 1 ||
    parsed.getDate() !== d
  ) {
    return null;
  }
  return parsed;
}

export function addDays(dateStr, days) {
  const parsed = parseLocalDate(dateStr) || new Date();
  parsed.setDate(parsed.getDate() + days);
  return getLocalDateString(parsed);
}

export function formatDisplayDate(dateStr, options) {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) return dateStr || '';
  const defaultOptions = options || {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  };
  return parsed.toLocaleDateString(undefined, defaultOptions);
}

export function formatShortDate(dateStr) {
  return formatDisplayDate(dateStr, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTime12Hour(hhmm) {
  if (!/^\d{2}:\d{2}$/.test(hhmm || '')) return hhmm || '';
  const [rawHour, rawMinute] = hhmm.split(':').map(Number);
  const suffix = rawHour >= 12 ? 'PM' : 'AM';
  const hour12 = rawHour % 12 === 0 ? 12 : rawHour % 12;
  return `${hour12}:${pad2(rawMinute)} ${suffix}`;
}

export function formatRecordedTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function isValidTime(hhmm) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(hhmm || '');
}

export function getMinutesFromHHMM(hhmm) {
  if (!isValidTime(hhmm)) return 0;
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function isDateInRange(dateStr, startDate, endDate) {
  if (!dateStr || !startDate || !endDate) return false;
  return dateStr >= startDate && dateStr <= endDate;
}

export function getTimeUntilLabel(targetHHMM, now = new Date()) {
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const targetMinutes = getMinutesFromHHMM(targetHHMM);
  const diff = targetMinutes - currentMinutes;

  if (diff < 0) return 'Time passed';
  if (diff === 0) return 'Due now';
  if (diff < 60) return `In ${diff} min`;

  const hours = Math.floor(diff / 60);
  const mins = diff % 60;
  if (mins === 0) return `In ${hours} hr`;
  return `In ${hours}h ${mins}m`;
}

export function createDoseKey(medicineId, dateStr, time) {
  return `${medicineId}::${dateStr}::${time}`;
}

export function getScheduleDateStatus(dateStr, startDate, endDate) {
  if (dateStr < startDate) return 'upcoming';
  if (dateStr > endDate) return 'completed';
  return 'active';
}

export function isToday(dateStr) {
  return dateStr === getLocalDateString();
}

export function isYesterday(dateStr) {
  return dateStr === addDays(getLocalDateString(), -1);
}

export function getFriendlyDateHeading(dateStr) {
  if (isToday(dateStr)) return `Today — ${formatDisplayDate(dateStr)}`;
  if (isYesterday(dateStr)) return `Yesterday — ${formatDisplayDate(dateStr)}`;
  return formatDisplayDate(dateStr);
}
