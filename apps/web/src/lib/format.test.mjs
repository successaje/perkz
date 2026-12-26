// Run with: pnpm test (node --test, no extra dependencies)
import { test } from "node:test";
import assert from "node:assert/strict";
import { shortAddress, formatShares, formatCompact, plural, formatDays, formatDate } from "./format.ts";

const ADDRESS = "0x93847647aBcDeF0123456789aBcDeF012345EDda";

test("shortAddress keeps the start and the end of a wallet address", () => {
  assert.equal(shortAddress(ADDRESS), "0x9384…EDda");
  assert.equal(shortAddress(ADDRESS, 4, 2), "0x93…da");
});

test("shortAddress leaves alone anything it could not make shorter", () => {
  // 6 + 4 kept characters plus the ellipsis is 11, so 11 characters or fewer stay whole.
  assert.equal(shortAddress("0x123456789"), "0x123456789");
  assert.equal(shortAddress("0x1234567890"), "0x1234…7890");
  assert.equal(shortAddress(""), "");
});

test("formatShares shows fewer decimals as the holding grows", () => {
  assert.equal(formatShares(0.123456), "0.1235");
  assert.equal(formatShares(1.23456), "1.235");
  assert.equal(formatShares(123.456), "123.46");
  assert.equal(formatShares(18635), "18,635");
});

test("formatShares trims trailing zeros and never prints NaN or Infinity", () => {
  assert.equal(formatShares(0.1), "0.1");
  assert.equal(formatShares(2), "2");
  assert.equal(formatShares(0), "0");
  assert.equal(formatShares(NaN), "0");
  assert.equal(formatShares(Infinity), "0");
});

test("formatCompact shortens large counts to one decimal", () => {
  assert.equal(formatCompact(950), "950");
  assert.equal(formatCompact(18635), "18.6K");
  assert.equal(formatCompact(1140000), "1.1M");
});

test("plural picks the singular only for exactly one", () => {
  assert.equal(plural(1, "wallet"), "1 wallet");
  assert.equal(plural(0, "wallet"), "0 wallets");
  assert.equal(plural(2, "wallet"), "2 wallets");
  assert.equal(plural(2, "person", "people"), "2 people");
});

test("formatDays counts in days up to two months", () => {
  assert.equal(formatDays(0), "today");
  assert.equal(formatDays(1), "1 day");
  assert.equal(formatDays(30), "30 days");
  assert.equal(formatDays(59), "59 days");
});

test("formatDays switches to months at 60 days and to years at two years", () => {
  assert.equal(formatDays(60), "2 months");
  assert.equal(formatDays(365), "12 months");
  assert.equal(formatDays(719), "23 months");
  assert.equal(formatDays(720), "1 year");
  assert.equal(formatDays(730), "2 years");
});

test("formatDate prints a short US date and takes a Date, a timestamp or a date string", () => {
  // Built from local parts so the day is the same in any time zone the tests run in.
  const date = new Date(2026, 11, 26, 12);
  assert.equal(formatDate(date), "Dec 26, 2026");
  assert.equal(formatDate(date.getTime()), "Dec 26, 2026");
  assert.equal(formatDate(date.toISOString()), "Dec 26, 2026");
});

test("formatDate does not pad the day", () => {
  assert.equal(formatDate(new Date(2026, 0, 5, 12)), "Jan 5, 2026");
});
