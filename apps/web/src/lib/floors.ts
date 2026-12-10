/**
 * "Held at least X since when?" for any X, from one pass over a wallet's
 * transfers.
 *
 * A floor `{ since, amount }` means: from `since` until now, the balance has
 * never been below `amount`. Floors are kept as a staircase, earliest first,
 * with amounts strictly rising. A sale knocks out every floor above the new
 * balance, and what is left keeps its original date; a purchase adds a new
 * top floor dated today. So topping up from 0.05 to 0.1
 * shares starts a fresh clock for the 0.1 level while the 0.05 level keeps its
 * older one.
 */
export interface Floor<T> {
  since: number;
  amount: T;
}

export function pushBalance<T extends number | bigint>(floors: Floor<T>[], time: number, balance: T): void {
  // A sale removes every level above the new balance. The new, lower level has
  // been held for as long as the earliest of those, not just since the sale.
  let since = time;
  while (floors.length && floors[floors.length - 1].amount > balance) since = floors.pop()!.since;
  const top = floors.length ? floors[floors.length - 1].amount : 0;
  if (balance > top) floors.push({ since, amount: balance });
}

/** The start of the current unbroken stretch at or above `min`, if there is one. */
export function sinceAtLeast(floors: Floor<number>[] | undefined, min: number): number | undefined {
  return floors?.find((f) => f.amount >= min && f.amount > 0)?.since;
}
