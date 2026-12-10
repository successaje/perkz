import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { DEMO_ADDRESS, demoHoldings } from "@/data/demo";
import { evaluate, sharesBucket } from "@/lib/eligibility";
import { getHoldings } from "@/lib/server/chain";
import { signPassToken } from "@/lib/server/pass-token";
import { holderRef, personalCode } from "@/lib/server/secrets";
import { getSession } from "@/lib/server/session";
import { getStocks } from "@/lib/server/stocks";
import { addRedemption, findRedemption, getBenefit, getPerk } from "@/lib/server/store";

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const body = (await req.json().catch(() => ({}))) as { demo?: boolean };
  const demo = body.demo === true;

  const session = demo ? { address: DEMO_ADDRESS } : await getSession();
  if (!session) return NextResponse.json({ error: "not_signed_in" }, { status: 401 });

  const perk = await getPerk(slug);
  if (!perk || perk.status !== "live") {
    return NextResponse.json({ error: "perk_not_found" }, { status: 404 });
  }

  const stocks = await getStocks();
  const stock = stocks.find((s) => s.symbol === perk.symbol);
  if (!stock) return NextResponse.json({ error: "stock_unavailable" }, { status: 409 });

  const holdings = demo ? demoHoldings(stocks) : await getHoldings(session.address, [stock]);
  const holding = holdings.find((h) => h.stock.symbol === perk.symbol);
  const eligibility = evaluate(perk, holding);

  if (eligibility.state !== "unlocked") {
    return NextResponse.json(
      { error: eligibility.state === "unknown" ? "tenure_unavailable" : "not_eligible", eligibility },
      { status: 403 },
    );
  }

  const ref = holderRef(session.address, perk.issuer.id);
  const existing = demo ? undefined : await findRedemption(perk.id, ref);

  if (!existing && perk.supply !== undefined && perk.claimed >= perk.supply) {
    return NextResponse.json({ error: "sold_out", eligibility }, { status: 409 });
  }

  const benefit = await getBenefit(perk.id);
  if (!benefit) return NextResponse.json({ error: "benefit_missing" }, { status: 500 });

  const redemption = existing ?? {
    id: `red_${randomUUID().slice(0, 12)}`,
    perkId: perk.id,
    holderRef: ref,
    sharesBucket: sharesBucket(eligibility.shares),
    heldDays: eligibility.heldDays,
    createdAt: new Date().toISOString(),
  };
  if (!existing && !demo) await addRedemption(redemption);

  const { token, expiresAt } = await signPassToken({
    perk: perk.slug,
    issuer: perk.issuer.id,
    holder: ref,
    symbol: perk.symbol,
    shares: sharesBucket(eligibility.shares),
    heldDays: eligibility.heldDays,
  });

  // Codes are personalised, so a shared code is distinguishable and checkable.
  const delivered = benefit.type === "code" ? { ...benefit, code: personalCode(benefit.code, perk.id, ref) } : benefit;

  return NextResponse.json({
    redemption: { id: redemption.id, createdAt: redemption.createdAt, repeat: Boolean(existing) },
    benefit: delivered,
    passToken: token,
    expiresAt,
    eligibility,
    demo,
  });
}
