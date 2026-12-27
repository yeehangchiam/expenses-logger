export function formatRM(num) {
  const val = Number.isFinite(num) ? num : 0;
  return `RM ${val.toFixed(2)}`;
}

export function formatDateTime(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function nowTimestamp() {
  return formatDateTime(new Date());
}

// Accept both "YYYY-MM-DD HH:MM" and full ISO timestamps
export function timestampToIso(ts) {
  if (!ts) return new Date().toISOString();
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(ts) ? ts.replace(' ', 'T') : ts;
  const d = new Date(normalized);
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}
