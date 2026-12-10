"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Check, Copy, ExternalLink, EyeOff, Lock, Minus, ShieldCheck, Sparkles } from "lucide-react";
import { Stamp } from "@/components/brand/stamp";
import { Button, Spinner } from "@/components/ui/button";
import { Pill } from "@/components/ui/pill";
import { toast } from "@/components/ui/toast";
import { useWalletDialog } from "@/components/site/wallet-dialog";
import { kindLabels } from "@/data/perks";
import { usePass } from "@/hooks/use-pass";
import { useSession } from "@/hooks/use-session";
import { cn } from "@/lib/cn";
import { evaluate } from "@/lib/eligibility";
import { formatDays, formatShares } from "@/lib/format";
import type { Benefit, Perk, Stock } from "@/lib/types";
import { Ticket } from "./ticket";

interface Result {
  benefit: Benefit;
  passToken: string;
  expiresAt: number;
  redemption: { id: string; repeat: boolean };
  demo: boolean;
}

type Phase = "idle" | "signing" | "verifying" | "done";

const steps = ["Reading your balance on Base", "Checking how long you've held", "Issuing a private proof"];
const ease = [0.4, 0, 0.2, 1] as const;

const errors: Record<string, string> = {
  not_eligible: "Your holding no longer meets this perk's rule.",
  tenure_unavailable: "We can't verify your holding period right now. Try again shortly.",
  sold_out: "Every one of these has been claimed.",
  not_signed_in: "Sign the message to prove this wallet is yours.",
};

function Row({ state, label, detail }: { state: "ok" | "no" | "unknown" | "idle"; label: string; detail?: string }) {
  return (
    <li className="flex items-start gap-3 py-3.5">
      <span
        className={cn(
          "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full transition-colors duration-200",
          state === "ok" && "bg-accent text-accent-ink",
          state === "no" && "bg-surface-2 text-ink-3",
          state === "unknown" && "bg-warn/15 text-warn",
          state === "idle" && "border border-line-strong text-ink-3",
        )}
      >
        {state === "ok" ? <Check className="size-3.5" strokeWidth={3} /> : state === "no" ? <Lock className="size-3" /> : <Minus className="size-3" />}
      </span>
      <span className="min-w-0">
        <span className="block text-[15px] font-medium">{label}</span>
        {detail ? <span className="mt-0.5 block text-[13px] text-ink-2">{detail}</span> : null}
      </span>
    </li>
  );
}

function Countdown({ until }: { until: number }) {
  const [left, setLeft] = useState(() => Math.max(0, until - Math.floor(Date.now() / 1000)));
  useEffect(() => {
    const id = setInterval(() => setLeft(Math.max(0, until - Math.floor(Date.now() / 1000))), 1000);
    return () => clearInterval(id);
  }, [until]);
  const m = Math.floor(left / 60);
  const s = String(left % 60).padStart(2, "0");
  return <span className="font-mono tabular">{left > 0 ? `${m}:${s}` : "expired"}</span>;
}

