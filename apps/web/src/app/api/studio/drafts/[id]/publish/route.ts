import { NextResponse, type NextRequest } from "next/server";
import { buildPerk, perkInput } from "@/lib/server/perk-input";
import { getSession } from "@/lib/server/session";
import { getStockBySymbol } from "@/lib/server/stocks";
import { createPerk, getDraft, publishDraft } from "@/lib/server/store";
import type { Benefit } from "@/lib/types";

/**
 * A signed-in person approves a draft: it becomes a live perk owned by their
 * wallet. The draft can be published once.
 */
export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "not_signed_in" }, { status: 401 });

  const draft = await getDraft((await params).id);
  if (!draft) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (draft.status === "published") {
    return NextResponse.json({ error: "already_published", slug: draft.perkSlug }, { status: 409 });
  }
  const parsed = perkInput.safeParse(draft.input);
  if (!parsed.success) return NextResponse.json({ error: "invalid_draft" }, { status: 422 });
  const stock = await getStockBySymbol(parsed.data.symbol);
  if (!stock) return NextResponse.json({ error: "unknown_stock" }, { status: 409 });

  const perk = buildPerk(parsed.data, stock, session.address);
  // Claim the draft first, so two clicks can never publish it twice.
  if (!(await publishDraft(draft.id, perk.slug))) {
    return NextResponse.json({ error: "already_published" }, { status: 409 });
  }
  await createPerk(perk, parsed.data.benefit as Benefit);
  return NextResponse.json({ perk }, { status: 201 });
}
