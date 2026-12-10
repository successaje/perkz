import { NextResponse } from "next/server";
import { getCorporateActions } from "@/lib/server/stocks";

export async function GET() {
  return NextResponse.json({ actions: await getCorporateActions() });
}
