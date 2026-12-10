import { NextResponse, type NextRequest } from "next/server";
import { getReach } from "@/lib/server/holder-index";
import { getStockBySymbol } from "@/lib/server/stocks";

export const maxDuration = 60;

/** How many wallets hold at least `minShares` of a stock for at least `minHoldDays`. */
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const stock = await getStockBySymbol(p.get("symbol") ?? "").catch(() => undefined);
  const minShares = Number(p.get("minShares") ?? "0");
  const minHoldDays = Number(p.get("minHoldDays") ?? "0");
  if (!stock || !Number.isFinite(minShares) || !Number.isFinite(minHoldDays) || minShares < 0 || minHoldDays < 0) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }
  return NextResponse.json(await getReach(stock, minShares, minHoldDays));
}
