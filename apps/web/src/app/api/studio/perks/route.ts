import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/server/session";
import { getStockBySymbol } from "@/lib/server/stocks";
import { createPerk, listPerksByOwner, listRedemptions } from "@/lib/server/store";
import type { Benefit, Perk } from "@/lib/types";

const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

const input = z.object({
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

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
  const perks = await listPerksByOwner(session.address);
  const redemptions = await listRedemptions(perks.map((p) => p.id));
  return NextResponse.json({ perks, redemptions });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "not_signed_in" }, { status: 401 });

  const parsed = input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input", issues: parsed.error.issues }, { status: 400 });
  }
  const v = parsed.data;
  const stock = await getStockBySymbol(v.symbol);
  if (!stock) return NextResponse.json({ error: "unknown_stock" }, { status: 400 });

  const id = `perk_${randomUUID().replace(/-/g, "").slice(0, 10)}`;
  const issuerId = `iss_${session.address.slice(2, 12).toLowerCase()}`;
  const perk: Perk = {
    id,
    slug: `${slugify(`${v.issuerName} ${withoutName(v.title, v.issuerName)}`)}-${id.slice(-4)}`,
    issuer: {
      id: issuerId,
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
    ownerAddress: session.address,
    createdAt: new Date().toISOString(),
  };
  await createPerk(perk, v.benefit as Benefit, v.issuerLogo);
  return NextResponse.json({ perk }, { status: 201 });
}
