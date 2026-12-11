"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Bot, Check, EyeOff } from "lucide-react";
import { useAccount } from "wagmi";
import { Ticket } from "@/components/perks/ticket";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useWalletDialog } from "@/components/site/wallet-dialog";
import { kindLabels } from "@/data/perks";
import { useStocks } from "@/hooks/use-pass";
import { useSession } from "@/hooks/use-session";
import { formatDays, formatShares } from "@/lib/format";
import type { Benefit, Perk, PerkKind } from "@/lib/types";
import { ReachMeter } from "./reach";

export interface DraftView {
  id: string;
  status: "pending" | "published";
  perkSlug?: string;
  expiresAt: string;
  input: {
    issuerName: string;
    issuerTagline: string;
    symbol: string;
    kind: PerkKind;
    title: string;
    summary: string;
    description: string;
    value: string;
    valueLabel: string;
    minShares: number;
    minHoldDays: number;
    supply?: number;
    benefit: Benefit;
  };
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-line py-3.5 first:border-t-0">
      <dt className="text-sm text-ink-2">{label}</dt>
      <dd className="min-w-0 break-words text-right text-[15px] font-medium">{children}</dd>
    </div>
  );
}

/**
 * The human half of "an agent drafts, a person approves". Everything the perk
 * will say and give is laid out before the one button that makes it real, and
 * the perk belongs to the wallet that presses it.
 */
export function ApproveDraft({ draft }: { draft: DraftView }) {
  const router = useRouter();
  const qc = useQueryClient();
  const stocks = useStocks();
  const { isConnected } = useAccount();
  const session = useSession();
  const { open } = useWalletDialog();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const v = draft.input;
  const stock = stocks.data?.find((s) => s.symbol === v.symbol);
  const ticker = stock?.ticker ?? v.symbol.replace(/c$/, "");

  const preview: Perk = {
    id: "preview",
    slug: "preview",
    issuer: { id: "preview", name: v.issuerName, tagline: v.issuerTagline },
    symbol: v.symbol,
    kind: v.kind,
    title: v.title,
    summary: v.summary,
    description: v.description,
    terms: [],
    value: v.value.toUpperCase(),
    valueLabel: v.valueLabel,
    minShares: v.minShares,
    minHoldDays: v.minHoldDays,
    supply: v.supply,
    claimed: 0,
    status: "live",
    sample: false,
    createdAt: "",
  };

  if (draft.status === "published") {
    return (
      <div className="container-page py-24">
        <p className="eyebrow">Approve a perk</p>
        <h1 className="title mt-4 text-[clamp(32px,5vw,52px)]">Already published.</h1>
        <p className="mt-4 max-w-lg text-lg leading-relaxed text-ink-2">
          This draft has been approved and is a live perk. A draft can only be published once.
        </p>
        {draft.perkSlug ? (
          <Link href={`/perks/${draft.perkSlug}`} className="mt-8 inline-block text-[15px] font-medium underline underline-offset-4">
            Open the perk
          </Link>
        ) : null}
      </div>
    );
  }

  async function publish() {
    setError(null);
    setBusy(true);
    try {
      if (!session.signedIn) await session.signIn();
      const res = await fetch(`/api/studio/drafts/${draft.id}/publish`, { method: "POST" });
      const json = (await res.json()) as { perk?: Perk; error?: string; slug?: string };
      if (res.status === 409 && json.slug) return router.push(`/perks/${json.slug}`);
      if (!res.ok || !json.perk) throw new Error(json.error ?? "publish_failed");
      await Promise.all([qc.invalidateQueries({ queryKey: ["perks"] }), qc.invalidateQueries({ queryKey: ["studio"] })]);
      toast("Perk published");
      router.push(`/perks/${json.perk.slug}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setError(
        /reject|denied|cancel/i.test(msg)
          ? "Signature cancelled. Nothing was published."
          : msg === "not_found"
            ? "This draft has expired."
            : "Couldn't publish. Try again in a moment.",
      );
    } finally {
      setBusy(false);
    }
  }

  const b = v.benefit;

  return (
    <div className="container-page py-12 md:py-16">
      <p className="eyebrow inline-flex items-center gap-2">
        <Bot className="size-4" /> Prepared for you
      </p>
      <h1 className="display mt-4 text-[clamp(36px,6vw,64px)]">
        Approve this <span className="serif-accent">perk?</span>
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-2">
        An assistant drafted this perk and sent you here. Nothing is live yet. Read it, then publish it from your own
        wallet, or simply close this page.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
        <div className="min-w-0">
          <Ticket perk={preview} stock={stock} />

          <dl className="mt-6 rounded-card border border-line bg-surface px-5">
            <Row label="Issued by">{v.issuerName}</Row>
            <Row label="Kind">{kindLabels[v.kind] ?? v.kind}</Row>
            <Row label="Who qualifies">
              Holds {formatShares(v.minShares)}+ {v.minShares === 1 ? "share" : "shares"} of {ticker}
              {v.minHoldDays > 0 ? `, for ${formatDays(v.minHoldDays)}` : ""}
            </Row>
            <Row label="Limit">{v.supply ? `First ${v.supply} holders` : "No limit"}</Row>
            {v.description ? <Row label="Description">{v.description}</Row> : null}
          </dl>

          <div className="mt-6 rounded-card border border-line bg-surface p-5">
            <p className="flex items-center gap-2 text-sm font-medium">
              <EyeOff className="size-4 text-ink-3" /> What verified holders receive
            </p>
            <p className="mt-1 text-[13px] text-ink-3">Kept private. Shown only after a holder proves they qualify.</p>
            <div className="mt-4 break-words rounded-control bg-surface-2 px-4 py-3 font-mono text-sm">
              {b.type === "code" ? (
                <>Code: {b.code}</>
              ) : b.type === "link" ? (
                <>
                  Link ({b.label}): {b.url}
                </>
              ) : (
                <>{b.text}</>
              )}
            </div>
            {b.type === "link" ? (
              <p className="mt-3 text-[13px] leading-relaxed text-warn">
                Check this address is yours. Holders will be sent to it under your name.
              </p>
            ) : null}
          </div>
        </div>

        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <ReachMeter symbol={v.symbol} minShares={v.minShares} minHoldDays={v.minHoldDays} />
          <div className="mt-4 rounded-card border border-line bg-surface p-5">
            {isConnected ? (
              <Button size="lg" className="w-full" loading={busy} onClick={publish}>
                {session.signedIn ? "Approve and publish" : "Sign in and publish"}
              </Button>
            ) : (
              <Button size="lg" className="w-full" onClick={open}>
                Connect to approve
              </Button>
            )}
            {error ? <p className="mt-3 rounded-control bg-negative/10 px-3 py-2 text-[13px] text-negative">{error}</p> : null}
            <ul className="mt-4 space-y-2.5 text-[13px] leading-relaxed text-ink-2">
              {[
                "Publishing is one free signature. No transaction.",
                "You become the issuer. The perk is yours to pause, cap or end.",
                "After publishing you can put it onchain from the perk page, with one transaction from your wallet.",
                `Don't imply it comes from ${stock?.name ?? "the company"}.`,
              ].map((t) => (
                <li key={t} className="flex gap-2">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-ink-3" /> {t}
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t border-line pt-4 text-xs leading-relaxed text-ink-3">
              Want to change something? Ask your assistant for a new draft, or{" "}
              <Link href="/studio/new" className="underline underline-offset-2">
                build it yourself
              </Link>
              . This draft expires {new Date(draft.expiresAt).toLocaleDateString(undefined, { day: "numeric", month: "short" })}.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
