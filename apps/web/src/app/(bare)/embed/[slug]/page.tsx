import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmbedRedeem } from "@/components/embed/embed-redeem";
import { getStockBySymbol } from "@/lib/server/stocks";
import { getPerk } from "@/lib/server/store";

export const metadata: Metadata = { title: "Verify your shares", robots: { index: false } };

export default async function EmbedPage({ params }: { params: Promise<{ slug: string }> }) {
  const perk = await getPerk((await params).slug);
  if (!perk) notFound();
  const stock = await getStockBySymbol(perk.symbol).catch(() => undefined);
  return <EmbedRedeem perk={perk} stock={stock} />;
}
