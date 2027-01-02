// Run with: pnpm test   (node --test, no extra dependencies)
import { test } from "node:test";
import assert from "node:assert/strict";
import { pushBalance, sinceAtLeast } from "./floors.ts";

const DAY = 86400;
/** Replays [day, balance-after] pairs and returns the floors. */
function replay(steps) {
  const floors = [];
  for (const [day, balance] of steps) pushBalance(floors, day * DAY, balance);
  return floors;
}
const day = (floors, min) => { const s = sinceAtLeast(floors, min); return s === undefined ? undefined : s / DAY; };

test("a single purchase starts every level's clock that day", () => {
  const f = replay([[10, 1]]);
  assert.equal(day(f, 0.1), 10);
  assert.equal(day(f, 1), 10);
  assert.equal(day(f, 2), undefined);
});

test("topping up restarts the clock only for the higher level", () => {
  // 0.05 held for six months, then topped up to 0.1 on day 180.
  const f = replay([[0, 0.05], [180, 0.1]]);
  assert.equal(day(f, 0.05), 0);
  assert.equal(day(f, 0.1), 180); // not day 0
});

test("a partial sale keeps the lower level's clock and resets the higher", () => {
  const f = replay([[0, 1], [50, 0.2], [60, 1]]);
  assert.equal(day(f, 0.1), 0);
  assert.equal(day(f, 0.2), 0);
  assert.equal(day(f, 1), 60);
});

test("dipping below the minimum, even briefly, restarts that level", () => {
  const f = replay([[0, 0.5], [30, 0.09], [31, 0.5]]);
  assert.equal(day(f, 0.1), 31);
  assert.equal(day(f, 0.05), 0);
});

test("selling everything clears every clock", () => {
  const f = replay([[0, 1], [40, 0], [41, 1]]);
  assert.equal(day(f, 0.1), 41);
  assert.equal(replay([[0, 1], [40, 0]]).length, 0);
});

test("many small buys: each level dates from when it was first reached", () => {
  const f = replay([[0, 0.02], [10, 0.04], [20, 0.06], [30, 0.08], [40, 0.1]]);
  assert.equal(day(f, 0.01), 0);
  assert.equal(day(f, 0.05), 20);
  assert.equal(day(f, 0.1), 40);
});

test("an exact-minimum balance qualifies; a zero minimum never matches an empty wallet", () => {
  assert.equal(day(replay([[5, 0.1]]), 0.1), 5);
  assert.equal(day(replay([[5, 0]]), 0), undefined);
});

test("works on raw bigint units too", () => {
  const floors = [];
  pushBalance(floors, 1, 5_000_000n);
  pushBalance(floors, 2, 10_000_000n);
  pushBalance(floors, 3, 7_000_000n);
  // 7M has been held since the top-up on day 2, not since the sale on day 3.
  assert.deepEqual(floors, [{ since: 1, amount: 5_000_000n }, { since: 2, amount: 7_000_000n }]);
});

test("a transfer that leaves the balance unchanged adds no floor and moves no clock", () => {
  const f = replay([[0, 1], [20, 1]]);
  assert.deepEqual(f, [{ since: 0, amount: 1 }]);
  assert.equal(day(f, 1), 0);
});

test("no floors at all means no qualifying stretch", () => {
  assert.equal(sinceAtLeast(undefined, 0.1), undefined);
  assert.equal(sinceAtLeast([], 0.1), undefined);
});

test("a sale to a lower level, then a smaller top-up, never lifts the clock above the old level", () => {
  // 1 share from day 0, down to 0.5 on day 10, back up to 0.8 on day 20.
  const f = replay([[0, 1], [10, 0.5], [20, 0.8]]);
  assert.equal(day(f, 0.5), 0);   // never dipped below 0.5
  assert.equal(day(f, 0.8), 20);  // 0.8 was only reached on day 20
  assert.equal(day(f, 1), undefined);
});

test("a sale that knocks out several floors dates the new level from the earliest of them", () => {
  // 1 from day 0, 2 from day 10, 3 from day 20, then down to 1.5 on day 30.
  const f = replay([[0, 1], [10, 2], [20, 3], [30, 1.5]]);
  assert.deepEqual(f, [{ since: 0, amount: 1 }, { since: 10 * DAY, amount: 1.5 }]);
  // The balance has been at least 1.5 since day 10, not since the sale.
  assert.equal(day(f, 1.5), 10);
  assert.equal(day(f, 2), undefined);
});

test("selling down to exactly an existing level keeps that level's original date", () => {
  const f = replay([[0, 1], [10, 2], [30, 1]]);
  assert.deepEqual(f, [{ since: 0, amount: 1 }]);
  assert.equal(day(f, 1), 0);
});
