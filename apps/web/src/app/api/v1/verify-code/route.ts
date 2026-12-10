import { NextResponse, type NextRequest } from "next/server";
import { personalCode } from "@/lib/server/secrets";
import { getBenefit, getPerk, listRedemptions } from "@/lib/server/store";

/**
 * Issuer-facing check for a plain-text code. Confirms the code was issued by
 * Perkz to a verified holder of this perk, and returns that holder's
 * issuer-specific reference so reuse can be spotted.
 *
 * A code proves a past redemption, not a current holding. For a live check,
 * use the button or the QR scan, which carry a fifteen-minute proof.
 */
export async function POST(req: NextRequest) {
  const { perk: slug, code } = (await req.json().catch(() => ({}))) as { perk?: string; code?: string };
  if (!slug || !code) return NextResponse.json({ valid: false, error: "missing_fields" }, { status: 400 });

  const perk = await getPerk(slug);
  const benefit = perk ? await getBenefit(perk.id) : undefined;
  if (!perk || benefit?.type !== "code") return NextResponse.json({ valid: false, error: "perk_has_no_code" }, { status: 404 });

  const wanted = code.trim().toUpperCase();
  const match = (await listRedemptions([perk.id])).find(
    (r) => personalCode(benefit.code, perk.id, r.holderRef).toUpperCase() === wanted,
  );
  if (!match) return NextResponse.json({ valid: false, error: "unknown_code" });

  return NextResponse.json({
    valid: true,
    perk: perk.slug,
    active: perk.status === "live",
    holder: match.holderRef,
    redeemedAt: match.createdAt,
  });
}