function claimsOf(token: string): Record<string, unknown> {
  try {
    return JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export function PerkDetail({ perk, stock }: { perk: Perk; stock?: Stock }) {
  const pass = usePass();
  const session = useSession();
  const { open } = useWalletDialog();
  const [phase, setPhase] = useState<Phase>("idle");
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ticker = stock?.ticker ?? perk.symbol.replace(/c$/, "");
  const holding = pass.holdingFor(perk.symbol);
  const e = evaluate(perk, holding);
  const connected = pass.mode !== "none";
  const soldOut = perk.supply !== undefined && perk.claimed >= perk.supply;
  const done = phase === "done" && result;

  async function redeem() {
    setError(null);
    try {
      if (pass.mode === "wallet" && !session.signedIn) {
        setPhase("signing");
        await session.signIn();
      }
      setPhase("verifying");
      setStep(0);
      const tick = setInterval(() => setStep((s) => Math.min(s + 1, steps.length - 1)), 520);
      const [res] = await Promise.all([
        fetch(`/api/perks/${perk.slug}/redeem`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ demo: pass.mode === "demo" }),
        }),
        new Promise((r) => setTimeout(r, 1700)),
      ]);
      clearInterval(tick);
      const json = (await res.json()) as Result & { error?: string };
      if (!res.ok) {
        setPhase("idle");
        setError(errors[json.error ?? ""] ?? "Something went wrong. Nothing was changed.");
        return;
      }
      setResult(json);
      setPhase("done");
    } catch (err) {
      setPhase("idle");
      const msg = err instanceof Error ? err.message : "";
      setError(/reject|denied|cancel/i.test(msg) ? "Signature cancelled. Nothing was changed." : "Something went wrong. Nothing was changed.");
    }
  }

  const claims = result ? claimsOf(result.passToken) : {};

  return (
    <div className="container-page pt-8 md:pt-12">
      <Link href="/perks" className="inline-flex items-center gap-1.5 text-sm text-ink-2 transition-colors hover:text-ink">
        <ArrowLeft className="size-4" /> All perks
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-14">
        {/* ───── Left: the perk ───── */}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone="outline">{kindLabels[perk.kind]}</Pill>
            {perk.sample ? <Pill>Sample perk</Pill> : null}
            {soldOut ? <Pill tone="warn">All claimed</Pill> : null}
          </div>
          <h1 className="display mt-5 text-[clamp(34px,5vw,56px)]">{perk.title}</h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-2">{perk.description || perk.summary}</p>

          <div className="relative mt-10">
            <Ticket
              perk={perk}
              stock={stock}
              eligibility={connected ? e : undefined}
              className="hover:translate-y-0 hover:shadow-none"
            />
            <AnimatePresence>
              {done ? (
                <motion.div
                  initial={{ opacity: 0, scale: 1.8, rotate: -20 }}
                  animate={{ opacity: 1, scale: 1, rotate: -8 }}
                  transition={{ duration: 0.26, ease }}
                  className="absolute -right-3 -top-12 sm:-right-8"
                >
                  <Stamp animate={false} className="size-24 rotate-0 drop-shadow-lg" />
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <div className="mt-10 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-3">
            {[
              ["Issued by", perk.issuer.name],
              ["Claimed", perk.supply ? `${perk.claimed} of ${perk.supply}` : `${perk.claimed}`],
              ["Valid", "While you hold"],
            ].map(([k, v]) => (
              <div key={k} className="bg-surface p-4">
                <p className="eyebrow">{k}</p>
                <p className="mt-1.5 text-[15px] font-medium">{v}</p>
              </div>
            ))}
          </div>

          <p className="mt-3 text-[13px] leading-relaxed text-ink-3">
            {perk.issuer.name}: {perk.issuer.tagline}. This perk is offered by the issuer, not by the company whose
            stock is named, and carries no rights in that company.
          </p>

          {perk.terms.length > 0 ? (
            <div className="mt-10">
              <h2 className="text-sm font-medium">Terms</h2>
              <ul className="mt-3 space-y-2 text-[15px] leading-relaxed text-ink-2">
                {perk.terms.map((t) => (
                  <li key={t} className="flex gap-2.5">
                    <span className="mt-[11px] size-1 shrink-0 rounded-full bg-ink-3" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        {/* ───── Right: your status ───── */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-hero border border-line bg-surface p-6">
            <AnimatePresence mode="wait" initial={false}>
              {done ? (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease, delay: 0.15 }}
                >
                  <p className="eyebrow">{result.redemption.repeat ? "Welcome back" : "It's yours"}</p>
                  <h2 className="title mt-2 text-2xl">
                    Verified. <span className="serif-accent">Enjoy it.</span>
                  </h2>

                  <div className="mt-5 rounded-card bg-accent p-4 text-accent-ink">
                    {result.benefit.type === "code" ? (
                      <>
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] opacity-60">Your code</p>
                        <div className="mt-1.5 flex items-center justify-between gap-3">
                          <p className="truncate font-mono text-xl font-medium tracking-wide">{result.benefit.code}</p>
                          <button
                            type="button"
                            aria-label="Copy code"
                            onClick={() => {
                              if (result.benefit.type === "code") void navigator.clipboard.writeText(result.benefit.code);
                              toast("Code copied");
                            }}
                            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-ink/10 transition-colors hover:bg-accent-ink/20"
                          >
                            <Copy className="size-4" />
                          </button>
                        </div>
                      </>
                    ) : result.benefit.type === "link" ? (
                      <a href={result.benefit.url} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-3 font-medium">
                        {result.benefit.label} <ExternalLink className="size-4" />
                      </a>
                    ) : (
                      <p className="text-[15px] font-medium leading-relaxed">{result.benefit.text}</p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between text-[13px] text-ink-2">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="size-4" /> Proof expires in
                    </span>
                    <Countdown until={result.expiresAt} />
                  </div>

                  <details className="group mt-4 rounded-card border border-line">
                    <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium">
                      <span className="inline-flex items-center gap-2">
                        <EyeOff className="size-4 text-ink-3" /> What the issuer sees
                      </span>
                      <span className="text-ink-3 transition-transform duration-200 group-open:rotate-45">+</span>
                    </summary>
                    <dl className="space-y-2 border-t border-line px-4 py-3 font-mono text-xs">
                      {[
                        ["holder", String(claims.holder ?? "")],
                        ["stock", String(claims.symbol ?? "")],
                        ["shares", String(claims.shares ?? "")],
                        ["heldDays", claims.heldDays == null ? "—" : String(claims.heldDays)],
                        ["address", "never shared"],
                      ].map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-4">
                          <dt className="text-ink-3">{k}</dt>
                          <dd className={cn("truncate", k === "address" && "text-ink-3")}>{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </details>
                  {result.demo ? (
                    <p className="mt-4 text-xs leading-relaxed text-ink-3">
                      This was a sample redemption. Nothing was recorded.
                    </p>
                  ) : null}
                </motion.div>
              ) : phase === "verifying" || phase === "signing" ? (
                <motion.div key="busy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                  <p className="eyebrow">{phase === "signing" ? "Waiting for your wallet" : "Verifying"}</p>
                  <h2 className="title mt-2 text-2xl">
                    {phase === "signing" ? "Sign the message" : "Checking the register"}
                  </h2>
                  {phase === "signing" ? (
                    <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
                      It&apos;s plain text, it&apos;s free, and it can&apos;t move anything.
                    </p>
                  ) : (
                    <ul className="mt-5 space-y-3">
                      {steps.map((s, i) => (
                        <li key={s} className={cn("flex items-center gap-3 text-[15px] transition-colors duration-200", i > step && "text-ink-3")}>
                          <span className="flex size-6 items-center justify-center">
                            {i < step ? (
                              <span className="flex size-5 items-center justify-center rounded-full bg-accent text-accent-ink">
                                <Check className="size-3" strokeWidth={3} />
                              </span>
                            ) : i === step ? (
                              <Spinner />
                            ) : (
                              <span className="size-1.5 rounded-full bg-line-strong" />
                            )}
                          </span>
                          {s}
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              ) : (
                <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                  <div className="flex items-center justify-between">
                    <p className="eyebrow">{connected ? "Your status" : "What it takes"}</p>
                    {pass.mode === "demo" ? (
                      <Pill tone="accent">
                        <Sparkles className="size-3" /> Sample pass
                      </Pill>
                    ) : null}
                  </div>
                  <ul className="mt-2 divide-y divide-line">
                    <Row
                      state={!connected ? "idle" : e.sharesOk ? "ok" : "no"}
                      label={`Hold ${formatShares(perk.minShares)}+ ${perk.minShares === 1 ? "share" : "shares"} of ${ticker}`}
                      detail={
                        !connected
                          ? undefined
                          : e.sharesOk
                            ? `You hold ${formatShares(e.shares)}`
                            : e.holds
                              ? `You hold ${formatShares(e.shares)}. ${formatShares(e.missingShares)} more to go.`
                              : `No ${ticker} in this wallet`
                      }
                    />
                    {perk.minHoldDays > 0 ? (
                      <Row
                        state={!connected || !e.holds ? "idle" : e.daysOk === null ? "unknown" : e.daysOk ? "ok" : "no"}
                        label={`Held for ${formatDays(perk.minHoldDays)}`}
                        detail={
                          !connected || !e.holds
                            ? undefined
                            : e.heldDays === null
                              ? "Holding period can't be verified right now"
                              : e.daysOk
                                ? `${formatDays(e.heldDays)} and counting`
                                : `${formatDays(e.heldDays)} so far. ${formatDays(e.missingDays ?? 0)} to go.`
                        }
                      />
                    ) : null}
                  </ul>

                  {connected && e.holds && e.state !== "unlocked" ? (
                    <div className="mb-5 mt-1 h-1.5 overflow-hidden rounded-full bg-surface-2">
                      <div className="h-full rounded-full bg-ink transition-[width] duration-500 ease-perks" style={{ width: `${Math.round(e.progress * 100)}%` }} />
                    </div>
                  ) : null}

                  <div className="mt-3">
                    {!connected ? (
                      <Button size="lg" className="w-full" onClick={open}>
                        Connect to check
                      </Button>
                    ) : soldOut ? (
                      <Button size="lg" className="w-full" disabled>
                        All claimed
                      </Button>
                    ) : e.state === "unlocked" ? (
                      <Button size="lg" variant="accent" className="w-full" onClick={redeem}>
                        Redeem
                      </Button>
                    ) : (
                      <Button size="lg" variant="secondary" className="w-full" disabled>
                        <Lock className="size-4" /> Not yet
                      </Button>
                    )}
                  </div>

                  {error ? <p className="mt-3 rounded-control bg-negative/10 px-3 py-2 text-[13px] text-negative">{error}</p> : null}

                  <p className="mt-4 text-xs leading-relaxed text-ink-3">
                    {!connected
                      ? "Perkz only reads balances. No transaction, no gas."
                      : e.state === "unlocked"
                        ? "One free signature. The issuer never sees your address."
                        : "Perkz checks the chain each time. Come back when you qualify."}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </aside>
      </div>
    </div>
  );
}
