export function shortAddress(address: string, lead = 6, tail = 4) {
  if (address.length <= lead + tail + 1) return address;
  return `${address.slice(0, lead)}…${address.slice(-tail)}`;
}

/** Share counts: up to 4 decimals, trimmed, with thousands separators. */
export function formatShares(value: number) {
  if (!Number.isFinite(value)) return "0";
  const digits = value >= 100 ? 2 : value >= 1 ? 3 : 4;
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatCompact(value: number) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

export function formatDays(days: number) {
  if (days < 1) return "today";
  if (days < 60) return plural(days, "day");
  const months = Math.floor(days / 30);
  if (months < 24) return plural(months, "month");
  return plural(Math.floor(days / 365), "year");
}

export function formatDate(input: string | number | Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(input));
}
