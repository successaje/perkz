import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { sampleBenefits, samplePerkz } from "@/data/perks";
import type { Benefit, Perk, Redemption } from "@/lib/types";

/**
 * Development store: sample perks in code, issuer-created perks and
 * redemptions in a local JSON file. The interface is what the Postgres
 * implementation will satisfy (see docs/SPEC.md §8.7).
 */
interface Data {
  perks: Perk[];
  benefits: Record<string, Benefit>;
  redemptions: Redemption[];
}

const FILE = path.join(process.cwd(), ".data", "store.json");
const empty: Data = { perks: [], benefits: {}, redemptions: [] };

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

export async function listPerkz(): Promise<Perk[]> {
  const data = await read();
  const counts = new Map<string, number>();
  for (const r of data.redemptions) counts.set(r.perkId, (counts.get(r.perkId) ?? 0) + 1);
  return [...data.perks, ...samplePerkz]
    .filter((p) => p.status !== "draft")
    .map((p) => ({ ...p, claimed: p.claimed + (counts.get(p.id) ?? 0) }));
}

export async function getPerk(slug: string) {
  return (await listPerkz()).find((p) => p.slug === slug);
}

export async function listPerkzByOwner(owner: string) {
  const data = await read();
  return data.perks.filter((p) => p.ownerAddress?.toLowerCase() === owner.toLowerCase());
}

export async function createPerk(perk: Perk, benefit: Benefit) {
  const data = await read();
  data.perks.unshift(perk);
  data.benefits[perk.id] = benefit;
  await write(data);
  return perk;
}

export async function getBenefit(perkId: string): Promise<Benefit | undefined> {
  const data = await read();
  return data.benefits[perkId] ?? sampleBenefits[perkId];
}

export async function findRedemption(perkId: string, holderRef: string) {
  const data = await read();
  return data.redemptions.find((r) => r.perkId === perkId && r.holderRef === holderRef);
}

export async function addRedemption(redemption: Redemption) {
  const data = await read();
  data.redemptions.push(redemption);
  await write(data);
}

export async function listRedemptions(perkIds: string[]) {
  const data = await read();
  return data.redemptions.filter((r) => perkIds.includes(r.perkId));
}
