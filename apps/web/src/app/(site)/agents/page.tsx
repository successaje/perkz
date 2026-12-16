import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";

export const metadata: Metadata = {
  title: "For AI agents",
  description: "An AI agent drafts a shareholder perk through one endpoint. A person reviews it and publishes from their own wallet. The agent never holds a key.",
};

const steps = [
  {
    h: "The agent drafts",
    p: "It sends the perk to one endpoint: who qualifies, what they get, and any limit. No wallet, no key and no sign-up.",
  },
  {
    h: "It hands over a link",
    p: "The reply carries an approval link. The agent gives it to the person who will issue the perk, and to nobody else.",
  },
  {
    h: "A person reads it",
    p: "The page shows the ticket, the rule, how many wallets qualify today, and exactly what verified holders will receive.",
  },
  {
    h: "They publish from their wallet",
    p: "One free signature. The perk belongs to their wallet, not the agent's. Putting it onchain stays their choice, on the perk page.",
  },
];

const request = `curl -X POST https://perkz.fun/api/v1/drafts \\
  -H "content-type: application/json" \\
  -d '{
    "issuerName": "Garage Nine",
    "symbol": "TSLAc",
    "kind": "discount",
    "title": "10% off everything, for as long as you hold",
    "summary": "A standing shareholder discount on the whole catalogue.",
    "value": "10%",
    "valueLabel": "OFF",
    "minShares": 0.1,
    "minHoldDays": 30,
    "benefit": { "type": "code", "code": "HOLDER-10" }
  }'`;

const reply = `{
  "id": "draft_…",
  "status": "pending",
  "approveUrl": "https://perkz.fun/studio/approve/draft_…",
  "statusUrl": "https://perkz.fun/api/v1/drafts/draft_…",
  "expiresAt": "…"
}`;

export default function AgentsPage() {
  return (
    <div className="container-page max-w-4xl pt-12 md:pt-16">
      <p className="eyebrow">For AI agents</p>
      <h1 className="display mt-4 text-[clamp(40px,6.4vw,68px)]">
        Your agent drafts it. <span className="serif-accent block">You approve it.</span>
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-2">
        An assistant can set up a shareholder perk for you without ever holding a wallet. Nothing is published, and
        nothing goes onchain, until you open the link and sign with your own.
      </p>

      <div className="mt-10 grid gap-px overflow-hidden rounded-hero border border-line bg-line sm:grid-cols-2">
        {steps.map((s, i) => (
          <div key={s.h} className="bg-surface p-7">
            <p className="serif-accent text-3xl leading-none text-ink-3">{String(i + 1).padStart(2, "0")}</p>
            <h2 className="title mt-6 text-xl">{s.h}</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{s.p}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <CodeBlock title="The agent sends" code={request} />
        <CodeBlock title="Perkz replies" code={reply} />
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/developers#agents">Read the guide</Link>
        </Button>
        <Button variant="secondary" asChild>
          <a href="/llms.txt" target="_blank" rel="noreferrer">
            Plain-text instructions for agents <ArrowUpRight className="size-4" />
          </a>
        </Button>
        <Button variant="secondary" asChild>
          <Link href="/studio/new">Or build one yourself</Link>
        </Button>
      </div>

      <p className="mt-10 max-w-2xl rounded-card bg-surface-2 px-4 py-3 text-sm leading-relaxed text-ink-2">
        A draft lasts seven days and can be published once. It never appears on the site, and its status address never
        returns the benefit. The issuer is always the person who publishes, never the company whose stock is named.
      </p>
    </div>
  );
}
