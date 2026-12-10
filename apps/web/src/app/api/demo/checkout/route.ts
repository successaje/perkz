import { NextResponse, type NextRequest } from "next/server";
import { verifyPassToken } from "@/lib/server/pass-token";

const PERK = "garage-nine-holders-ten";

/**
 * Stands in for a shop's own server. It receives the pass token from the
 * browser, checks it, and decides the discount. This is all an issuer writes.
 */
export async function POST(req: NextRequest) {
  const { token } = (await req.json().catch(() => ({}))) as { token?: string };
  if (!token) return NextResponse.json({ ok: false, reason: "missing_token" }, { status: 400 });
  try {
    const proof = await verifyPassToken(token);
    if (proof.perk !== PERK) return NextResponse.json({ ok: false, reason: "wrong_perk" }, { status: 400 });
    return NextResponse.json({
      ok: true,
      discountPercent: 10,
      proof: { holder: proof.holder, symbol: proof.symbol, shares: proof.shares, heldDays: proof.heldDays, expiresAt: proof.exp },
    });
  } catch {
    return NextResponse.json({ ok: false, reason: "invalid_or_expired" }, { status: 401 });
  }
}
