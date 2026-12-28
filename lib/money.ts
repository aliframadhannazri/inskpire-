export function rm(cents: number | null | undefined): string {
  return `RM${((cents ?? 0) / 100).toFixed(2)}`;
}

export function toCents(text: string): number {
  const n = Number(text.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

export function shortDate(iso: string | null | undefined, lang: 'ms' | 'en' = 'en'): string {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString(lang === 'ms' ? 'ms-MY' : 'en-MY', { day: 'numeric', month: 'short', year: 'numeric' });
}
