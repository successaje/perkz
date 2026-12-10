import { NextResponse } from "next/server";
import { generateSiweNonce } from "viem/siwe";
import { setNonce } from "@/lib/server/session";

export async function GET() {
  const nonce = generateSiweNonce();
  await setNonce(nonce);
  return NextResponse.json({ nonce });
}
