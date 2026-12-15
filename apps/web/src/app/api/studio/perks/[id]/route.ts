import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { matchesOnchainPerk, REGISTRY_ADDRESS, registryAbi } from "@/lib/onchain";
import { publicClient } from "@/lib/server/chain";
import { getSession } from "@/lib/server/session";
import { getStockBySymbol } from "@/lib/server/stocks";
import { getPerkById, updatePerk } from "@/lib/server/store";

const input = z.object({
  status: z.enum(["live", "paused", "ended"]).optional(),
  supply: z.number().int().min(1).max(1_000_000).nullable().optional(),
  onchainId: z.number().int().min(1).optional(),
  removeLogo: z.literal(true).optional(),
  // Same rule as at publishing: a small raster image, resized in the browser. Never SVG.
  logo: z
    .string()
    .max(140_000)
    .regex(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/)
    .optional(),
  // The one-line summary can be corrected after publishing. The rule cannot: it may be onchain.
  summary: z
    .string()
    .transform((s) => s.replace(/\s+/g, " ").trim())
    .pipe(z.string().min(4).max(120))
    .optional(),
});

/** Pause, resume, end, cap or re-brand a perk, or link it to its onchain registration. Only its publisher may change it. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
  const parsed = input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  const { id } = await params;

  if (parsed.data.onchainId !== undefined) {
    // Never take the browser's word for it: read the registry and compare.
    const registry = REGISTRY_ADDRESS;
    if (!registry) return NextResponse.json({ error: "registry_not_deployed" }, { status: 503 });
    const perk = await getPerkById(id);
    if (!perk || perk.ownerAddress?.toLowerCase() !== session.address.toLowerCase()) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    // One registration per perk: a second link would strand claims made against the first.
    if (perk.onchainId) return NextResponse.json({ error: "already_onchain", perk }, { status: 409 });
    const stock = await getStockBySymbol(perk.symbol);
    if (!stock) return NextResponse.json({ error: "stock_unavailable" }, { status: 409 });
    const check = await matchesOnchainPerk(
      (onchainId) => publicClient.readContract({ address: registry, abi: registryAbi, functionName: "getPerk", args: [onchainId] }),
      parsed.data.onchainId,
      { issuer: session.address, token: stock.address, minShares: perk.minShares, minHoldDays: perk.minHoldDays, decimals: stock.decimals },
    );
    if (!check.ok) return NextResponse.json({ error: check.reason }, { status: 409 });
  }

  const perk = await updatePerk(id, session.address, parsed.data);
  if (!perk) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ perk });
}
