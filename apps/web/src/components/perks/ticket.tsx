import { Check, Lock } from "lucide-react";
import { StockIcon } from "@/components/brand/stock-icon";
import { cn } from "@/lib/cn";
import { formatDays, formatShares } from "@/lib/format";
import type { Eligibility, Perk, Stock } from "@/lib/types";

export function requirementText(perk: Pick<Perk, "minShares" | "minHoldDays">) {
  const shares = `${formatShares(perk.minShares)}+ ${perk.minShares === 1 ? "share" : "shares"}`;
  return perk.minHoldDays > 0 ? `${shares} · held ${formatDays(perk.minHoldDays)}` : shares;
}

export function gapText(e: Eligibility, perk: Pick<Perk, "minHoldDays">) {
  if (e.state === "unlocked") return "Unlocked";
  if (!e.sharesOk) return `${formatShares(e.missingShares)} more ${e.missingShares === 1 ? "share" : "shares"}`;
  if (e.daysOk === null) return "Holding period unverified";
  if (!e.daysOk && e.missingDays !== null) return `${formatDays(e.missingDays)} to go`;
  return `Hold ${formatDays(perk.minHoldDays)}`;
}

interface TicketProps {
  perk: Perk;
  stock?: Pick<Stock, "symbol" | "ticker" | "iconUrl">;
  eligibility?: Eligibility;
  stamp?: React.ReactNode;
  className?: string;
}

/** A perk, drawn as a ticket: body, perforation, stub. */
export function Ticket({ perk, stock, eligibility, stamp, className }: TicketProps) {
  const unlocked = eligibility?.state === "unlocked";
  const soldOut = perk.supply !== undefined && perk.claimed >= perk.supply;
  const ticker = stock?.ticker ?? perk.symbol.replace(/c$/, "");

  return (
    <article
      className={cn(
        "group/ticket relative flex min-h-[176px] overflow-hidden rounded-card border border-line bg-surface",
        "transition-[transform,border-color,box-shadow] duration-200 ease-perks",
        "hover:-translate-y-0.5 hover:border-line-strong hover:shadow-float",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col p-5">
        <div className="flex items-center gap-2.5">
          <StockIcon symbol={perk.symbol} iconUrl={stock?.iconUrl} size={28} />
          <p className="min-w-0 truncate text-[13px] text-ink-2">
            <span className="font-medium text-ink">{perk.issuer.name}</span>
            <span className="mx-1.5 text-ink-3">for</span>
            <span className="font-mono text-xs">{ticker}</span> holders
          </p>
        </div>
        <h3 className="title mt-3.5 text-[19px]">{perk.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-2">{perk.summary}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-4">
          <span className="font-mono text-xs text-ink-3">{requirementText(perk)}</span>
          {eligibility && eligibility.holds ? (
            <span
              className={cn(
                "inline-flex items-center gap-1 text-xs font-medium",
                unlocked ? "text-positive" : "text-ink-2",
              )}
            >
              {unlocked ? <Check className="size-3.5" /> : <Lock className="size-3" />}
              {gapText(eligibility, perk)}
            </span>
          ) : null}
        </div>
      </div>

      {/* Perforation */}
      <div className="relative w-0 border-l border-dashed border-line-strong" aria-hidden>
        <span className="absolute -top-2.5 left-1/2 size-5 -translate-x-1/2 rounded-full border border-line bg-bg" />
        <span className="absolute -bottom-2.5 left-1/2 size-5 -translate-x-1/2 rounded-full border border-line bg-bg" />
      </div>

      {/* Stub */}
      <div
        className={cn(
          "relative flex w-[104px] shrink-0 flex-col items-center justify-center px-2 text-center transition-colors duration-200 ease-perks sm:w-[120px]",
          unlocked ? "bg-accent text-accent-ink" : "bg-surface-2 text-ink",
        )}
      >
        <p className={cn("display text-[30px]", perk.value.length > 4 && "text-[22px]")}>{perk.value}</p>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] opacity-60">{perk.valueLabel}</p>
        {soldOut ? (
          <p className="absolute bottom-3 font-mono text-[9px] uppercase tracking-[0.14em] opacity-60">All claimed</p>
        ) : perk.sample ? (
          <p className="absolute bottom-3 font-mono text-[9px] uppercase tracking-[0.14em] opacity-40">Sample</p>
        ) : null}
        {stamp ? <div className="absolute inset-0 flex items-center justify-center">{stamp}</div> : null}
      </div>
    </article>
  );
}
