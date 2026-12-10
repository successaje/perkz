"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, BadgeCheck, Lock, ShieldCheck } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";

const PERK = "garage-nine-holders-ten";
const items = [
  { name: "All-weather floor mats", note: "Set of four · Graphite", price: 129, art: "mats" as const },
  { name: "Charging cable organiser", note: "Wall mount · Matte black", price: 39, art: "cable" as const },
];

/** Product drawings for the fictional store. Line art in the page's own ink, so both themes work. */
function ProductArt({ kind }: { kind: "mats" | "cable" }) {
  return (
    <span className="flex size-20 shrink-0 items-center justify-center rounded-2xl bg-surface-2 text-ink" aria-hidden>
      <svg viewBox="0 0 64 64" className="size-14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {kind === "mats" ? (
          <>
            <path d="M14 12h16a4 4 0 0 1 4 4v24l-4 10H16l-6-10V16a4 4 0 0 1 4-4Z" fill="var(--surface)" />
            <path d="M15 20h14M15 26h14M15 32h14M16 38h12M18 44h8" opacity=".55" />
            <path d="M36 20h12a4 4 0 0 1 4 4v18l-3 8H38l-4-8" fill="var(--surface)" />
            <path d="M38 28h10M38 34h10M39 40h8" opacity=".55" />
            <circle cx="22" cy="16" r="1.2" fill="currentColor" stroke="none" />
          </>
        ) : (
          <>
            <rect x="22" y="8" width="20" height="14" rx="4" fill="var(--surface)" />
            <circle cx="32" cy="15" r="2.4" />
            <path d="M32 22v6" />
            <circle cx="32" cy="40" r="12" fill="var(--surface)" />
            <circle cx="32" cy="40" r="7" opacity=".55" />
            <path d="M44 40c6 0 8 4 8 8s-3 8-8 8H26" />
            <rect x="18" y="53" width="8" height="6" rx="1.5" fill="var(--accent)" stroke="currentColor" />
          </>
        )}
      </svg>
    </span>
  );
}
const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
const ease = [0.4, 0, 0.2, 1] as const;

interface Proof {
  holder: string;
  symbol: string;
  shares: string;
  heldDays: number | null;
}

/** A fictional store. Everything on this page is what an issuer would build. */
export function DemoShop() {
  const slot = useRef<HTMLDivElement>(null);
  const [proof, setProof] = useState<Proof | null>(null);
  const [discount, setDiscount] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = slot.current;
    if (el && !el.querySelector("script")) {
      const script = document.createElement("script");
      script.src = "/button.js";
      script.dataset.perk = PERK;
      el.appendChild(script);
    }

    const onVerified = async (event: Event) => {
      const { token } = (event as CustomEvent<{ token: string }>).detail;
      // The shop's own server checks the token. The browser is never trusted.
      const res = await fetch("/api/demo/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const json = (await res.json()) as { ok: boolean; discountPercent?: number; proof?: Proof };
      if (json.ok && json.proof) {
        setProof(json.proof);
        setDiscount(json.discountPercent ?? 0);
        setFailed(false);
      } else setFailed(true);
    };
    document.addEventListener("perkz:verified", onVerified);
    return () => document.removeEventListener("perkz:verified", onVerified);
  }, []);

  const subtotal = items.reduce((s, i) => s + i.price, 0);
  const off = (subtotal * discount) / 100;

  return (
    <div className="min-h-dvh">
      <div className="bg-ink px-4 py-2.5 text-center text-[13px] text-bg">
        <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
          <LogoMark className="size-4" />
          This is a demo store. Garage Nine is fictional and nothing here can be bought.
          <Link href="/developers#button" className="underline underline-offset-4">
            See how the button works
          </Link>
        </span>
      </div>

      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
          <p className="text-lg font-semibold tracking-tight">
            GARAGE<span className="text-ink-3">/</span>NINE
          </p>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-ink-2 hover:text-ink">
              <ArrowLeft className="size-4" /> Back to Perkz
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-10 px-5 py-10 md:grid-cols-[1.2fr_1fr] md:py-14">
        <section>
          <h1 className="title text-3xl">Checkout</h1>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {items.map((it) => (
              <li key={it.name} className="flex items-center gap-4 py-4">
                <ProductArt kind={it.art} />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{it.name}</span>
                  <span className="block text-sm text-ink-2">{it.note}</span>
                </span>
                <span className="font-mono text-sm tabular">{usd(it.price)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 rounded-card border border-line bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-medium">Hold TSLA on Base? You pay 10% less.</p>
                <p className="mt-1 text-sm text-ink-2">Hold 0.1 TSLAc, the tokenized stock, for 30 days. Checked privately, in seconds.</p>
              </div>
              <div ref={slot} />
            </div>

            <AnimatePresence>
              {proof ? (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  transition={{ duration: 0.3, ease }}
                  className="overflow-hidden"
                >
                  <div className="mt-5 border-t border-line pt-4">
                    <p className="flex items-center gap-2 text-sm font-medium">
                      <ShieldCheck className="size-4 text-positive" /> What this shop&apos;s server received
                    </p>
                    <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 font-mono text-xs sm:grid-cols-4">
                      {[
                        ["holder", proof.holder],
                        ["stock", proof.symbol],
                        ["shares", proof.shares],
                        ["held", proof.heldDays == null ? "—" : `${proof.heldDays}d`],
                      ].map(([k, v]) => (
                        <div key={k} className="min-w-0">
                          <dt className="text-ink-3">{k}</dt>
                          <dd className="mt-0.5 truncate">{v}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="mt-3 text-xs text-ink-3">No wallet address. No exact balance. Nothing else you own.</p>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
            {failed ? <p className="mt-4 text-sm text-negative">That proof couldn&apos;t be verified. No discount applied.</p> : null}
          </div>
        </section>

        <aside className="md:sticky md:top-8 md:self-start">
          <div className="rounded-hero border border-line bg-surface p-6">
            <h2 className="text-sm font-medium">Order summary</h2>
            <dl className="mt-5 space-y-3 text-[15px]">
              <div className="flex justify-between">
                <dt className="text-ink-2">Subtotal</dt>
                <dd className="font-mono tabular">{usd(subtotal)}</dd>
              </div>
              <AnimatePresence>
                {discount > 0 ? (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease }}
                    className="flex justify-between"
                  >
                    <dt className="inline-flex items-center gap-1.5 text-positive">
                      <BadgeCheck className="size-4" /> Shareholder discount
                    </dt>
                    <dd className="font-mono tabular text-positive">−{usd(off)}</dd>
                  </motion.div>
                ) : null}
              </AnimatePresence>
              <div className="flex justify-between">
                <dt className="text-ink-2">Shipping</dt>
                <dd className="font-mono tabular">{usd(0)}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-line pt-4">
                <dt className="font-medium">Total</dt>
                <dd className="title text-3xl tabular">
                  <motion.span key={discount} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease }} className="inline-block">
                    {usd(subtotal - off)}
                  </motion.span>
                </dd>
              </div>
            </dl>
            <button
              type="button"
              disabled
              className="mt-6 flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-surface-2 text-[15px] font-medium text-ink-3"
            >
              <Lock className="size-4" /> Payment disabled in demo
            </button>
          </div>
        </aside>
      </main>
    </div>
  );
}
