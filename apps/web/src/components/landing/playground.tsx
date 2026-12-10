"use client";

import { useState } from "react";
import { Check, Lock } from "lucide-react";
import { StockIcon } from "@/components/brand/stock-icon";
import { PassCard } from "@/components/perks/pass-card";
import { cn } from "@/lib/cn";
import { formatDays, formatShares } from "@/lib/format";
import type { Perk, Stock } from "@/lib/types";

function Slider({
  label,
  value,
  display,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between">
        <span className="text-sm font-medium">{label}</span>
        <span className="font-mono text-sm tabular">{display}</span>
      </span>
      <input
        type="range"
        className="range mt-2"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ "--fill": `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties}
      />
    </label>
  );
}

/**
 * The whole product in one gesture: drag the sliders and watch perks unlock,
 * drag shares to zero and watch them lock again.
 */
export function Playground({ stocks, perks }: { stocks: Stock[]; perks: Perk[] }) {
  const [shares, setShares] = useState(0.3);
  const [days, setDays] = useState(20);
  const bySymbol = new Map(stocks.map((s) => [s.symbol, s]));
  const card = bySymbol.get("TSLAc") ?? stocks[0];
  if (!card) return null;

  const rows = perks.slice(0, 8).map((perk) => ({
    perk,
    open: shares >= perk.minShares && days >= perk.minHoldDays && shares > 0,
  }));
  const unlocked = rows.filter((r) => r.open).length;

  return (
    <div className="grid grid-cols-1 gap-6 rounded-hero border border-line bg-surface p-5 md:p-8 lg:grid-cols-[1fr_1.15fr] lg:gap-10">
      {/* min-w-0: a long perk title must truncate, not widen the column past the screen. */}
      <div className="flex min-w-0 flex-col">
        <div className="mx-auto w-full max-w-[400px]">
          <PassCard
            stock={card}
            shares={shares}
            heldDays={shares > 0 ? days : null}
            unlocked={unlocked}
            dimmed={shares === 0}
            interactive={false}
          />
        </div>
        <div className="mt-8 space-y-6">
          <Slider
            label="Shares you hold"
            value={shares}
            display={formatShares(shares)}
            min={0}
            max={1}
            step={0.05}
            onChange={setShares}
          />
          <Slider
            label="How long you've held"
            value={days}
            display={formatDays(days)}
            min={0}
            max={120}
            step={1}
            onChange={setDays}
          />
        </div>
        <p className="mt-6 text-[13px] leading-relaxed text-ink-3">
          {shares === 0
            ? "Sold everything. Every perk locks again, on its own."
            : "Drag shares to zero to see what selling does."}
        </p>
      </div>

      <div className="min-w-0">
        <div className="flex items-baseline justify-between">
          <p className="eyebrow">Unlocked</p>
          <p className="font-mono text-sm tabular">
            <span className="title text-3xl">{unlocked}</span>
            <span className="text-ink-3"> / {rows.length}</span>
          </p>
        </div>
        <ul className="mt-4 space-y-2">
          {rows.map(({ perk, open }) => {
            const stock = bySymbol.get(perk.symbol);
            return (
              <li
                key={perk.id}
                className={cn(
                  "flex items-center gap-3 rounded-card border p-3 transition-[background-color,border-color,opacity] duration-200 ease-perks",
                  open ? "border-transparent bg-accent text-accent-ink" : "border-line opacity-60",
                )}
              >
                <StockIcon symbol={perk.symbol} iconUrl={stock?.iconUrl} size={32} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium">{perk.title}</span>
                  <span className={cn("block truncate font-mono text-[11px]", open ? "opacity-70" : "text-ink-3")}>
                    {formatShares(perk.minShares)}+ {perk.minShares === 1 ? "share" : "shares"}
                    {perk.minHoldDays > 0 ? ` · ${formatDays(perk.minHoldDays)}` : ""}
                  </span>
                </span>
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full transition-transform duration-200 ease-perks",
                    open ? "scale-100 bg-accent-ink/10" : "scale-90 bg-surface-2 text-ink-3",
                  )}
                >
                  {open ? <Check className="size-4" strokeWidth={2.5} /> : <Lock className="size-3.5" />}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
