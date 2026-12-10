import "server-only";
import { createPublicClient, erc20Abi, formatUnits, http, parseAbi } from "viem";
import { base } from "viem/chains";
import type { Address, Holding, Stock } from "@/lib/types";
import { getTenures } from "./tenure";

export const publicClient = createPublicClient({
  chain: base,
  transport: http(
    process.env.BASE_RPC_URL ||
      (process.env.ALCHEMY_API_KEY ? `https://base-mainnet.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}` : undefined),
    { batch: true },
  ),
});

export const b20Abi = parseAbi([
  "function balanceOf(address account) view returns (uint256)",
  "function balanceOfUI(address account) view returns (uint256)",
  "function uiMultiplier() view returns (uint256)",
]);

/**
 * Live positions for a wallet across every tokenized stock. Balances are read
 * raw and converted with the current multiplier, as the B20 guide requires.
 */
export async function getHoldings(address: Address, stocks: Stock[]): Promise<Holding[]> {
  const results = await publicClient.multicall({
    allowFailure: true,
    batchSize: 4096,
    contracts: stocks.map((s) => ({
      address: s.address,
      abi: erc20Abi,
      functionName: "balanceOf" as const,
      args: [address] as const,
    })),
  });

  const held: Array<{ stock: Stock; raw: bigint }> = [];
  results.forEach((r, i) => {
    if (r.status === "success" && (r.result as bigint) > 0n) {
      held.push({ stock: stocks[i], raw: r.result as bigint });
    }
  });

  const tenures = await getTenures(
    address,
    held.map((h) => h.stock),
  );

  return held.map(({ stock, raw }) => {
    const found = tenures.get(stock.address.toLowerCase());
    // Trust the history only if it adds up to the balance the chain reports.
    const tenure =
      found?.status === "known" && found.replayed === raw && found.heldSince
        ? found
        : { status: "unavailable" as const, heldSince: undefined, floors: undefined };
    return {
      stock,
      raw: raw.toString(),
      shares: Number(formatUnits(raw, stock.decimals)) * stock.multiplier,
      heldSince: tenure.heldSince,
      // Raw units become share-equivalents at today's multiplier, the same way `shares` does.
      floors: tenure.floors?.map((f) => ({
        since: f.since,
        amount: Number(formatUnits(f.amount, stock.decimals)) * stock.multiplier,
      })),
      tenure: tenure.status,
    } satisfies Holding;
  });
}
