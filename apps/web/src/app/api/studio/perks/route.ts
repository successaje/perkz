import { NextResponse, type NextRequest } from "next/server";
import { buildPerk, perkInput } from "@/lib/server/perk-input";
import { getSession } from "@/lib/server/session";
import { getStockBySymbol } from "@/lib/server/stocks";
import { createPerk, listPerksByOwner, listRedemptions } from "@/lib/server/store";
import type { Benefit } from "@/lib/types";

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

  const parsed = perkInput.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input", issues: parsed.error.issues }, { status: 400 });
  }
  const v = parsed.data;
  const stock = await getStockBySymbol(v.symbol);
  if (!stock) return NextResponse.json({ error: "unknown_stock" }, { status: 400 });

  const perk = buildPerk(v, stock, session.address);
  await createPerk(perk, v.benefit as Benefit, v.issuerLogo);
  return NextResponse.json({ perk }, { status: 201 });
}
