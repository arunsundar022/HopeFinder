export function formatDate(date) {
  if (!date) return '—';
  const d = new Date(date);
  return d.toLocaleDateString();
}

export function formatScore(score) {
  if (score == null) return '—';
  return `${Math.round(Number(score) * 100)}%`;
}

export function formatDistance(km) {
  if (km == null || isNaN(km)) return '—';
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}
