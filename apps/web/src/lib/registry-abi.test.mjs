// Run with: pnpm test   (node --test, no extra dependencies)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registryAbi } from "./onchain.ts";

// The app calls the registry through a hand-written ABI. If a signature there
// drifts from PerkzRegistry.sol, the call or the revert decoding fails at
// runtime, so each one is compared with the Solidity source.
const source = readFileSync(new URL("../../../../contracts/src/PerkzRegistry.sol", import.meta.url), "utf8");

/** `kind name(type name, ...)` declarations in the source, as `name(type,...)`. */
function declared(kind) {
  const found = new Set();
  const re = new RegExp(`\\b${kind}\\s+(\\w+)\\s*\\(([^)]*)\\)`, "g");
  for (const [, name, params] of source.matchAll(re)) {
    const types = params
      .split(",")
      .map((p) => p.trim().split(/\s+/)[0])
      .filter(Boolean);
    found.add(`${name}(${types.join(",")})`);
  }
  return found;
}

for (const kind of ["event", "error"]) {
  test(`every ${kind} in the app's registry ABI is declared in PerkzRegistry.sol`, () => {
    const onchain = declared(kind);
    const items = registryAbi.filter((i) => i.type === kind);
    assert.ok(items.length > 0);
    for (const item of items) {
      const sig = `${item.name}(${item.inputs.map((i) => i.type).join(",")})`;
      assert.ok(onchain.has(sig), `${sig} is not declared in the contract`);
    }
  });
}

test("every function in the app's registry ABI is in PerkzRegistry.sol", () => {
  const onchain = declared("function");
  for (const item of registryAbi.filter((i) => i.type === "function")) {
    // Public state variables get a generated getter and no `function` declaration.
    if (item.name === "claimedAt") {
      assert.match(source, /mapping\([^;]*\)\s+public\s+claimedAt/);
      continue;
    }
    if (item.name === "perkCount") {
      assert.match(source, /uint256\s+public\s+perkCount/);
      continue;
    }
    // getPerk returns a struct; the contract spells that as `Perk memory`.
    const sig = `${item.name}(${item.inputs.map((i) => i.type).join(",")})`;
    assert.ok(onchain.has(sig), `${sig} is not declared in the contract`);
  }
});
