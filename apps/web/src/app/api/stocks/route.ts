import { NextResponse } from "next/server";
import { getStocks } from "@/lib/server/stocks";

export async function GET() {
  try {
    return NextResponse.json({ stocks: await getStocks() });
  } catch {
    return NextResponse.json({ error: "stocks_unavailable" }, { status: 503 });
  }
}
