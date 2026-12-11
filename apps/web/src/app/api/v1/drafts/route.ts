import { createHmac, randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { perkInput } from "@/lib/server/perk-input";
import { serverSecret } from "@/lib/server/secrets";
import { getStockBySymbol } from "@/lib/server/stocks";
import { countRecentDrafts, createDraft, DRAFT_TTL_MS } from "@/lib/server/store";

const PER_HOUR = 20;

/**
 * For AI agents: prepare a perk for a person to approve. Nothing is published
 * and no wallet is involved here. The person opens `approveUrl`, reviews the
 * perk, and publishes it from their own wallet.
 */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  // Logos are a person's choice to make, with the rights reminder in front of them.
  if (body && "issuerLogo" in body) delete body.issuerLogo;
  const parsed = perkInput.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "invalid_input",
        issues: parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
        docs: `${req.nextUrl.origin}/llms.txt`,
      },
      { status: 400 },
    );
  }
  const stock = await getStockBySymbol(parsed.data.symbol);
  if (!stock) {
    return NextResponse.json(
      { error: "unknown_stock", hint: `Use a symbol from ${req.nextUrl.origin}/api/stocks, for example "NVDAc".` },
      { status: 400 },
    );
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const from = createHmac("sha256", serverSecret()).update(`draft:${ip}`).digest("hex").slice(0, 24);
  if ((await countRecentDrafts(from)) >= PER_HOUR) {
    return NextResponse.json({ error: "rate_limited", hint: `At most ${PER_HOUR} drafts an hour.` }, { status: 429 });
  }

  // The id is the only key to the draft, so it is long and random.
  const id = `draft_${randomBytes(18).toString("base64url")}`;
  const createdAt = new Date();
  await createDraft({ id, input: { ...parsed.data, symbol: stock.symbol }, from, status: "pending", createdAt: createdAt.toISOString() });

  return NextResponse.json(
    {
      id,
      status: "pending",
      approveUrl: `${req.nextUrl.origin}/studio/approve/${id}`,
      statusUrl: `${req.nextUrl.origin}/api/v1/drafts/${id}`,
      expiresAt: new Date(createdAt.getTime() + DRAFT_TTL_MS).toISOString(),
      next: "Give approveUrl to the person who will issue this perk. They review it and publish from their own wallet. Poll statusUrl to see when they have.",
    },
    { status: 201 },
  );
}
