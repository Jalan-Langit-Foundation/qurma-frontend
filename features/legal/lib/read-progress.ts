export function readProgressPercent(
  scrollTop: number,
  scrollHeight: number,
  clientHeight: number,
  tolerancePx = 4,
): number {
  const scrollable = scrollHeight - clientHeight;
  if (scrollable <= tolerancePx) return 100;
  if (scrollTop >= scrollable - tolerancePx) return 100;
  const ratio = Math.max(0, scrollTop) / scrollable;
  return Math.min(100, Math.floor(ratio * 100));
}
