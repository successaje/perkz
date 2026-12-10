"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CalendarClock, Sparkles, WalletMinimal } from "lucide-react";
import { StockIcon } from "@/components/brand/stock-icon";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/empty-state";
import { Pill } from "@/components/ui/pill";
import { useWalletDialog } from "@/components/site/wallet-dialog";
import { usePass, usePerks } from "@/hooks/use-pass";
import { evaluate, heldDaysOf } from "@/lib/eligibility";
import { formatDate, shortAddress } from "@/lib/format";
import { PassCard } from "./pass-card";
import { Ticket } from "./ticket";

interface Action {
  id: string;
  symbol: string;
  description: string;
  status: "announced" | "applied";
  announcedAt: string;
}

export function PassView() {
  const pass = usePass();
  const perks = usePerks();
  const { open } = useWalletDialog();

  const actions = useQuery({
    queryKey: ["corporate-actions"],
    queryFn: async () => ((await (await fetch("/api/corporate-actions")).json()) as { actions: Action[] }).actions,
    staleTime: 10 * 60_000,
  });

  const rows = useMemo(
    () =>
      (perks.data ?? []).map((perk) => ({ perk, eligibility: evaluate(perk, pass.holdingFor(perk.symbol)) })),
    [perks.data, pass],
  );
  const unlocked = rows.filter((r) => r.eligibility.state === "unlocked");
  const close = rows
    .filter((r) => r.eligibility.holds && r.eligibility.state !== "unlocked")
    .sort((a, b) => b.eligibility.progress - a.eligibility.progress);

  const held = new Set(pass.holdings.map((h) => h.stock.symbol));
  const upcoming = (actions.data ?? []).filter((a) => held.has(a.symbol)).slice(0, 6);

  if (pass.restoring) {
    return (
      <div className="container-page pt-12 md:pt-16">
        <Skeleton className="h-16 w-80 max-w-full" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="aspect-[1.586/1] rounded-hero" />
          ))}
        </div>
      </div>
    );
  }

  if (pass.mode === "none") {
    return (
      <div className="container-page pt-12 md:pt-20">
        <EmptyState
          icon={<WalletMinimal className="size-5" />}
          title="Your pass is one connection away"
          body="Connect the wallet that holds your tokenized stocks. Perkz reads your balances and shows what they unlock."
        >
          <Button size="lg" onClick={open}>
            Connect wallet
          </Button>
          <Button size="lg" variant="accent" onClick={pass.startDemo}>
            <Sparkles className="size-4" /> Try a sample pass
          </Button>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="container-page pt-12 md:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">
            {pass.mode === "demo" ? "Sample pass" : `Pass · ${shortAddress(pass.address ?? "")}`}
          </p>
          <h1 className="display mt-4 text-[clamp(40px,6.4vw,68px)]">
            You&apos;re an <span className="serif-accent">owner.</span>
          </h1>
        </div>
        <dl className="flex gap-8">
          {[
            ["Holdings", pass.holdings.length],
            ["Unlocked", unlocked.length],
            ["Almost", close.length],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="eyebrow">{k}</dt>
              <dd className="title mt-1 text-3xl tabular">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      {pass.mode === "demo" ? (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-card bg-accent px-4 py-3 text-accent-ink">
          <p className="flex items-center gap-2 text-sm font-medium">
            <Sparkles className="size-4" /> You&apos;re viewing sample holdings. Nothing here is recorded.
          </p>
          <button type="button" onClick={open} className="text-sm font-medium underline underline-offset-4">
            Connect a real wallet
          </button>
        </div>
      ) : null}

      {!pass.tenureAvailable && pass.holdings.length > 0 ? (
        <p className="mt-8 rounded-card bg-warn/10 px-4 py-3 text-sm text-warn">
          Holding periods can&apos;t be verified right now, so only perks without a holding period can be redeemed.
        </p>
      ) : null}

      {pass.isLoading ? (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="aspect-[1.586/1] rounded-hero" />
          ))}
        </div>
      ) : pass.isError ? (
        <EmptyState className="mt-10" title="Couldn't reach Base" body="Your balances couldn't be read. Nothing is wrong with your wallet.">
          <Button onClick={pass.refetch}>Try again</Button>
        </EmptyState>
      ) : pass.holdings.length === 0 ? (
        <EmptyState
          className="mt-10"
          icon={<WalletMinimal className="size-5" />}
          title="No tokenized stocks in this wallet"
          body="Perkz looked at every Coinbase tokenized stock on Base and found none here. If you hold them elsewhere, connect that wallet."
        >
          <Button variant="accent" onClick={pass.startDemo}>
            <Sparkles className="size-4" /> Try a sample pass
          </Button>
          <Button variant="secondary" asChild>
            <Link href="/get-started">Don&apos;t own any yet?</Link>
          </Button>
        </EmptyState>
      ) : (
        <>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pass.holdings.map((h) => (
              <PassCard
                key={h.stock.address}
                stock={h.stock}
                shares={h.shares}
                heldDays={heldDaysOf(h)}
                heldSince={h.heldSince}
                unlocked={unlocked.filter((r) => r.perk.symbol === h.stock.symbol).length}
              />
            ))}
          </div>

          <section className="mt-16">
            <div className="flex items-center justify-between">
              <h2 className="title text-2xl">Unlocked for you</h2>
              <Link href="/perks" className="inline-flex items-center gap-1 text-sm text-ink-2 hover:text-ink">
                All perks <ArrowRight className="size-4" />
              </Link>
            </div>
            {unlocked.length === 0 ? (
              <p className="mt-4 text-[15px] text-ink-2">Nothing unlocked yet. Keep holding: the list below shows how close you are.</p>
            ) : (
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {unlocked.map(({ perk, eligibility }) => (
                  <Link key={perk.id} href={`/perks/${perk.slug}`} className="block rounded-card">
                    <Ticket perk={perk} stock={pass.holdingFor(perk.symbol)?.stock} eligibility={eligibility} />
                  </Link>
                ))}
              </div>
            )}
          </section>

          {close.length > 0 ? (
            <section className="mt-14">
              <h2 className="title text-2xl">Almost there</h2>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {close.map(({ perk, eligibility }) => (
                  <Link key={perk.id} href={`/perks/${perk.slug}`} className="block rounded-card">
                    <Ticket perk={perk} stock={pass.holdingFor(perk.symbol)?.stock} eligibility={eligibility} />
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          <details className="group mt-14 rounded-card border border-line bg-surface">
            <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-[15px] font-medium">
              How &ldquo;held since&rdquo; is counted
              <span className="text-xl leading-none text-ink-3 transition-transform duration-200 group-open:rotate-45">+</span>
            </summary>
            <ul className="space-y-2.5 border-t border-line px-5 py-4 text-[15px] leading-relaxed text-ink-2">
              <li>The date shown is when this wallet&apos;s balance of a stock last rose from zero.</li>
              <li>
                Each perk counts from its own minimum. If a perk needs 1 share, its clock starts when you last reached
                1 share and stayed there. Buying more never restarts it; dropping below the minimum does.
              </li>
              <li>
                Sending all of a stock to another wallet, even your own, ends the holding in this one. The other wallet
                starts a new clock.
              </li>
              <li>Shares supplied to a lending market or a pool have left the wallet, so they don&apos;t count for now.</li>
              <li>
                Each date is checked against the balance the chain reports. If the history and the balance disagree,
                Perkz shows the holding period as unverified rather than guess.
              </li>
            </ul>
          </details>

          {upcoming.length > 0 ? (
            <section className="mt-14">
              <h2 className="title flex items-center gap-2 text-2xl">
                <CalendarClock className="size-5 text-ink-3" /> On the calendar
              </h2>
              <p className="mt-2 text-[15px] text-ink-2">
                Dividends and splits announced onchain for stocks you hold. Dividends are reinvested into your share count automatically.
              </p>
              <ul className="mt-5 divide-y divide-line rounded-card border border-line bg-surface">
                {upcoming.map((a) => {
                  const stock = pass.holdingFor(a.symbol)?.stock;
                  return (
                    <li key={a.id} className="flex items-center gap-3 px-4 py-3.5">
                      <StockIcon symbol={a.symbol} iconUrl={stock?.iconUrl} size={28} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-medium">{a.description}</span>
                        <span className="block font-mono text-xs text-ink-3">
                          {a.symbol.replace(/c$/, "")} · announced {formatDate(a.announcedAt)}
                        </span>
                      </span>
                      <Pill tone={a.status === "applied" ? "positive" : "outline"}>
                        {a.status === "applied" ? "Applied" : "Announced"}
                      </Pill>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
