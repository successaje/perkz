import "server-only";
import type { Address, Stock } from "@/lib/types";

export interface Tenure {
  status: "known" | "unavailable";
  /** Unix seconds when the current unbroken holding began. */
  heldSince?: number;
}

interface TransferRow {
  timeStamp: string;
  from: string;
  to: string;
  value: string;
}

/**
 * Replays a wallet's transfers for one token and returns when the balance last
 * rose from zero. Anything held continuously since then counts as tenure.
 *
 * Needs an indexed transfer source. Two are supported:
 *  - Alchemy (`ALCHEMY_API_KEY`): Base is on the free tier. Preferred.
 *  - Etherscan v2 (`ETHERSCAN_API_KEY`): Base needs a paid plan.
 * With neither, tenure is unavailable and only perks with no holding period
 * can be verified.
 */
export async function getTenure(address: Address, stock: Stock): Promise<Tenure> {
  try {
    const rows = process.env.ALCHEMY_API_KEY
      ? await fromAlchemy(address, stock, process.env.ALCHEMY_API_KEY)
      : process.env.ETHERSCAN_API_KEY
        ? await fromEtherscan(address, stock, process.env.ETHERSCAN_API_KEY)
        : null;
    if (!rows) return { status: "unavailable" };
    return { status: "known", heldSince: heldSinceFrom(rows, address) };
  } catch {
    return { status: "unavailable" };
  }
}

export const tenureConfigured = () => Boolean(process.env.ALCHEMY_API_KEY || process.env.ETHERSCAN_API_KEY);

async function fromEtherscan(address: Address, stock: Stock, key: string): Promise<TransferRow[] | null> {
  const url = new URL("https://api.etherscan.io/v2/api");
  url.search = new URLSearchParams({
    chainid: "8453",
    module: "account",
    action: "tokentx",
    contractaddress: stock.address,
    address,
    sort: "asc",
    apikey: key,
  }).toString();
  const res = await fetch(url, { next: { revalidate: 120 } });
  const json = (await res.json()) as { status: string; message?: string; result: TransferRow[] | string };
  if (Array.isArray(json.result)) return json.result;
  // "No transactions found" is a real, empty answer. Anything else is a failure.
  return /no transactions/i.test(json.message ?? "") ? [] : null;
}

interface AlchemyTransfer {
  from: string;
  to: string | null;
  rawContract: { value: string | null };
  metadata: { blockTimestamp: string };
}

async function fromAlchemy(address: Address, stock: Stock, key: string): Promise<TransferRow[] | null> {
  const endpoint = `https://base-mainnet.g.alchemy.com/v2/${key}`;
  const rows: TransferRow[] = [];
  for (const side of ["toAddress", "fromAddress"] as const) {
    let pageKey: string | undefined;
    for (let page = 0; page < 10; page++) {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "alchemy_getAssetTransfers",
          params: [
            {
              fromBlock: "0x0",
              toBlock: "latest",
              [side]: address,
              contractAddresses: [stock.address],
              category: ["erc20"],
              withMetadata: true,
              excludeZeroValue: true,
              order: "asc",
              maxCount: "0x3e8",
              ...(pageKey ? { pageKey } : {}),
            },
          ],
        }),
      });
      const json = (await res.json()) as { result?: { transfers: AlchemyTransfer[]; pageKey?: string } };
      if (!json.result) return null;
      for (const t of json.result.transfers) {
        rows.push({
          timeStamp: String(Math.floor(new Date(t.metadata.blockTimestamp).getTime() / 1000)),
          from: t.from,
          to: t.to ?? "",
          value: BigInt(t.rawContract.value ?? "0x0").toString(),
        });
      }
      pageKey = json.result.pageKey;
      if (!pageKey) break;
    }
  }
  return rows.sort((a, b) => Number(a.timeStamp) - Number(b.timeStamp));
}

export function heldSinceFrom(rows: TransferRow[], address: string): number | undefined {
  const me = address.toLowerCase();
  let balance = 0n;
  let since: number | undefined;
  for (const row of rows) {
    const value = BigInt(row.value);
    const before = balance;
    if (row.to.toLowerCase() === me) balance += value;
    if (row.from.toLowerCase() === me) balance -= value;
    if (before <= 0n && balance > 0n) since = Number(row.timeStamp);
    if (balance <= 0n) since = undefined;
  }
  return since;
}
