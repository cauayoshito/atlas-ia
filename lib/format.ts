const MONTHS_PT = [
  "jan", "fev", "mar", "abr", "mai", "jun",
  "jul", "ago", "set", "out", "nov", "dez",
];

/** "2024-05" -> "mai/24". */
export function formatMonth(iso: string): string {
  const [y, m] = iso.split("-");
  const idx = Number(m) - 1;
  return `${MONTHS_PT[idx] ?? m}/${y.slice(2)}`;
}

/** "2024-05" -> "mai/2024". */
export function formatMonthLong(iso: string): string {
  const [y, m] = iso.split("-");
  const idx = Number(m) - 1;
  return `${MONTHS_PT[idx] ?? m}/${y}`;
}

/** 52.1 -> "52,1%" (pt-BR decimal comma). */
export function formatPct(n: number): string {
  return `${n.toString().replace(".", ",")}%`;
}
