export function isScrollable(m: {
  scrollWidth: number;
  clientWidth: number;
  scrollHeight: number;
  clientHeight: number;
}): boolean {
  return m.scrollWidth > m.clientWidth || m.scrollHeight > m.clientHeight;
}
