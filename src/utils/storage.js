import { createDoseKey, isValidTime } from './dateUtils';

const STORAGE_KEYS = {
  medicines: 'medireminder_v1_medicines',
  history: 'medireminder_v1_history',
  notified: 'medireminder_v1_notified',
};

function sanitizeMedicine(item) {
  if (!item || typeof item !== 'object') return null;
  if (typeof item.id !== 'string' || typeof item.name !== 'string') return null;

  const reminders = Array.isArray(item.reminders)
    ? item.reminders
        .filter(
          (r) =>
            r &&
            typeof r === 'object' &&
            ['morning', 'afternoon', 'evening'].includes(r.period) &&
            isValidTime(r.time)
        )
        .map((r) => ({ period: r.period, time: r.time }))
    : [];

  if (reminders.length === 0) return null;

  const stock = Number.isFinite(Number(item.stock))
    ? Math.max(0, Math.floor(Number(item.stock)))
    : 0;
  const lowStockThreshold = Number.isFinite(Number(item.lowStockThreshold))
    ? Math.max(0, Math.floor(Number(item.lowStockThreshold)))
    : 5;

  return {
    id: item.id,
    name: item.name.trim(),
    dosage: typeof item.dosage === 'string' ? item.dosage.trim() : '',
    startDate: typeof item.startDate === 'string' ? item.startDate : '',
    endDate: typeof item.endDate === 'string' ? item.endDate : '',
    reminders,
    stock,
    lowStockThreshold,
    createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
  };
}

function sanitizeHistoryEntry(entry) {
  if (!entry || typeof entry !== 'object') return null;
  if (
    typeof entry.medicineId !== 'string' ||
    typeof entry.date !== 'string' ||
    !isValidTime(entry.time) ||
    !['taken', 'missed'].includes(entry.status)
  ) {
    return null;
  }

  const doseKey =
    typeof entry.doseKey === 'string' && entry.doseKey.length > 0
      ? entry.doseKey
      : createDoseKey(entry.medicineId, entry.date, entry.time);

  return {
    doseKey,
    medicineId: entry.medicineId,
    medicineName:
      typeof entry.medicineName === 'string' ? entry.medicineName : 'Medicine',
    dosage: typeof entry.dosage === 'string' ? entry.dosage : '',
    date: entry.date,
    time: entry.time,
    period: ['morning', 'afternoon', 'evening'].includes(entry.period)
      ? entry.period
      : 'morning',
    status: entry.status,
    recordedAt:
      typeof entry.recordedAt === 'string'
        ? entry.recordedAt
        : new Date().toISOString(),
  };
}

export function deduplicateHistory(entries) {
  const map = new Map();
  for (const raw of entries) {
    const clean = sanitizeHistoryEntry(raw);
    if (!clean) continue;
    const existing = map.get(clean.doseKey);
    if (!existing || clean.recordedAt >= existing.recordedAt) {
      map.set(clean.doseKey, clean);
    }
  }
  return Array.from(map.values());
}

export function loadMedicines() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.medicines);
    if (!raw) return { data: [], error: null };
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { data: [], error: null };
    const cleaned = parsed.map(sanitizeMedicine).filter(Boolean);
    return { data: cleaned, error: null };
  } catch {
    return {
      data: [],
      error: 'Could not read saved medicines from browser storage.',
    };
  }
}

export function saveMedicines(medicines) {
  try {
    window.localStorage.setItem(STORAGE_KEYS.medicines, JSON.stringify(medicines));
    return { ok: true, error: null };
  } catch {
    return {
      ok: false,
      error: 'Could not save medicines. Please check browser storage settings.',
    };
  }
}

export function loadHistory() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.history);
    if (!raw) return { data: [], error: null };
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { data: [], error: null };
    return { data: deduplicateHistory(parsed), error: null };
  } catch {
    return {
      data: [],
      error: 'Could not read dose history from browser storage.',
    };
  }
}

export function saveHistory(history) {
  try {
    const deduped = deduplicateHistory(history);
    window.localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(deduped));
    return { ok: true, error: null };
  } catch {
    return {
      ok: false,
      error: 'Could not save dose history. Please check browser storage settings.',
    };
  }
}

export function loadNotifiedKeys() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.notified);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveNotifiedKeys(notifiedMap) {
  try {
    window.localStorage.setItem(STORAGE_KEYS.notified, JSON.stringify(notifiedMap));
  } catch {
    // Non-fatal; in-app notifications still function.
  }
}
