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
 * Needs an indexed transfer source. Etherscan's v2 API covers Base
 * (chain 8453); without a key, tenure is reported as unavailable and only
 * perks with no holding period can be verified.
 */
export async function getTenure(address: Address, stock: Stock): Promise<Tenure> {
  const key = process.env.ETHERSCAN_API_KEY;
  if (!key) return { status: "unavailable" };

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

  try {
    const res = await fetch(url, { next: { revalidate: 120 } });
    const json = (await res.json()) as { status: string; result: TransferRow[] | string };
    if (!Array.isArray(json.result)) return { status: "unavailable" };
    return { status: "known", heldSince: heldSinceFrom(json.result, address) };
  } catch {
    return { status: "unavailable" };
  }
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
