"use client";

import { Accordion } from "radix-ui";
import { Plus } from "lucide-react";

const items = [
  {
    q: "Is a perk a shareholder right?",
    a: "No. A perk is a benefit offered by whoever published it: a shop, a writer, a community. It is not issued by the company whose stock you hold, and it never includes voting or any other right in that company.",
  },
  {
    q: "What do I sign, and what does it cost?",
    a: "One plain-text message that says you control the wallet. It is not a transaction. It costs nothing, approves nothing and cannot move your shares.",
  },
  {
    q: "What does the issuer learn about me?",
    a: "That someone holds at least the required shares for at least the required time, plus a reference that is unique to that issuer. They do not get your address, your exact balance or anything else you own.",
  },
  {
    q: "What happens when I sell?",
    a: "Proofs expire within minutes and standing memberships are re-checked against the chain. Once your balance falls below the rule, the perk locks again. Buy back in and your holding period starts over. One exception today: a claim you stamped onchain comes back as soon as you hold enough again.",
  },
  {
    q: "How is my holding period counted?",
    a: "Against each perk's own minimum: from the moment your balance last rose to that amount and stayed there. Buying more never resets it. Selling part only resets it if you drop below the minimum. Moving everything to another wallet does, even if the other wallet is yours.",
  },
  {
    q: "Which stocks work?",
    a: "Every Coinbase tokenized stock on Base. The list is read live from the public tokenized-stocks API, so new listings appear on their own.",
  },
  {
    q: "Who can hold tokenized stocks?",
    a: "They are available only in eligible jurisdictions outside the United States. Perkz does not sell, trade or price them. It only reads whether you hold them.",
  },
];

export function Faq() {
  return (
    <Accordion.Root type="single" collapsible defaultValue={items[0].q} className="border-t border-line">
      {items.map((it) => (
        <Accordion.Item key={it.q} value={it.q} className="border-b border-line">
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full items-center justify-between gap-6 py-6 text-left text-[18px] font-medium transition-colors hover:text-ink-2">
              {it.q}
              <Plus className="size-5 shrink-0 text-ink-3 transition-transform duration-200 ease-perks group-data-[state=open]:rotate-45" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="overflow-hidden data-[state=closed]:animate-[acc-up_200ms_var(--ease-perks)] data-[state=open]:animate-[acc-down_200ms_var(--ease-perks)]">
            <p className="max-w-2xl pb-6 text-[15px] leading-relaxed text-ink-2">{it.a}</p>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
