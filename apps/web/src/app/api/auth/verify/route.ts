import { NextResponse, type NextRequest } from "next/server";
import { parseSiweMessage } from "viem/siwe";
import { publicClient } from "@/lib/server/chain";
import { createSession, takeNonce } from "@/lib/server/session";

export async function POST(req: NextRequest) {
  const { message, signature } = (await req.json()) as { message?: string; signature?: `0x${string}` };
  const nonce = await takeNonce();
  if (!message || !signature || !nonce) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const fields = parseSiweMessage(message);
  // verifySiweMessage also accepts smart-wallet signatures (ERC-1271 / ERC-6492).
  const valid = await publicClient.verifySiweMessage({
    message,
    signature,
    nonce,
    domain: req.nextUrl.host,
  });
  if (!valid || !fields.address) {
    return NextResponse.json({ error: "invalid_signature" }, { status: 401 });
  }
  await createSession(fields.address);
  return NextResponse.json({ address: fields.address });
}
