import { NextResponse, type NextRequest } from "next/server";
import { privateKeyToAccount } from "viem/accounts";
import { base } from "viem/chains";
import { evaluate, heldSinceFor } from "@/lib/eligibility";
import { REGISTRY_ADDRESS, registryAbi, tenureDomain, tenureTypes } from "@/lib/onchain";
import { getHoldings, publicClient } from "@/lib/server/chain";
import { getSession } from "@/lib/server/session";
import { getStocks } from "@/lib/server/stocks";
import { getPerk } from "@/lib/server/store";

const TTL_SECONDS = 15 * 60;

/**
 * Everything a holder needs to call PerkzRegistry.claim themselves. Share
 * counts are checked by the contract; only the holding period needs Perkz's
 * signature, and only when the perk has one.
 */
export async function POST(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
  if (!REGISTRY_ADDRESS) return NextResponse.json({ error: "registry_not_deployed" }, { status: 503 });

  const perk = await getPerk((await params).slug);
  if (!perk || perk.status !== "live" || !perk.onchainId) {
    return NextResponse.json({ error: "perk_not_onchain" }, { status: 404 });
  }
  const registered = await publicClient
    .readContract({ address: REGISTRY_ADDRESS, abi: registryAbi, functionName: "perkCount" })
    .catch(() => 0n);
  if (BigInt(perk.onchainId) > registered) return NextResponse.json({ error: "perk_not_onchain" }, { status: 404 });

  const stock = (await getStocks()).find((s) => s.symbol === perk.symbol);
  if (!stock) return NextResponse.json({ error: "stock_unavailable" }, { status: 409 });

  const [holding] = await getHoldings(session.address, [stock]);
  const eligibility = evaluate(perk, holding);
  if (eligibility.state !== "unlocked") {
    return NextResponse.json({ error: "not_eligible", eligibility }, { status: 403 });
  }

  if (perk.minHoldDays === 0) {
    return NextResponse.json({ perkId: perk.onchainId, heldSince: 0, deadline: 0, signature: "0x" });
  }

  const key = process.env.PERKZ_VERIFIER_KEY as `0x${string}` | undefined;
  // The clock for this perk's own minimum, not for the first share ever bought.
  const heldSince = heldSinceFor(holding, perk.minShares);
  if (!key || !heldSince) return NextResponse.json({ error: "attestation_unavailable" }, { status: 503 });

  const deadline = Math.floor(Date.now() / 1000) + TTL_SECONDS;
  const signature = await privateKeyToAccount(key).signTypedData({
    domain: tenureDomain(base.id, REGISTRY_ADDRESS),
    types: tenureTypes,
    primaryType: "Tenure",
    message: {
      account: session.address,
      token: stock.address,
      heldSince: BigInt(heldSince),
      deadline: BigInt(deadline),
    },
  });
  return NextResponse.json({ perkId: perk.onchainId, heldSince, deadline, signature });
}
