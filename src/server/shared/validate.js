export function parseId(raw) {
  const value = Number(raw);
  if (Number.isInteger(value) && value > 0) {
    return value;
  }
  return null;
}
