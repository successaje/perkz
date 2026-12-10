import { NextResponse, type NextRequest } from "next/server";
import { isAddress } from "viem";
import { getHoldings } from "@/lib/server/chain";
import { getStocks } from "@/lib/server/stocks";
import { tenureConfigured } from "@/lib/server/tenure";

export async function GET(req: NextRequest) {
  const address = req.nextUrl.searchParams.get("address");
  if (!address || !isAddress(address)) {
    return NextResponse.json({ error: "invalid_address" }, { status: 400 });
  }
  try {
    const stocks = await getStocks();
    const holdings = await getHoldings(address, stocks);
    holdings.sort((a, b) => b.shares * (b.stock.navPrice ?? 0) - a.shares * (a.stock.navPrice ?? 0));
    return NextResponse.json({ holdings, tenureAvailable: tenureConfigured() && holdings.every((h) => h.tenure === "known") });
  } catch {
    return NextResponse.json({ error: "chain_unavailable" }, { status: 503 });
  }
}
