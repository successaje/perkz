import { NextResponse, type NextRequest } from "next/server";
import { createPublicClient, http, isAddress } from "viem";
import { base, mainnet } from "viem/chains";
import { toCoinType } from "viem/ens";

const ens = createPublicClient({ chain: mainnet, transport: http(process.env.MAINNET_RPC_URL || undefined) });

/** Primary name for an address on Base (a Basename), resolved the ENSIP-19 way. Null when none is set. */
export async function GET(req: NextRequest) {
  const address = req.nextUrl.searchParams.get("address");
  if (!address || !isAddress(address)) return NextResponse.json({ name: null }, { status: 400 });
  const name = await ens.getEnsName({ address, coinType: toCoinType(base.id) }).catch(() => null);
  return NextResponse.json({ name }, { headers: { "cache-control": "public, max-age=3600" } });
}
