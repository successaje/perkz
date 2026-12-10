import type { Metadata } from "next";
import { PerkDirectory } from "@/components/perks/directory";

export const metadata: Metadata = {
  title: "Perks",
  description: "Every live shareholder perk for tokenized stocks on Base.",
};

export default function PerksPage() {
  return (
    <div className="container-page pt-12 md:pt-16">
      <p className="eyebrow">Directory</p>
      <h1 className="display mt-4 text-[clamp(40px,6.4vw,68px)]">
        Perks for <span className="serif-accent">owners.</span>
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-2">
        Everything your shares can unlock right now. Connect to see which ones are already yours.
      </p>
      <PerkDirectory />
    </div>
  );
}
