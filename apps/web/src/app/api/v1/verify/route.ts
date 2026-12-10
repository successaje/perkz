import { NextResponse, type NextRequest } from "next/server";
import { verifyPassToken } from "@/lib/server/pass-token";
import { getPerk } from "@/lib/server/store";

/**
 * Issuer-facing check. Send the pass token a holder's browser handed you;
 * get back what it proves. No wallet address is ever returned.
 */
export async function POST(req: NextRequest) {
  const { token } = (await req.json().catch(() => ({}))) as { token?: string };
  if (!token) return NextResponse.json({ valid: false, error: "missing_token" }, { status: 400 });
  try {
    const claims = await verifyPassToken(token);
    const perk = await getPerk(claims.perk).catch(() => undefined);
    return NextResponse.json({
      valid: true,
      perk: claims.perk,
      title: perk?.title ?? null,
      issuer: perk?.issuer.name ?? null,
      active: perk ? perk.status === "live" : false,
      holder: claims.holder,
      symbol: claims.symbol,
      shares: claims.shares,
      heldDays: claims.heldDays,
      expiresAt: claims.exp,
    });
  } catch {
    return NextResponse.json({ valid: false, error: "invalid_or_expired" }, { status: 200 });
  }
}
