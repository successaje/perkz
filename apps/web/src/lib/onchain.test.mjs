// Run with: pnpm test   (node --test, no extra dependencies)
import { test } from "node:test";
import assert from "node:assert/strict";
import { matchesOnchainPerk, onchainActiveFor, onchainRule } from "./onchain.ts";

const ISSUER = "0x93847647d7eb72a69E162117df6a8697dF53EDda";
const TOKEN = "0x1111111111111111111111111111111111111111";
const expected = { issuer: ISSUER, token: TOKEN, minShares: 0.1, minHoldDays: 30, decimals: 18 };
const stored = { issuer: ISSUER, token: TOKEN, minShares: 10n ** 17n, minHoldSeconds: 30 * 86400, active: true };
const reads = (perk) => async () => perk;

test("a rule is stored in token units and seconds", () => {
  assert.deepEqual(onchainRule(0.1, 30, 18), { minShares: 10n ** 17n, minHoldSeconds: 2_592_000 });
  assert.deepEqual(onchainRule(1, 0, 6), { minShares: 1_000_000n, minHoldSeconds: 0 });
});

test("small minimums survive the conversion", () => {
  // 0.01 share is the Founding Holder rule; floating point must not shave it.
  assert.equal(onchainRule(0.01, 0, 18).minShares, 10n ** 16n);
  assert.equal(onchainRule(0, 0, 18).minShares, 0n);
});

test("a matching onchain perk is accepted", async () => {
  assert.deepEqual(await matchesOnchainPerk(reads(stored), 12, expected), { ok: true });
});

test("address case does not matter", async () => {
  const lower = { ...stored, issuer: ISSUER.toLowerCase(), token: TOKEN.toUpperCase().replace("0X", "0x") };
  assert.deepEqual(await matchesOnchainPerk(reads(lower), 12, expected), { ok: true });
});

test("someone else's onchain perk is refused", async () => {
  const other = { ...stored, issuer: "0x000000000000000000000000000000000000dEaD" };
  assert.deepEqual(await matchesOnchainPerk(reads(other), 12, expected), { ok: false, reason: "issuer_mismatch" });
});

test("a perk for another stock is refused", async () => {
  const other = { ...stored, token: "0x2222222222222222222222222222222222222222" };
  assert.deepEqual(await matchesOnchainPerk(reads(other), 12, expected), { ok: false, reason: "stock_mismatch" });
});

test("a different rule is refused, on shares or on holding period", async () => {
  const looser = { ...stored, minShares: 10n ** 16n };
  const shorter = { ...stored, minHoldSeconds: 7 * 86400 };
  assert.equal((await matchesOnchainPerk(reads(looser), 12, expected)).reason, "rule_mismatch");
  assert.equal((await matchesOnchainPerk(reads(shorter), 12, expected)).reason, "rule_mismatch");
});

test("an id the registry does not have is refused", async () => {
  const missing = async () => { throw new Error("PerkNotFound"); };
  assert.deepEqual(await matchesOnchainPerk(missing, 999, expected), { ok: false, reason: "no_such_onchain_perk" });
});

test("only a live perk is claimable onchain", () => {
  assert.equal(onchainActiveFor("live"), true);
  for (const status of ["draft", "paused", "ended"]) assert.equal(onchainActiveFor(status), false);
});
