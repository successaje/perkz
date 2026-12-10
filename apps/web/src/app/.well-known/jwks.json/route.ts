import { NextResponse } from "next/server";
import { jwks } from "@/lib/server/pass-token";

export async function GET() {
  return NextResponse.json(await jwks(), {
    headers: { "cache-control": "public, max-age=300" },
  });
}
