"use client";

import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, BadgeCheck, CircleSlash, Pause, Play, Plus, RefreshCcw, Users } from "lucide-react";
import { useAccount } from "wagmi";
import { Ticket } from "@/components/perks/ticket";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/empty-state";
import { toast } from "@/components/ui/toast";
import { useWalletDialog } from "@/components/site/wallet-dialog";
import { useStocks } from "@/hooks/use-pass";
import { useSession } from "@/hooks/use-session";
import type { Perk, Redemption } from "@/lib/types";
import { PutOnchain } from "./put-onchain";

const points = [
  { icon: Users, h: "Customers with a stake", p: "People who own the stock stay longer and spend more. Now you can find them." },
  { icon: BadgeCheck, h: "Checked against the chain", p: "No screenshots, no statements. A holding is verified in under a second." },
  { icon: RefreshCcw, h: "Ends when they sell", p: "Every proof expires and every membership is re-checked. Nothing to police." },
];

export function StudioHome() {
  const { isConnected } = useAccount();
  const session = useSession();
  const { open } = useWalletDialog();
  const stocks = useStocks();

  const mine = useQuery({
    queryKey: ["studio", "perks"],
    enabled: session.signedIn,
    queryFn: async () =>
      (await (await fetch("/api/studio/perks")).json()) as { perks: Perk[]; redemptions: Redemption[] },
  });

  const qc = useQueryClient();
  async function change(id: string, patch: { status?: Perk["status"]; supply?: number | null }, done: string) {
    const res = await fetch(`/api/studio/perks/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!res.ok) return toast("Couldn't update the perk", "error");
    await Promise.all([qc.invalidateQueries({ queryKey: ["studio"] }), qc.invalidateQueries({ queryKey: ["perks"] })]);
    toast(done);
  }

  const perks = mine.data?.perks ?? [];
  const redemptions = mine.data?.redemptions ?? [];
  const holders = new Set(redemptions.map((r) => r.holderRef)).size;

  return (
    <div className="container-page pt-12 md:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Studio</p>
          <h1 className="display mt-4 max-w-3xl text-[clamp(40px,6.4vw,68px)]">
            Run a shareholder <span className="serif-accent">programme.</span>
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-2">
            Pick a stock, set a rule, attach a benefit. You don&apos;t need to be the company on the certificate.
          </p>
        </div>
        <Button size="lg" asChild>
          <Link href="/studio/new">
            <Plus className="size-4" /> New perk
          </Link>
        </Button>
      </div>

      {session.signedIn ? (
        <>
          <dl className="mt-10 grid grid-cols-3 gap-px overflow-hidden rounded-card border border-line bg-line">
            {[
              ["Live perks", perks.filter((p) => p.status === "live").length],
              ["Redemptions", redemptions.length],
              ["Unique holders", holders],
            ].map(([k, v]) => (
              <div key={k} className="bg-surface p-5">
                <dt className="eyebrow">{k}</dt>
                <dd className="title mt-2 text-4xl tabular">{v}</dd>
              </div>
            ))}
          </dl>

          <h2 className="title mt-12 text-2xl">Your perks</h2>
          {mine.isLoading ? (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <Skeleton className="h-44" />
              <Skeleton className="h-44" />
            </div>
          ) : perks.length === 0 ? (
            <EmptyState className="mt-5" title="No perks yet" body="Your first one takes about three minutes.">
              <Button asChild>
                <Link href="/studio/new">Create a perk</Link>
              </Button>
            </EmptyState>
          ) : (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {perks.map((p) => {
                const count = redemptions.filter((r) => r.perkId === p.id).length;
                return (
                  <div key={p.id}>
                    <Link href={`/perks/${p.slug}`} className="block rounded-card">
                      <Ticket perk={{ ...p, claimed: count }} stock={stocks.data?.find((s) => s.symbol === p.symbol)} />
                    </Link>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-[13px] text-ink-2">
                      <span className="flex items-center gap-2">
                        <span
                          className={
                            p.status === "live"
                              ? "inline-flex items-center gap-1.5 text-positive"
                              : "inline-flex items-center gap-1.5 text-warn"
                          }
                        >
                          <span className="size-1.5 rounded-full bg-current" />
                          {p.status === "live" ? "Live" : "Paused"}
                        </span>
                        <span>
                          <span className="font-mono tabular text-ink">{count}</span>
                          {p.supply ? ` of ${p.supply}` : ""} redeemed
                        </span>
                      </span>
                      <span className="flex flex-wrap items-center gap-1">
                        <PutOnchain perk={p} stock={stocks.data?.find((s) => s.symbol === p.symbol)} />
                        <button
                          type="button"
                          className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 hover:bg-surface-2 hover:text-ink"
                          onClick={() =>
                            void change(
                              p.id,
                              { status: p.status === "live" ? "paused" : "live" },
                              p.status === "live" ? "Perk paused" : "Perk is live again",
                            )
                          }
                        >
                          {p.status === "live" ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                          {p.status === "live" ? "Pause" : "Resume"}
                        </button>
                        <button
                          type="button"
                          className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 hover:bg-surface-2 hover:text-ink"
                          onClick={() => {
                            const v = window.prompt("Limit total redemptions to (leave empty for no limit):", p.supply ? String(p.supply) : "");
                            if (v === null) return;
                            const n = Number(v);
                            if (v.trim() === "") void change(p.id, { supply: null }, "Limit removed");
                            else if (Number.isInteger(n) && n > 0) void change(p.id, { supply: n }, `Limited to ${n}`);
                            else toast("Enter a whole number", "error");
                          }}
                        >
                          Cap
                        </button>
                        <button
                          type="button"
                          className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 hover:bg-negative/10 hover:text-negative"
                          onClick={() => {
                            if (window.confirm(`End "${p.title}"? It disappears for everyone and can't be reopened.`)) {
                              void change(p.id, { status: "ended" }, "Perk ended");
                            }
                          }}
                        >
                          <CircleSlash className="size-3.5" /> End
                        </button>
                        <button
                          type="button"
                          className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 hover:bg-surface-2 hover:text-ink"
                          onClick={() => {
                            void navigator.clipboard.writeText(`${window.location.origin}/perks/${p.slug}`);
                            toast("Link copied");
                          }}
                        >
                          Link <ArrowUpRight className="size-3.5" />
                        </button>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="mt-12 grid gap-px overflow-hidden rounded-hero border border-line bg-line md:grid-cols-3">
            {points.map((p) => (
              <div key={p.h} className="bg-surface p-7">
                <span className="flex size-11 items-center justify-center rounded-full bg-surface-2">
                  <p.icon className="size-5" strokeWidth={1.75} />
                </span>
                <h2 className="title mt-6 text-xl">{p.h}</h2>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{p.p}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-card border border-line bg-surface p-5">
            <p className="text-[15px] text-ink-2">
              {isConnected ? "Sign in to see and manage the perks you've published." : "Connect the wallet you'll publish from."}
            </p>
            {isConnected ? (
              <Button variant="secondary" onClick={() => void session.signIn().catch(() => toast("Signature cancelled", "error"))}>
                Sign in
              </Button>
            ) : (
              <Button variant="secondary" onClick={open}>
                Connect wallet
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
