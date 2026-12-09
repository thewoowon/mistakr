export function formatFunding(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return '비공개';

  if (amount >= 1_000_000_000) {
    const b = amount / 1_000_000_000;
    return `$${b >= 10 ? b.toFixed(0) : b.toFixed(1).replace(/\.0$/, '')}B`;
  }
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(0)}M`;
  }
  if (amount >= 1_000) {
    return `$${(amount / 1_000).toFixed(0)}K`;
  }
  return `$${amount}`;
}

export function formatYear(year: number | null | undefined): string {
  if (year === null || year === undefined) return '—';
  return year.toString();
}

export function formatYearRange(
  foundedYear: number | null | undefined,
  shutdownYear: number | null | undefined,
): string {
  return `${formatYear(foundedYear)}–${formatYear(shutdownYear)}`;
}

// 창업부터 폐업까지 버틴 햇수 (모르면 null)
export function lifespanYears(
  foundedYear: number | null | undefined,
  shutdownYear: number | null | undefined,
): number | null {
  if (!foundedYear || !shutdownYear || shutdownYear < foundedYear) return null;
  return Math.max(shutdownYear - foundedYear, 1);
}
