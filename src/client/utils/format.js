// Formatació de valors per a la interfície en català.

export function formatPercent(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return '0 %';
  }
  return Math.round(number) + ' %';
}

export function formatDate(value) {
  if (typeof value !== 'string' || value.length === 0) {
    return '';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat('ca-ES', { dateStyle: 'short', timeStyle: 'short' }).format(date);
}
