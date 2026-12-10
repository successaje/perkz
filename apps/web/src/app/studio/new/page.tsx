import type { Metadata } from "next";
import { PerkBuilder } from "@/components/studio/builder";

export const metadata: Metadata = { title: "Create a perk" };

export default function NewPerkPage() {
  return <PerkBuilder />;
}
