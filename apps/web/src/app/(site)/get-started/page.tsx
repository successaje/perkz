import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Don't own any yet?",
  description: "What tokenized stocks on Base are, who can hold them, and how Perkz reads them.",
};

const facts = [
  {
    h: "What they are",
    p: "Coinbase tokenized stocks are tokens on Base, each backed by a real share held in regulated custody. They sit in a wallet you control, like any other token.",
  },
  {
    h: "Who can hold them",
    p: "They are offered only to people in eligible jurisdictions outside the United States. Eligibility is decided by the issuer, not by Perkz.",
  },
  {
    h: "Where the facts are",
    p: "Each stock has a prospectus and legal disclosures published by its issuer. Read them before deciding anything. Perkz does not sell, list, price or recommend any security.",
  },
  {
    h: "What Perkz does with them",
    p: "Once shares are in your wallet, Perkz reads the balance and how long you've held it, and shows what that unlocks. It never moves them.",
  },
];

export default function GetStartedPage() {
  return (
    <div className="container-page max-w-4xl pt-12 md:pt-16">
      <p className="eyebrow">Start here</p>
      <h1 className="display mt-4 text-[clamp(40px,6.4vw,68px)]">
        Don&apos;t own any <span className="serif-accent">yet?</span>
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-2">
        Perkz rewards people who already hold tokenized stocks. Here is what those are, in plain words, and where to
        read more.
      </p>

      <div className="mt-10 grid gap-px overflow-hidden rounded-hero border border-line bg-line sm:grid-cols-2">
        {facts.map((f, i) => (
          <div key={f.h} className="bg-surface p-7">
            <p className="serif-accent text-3xl leading-none text-ink-3">{String(i + 1).padStart(2, "0")}</p>
            <h2 className="title mt-6 text-xl">{f.h}</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{f.p}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button variant="secondary" asChild>
          <a href="https://www.base.org/stocks" target="_blank" rel="noreferrer">
            Base&apos;s page on stocks <ArrowUpRight className="size-4" />
          </a>
        </Button>
        <Button variant="secondary" asChild>
          <a href="https://www.coinbase.com/tokenize" target="_blank" rel="noreferrer">
            Coinbase on tokenization <ArrowUpRight className="size-4" />
          </a>
        </Button>
        <Button asChild>
          <Link href="/pass">Try a sample pass</Link>
        </Button>
      </div>

      <p className="mt-10 max-w-2xl rounded-card bg-surface-2 px-4 py-3 text-sm leading-relaxed text-ink-2">
        Nothing here is investment advice. A perk is a small thank-you from a shop or a community. It is never a reason,
        on its own, to buy or keep a security.
      </p>
    </div>
  );
}
