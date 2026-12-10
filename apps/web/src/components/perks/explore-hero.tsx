"use client";

import { useEffect, useRef } from "react";
import { Search } from "lucide-react";
import { Guilloche } from "@/components/brand/guilloche";
import { Stamp } from "@/components/brand/stamp";
import type { Perk } from "@/lib/types";

function MiniTicket({
  perk,
  className,
  tone,
  delay,
}: {
  perk: Perk;
  className?: string;
  tone: "lime" | "paper" | "ghost";
  delay: number;
}) {
  const tones = {
    lime: "bg-[#c6f24e] text-[#1a2600]",
    paper: "bg-[#f5f5f2] text-[#0a0b0d]",
    ghost: "border border-white/20 bg-white/5 text-[#f5f5f2]",
  };
  return (
    <div
      className={`absolute flex h-[76px] w-[212px] overflow-hidden rounded-2xl shadow-[0_18px_40px_-12px_rgb(0_0_0/0.6)] ${tones[tone]} ${className ?? ""}`}
      style={{ animation: `float 6s ease-in-out ${delay}s infinite` }}
    >
      <div className="flex min-w-0 flex-1 flex-col justify-center px-3.5">
        <p className="truncate text-[11px] opacity-60">{perk.issuer.name}</p>
        <p className="mt-0.5 line-clamp-2 text-[13px] font-medium leading-tight">{perk.title}</p>
      </div>
      <div className="flex w-[68px] flex-col items-center justify-center border-l border-dashed border-current/30">
        <p className="display text-[22px]">{perk.value}</p>
        <p className="font-mono text-[8px] uppercase tracking-[0.12em] opacity-60">{perk.valueLabel}</p>
      </div>
    </div>
  );
}

/**
 * The top of the explore page. Always drawn dark, like a ticket booth window:
 * engraving drifts behind, tickets float on the right, and one gets stamped
 * every few seconds.
 */
export function ExploreHero({
  query,
  onQuery,
  total,
  perks,
}: {
  query: string;
  onQuery: (q: string) => void;
  total: number;
  perks: Perk[];
}) {
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const [a, b, c] = perks;

  return (
    <section className="relative isolate overflow-hidden rounded-hero border border-transparent bg-[#0a0b0d] text-[#f5f5f2] dark:border-line dark:bg-surface">
      {/* Drifting engraving: the pattern is tiled twice and slides by half its width. */}
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-[0.16]" aria-hidden>
        <div className="absolute inset-y-0 left-0 flex w-[200%]" style={{ animation: "drift 70s linear infinite" }}>
          <div className="relative h-full w-1/2">
            <Guilloche seed="explore" lines={40} />
          </div>
          <div className="relative h-full w-1/2">
            <Guilloche seed="explore" lines={40} />
          </div>
        </div>
      </div>
      <div
        className="pointer-events-none absolute -right-24 -top-24 -z-10 size-[420px] rounded-full bg-[#c6f24e] opacity-[0.13] blur-3xl"
        aria-hidden
      />

      <div className="grid items-center gap-8 px-6 py-10 md:px-10 md:py-14 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-white/50 [font-stretch:80%]">
            {total} live · read from Base
          </p>
          <h1 className="display mt-4 text-[clamp(40px,6vw,68px)]">
            Explore <span className="serif-accent text-[#c6f24e]">perks.</span>
          </h1>
          <p className="mt-4 max-w-md text-[17px] leading-relaxed text-white/65">
            Discounts, rooms and early access for people who own the stock. Find what your shares unlock.
          </p>
          <label className="relative mt-7 block max-w-md">
            <span className="sr-only">Search perks</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-white/45" />
            <input
              ref={input}
              type="search"
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              placeholder="Search by perk, issuer or ticker"
              className="h-12 w-full rounded-full border border-white/15 bg-white/[0.07] pl-11 pr-16 text-[15px] text-white placeholder:text-white/40 backdrop-blur transition-colors duration-150 hover:border-white/25 focus:border-[#c6f24e] focus:outline-none"
            />
            <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-white/15 px-1.5 py-0.5 font-mono text-[10px] text-white/45 sm:block">
              ⌘K
            </kbd>
          </label>
        </div>

        {a && b && c ? (
          <div className="relative mx-auto hidden h-[230px] w-full max-w-[360px] lg:block" aria-hidden>
            <MiniTicket perk={c} tone="ghost" delay={-2} className="left-0 top-2 -rotate-[7deg]" />
            <MiniTicket perk={b} tone="paper" delay={-4} className="right-0 top-[72px] rotate-[5deg]" />
            <MiniTicket perk={a} tone="lime" delay={0} className="bottom-0 left-8 -rotate-[3deg]" />
            <div className="absolute bottom-[38px] left-[196px]" style={{ animation: "restamp 5.5s cubic-bezier(0.4,0,0.2,1) infinite" }}>
              <Stamp animate={false} className="size-[72px] rotate-0 drop-shadow-lg [&_circle:first-child]:fill-[#f5f5f2]" />
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
