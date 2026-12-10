import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PerkDetail } from "@/components/perks/detail";
import { getStockBySymbol } from "@/lib/server/stocks";
import { getPerk } from "@/lib/server/store";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const perk = await getPerk((await params).slug);
  return perk ? { title: perk.title, description: perk.summary } : {};
}

export default async function PerkPage({ params }: Props) {
  const perk = await getPerk((await params).slug);
  if (!perk) notFound();
  const stock = await getStockBySymbol(perk.symbol).catch(() => undefined);
  return <PerkDetail perk={perk} stock={stock} />;
}
