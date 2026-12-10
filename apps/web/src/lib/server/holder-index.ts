import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import postgres from "postgres";
import type { Stock } from "@/lib/types";

/**
 * A per-stock index of who holds it and since when, built by replaying every
 * transfer of the token. It answers "how many wallets hold at least N shares
 * for at least D days" for the perk builder.
 *
 * The index advances in bounded steps so it fits inside a serverless request:
 * each call reads as many pages of transfers as the time budget allows, saves
 * its place, and reports whether it has caught up with the chain.
 */

const ZERO = "0x0000000000000000000000000000000000000000";
const PAGE = 1000;
/** Addresses with more transfers than this are pools, routers or bots, not shareholders. */
const BUSY = 400;
const STALE_MS = 20 * 60_000;

/** address → [raw balance (decimal string), held-since unix seconds (0 if none), transfer count] */
type Holders = Record<string, [string, number, number]>;

interface IndexState {
  token: string;
  holders: Holders;
  /** First block not yet applied. */
  nextBlock: number;
  /** True once the index has reached the chain head at least once. */
  complete: boolean;
  transfers: number;
  updatedAt: number;
}

export interface Reach {
  status: "ready" | "indexing" | "unavailable";
  qualifying: number;
  holders: number;
  transfers: number;
  asOf: number | null;
  /** Indexed balances as a share of the token's reported supply. Close to 1 when the index is sound. */
  coverage?: number;
}

// ───────────── Storage ─────────────

declare global {
  var __perkzIndexSql: ReturnType<typeof postgres> | undefined;
  var __perkzIndexSchema: Promise<void> | undefined;
  var __perkzIndexLockUntil: Map<string, number> | undefined;
}

const pg = () => Boolean(process.env.DATABASE_URL);

async function db() {
  globalThis.__perkzIndexSql ??= postgres(process.env.DATABASE_URL!, { max: 3, idle_timeout: 20, prepare: false });
  const q = globalThis.__perkzIndexSql;
  globalThis.__perkzIndexSchema ??= (async () => {
    await q`create table if not exists holder_index (
      token text primary key,
      state jsonb not null,
      updated_at timestamptz not null default now(),
      locked_until timestamptz
    )`;
  })();
  await globalThis.__perkzIndexSchema;
  return q;
}

const file = (token: string) => path.join(process.cwd(), ".data", `holders-${token.toLowerCase()}.json`);

async function load(token: string): Promise<IndexState | null> {
  if (pg()) {
    const q = await db();
    return (await q<{ state: IndexState }[]>`select state from holder_index where token = ${token.toLowerCase()}`)[0]?.state ?? null;
  }
  try {
    return JSON.parse(await fs.readFile(file(token), "utf8")) as IndexState;
  } catch {
    return null;
  }
}

async function save(state: IndexState) {
  if (pg()) {
    const q = await db();
    await q`insert into holder_index (token, state, updated_at) values (${state.token}, ${q.json(state as never)}, now())
            on conflict (token) do update set state = excluded.state, updated_at = now()`;
    return;
  }
  await fs.mkdir(path.dirname(file(state.token)), { recursive: true });
  await fs.writeFile(file(state.token), JSON.stringify(state));
}

/** One indexer per token at a time. Returns false if another request holds the lock. */
async function acquire(token: string, seconds: number) {
  const key = token.toLowerCase();
  if (pg()) {
    const q = await db();
    await q`insert into holder_index (token, state) values (${key}, ${q.json({ token: key, holders: {}, nextBlock: 0, complete: false, transfers: 0, updatedAt: 0 } as never)})
            on conflict (token) do nothing`;
    const got = await q`update holder_index set locked_until = now() + make_interval(secs => ${seconds})
                        where token = ${key} and (locked_until is null or locked_until < now()) returning token`;
    return got.length > 0;
  }
  // Like the database lock, this one expires, so a request that dies can't hold it forever.
  globalThis.__perkzIndexLockUntil ??= new Map();
  if ((globalThis.__perkzIndexLockUntil.get(key) ?? 0) > Date.now()) return false;
  globalThis.__perkzIndexLockUntil.set(key, Date.now() + seconds * 1000);
  return true;
}

async function release(token: string) {
  const key = token.toLowerCase();
  if (pg()) {
    const q = await db();
    await q`update holder_index set locked_until = null where token = ${key}`;
    return;
  }
  globalThis.__perkzIndexLockUntil?.delete(key);
}

// ───────────── Indexing ─────────────

interface Transfer {
  blockNum: string;
  from: string;
  to: string | null;
  rawContract: { value: string | null };
  metadata: { blockTimestamp: string };
}

