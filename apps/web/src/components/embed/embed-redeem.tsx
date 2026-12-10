"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, EyeOff, Lock, Minus } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { Stamp } from "@/components/brand/stamp";
import { StockIcon } from "@/components/brand/stock-icon";
import { Button, Spinner } from "@/components/ui/button";
import { useWalletDialog } from "@/components/site/wallet-dialog";
import { usePass } from "@/hooks/use-pass";
import { redeemSteps, useRedeem } from "@/hooks/use-redeem";
import { cn } from "@/lib/cn";
import { evaluate } from "@/lib/eligibility";
import { formatDays, formatShares } from "@/lib/format";
import type { Perk, Stock } from "@/lib/types";

const ease = [0.4, 0, 0.2, 1] as const;

function Row({ ok, idle, label, detail }: { ok: boolean; idle: boolean; label: string; detail?: string }) {
  return (
    <li className="flex items-start gap-3 py-3">
      <span
        className={cn(
          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full",
          idle ? "border border-line-strong text-ink-3" : ok ? "bg-accent text-accent-ink" : "bg-surface-2 text-ink-3",
        )}
      >
        {idle ? <Minus className="size-3" /> : ok ? <Check className="size-3" strokeWidth={3} /> : <Lock className="size-2.5" />}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium">{label}</span>
        {detail ? <span className="block text-[13px] text-ink-2">{detail}</span> : null}
      </span>
    </li>
  );
}

/**
 * The popup a shop's "I'm a shareholder" button opens. On success it hands a
 * pass token back to the page that opened it and closes itself.
 */
export function EmbedRedeem({ perk, stock }: { perk: Perk; stock?: Stock }) {
  const pass = usePass();
  const { open } = useWalletDialog();
  const { phase, step, result, error, redeem } = useRedeem(perk);
  const [target, setTarget] = useState<{ origin: string; host: string } | null>(null);

  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("origin");
    if (!raw || !window.opener) return;
    try {
      const url = new URL(raw);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTarget({ origin: url.origin, host: url.host });
    } catch {}
  }, []);

  useEffect(() => {
    if (phase !== "done" || !result || !target) return;
    window.opener?.postMessage(
      { source: "perkz", type: "verified", perk: perk.slug, token: result.passToken, expiresAt: result.expiresAt },
      target.origin,
    );
    const id = setTimeout(() => window.close(), 1800);
    return () => clearTimeout(id);
  }, [phase, result, target, perk.slug]);

  const ticker = stock?.ticker ?? perk.symbol.replace(/c$/, "");
  const connected = pass.mode !== "none";
  const e = evaluate(perk, pass.holdingFor(perk.symbol));
  const soldOut = perk.supply !== undefined && perk.claimed >= perk.supply;

  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-[400px] rounded-hero border border-line bg-surface p-6 shadow-float">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-sm font-medium">
            <LogoMark className="size-6" /> Verify with Perkz
          </span>
          {target ? <span className="truncate font-mono text-xs text-ink-3">for {target.host}</span> : null}
        </div>

        <div className="mt-6 flex items-center gap-3 rounded-card bg-surface-2 p-3">
          <StockIcon symbol={perk.symbol} iconUrl={stock?.iconUrl} size={40} />
          <div className="min-w-0">
            <p className="truncate text-[15px] font-medium">{perk.title}</p>
            <p className="truncate text-[13px] text-ink-2">
              {perk.issuer.name} · for {ticker} holders
            </p>
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {phase === "done" && result ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease }}
              className="flex flex-col items-center pb-2 pt-8 text-center"
            >
              <motion.div
                initial={{ opacity: 0, scale: 1.7, rotate: -18 }}
                animate={{ opacity: 1, scale: 1, rotate: -8 }}
                transition={{ duration: 0.26, ease, delay: 0.1 }}
              >
                <Stamp animate={false} className="size-28 rotate-0" />
              </motion.div>
              <h1 className="title mt-6 text-2xl">
                Verified. <span className="serif-accent">You&apos;re an owner.</span>
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">
                {target ? `Taking you back to ${target.host}…` : "Your proof is ready. You can close this window."}
              </p>
            </motion.div>
          ) : phase === "signing" || phase === "verifying" ? (
            <motion.div key="busy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="pt-6">
              {phase === "signing" ? (
                <>
                  <h1 className="title text-xl">Sign the message</h1>
                  <p className="mt-2 text-sm leading-relaxed text-ink-2">It&apos;s plain text, it&apos;s free, and it can&apos;t move anything.</p>
                </>
              ) : (
                <ul className="space-y-3">
                  {redeemSteps.map((s, i) => (
                    <li key={s} className={cn("flex items-center gap-3 text-sm", i > step && "text-ink-3")}>
                      <span className="flex size-5 items-center justify-center">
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
              <ul className="mt-3 divide-y divide-line">
                <Row
                  idle={!connected}
                  ok={e.sharesOk}
                  label={`Hold ${formatShares(perk.minShares)}+ ${perk.minShares === 1 ? "share" : "shares"} of ${ticker}`}
                  detail={!connected ? undefined : e.holds ? `You hold ${formatShares(e.shares)}` : `No ${ticker} in this wallet`}
                />
                {perk.minHoldDays > 0 ? (
                  <Row
                    idle={!connected || !e.holds}
                    ok={e.daysOk === true}
                    label={`Held for ${formatDays(perk.minHoldDays)}`}
                    detail={
                      !connected || !e.holds
                        ? undefined
                        : e.heldDays === null
                          ? "Holding period can't be verified right now"
                          : `${formatDays(e.heldDays)} so far`
                    }
                  />
                ) : null}
              </ul>
              <div className="mt-4">
                {!connected ? (
                  <Button size="lg" className="w-full" onClick={open}>
                    Connect wallet
                  </Button>
                ) : soldOut ? (
                  <Button size="lg" className="w-full" disabled>
                    All claimed
                  </Button>
                ) : e.state === "unlocked" ? (
                  <Button size="lg" variant="accent" className="w-full" onClick={() => void redeem()}>
                    Verify my shares
                  </Button>
                ) : (
                  <Button size="lg" variant="secondary" className="w-full" disabled>
                    <Lock className="size-4" /> Not eligible yet
                  </Button>
                )}
              </div>
              {error ? <p className="mt-3 rounded-control bg-negative/10 px-3 py-2 text-[13px] text-negative">{error}</p> : null}
            </motion.div>
          )}
        </AnimatePresence>

        <p className="mt-5 flex items-start gap-2 border-t border-line pt-4 text-xs leading-relaxed text-ink-3">
          <EyeOff className="mt-0.5 size-3.5 shrink-0" />
          {target ? `${target.host} learns that you qualify.` : "The shop learns that you qualify."} It never sees your
          address, your balance or anything else you own.
        </p>
      </div>
    </main>
  );
}
