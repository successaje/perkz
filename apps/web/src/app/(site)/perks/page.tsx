import type { Metadata } from "next";
import { PerkDirectory } from "@/components/perks/directory";

export const metadata: Metadata = {
  title: "Explore perks",
  description: "Every live shareholder perk for tokenized stocks on Base.",
};

export default function PerksPage() {
  return <PerkDirectory />;
}
