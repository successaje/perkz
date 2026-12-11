import "server-only";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { Address, Perk, Stock } from "@/lib/types";

/**
 * What a perk is made from, and how one is built. Shared by the Studio form
 * and by drafts that agents prepare for a person to approve.
 */
const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

export const perkInput = z.object({
  issuerName: z.string().trim().min(2).max(40),
  issuerTagline: z.string().trim().max(80).default(""),
  symbol: z.string().min(2).max(12),
  kind: z.enum(["discount", "access", "content", "role", "event", "allowlist"]),
  // Pasted text often carries tabs and line breaks; fold them into single spaces.
  title: z.string().transform(oneLine).pipe(z.string().min(4).max(80)),
  summary: z.string().transform(oneLine).pipe(z.string().min(4).max(120)),
  description: z.string().trim().max(600).default(""),
  value: z.string().trim().min(1).max(6),
  valueLabel: z.string().trim().max(12).default(""),
  minShares: z.number().min(0).max(1_000_000),
  minHoldDays: z.number().int().min(0).max(3650),
  supply: z.number().int().min(1).max(1_000_000).optional(),
  // A small raster image, already resized in the browser. SVG is refused: it can carry script.
  issuerLogo: z
    .string()
    .max(140_000)
    .regex(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/)
    .optional(),
  benefit: z.discriminatedUnion("type", [
    z.object({ type: z.literal("code"), code: z.string().trim().min(1).max(64) }),
    z.object({ type: z.literal("link"), url: z.url(), label: z.string().trim().min(1).max(40) }),
    z.object({ type: z.literal("note"), text: z.string().trim().min(1).max(400) }),
  ]),
});

/** URL-safe, cut at a word boundary so a slug never ends mid-word. */
const slugify = (s: string, max = 44) => {
  const words = s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ");
  let out = "";
  for (const w of words) {
    if ((out ? out.length + 1 : 0) + w.length > max) break;
    out = out ? `${out}-${w}` : w;
  }
  return out || "perk";
};

/** The headline usually repeats the issuer's name; say it once in the link. */
function withoutName(title: string, name: string) {
  const i = title.toLowerCase().indexOf(name.toLowerCase());
  if (i === -1) return title;
  // Drop the name and a dangling "at" or "from" before it.
  return (title.slice(0, i).replace(/\b(at|from|by|with)\s*$/i, "") + title.slice(i + name.length)).trim();
}

export type PerkInput = z.infer<typeof perkInput>;

/** A new live perk, owned by `owner`. Nothing is stored here. */
export function buildPerk(v: PerkInput, stock: Stock, owner: Address): Perk {
  const id = `perk_${randomUUID().replace(/-/g, "").slice(0, 10)}`;
  return {
    id,
    slug: `${slugify(`${v.issuerName} ${withoutName(v.title, v.issuerName)}`)}-${id.slice(-4)}`,
    issuer: {
      id: `iss_${owner.slice(2, 12).toLowerCase()}`,
      name: v.issuerName,
      tagline: v.issuerTagline,
      ...(v.issuerLogo ? { logoUrl: `/api/perks/logo/${id}` } : {}),
    },
    symbol: stock.symbol,
    kind: v.kind,
    title: v.title,
    summary: v.summary,
    description: v.description,
    terms: [],
    value: v.value.toUpperCase(),
    valueLabel: v.valueLabel,
    minShares: v.minShares,
    minHoldDays: v.minHoldDays,
    supply: v.supply,
    claimed: 0,
    status: "live",
    sample: false,
    ownerAddress: owner,
    createdAt: new Date().toISOString(),
  };
}
