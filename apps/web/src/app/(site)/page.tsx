import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, EyeOff, Minus, ScanLine } from "lucide-react";
import { Stamp } from "@/components/brand/stamp";
import { StockIcon } from "@/components/brand/stock-icon";
import { Band } from "@/components/landing/band";
import { Faq } from "@/components/landing/faq";
import { HeroCta } from "@/components/landing/hero-cta";
import { HeroShowcase } from "@/components/landing/hero-showcase";
import { Playground } from "@/components/landing/playground";
import { Guilloche } from "@/components/brand/guilloche";
import { Reveal } from "@/components/landing/reveal";
import { TicketRibbon } from "@/components/landing/ticket-ribbon";
import { Ticket } from "@/components/perks/ticket";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { peekReach } from "@/lib/server/holder-index";
import { getStocks } from "@/lib/server/stocks";
import { listPerks } from "@/lib/server/store";
import type { Stock } from "@/lib/types";

export const revalidate = 900;

const verifySnippet = `// Your server. Ten lines, no wallet code.
const res = await fetch("https://perkz.fun/api/v1/verify", {
  method: "POST",
  body: JSON.stringify({ token }),
});

const { valid, shares, heldDays } = await res.json();
if (valid) applyDiscount("10%");`;

export default async function Home() {
  const [stocks, perks] = await Promise.all([getStocks().catch(() => [] as Stock[]), listPerks()]);
  const bySymbol = new Map(stocks.map((s) => [s.symbol, s]));
  const marquee = stocks.slice(0, 28);

  // Real numbers, read from the holder index when a stock has been indexed.
  let live: { ticker: string; holders: number; qualifying: number; perk: string; asOf: number } | null = null;
  for (const perk of perks) {
    const stock = bySymbol.get(perk.symbol);
    const reach = stock ? await peekReach(stock, perk.minShares, perk.minHoldDays).catch(() => null) : null;
    if (stock && reach && reach.holders > 0) {
      live = { ticker: stock.ticker, holders: reach.holders, qualifying: reach.qualifying, perk: perk.issuer.name, asOf: reach.asOf };
      break;
    }
  }
  const num = (x: number) => new Intl.NumberFormat("en-US").format(x);

  return (
    <>
      {/* ───────── Hero ───────── */}
      {/* The first screen: hero plus the ticker strip fill the viewport exactly, so the strip's bottom
          line rests on the bottom edge of the window when the page opens. 65px is the header and its
          hairline. On short screens the hero tightens so it still fits. */}
      <div className="flex min-h-[calc(100dvh-65px)] flex-col">
      <div className="relative flex flex-1 items-center overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-24 h-[620px] text-ink opacity-[0.045] [mask-image:radial-gradient(60%_60%_at_70%_40%,black,transparent)] dark:opacity-[0.09]"
        >
          <Guilloche seed="perkz-hero" lines={44} />
        </div>
      <section className="container-page relative grid w-full items-center gap-14 py-12 md:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:[@media(max-height:840px)]:py-6 lg:[@media(max-height:700px)]:py-3">
        <div>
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
            You own a piece of the company. Nobody has ever thanked you for it. Perkz turns the shares in your wallet
            into a membership card, honoured by the shops and communities that want owners as customers.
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
        <section className="border-y border-line py-5 lg:[@media(max-height:840px)]:py-3" aria-label="Supported stocks">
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
      </div>

      {/* ───────── Live from Base ───────── */}
      <section className="container-page pt-16" aria-label="Live numbers">
        <dl className="grid gap-px overflow-hidden rounded-hero border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {[
            [num(stocks.length), "tokenized stocks Perkz can read"],
            live ? [num(live.holders), `wallets hold ${live.ticker} on Base today`] : ["24/7", "the register never closes"],
            live ? [num(live.qualifying), `of them already qualify for a live perk`] : ["15 min", "how long a proof lasts"],
            ["0", "transactions to prove a holding"],
          ].map(([k, v]) => (
            <div key={v} className="bg-surface p-6">
              <dt className="order-2 mt-2 text-sm leading-snug text-ink-2">{v}</dt>
              <dd className="display text-[44px] tabular">{k}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-[13px] text-ink-3">
          {live
            ? `Counted from every transfer of the token on Base, as of ${new Intl.DateTimeFormat("en-GB", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "UTC",
              }).format(live.asOf)} UTC. Pools and trading bots are left out.`
            : "Read live from Base."}
        </p>
      </section>

      {/* ───────── Playground ───────── */}
      <Band className="mt-24 py-20 md:py-24" pattern="playground">
        <div className="container-page">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Try it</p>
              <h2 className="title mt-4 max-w-2xl text-[clamp(32px,5vw,60px)]">
                Hold a little longer. <span className="serif-accent text-accent">Unlock a little more.</span>
              </h2>
            </div>
            <p className="max-w-xs text-[15px] leading-relaxed text-ink-2">
              Every perk has two dials: how much you own and how long you&apos;ve owned it. Move them.
            </p>
          </div>
          <Playground stocks={stocks} perks={perks} />
        </div>
      </Band>

      {/* ───────── Story ───────── */}
      <section className="container-page pt-28">
        <Reveal>
          <p className="eyebrow">Why this exists</p>
          <h2 className="title mt-4 max-w-4xl text-[clamp(32px,5vw,60px)]">
            A share used to come with a certificate, a letter, <span className="serif-accent">a thank-you.</span>
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-2">
            Then it became a number in a broker&apos;s app. You carry the risk and the company never learns your name.
            Owning a piece of something should feel like belonging to it.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-px overflow-hidden rounded-hero border border-line bg-line md:grid-cols-3">
          {[
            {
              n: "01",
              h: "In Japan, it still does.",
              p: "Shareholder gifts are a national habit: meal vouchers, rice, theme-park tickets. People choose stocks for them and keep them for years.",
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
              <h3 className="title mt-8 text-[22px]">{c.h}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{c.p}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────── How it works ───────── */}
      <section id="how" className="container-page scroll-mt-24 pt-28">
        <Reveal>
          <p className="eyebrow">How it works</p>
          <h2 className="title mt-4 text-[clamp(32px,5vw,60px)]">
            Hold. Prove. <span className="serif-accent">Enjoy.</span>
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {/* Hold */}
          <Reveal>
            <div className="flex h-full flex-col overflow-hidden rounded-[20px] border border-line bg-surface">
              <div className="flex h-44 items-center justify-center bg-surface-2 p-6">
                <div className="w-full max-w-[220px] -rotate-3 rounded-2xl bg-ink p-4 text-bg shadow-float">
                  <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.12em] opacity-70">
                    <span>TSLA</span>
                    <span>HOLDER PASS</span>
                  </div>
                  <p className="display mt-4 text-[34px]">1.5</p>
                  <p className="text-[11px] opacity-60">shares · held 41 days</p>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="serif-accent text-2xl text-ink-3">1</p>
                <h3 className="title mt-2 text-2xl">Hold</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
                  Keep your tokenized shares in your own wallet. Perkz finds them and starts counting the days.
                </p>
              </div>
            </div>
          </Reveal>
          {/* Prove */}
          <Reveal delay={0.08}>
            <div className="flex h-full flex-col overflow-hidden rounded-[20px] border border-line bg-surface">
              <div className="flex h-44 items-center justify-center bg-surface-2 p-6">
                <div className="w-full max-w-[230px] rounded-2xl border border-line bg-surface p-4 shadow-float">
                  <p className="text-xs font-medium">Signature request</p>
                  <div className="mt-3 space-y-1.5">
                    <span className="block h-1.5 w-full rounded-full bg-surface-2" />
                    <span className="block h-1.5 w-4/5 rounded-full bg-surface-2" />
                    <span className="block h-1.5 w-3/5 rounded-full bg-surface-2" />
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="font-mono text-[10px] text-ink-3">Free · no gas</span>
                    <span className="rounded-full bg-ink px-3 py-1 text-[11px] font-medium text-bg">Sign</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="serif-accent text-2xl text-ink-3">2</p>
                <h3 className="title mt-2 text-2xl">Prove</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
                  Sign one message. No transaction, no approval. The proof says what you hold, not who you are.
                </p>
              </div>
            </div>
          </Reveal>
          {/* Enjoy */}
          <Reveal delay={0.16}>
            <div className="flex h-full flex-col overflow-hidden rounded-[20px] border border-line bg-surface">
              <div className="relative flex h-44 items-center justify-center bg-surface-2 p-6">
                <div className="flex h-[76px] w-full max-w-[230px] rotate-2 overflow-hidden rounded-2xl bg-accent text-accent-ink shadow-float">
                  <div className="flex flex-1 flex-col justify-center px-3.5">
                    <p className="text-[10px] opacity-60">Garage Nine</p>
                    <p className="text-[13px] font-medium leading-tight">10% off, for as long as you hold</p>
                  </div>
                  <div className="flex w-[64px] items-center justify-center border-l border-dashed border-accent-ink/30">
                    <p className="display text-[22px]">10%</p>
                  </div>
                </div>
                <Stamp animate={false} className="absolute bottom-4 right-[18%] size-[60px] [&_circle:first-child]:fill-[var(--surface)]" />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="serif-accent text-2xl text-ink-3">3</p>
                <h3 className="title mt-2 text-2xl">Enjoy</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
                  The ticket is stamped and the perk is yours for as long as you stay an owner. Sell, and it locks.
                </p>
              </div>
            </div>
          </Reveal>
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
      <Band id="privacy" className="mt-28 scroll-mt-16 py-24" pattern="privacy" from="right">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Privacy</p>
            <h2 className="title mt-4 text-[clamp(32px,5vw,60px)]">
              Prove the share, <span className="serif-accent text-accent">not the wallet.</span>
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-2">
              A brokerage statement shows everything. A Perkz proof shows one fact. The shop learns you qualify and
              nothing else about you.
            </p>
            <p className="mt-6 inline-flex items-center gap-2 text-sm text-ink-2">
              <EyeOff className="size-4" /> Your address never leaves Perkz.
            </p>
          </div>
          <div className="grid gap-px overflow-hidden rounded-hero border border-line bg-line sm:grid-cols-2">
            <div className="bg-surface p-6">
              <p className="eyebrow">The issuer sees</p>
              <ul className="mt-5 space-y-3.5 text-[15px]">
                {["Holds at least 0.1 TSLA", "Held for 30+ days", "A reference unique to them"].map((t) => (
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
                {["Your wallet address", "Your exact balance", "Anything else you own", "Where else you redeem"].map((t) => (
                  <li key={t} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-surface-2 text-ink-3">
                      <Minus className="size-3" strokeWidth={3} />
                    </span>
                    <span className="line-through decoration-line-strong">{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Band>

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

      {/* ───────── Where it works ───────── */}
      <section className="container-page pt-28">
        <Reveal>
          <p className="eyebrow">Where it works</p>
          <h2 className="title mt-4 max-w-3xl text-[clamp(32px,5vw,60px)]">
            Online, and <span className="serif-accent">at the counter.</span>
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          <Reveal>
            <div className="flex h-full flex-col rounded-hero border border-line bg-surface p-7 md:p-9">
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
                  <span className="display text-3xl tabular">$151.20</span>
                </div>
              </div>
              <h3 className="title mt-8 text-[26px]">One button at checkout</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
                A shop pastes one script tag. Holders click, prove a holding, and the shop&apos;s server applies the
                discount without learning who they are.
              </p>
              <div className="mt-auto pt-7">
                <Button asChild>
                  <Link href="/demo/shop">
                    Try the demo checkout <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="flex h-full flex-col rounded-hero border border-line bg-surface p-7 md:p-9">
              <div className="flex items-center gap-4 rounded-card bg-accent p-5 text-accent-ink">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-accent-ink text-accent">
                  <Check className="size-7" strokeWidth={3} />
                </span>
                <div className="min-w-0">
                  <p className="display text-3xl">Valid</p>
                  <p className="truncate text-sm opacity-70">TSLA · 0.1+ shares · held 41 days</p>
                </div>
              </div>
              <h3 className="title mt-8 text-[26px]">One scan in a shop</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
                The holder shows a code on their phone. Staff scan it with any camera and see valid or not. No app to
                install, nothing to look up.
              </p>
              <div className="mt-auto pt-7">
                <Button variant="secondary" asChild>
                  <Link href="/scan">
                    <ScanLine className="size-4" /> Open the counter check
                  </Link>
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────── FAQ ───────── */}
      <section className="container-page pt-28">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:items-start">
          {/* The heading holds its place while the questions scroll past it. */}
          <div className="lg:sticky lg:top-28">
            <p className="eyebrow">Questions</p>
            <h2 className="title mt-4 text-[clamp(30px,4.6vw,48px)]">
              The fine print, <span className="serif-accent">in plain words.</span>
            </h2>
            <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-ink-2">
              Short answers to what people ask first. The full version is in the disclosures.
            </p>
            <div className="mt-6">
              <Button variant="outline" asChild>
                <Link href="/legal/disclosures">Read the disclosures</Link>
              </Button>
            </div>
          </div>
          <Faq />
        </div>
      </section>

      {/* ───────── Closing ───────── */}
      <Band className="mt-28 pb-16 pt-24 md:pt-28" pattern="closing">
        <div className="container-page">
          <p className="eyebrow">Since the first share certificate</p>
          <h2 className="display mt-5 max-w-5xl text-[clamp(44px,8.4vw,112px)]">
            Shareholders get <span className="serif-accent text-accent">treated better.</span>
          </h2>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-8">
            <p className="max-w-md text-lg leading-relaxed text-ink-2">
              You carried the risk. You sat through the bad quarters. See what that&apos;s worth, with one free
              signature.
            </p>
            <HeroCta inverted />
          </div>
        </div>
        <div className="mt-16">
          <TicketRibbon perks={perks} />
        </div>
      </Band>
    </>
  );
}