async function fetchPage(key: string, token: string, fromBlock: number, pageKey?: string, attempt = 0) {
  const res = await fetch(`https://base-mainnet.g.alchemy.com/v2/${key}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    signal: AbortSignal.timeout(12_000),
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "alchemy_getAssetTransfers",
      params: [
        {
          fromBlock: `0x${fromBlock.toString(16)}`,
          toBlock: "latest",
          contractAddresses: [token],
          category: ["erc20"],
          withMetadata: true,
          excludeZeroValue: true,
          order: "asc",
          maxCount: `0x${PAGE.toString(16)}`,
          ...(pageKey ? { pageKey } : {}),
        },
      ],
    }),
  });
  if (res.status === 429 && attempt < 4) {
    await new Promise((r) => setTimeout(r, 300 * 2 ** attempt));
    return fetchPage(key, token, fromBlock, pageKey, attempt + 1);
  }
  const json = (await res.json()) as { result?: { transfers: Transfer[]; pageKey?: string } };
  if (!json.result) throw new Error("transfer source unavailable");
  return json.result;
}

function apply(holders: Holders, t: Transfer) {
  const value = BigInt(t.rawContract.value ?? "0x0");
  if (value === 0n) return;
  const time = Math.floor(new Date(t.metadata.blockTimestamp).getTime() / 1000);
  const touch = (address: string | null, delta: bigint) => {
    if (!address || address === ZERO) return;
    const row = holders[address] ?? ["0", 0, 0];
    const before = BigInt(row[0]);
    const after = before + delta;
    let since = row[1];
    if (before <= 0n && after > 0n) since = time;
    if (after <= 0n) since = 0;
    holders[address] = [after.toString(), since, row[2] + 1];
  };
  touch(t.from, -value);
  touch(t.to, value);
}

async function advance(state: IndexState, key: string, budgetMs: number) {
  const started = Date.now();
  let pageKey: string | undefined;
  let fromBlock = state.nextBlock;

  while (Date.now() - started < budgetMs) {
    const page = await fetchPage(key, state.token, fromBlock, pageKey);
    const transfers = page.transfers;
    if (transfers.length === 0) {
      state.complete = true;
      break;
    }
    const last = Number(transfers[transfers.length - 1].blockNum);
    if (!page.pageKey) {
      // Reached the head: everything on this page is final.
      for (const t of transfers) apply(state.holders, t);
      state.transfers += transfers.length;
      state.nextBlock = last + 1;
      state.complete = true;
      break;
    }
    // More to come. Hold back the last block on the page, since it may continue
    // on the next page; resuming from that block later re-reads it whole.
    const settled = transfers.filter((t) => Number(t.blockNum) < last);
    for (const t of settled) apply(state.holders, t);
    state.transfers += settled.length;
    state.nextBlock = last;
    if (settled.length === 0) {
      // A single block filled the page; take it all and move on.
      for (const t of transfers) apply(state.holders, t);
      state.transfers += transfers.length;
      state.nextBlock = last + 1;
      pageKey = undefined;
      fromBlock = state.nextBlock;
      continue;
    }
    // Restart paging from the held-back block so nothing is counted twice.
    pageKey = undefined;
    fromBlock = last;
  }
  state.updatedAt = Date.now();
}

function count(state: IndexState, stock: Stock, minShares: number, minHoldDays: number) {
  const now = Date.now() / 1000;
  const unit = 10 ** stock.decimals;
  let holders = 0;
  let qualifying = 0;
  let total = 0;
  for (const [raw, since, txs] of Object.values(state.holders)) {
    total += Number(raw) / unit;
    if (txs > BUSY) continue;
    const shares = (Number(raw) / unit) * stock.multiplier;
    if (shares <= 0) continue;
    holders++;
    const days = since ? (now - since) / 86400 : 0;
    if (shares >= minShares && shares > 0 && days >= minHoldDays) qualifying++;
  }
  const coverage = stock.totalSupply ? Math.round((total / stock.totalSupply) * 1000) / 1000 : undefined;
  return { holders, qualifying, coverage };
}

/** The same count, read from whatever is already indexed. Never advances the index. Null until a stock is fully indexed. */
export async function peekReach(stock: Stock, minShares: number, minHoldDays: number) {
  const state = await load(stock.address.toLowerCase()).catch(() => null);
  if (!state?.complete || !state.holders) return null;
  return { ...count(state, stock, minShares, minHoldDays), asOf: state.updatedAt };
}

/**
 * How many wallets satisfy a rule right now. Advances the index if it is
 * incomplete or stale, within `budgetMs`.
 */
export async function getReach(stock: Stock, minShares: number, minHoldDays: number, budgetMs = 20_000): Promise<Reach> {
  const key = process.env.ALCHEMY_API_KEY;
  if (!key) return { status: "unavailable", qualifying: 0, holders: 0, transfers: 0, asOf: null };
  const token = stock.address.toLowerCase();

  let state = await load(token);
  const needsWork = !state || !state.complete || Date.now() - state.updatedAt > STALE_MS;

  if (needsWork && (await acquire(token, Math.ceil(budgetMs / 1000) + 20))) {
    try {
      state = (await load(token)) ?? { token, holders: {}, nextBlock: 0, complete: false, transfers: 0, updatedAt: 0 };
      if (!state.holders) state = { token, holders: {}, nextBlock: 0, complete: false, transfers: 0, updatedAt: 0 };
      try {
        await advance(state, key, budgetMs);
      } finally {
        // A failed page leaves the state consistent up to the last settled block, so keep it.
        await save(state);
      }
    } catch {
      // Keep whatever was indexed before; report it as still indexing.
    } finally {
      await release(token);
    }
  }

  if (!state || !state.holders) return { status: "indexing", qualifying: 0, holders: 0, transfers: 0, asOf: null };
  const { holders, qualifying, coverage } = count(state, stock, minShares, minHoldDays);
  return {
    status: state.complete ? "ready" : "indexing",
    qualifying,
    holders,
    coverage,
    transfers: state.transfers,
    asOf: state.updatedAt || null,
  };
}
