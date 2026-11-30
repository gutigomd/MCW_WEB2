export function formatPriceUah(priceMinor: number): string {
  const hryvnias = (priceMinor / 100).toFixed(2);
  return `${hryvnias} грн`;
}

export function calculatePreliminaryTotalMinor(priceMinor: number, quantity: number): number {
  if (!Number.isInteger(priceMinor) || priceMinor < 0 || !Number.isInteger(quantity) || quantity < 1) {
    return 0;
  }
  return priceMinor * quantity;
}

export function formatUtcDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
}

export function validateTagCandidate(raw: string, existing: string[]): string | null {
  const trimmed = raw.trim();
  if (trimmed.length < 1 || trimmed.length > 24) {
    return 'Тег після trim має містити від 1 до 24 символів.';
  }
  if (existing.length >= 5) {
    return 'Дозволено не більше 5 тегів.';
  }
  const normalized = trimmed.toLowerCase();
  if (existing.some((t) => t.trim().toLowerCase() === normalized)) {
    return 'Такий тег уже додано (порівняння без урахування регістру).';
  }
  return null;
}
