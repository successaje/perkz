import { NextResponse, type NextRequest } from "next/server";
import { perkInput } from "@/lib/server/perk-input";
import { DRAFT_TTL_MS, getDraft, getPerk } from "@/lib/server/store";

/** Where a draft stands. The benefit (code, link or note) is never returned. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const draft = await getDraft((await params).id);
  if (!draft) return NextResponse.json({ error: "not_found", hint: "Unknown or expired draft." }, { status: 404 });

  const input = perkInput.safeParse(draft.input);
  const summary = input.success
    ? {
        issuerName: input.data.issuerName,
        title: input.data.title,
        symbol: input.data.symbol,
        minShares: input.data.minShares,
        minHoldDays: input.data.minHoldDays,
      }
    : undefined;

  if (draft.status === "pending") {
    return NextResponse.json({
      id: draft.id,
      status: "pending",
      perk: summary,
      approveUrl: `${req.nextUrl.origin}/studio/approve/${draft.id}`,
      expiresAt: new Date(new Date(draft.createdAt).getTime() + DRAFT_TTL_MS).toISOString(),
    });
  }
  const perk = draft.perkSlug ? await getPerk(draft.perkSlug) : undefined;
  return NextResponse.json({
    id: draft.id,
    status: "published",
    perk: summary,
    perkUrl: draft.perkSlug ? `${req.nextUrl.origin}/perks/${draft.perkSlug}` : undefined,
    // Set once the issuer has also registered the perk in PerkzRegistry on Base.
    onchainId: perk?.onchainId ?? null,
    live: perk?.status === "live",
  });
}
