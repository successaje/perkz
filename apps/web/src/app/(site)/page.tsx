import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, EyeOff, FileSignature, Minus, Ticket as TicketIcon, Wallet } from "lucide-react";
import { StockIcon } from "@/components/brand/stock-icon";
import { Faq } from "@/components/landing/faq";
import { HeroCta } from "@/components/landing/hero-cta";
import { HeroShowcase } from "@/components/landing/hero-showcase";
import { Playground } from "@/components/landing/playground";
import { Guilloche } from "@/components/brand/guilloche";
import { Reveal } from "@/components/landing/reveal";
import { Ticket } from "@/components/perks/ticket";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { getStocks } from "@/lib/server/stocks";
import { listPerks } from "@/lib/server/store";
import type { Stock } from "@/lib/types";

export const revalidate = 900;

const verifySnippet = `// Your server. Ten lines, no wallet code.
const res = await fetch("https://perkz-delta.vercel.app/api/v1/verify", {
  method: "POST",
  body: JSON.stringify({ token }),
});

const { valid, shares, heldDays } = await res.json();
if (valid) applyDiscount("10%");`;

export default async function Home() {
  const [stocks, perks] = await Promise.all([getStocks().catch(() => [] as Stock[]), listPerks()]);
  const bySymbol = new Map(stocks.map((s) => [s.symbol, s]));
  const marquee = stocks.slice(0, 28);

  return (
    <>
      {/* ───────── Hero ───────── */}
      <div className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-24 h-[620px] text-ink opacity-[0.045] [mask-image:radial-gradient(60%_60%_at_70%_40%,black,transparent)] dark:opacity-[0.09]"
        >
          <Guilloche seed="perkz-hero" lines={44} />
        </div>
      <section className="container-page relative grid items-center gap-14 pb-16 pt-12 md:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
        <div className="animate-fade-up">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1 pr-3 text-[13px] text-ink-2">
            <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-accent-ink">New</span>
            Shareholder perks for tokenized stocks
          </p>
          <h1 className="display mt-6 text-[clamp(46px,8.6vw,92px)]">
            Own the stock.
            <br />
            <span className="serif-accent">Get the perks.</span>
          </h1>
          <p className="mt-6 max-w-[460px] text-lg leading-relaxed text-ink-2">
            Your shares live in your wallet now. Perkz turns them into a membership card: discounts, rooms and early
            access from the people who want owners as customers.
          </p>
          <div className="mt-8">
            <HeroCta />
          </div>
          <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-ink-3">
            <span>One signature</span>
            <span aria-hidden>·</span>
            <span>No gas</span>
            <span aria-hidden>·</span>
            <span>Nothing moves</span>
          </p>
        </div>
        <HeroShowcase stocks={stocks} perks={perks} />
      </section>
      </div>

      {/* ───────── Marquee ───────── */}
      {marquee.length > 0 ? (
        <section className="border-y border-line py-5" aria-label="Supported stocks">
          <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
            <div className="flex w-max animate-marquee gap-8 hover:[animation-play-state:paused]">
              {[...marquee, ...marquee].map((s, i) => (
                <span key={`${s.symbol}-${i}`} className="flex items-center gap-2" aria-hidden={i >= marquee.length}>
                  <StockIcon symbol={s.symbol} iconUrl={s.iconUrl} size={24} />
                  <span className="font-mono text-[13px] text-ink-2">{s.ticker}</span>
                </span>
              ))}
            </div>
          </div>
          <p className="container-page mt-4 text-center text-[13px] text-ink-3">
            Works with all {stocks.length} Coinbase tokenized stocks on Base, read live from the chain.
          </p>
        </section>
      ) : null}

      {/* ───────── Playground ───────── */}
      <section className="container-page pt-24">
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Try it</p>
            <h2 className="title mt-4 max-w-2xl text-[clamp(30px,4.6vw,52px)]">
              Hold a little longer. <span className="serif-accent">Unlock a little more.</span>
            </h2>
          </div>
          <p className="max-w-xs text-[15px] leading-relaxed text-ink-2">
            Every perk has two dials: how much you own and how long you&apos;ve owned it. Move them.
          </p>
        </Reveal>
        <Reveal delay={0.06}>
          <Playground stocks={stocks} perks={perks} />
        </Reveal>
      </section>

      {/* ───────── Story ───────── */}
      <section className="container-page pt-28">
        <Reveal>
          <p className="eyebrow">Why this exists</p>
          <h2 className="title mt-4 max-w-3xl text-[clamp(30px,4.6vw,52px)]">
            A share used to come with <span className="serif-accent">something.</span>
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-px overflow-hidden rounded-hero border border-line bg-line md:grid-cols-3">
          {[
            {
              n: "01",
              h: "In Japan, it still does.",
              p: "Shareholder gifts are a national habit: meal vouchers, rice, theme-park tickets. People choose stocks for them, and keep them for years.",
            },
            {
              n: "02",
              h: "Elsewhere, you mail a statement.",
              p: "A few companies offer owner benefits. To claim one you send proof from your broker, wait, and hope. Nobody can tell when you sold.",
            },
            {
              n: "03",
              h: "Onchain, the register is live.",
              p: "A tokenized share sits in your wallet. Anyone can check that you hold it, in under a second. So anyone can reward you for it.",
            },
          ].map((c, i) => (
            <Reveal key={c.n} delay={i * 0.08} className="bg-surface p-7 md:p-8">
              <p className="serif-accent text-[44px] leading-none text-ink-3">{c.n}</p>
              <h3 className="title mt-8 text-xl">{c.h}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{c.p}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────── How it works ───────── */}
      <section id="how" className="container-page scroll-mt-24 pt-28">
        <Reveal>
          <p className="eyebrow">How it works</p>
          <h2 className="title mt-4 text-[clamp(30px,4.6vw,52px)]">
            Hold. Prove. <span className="serif-accent">Enjoy.</span>
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            {
              icon: Wallet,
              h: "Hold",
              p: "Keep your tokenized shares in your own wallet. Perkz finds them and starts counting the days.",
              foot: "balanceOfUI(you) → 1.5 TSLA",
            },
            {
              icon: FileSignature,
              h: "Prove",
              p: "Sign one message. No transaction, no approval. The proof says what you hold, not who you are.",
              foot: "holds ≥ 1 · held ≥ 30d · ✓",
            },
            {
              icon: TicketIcon,
              h: "Enjoy",
              p: "The ticket is stamped and the perk is yours for as long as you stay an owner. Sell, and it locks.",
              foot: "valid while you hold",
            },
          ].map((s, i) => (
            <Reveal key={s.h} delay={i * 0.08}>
              <div className="flex h-full flex-col rounded-card border border-line bg-surface p-6">
                <span className="flex size-11 items-center justify-center rounded-full bg-surface-2">
                  <s.icon className="size-5" strokeWidth={1.75} />
                </span>
                <h3 className="title mt-6 text-2xl">{s.h}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{s.p}</p>
                <p className="mt-auto pt-8 font-mono text-xs text-ink-3">{s.foot}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────── Ticket wall ───────── */}
      <section className="container-page pt-28">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Perks</p>
            <h2 className="title mt-4 max-w-2xl text-[clamp(30px,4.6vw,52px)]">
              What owning gets you <span className="serif-accent">this week.</span>
            </h2>
          </div>
          <Button variant="outline" asChild>
            <Link href="/perks">
              All perks <ArrowRight className="size-4" />
            </Link>
          </Button>
        </Reveal>
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {perks.slice(0, 6).map((p, i) => (
            <Reveal key={p.id} delay={(i % 2) * 0.06}>
              <Link href={`/perks/${p.slug}`} className="block rounded-card">
                <Ticket perk={p} stock={bySymbol.get(p.symbol)} />
              </Link>
            </Reveal>
          ))}
        </div>
        <p className="mt-5 text-[13px] text-ink-3">
          Sample perks from fictional issuers, shown to illustrate the product.
        </p>
      </section>

      {/* ───────── Privacy ───────── */}
      <section id="privacy" className="container-page scroll-mt-24 pt-28">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow">Privacy</p>
            <h2 className="title mt-4 text-[clamp(30px,4.6vw,52px)]">
              Prove the share, <span className="serif-accent">not the wallet.</span>
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-2">
              A brokerage statement shows everything. A Perkz proof shows one fact. The shop learns you qualify and
              nothing else about you.
            </p>
            <p className="mt-6 inline-flex items-center gap-2 text-sm text-ink-2">
              <EyeOff className="size-4" /> Your address never leaves Perkz.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="grid gap-px overflow-hidden rounded-hero border border-line bg-line sm:grid-cols-2">
              <div className="bg-surface p-6">
                <p className="eyebrow">The issuer sees</p>
                <ul className="mt-5 space-y-3.5 text-[15px]">
                  {["Holds at least 1 TSLA", "Held for 30+ days", "A reference unique to them"].map((t) => (
                    <li key={t} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink">
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 truncate rounded-control bg-surface-2 px-3 py-2 font-mono text-xs text-ink-2">
                  hld_9fK2mQx7Lr0aTz3B
                </p>
              </div>
              <div className="bg-surface p-6">
                <p className="eyebrow">The issuer never sees</p>
                <ul className="mt-5 space-y-3.5 text-[15px] text-ink-2">
                  {["Your wallet address", "Your exact balance", "Anything else you own", "Where else you redeem"].map(
                    (t) => (
                      <li key={t} className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-surface-2 text-ink-3">
                          <Minus className="size-3" strokeWidth={3} />
                        </span>
                        <span className="line-through decoration-line-strong">{t}</span>
                      </li>
                    ),
                  )}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────── Issuers ───────── */}
      <section id="issuers" className="container-page scroll-mt-24 pt-28">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal className="order-2 lg:order-1">
            <CodeBlock title="checkout.ts" code={verifySnippet} />
            <div className="mt-4 grid grid-cols-3 gap-px overflow-hidden rounded-card border border-line bg-line">
              {[
                ["3 min", "to publish a perk"],
                ["0", "wallets to integrate"],
                ["Live", "revocation on sale"],
              ].map(([k, v]) => (
                <div key={v} className="bg-surface p-4">
                  <p className="title text-2xl">{k}</p>
                  <p className="mt-1 text-xs text-ink-3">{v}</p>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.1} className="order-1 lg:order-2">
            <p className="eyebrow">For brands, creators and communities</p>
            <h2 className="title mt-4 text-[clamp(30px,4.6vw,52px)]">
              Your best customers <span className="serif-accent">already own a piece.</span>
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-2">
              Set a rule, attach a benefit, publish. Anyone can run a shareholder programme now, not only the company
              on the certificate.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="/studio/new">Create a perk</Link>
              </Button>
              <Button size="lg" variant="secondary" asChild>
                <Link href="/developers">
                  Read the docs <ArrowUpRight className="size-4" />
                </Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────── Checkout teaser ───────── */}
      <section className="container-page pt-28">
        <Reveal>
          <div className="grid items-center gap-8 overflow-hidden rounded-hero border border-line bg-surface p-7 md:grid-cols-[1.1fr_1fr] md:p-12">
            <div>
              <p className="eyebrow">See it at a checkout</p>
              <h2 className="title mt-4 text-[clamp(28px,4vw,44px)]">
                One button. <span className="serif-accent">The total drops.</span>
              </h2>
              <p className="mt-4 max-w-md text-[17px] leading-relaxed text-ink-2">
                A demo store with the Perkz button in place. Click it, prove a holding, and watch the shop&apos;s server
                apply the discount without ever learning who you are.
              </p>
              <div className="mt-7">
                <Button size="lg" asChild>
                  <Link href="/demo/shop">
                    Open the demo checkout <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>
            <div className="rounded-card border border-line bg-bg p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-ink-2">Subtotal</span>
                <span className="font-mono tabular">$168.00</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-sm text-positive">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="size-4" /> Shareholder discount
                </span>
                <span className="font-mono tabular">−$16.80</span>
              </div>
              <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
                <span className="font-medium">Total</span>
                <span className="title text-3xl tabular">$151.20</span>
              </div>
              <div className="mt-5 inline-flex h-11 items-center gap-2.5 rounded-full bg-accent pl-3.5 pr-4 text-[15px] font-medium text-accent-ink">
                <svg viewBox="0 0 32 32" className="size-5" aria-hidden>
                  <path
                    fill="currentColor"
                    d="M8 2h16a6 6 0 0 1 6 6v3.2a4.8 4.8 0 0 0 0 9.6V24a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6v-3.2a4.8 4.8 0 0 0 0-9.6V8a6 6 0 0 1 6-6Z"
                  />
                </svg>
                Shareholder verified
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ───────── FAQ ───────── */}
      <section className="container-page pt-28">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <Reveal>
            <p className="eyebrow">Questions</p>
            <h2 className="title mt-4 text-[clamp(30px,4.6vw,44px)]">The fine print, in plain words.</h2>
          </Reveal>
          <Reveal delay={0.08}>
            <Faq />
          </Reveal>
        </div>
      </section>

      {/* ───────── Closing ───────── */}
      <section className="container-page pt-28">
        <Reveal>
          <div className="grain relative overflow-hidden rounded-hero bg-ink px-7 py-16 text-bg md:px-16 md:py-24">
            <h2 className="display max-w-3xl text-[clamp(36px,6.4vw,76px)]">
              Shareholders get <span className="serif-accent text-accent">treated better.</span>
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed opacity-70">
              See what your shares unlock. It takes one signature.
            </p>
            <div className="mt-9">
              <HeroCta inverted />
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
