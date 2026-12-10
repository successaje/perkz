import { NextResponse } from "next/server";
import { listPerks } from "@/lib/server/store";

export async function GET() {
  return NextResponse.json({ perks: await listPerks() });
}
