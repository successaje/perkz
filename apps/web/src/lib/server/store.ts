import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import postgres from "postgres";
import { sampleBenefits, samplePerkz } from "@/data/perks";
import type { Benefit, Perk, Redemption } from "@/lib/types";

/**
 * Two backends behind one set of functions:
 *  - Postgres when DATABASE_URL is set (production).
 *  - A local JSON file otherwise (development).
 * Sample perks live in code and are merged in by both.
 */
interface Data {
  perks: Perk[];
  benefits: Record<string, Benefit>;
  redemptions: Redemption[];
  /** Issuer logos as data URLs, kept out of the perk record so listings stay small. */
  logos: Record<string, string>;
}

// ───────────── Postgres ─────────────

declare global {
  var __perkzSql: ReturnType<typeof postgres> | undefined;
  var __perkzSchema: Promise<void> | undefined;
}

function sql() {
  globalThis.__perkzSql ??= postgres(process.env.DATABASE_URL!, { max: 5, idle_timeout: 20, prepare: false });
  return globalThis.__perkzSql;
}

async function db() {
  const q = sql();
  globalThis.__perkzSchema ??= (async () => {
    await q`create table if not exists perks (
      id text primary key,
      slug text unique not null,
      owner_address text not null,
      status text not null default 'live',
      data jsonb not null,
      benefit jsonb not null,
      created_at timestamptz not null default now()
    )`;
    await q`create table if not exists redemptions (
      id text primary key,
      perk_id text not null,
      holder_ref text not null,
      shares_bucket text not null,
      held_days integer,
      created_at timestamptz not null default now(),
      unique (perk_id, holder_ref)
    )`;
    await q`create index if not exists perks_owner_idx on perks (lower(owner_address))`;
    await q`alter table perks add column if not exists logo text`;
  })();
  await globalThis.__perkzSchema;
  return q;
}

const pgEnabled = () => Boolean(process.env.DATABASE_URL);

type RedemptionRow = { id: string; perk_id: string; holder_ref: string; shares_bucket: string; held_days: number | null; created_at: Date };
const toRedemption = (r: RedemptionRow): Redemption => ({
  id: r.id,
  perkId: r.perk_id,
  holderRef: r.holder_ref,
  sharesBucket: r.shares_bucket,
  heldDays: r.held_days,
  createdAt: new Date(r.created_at).toISOString(),
});

// ───────────── File ─────────────

const FILE = path.join(process.cwd(), ".data", "store.json");
const empty: Data = { perks: [], benefits: {}, redemptions: [], logos: {} };

async function read(): Promise<Data> {
  try {
    return { ...empty, ...(JSON.parse(await fs.readFile(FILE, "utf8")) as Partial<Data>) };
  } catch {
    return structuredClone(empty);
  }
}

async function write(data: Data) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(data, null, 2));
}

// ───────────── API ─────────────

export async function listPerks(): Promise<Perk[]> {
  let created: Perk[];
  const counts = new Map<string, number>();
  if (pgEnabled()) {
    const q = await db();
    created = (await q<{ data: Perk }[]>`select data from perks where status in ('live', 'paused') order by created_at desc`).map((r) => r.data);
    for (const r of await q<{ perk_id: string; n: number }[]>`select perk_id, count(*)::int as n from redemptions group by perk_id`) {
      counts.set(r.perk_id, r.n);
    }
  } else {
    const data = await read();
    created = data.perks.filter((p) => p.status === "live" || p.status === "paused");
    for (const r of data.redemptions) counts.set(r.perkId, (counts.get(r.perkId) ?? 0) + 1);
  }
  return [...created, ...samplePerkz].map((p) => ({ ...p, claimed: p.claimed + (counts.get(p.id) ?? 0) }));
}

export async function getPerk(slug: string) {
  return (await listPerks()).find((p) => p.slug === slug);
}

export async function listPerksByOwner(owner: string) {
  if (pgEnabled()) {
    const q = await db();
    return (await q<{ data: Perk }[]>`select data from perks where lower(owner_address) = ${owner.toLowerCase()} order by created_at desc`).map((r) => r.data);
  }
  const data = await read();
  return data.perks.filter((p) => p.ownerAddress?.toLowerCase() === owner.toLowerCase());
}

