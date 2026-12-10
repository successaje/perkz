import "server-only";
import { pushBalance, type Floor } from "@/lib/floors";
import type { Address, Stock } from "@/lib/types";

export interface Tenure {
  status: "known" | "unavailable";
  /** Balance implied by the transfer history, to cross-check against the chain. */
  replayed?: bigint;
  /** Unix seconds when the current unbroken holding began. */
  heldSince?: number;
  /** Raw-unit floors: since when the balance has never been below each level. */
  floors?: Floor<bigint>[];
}

interface TransferRow {
  timeStamp: string;
  from: string;
  to: string;
  value: string;
  /** Block number and log index, for exact ordering when known. */
  block?: number;
  logIndex?: number;
}

/**
 * Replays a wallet's transfers and returns, per token, when the balance last
 * rose from zero and, for every level it has held since, how long it has
 * stayed at or above that level (see lib/floors). A perk's holding period is
 * measured against its own minimum, so topping up restarts the clock for the
 * higher level only.
 *
 * Needs an indexed transfer source. Two are supported:
 *  - Alchemy (`ALCHEMY_API_KEY`): Base is on the free tier. Preferred. All of
 *    a wallet's tokens are fetched in two paged calls.
 *  - Etherscan v2 (`ETHERSCAN_API_KEY`): Base needs a paid plan.
 * With neither, tenure is unavailable and only perks with no holding period
 * can be verified.
 */
export async function getTenures(address: Address, stocks: Stock[]): Promise<Map<string, Tenure>> {
  const out = new Map<string, Tenure>();
  const unavailable = () => stocks.forEach((s) => out.set(s.address.toLowerCase(), { status: "unavailable" }));
  if (stocks.length === 0) return out;
  try {
    if (process.env.ALCHEMY_API_KEY) {
      const byToken = await fromAlchemy(address, stocks, process.env.ALCHEMY_API_KEY);
      if (!byToken) unavailable();
      else
        for (const s of stocks) {
          const rows = byToken.get(s.address.toLowerCase()) ?? [];
          out.set(s.address.toLowerCase(), {
            status: "known",
            heldSince: heldSinceFrom(rows, address),
            floors: floorsFrom(rows, address),
            replayed: replayedBalance(rows, address),
          });
        }
    } else if (process.env.ETHERSCAN_API_KEY) {
      for (const s of stocks) {
        const rows = await fromEtherscan(address, s, process.env.ETHERSCAN_API_KEY);
        out.set(
          s.address.toLowerCase(),
          rows
            ? { status: "known", heldSince: heldSinceFrom(rows, address), floors: floorsFrom(rows, address), replayed: replayedBalance(rows, address) }
            : { status: "unavailable" },
        );
      }
    } else unavailable();
  } catch {
    unavailable();
  }
  return out;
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
  blockNum: string;
  uniqueId: string;
  from: string;
  to: string | null;
  rawContract: { value: string | null; address: string | null };
  metadata: { blockTimestamp: string };
}

const MAX_PAGES = 5;

async function alchemy<T>(endpoint: string, params: unknown, attempt = 0): Promise<T | null> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "alchemy_getAssetTransfers", params: [params] }),
  });
  if (res.status === 429 && attempt < 4) {
    await new Promise((r) => setTimeout(r, 300 * 2 ** attempt));
    return alchemy<T>(endpoint, params, attempt + 1);
  }
  const json = (await res.json()) as { result?: T };
  return json.result ?? null;
}

async function fromAlchemy(address: Address, stocks: Stock[], key: string): Promise<Map<string, TransferRow[]> | null> {
  const endpoint = `https://base-mainnet.g.alchemy.com/v2/${key}`;
  const byToken = new Map<string, TransferRow[]>();
  const contracts = stocks.map((s) => s.address);

  for (let i = 0; i < contracts.length; i += 100) {
    const chunk = contracts.slice(i, i + 100);
    for (const side of ["toAddress", "fromAddress"] as const) {
      let pageKey: string | undefined;
      for (let page = 0; ; page++) {
        // Very active addresses (pools, routers) are not holders; stop early.
        if (page >= MAX_PAGES) return null;
        const result = await alchemy<{ transfers: AlchemyTransfer[]; pageKey?: string }>(endpoint, {
          fromBlock: "0x0",
          toBlock: "latest",
          [side]: address,
          contractAddresses: chunk,
          category: ["erc20"],
          withMetadata: true,
          excludeZeroValue: true,
          order: "asc",
          maxCount: "0x3e8",
          ...(pageKey ? { pageKey } : {}),
        });
        if (!result) return null;
        for (const t of result.transfers) {
          const token = t.rawContract.address?.toLowerCase();
          if (!token) continue;
          const rows = byToken.get(token) ?? [];
          rows.push({
            timeStamp: String(Math.floor(new Date(t.metadata.blockTimestamp).getTime() / 1000)),
            from: t.from,
            to: t.to ?? "",
            value: BigInt(t.rawContract.value ?? "0x0").toString(),
            block: Number(t.blockNum),
            logIndex: Number(t.uniqueId.split(":").pop()),
          });
          byToken.set(token, rows);
        }
        pageKey = result.pageKey;
        if (!pageKey) break;
      }
    }
  }
  for (const rows of byToken.values()) {
    rows.sort((x, y) => (x.block ?? 0) - (y.block ?? 0) || (x.logIndex ?? 0) - (y.logIndex ?? 0));
  }
  return byToken;
}

/** Final balance after replaying every transfer. Must match the chain. */
export function replayedBalance(rows: TransferRow[], address: string): bigint {
  const me = address.toLowerCase();
  let balance = 0n;
  for (const row of rows) {
    if (row.to.toLowerCase() === me) balance += BigInt(row.value);
    if (row.from.toLowerCase() === me) balance -= BigInt(row.value);
  }
  return balance;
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

/** The staircase of levels held without a break until now. */
export function floorsFrom(rows: TransferRow[], address: string): Floor<bigint>[] {
  const me = address.toLowerCase();
  const floors: Floor<bigint>[] = [];
  let balance = 0n;
  for (const row of rows) {
    const value = BigInt(row.value);
    if (row.to.toLowerCase() === me) balance += value;
    if (row.from.toLowerCase() === me) balance -= value;
    pushBalance(floors, Number(row.timeStamp), balance > 0n ? balance : 0n);
  }
  return floors;
}
