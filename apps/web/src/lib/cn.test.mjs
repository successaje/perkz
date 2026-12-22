// Run with: pnpm test (node --test, no extra dependencies)
import { test } from "node:test";
import assert from "node:assert/strict";
import { cn } from "./cn.ts";

test("cn joins class names and drops falsy values", () => {
  assert.equal(cn("a", false, null, undefined, "b"), "a b");
  assert.equal(cn("a", { b: true, c: false }, ["d"]), "a b d");
});

test("cn lets a later Tailwind class override a conflicting earlier one", () => {
  assert.equal(cn("px-2 py-1", "px-4"), "py-1 px-4");
  assert.equal(cn("text-sm", "text-lg"), "text-lg");
});

test("cn keeps Tailwind classes that do not conflict", () => {
  assert.equal(cn("p-2", "m-2"), "p-2 m-2");
});

test("cn returns an empty string when nothing is given", () => {
  assert.equal(cn(), "");
});