export async function createPerk(perk: Perk, benefit: Benefit, logo?: string) {
  if (pgEnabled()) {
    const q = await db();
    await q`insert into perks (id, slug, owner_address, status, data, benefit, logo)
            values (${perk.id}, ${perk.slug}, ${perk.ownerAddress ?? ""}, ${perk.status}, ${q.json(perk as never)}, ${q.json(benefit as never)}, ${logo ?? null})`;
    return perk;
  }
  const data = await read();
  data.perks.unshift(perk);
  data.benefits[perk.id] = benefit;
  if (logo) data.logos[perk.id] = logo;
  await write(data);
  return perk;
}

export async function updatePerk(
  id: string,
  owner: string,
  patch: { status?: Perk["status"]; supply?: number | null; onchainId?: number; removeLogo?: boolean; summary?: string },
): Promise<Perk | undefined> {
  const apply = (perk: Perk): Perk => ({
    ...perk,
    ...(patch.status ? { status: patch.status } : {}),
    ...(patch.supply !== undefined ? { supply: patch.supply ?? undefined } : {}),
    ...(patch.onchainId !== undefined ? { onchainId: patch.onchainId } : {}),
    ...(patch.summary ? { summary: patch.summary } : {}),
    ...(patch.removeLogo ? { issuer: { ...perk.issuer, logoUrl: undefined } } : {}),
  });
  if (pgEnabled()) {
    const q = await db();
    const row = (await q<{ data: Perk }[]>`select data from perks where id = ${id} and lower(owner_address) = ${owner.toLowerCase()}`)[0];
    if (!row) return undefined;
    const next = apply(row.data);
    await q`update perks set data = ${q.json(next as never)}, status = ${next.status} where id = ${id}`;
    if (patch.removeLogo) await q`update perks set logo = null where id = ${id}`;
    return next;
  }
  const data = await read();
  const i = data.perks.findIndex((p) => p.id === id && p.ownerAddress?.toLowerCase() === owner.toLowerCase());
  if (i === -1) return undefined;
  data.perks[i] = apply(data.perks[i]);
  if (patch.removeLogo) delete data.logos[id];
  await write(data);
  return data.perks[i];
}

export async function getLogo(perkId: string): Promise<string | undefined> {
  if (pgEnabled()) {
    const q = await db();
    return (await q<{ logo: string | null }[]>`select logo from perks where id = ${perkId}`)[0]?.logo ?? undefined;
  }
  return (await read()).logos[perkId];
}

export async function getPerkById(id: string) {
  return (await listPerks()).find((p) => p.id === id);
}

export async function getBenefit(perkId: string): Promise<Benefit | undefined> {
  if (sampleBenefits[perkId]) return sampleBenefits[perkId];
  if (pgEnabled()) {
    const q = await db();
    return (await q<{ benefit: Benefit }[]>`select benefit from perks where id = ${perkId}`)[0]?.benefit;
  }
  return (await read()).benefits[perkId];
}

export async function findRedemption(perkId: string, holderRef: string) {
  if (pgEnabled()) {
    const q = await db();
    const row = (await q<RedemptionRow[]>`select * from redemptions where perk_id = ${perkId} and holder_ref = ${holderRef}`)[0];
    return row ? toRedemption(row) : undefined;
  }
  const data = await read();
  return data.redemptions.find((r) => r.perkId === perkId && r.holderRef === holderRef);
}

export async function addRedemption(redemption: Redemption) {
  if (pgEnabled()) {
    const q = await db();
    await q`insert into redemptions (id, perk_id, holder_ref, shares_bucket, held_days, created_at)
            values (${redemption.id}, ${redemption.perkId}, ${redemption.holderRef}, ${redemption.sharesBucket}, ${redemption.heldDays}, ${redemption.createdAt})
            on conflict (perk_id, holder_ref) do nothing`;
    return;
  }
  const data = await read();
  data.redemptions.push(redemption);
  await write(data);
}

export async function listRedemptions(perkIds: string[]) {
  if (perkIds.length === 0) return [];
  if (pgEnabled()) {
    const q = await db();
    return (await q<RedemptionRow[]>`select * from redemptions where perk_id in ${q(perkIds)} order by created_at desc`).map(toRedemption);
  }
  const data = await read();
  return data.redemptions.filter((r) => perkIds.includes(r.perkId));
}
