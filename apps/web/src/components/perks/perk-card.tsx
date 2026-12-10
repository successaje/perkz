import { BookOpen, CalendarDays, Check, KeyRound, Lock, Percent, Users, Zap, type LucideIcon } from "lucide-react";
import { Guilloche } from "@/components/brand/guilloche";
import { Monogram } from "@/components/brand/logo";
import { kindLabels } from "@/data/perks";
import { cn } from "@/lib/cn";
import { formatCompact, formatDays, formatShares } from "@/lib/format";
import type { Eligibility, Perk } from "@/lib/types";
import { gapText } from "./ticket";

export const kindIcons: Record<Perk["kind"], LucideIcon> = {
  discount: Percent,
  access: KeyRound,
  content: BookOpen,
  role: Users,
  event: CalendarDays,
  allowlist: Zap,
};

function Chip({ children, mono }: { children: React.ReactNode; mono?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full bg-surface-2 px-2.5 text-xs text-ink-2",
        mono && "font-mono text-[11px]",
      )}
    >
      {children}
    </span>
  );
}

/**
 * A perk in the explore grid: an engraved banner carrying the stub value, a
 * perforated seam, then the details. Unlocked perks turn lime.
 */
export function PerkCard({ perk, eligibility }: { perk: Perk; eligibility?: Eligibility }) {
  const unlocked = eligibility?.state === "unlocked";
  const soldOut = perk.supply !== undefined && perk.claimed >= perk.supply;
  const ticker = perk.symbol.replace(/c$/, "");
  const Icon = kindIcons[perk.kind];

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[20px] border border-line bg-surface",
        "transition-[transform,border-color,box-shadow] duration-200 ease-perks",
        "hover:-translate-y-1 hover:border-line-strong hover:shadow-float",
      )}
    >
      {/* Banner */}
      <div
        className={cn(
          "relative h-[132px] overflow-hidden transition-colors duration-300 ease-perks",
          unlocked ? "bg-accent text-accent-ink" : "bg-surface-2 text-ink",
        )}
      >
        <Guilloche
          seed={perk.id}
          lines={26}
          className="opacity-[0.22] transition-transform duration-700 ease-perks group-hover:scale-110"
        />
        <span
          className={cn(
            "display pointer-events-none absolute -bottom-[0.16em] right-3 select-none leading-none",
            perk.value.length > 4 ? "text-[64px]" : "text-[88px]",
          )}
          aria-hidden
        >
          {perk.value}
        </span>
        <span className="absolute left-4 top-4 inline-flex h-7 items-center gap-1.5 rounded-full bg-surface/85 px-2.5 text-xs font-medium text-ink backdrop-blur">
          <Icon className="size-3.5" /> {kindLabels[perk.kind]}
        </span>
        {unlocked || soldOut ? (
          <span
            className={cn(
              "absolute right-4 top-4 inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-xs font-medium",
              unlocked ? "bg-accent-ink text-accent" : "bg-ink text-bg",
            )}
          >
            {unlocked ? (
              <>
                <Check className="size-3.5" strokeWidth={3} /> Unlocked
              </>
            ) : (
              "All claimed"
            )}
          </span>
        ) : null}
      </div>

      {/* Perforated seam */}
      <div className="relative h-0 border-t border-dashed border-line-strong" aria-hidden>
        <span className="absolute -left-2.5 top-1/2 size-5 -translate-y-1/2 rounded-full border border-line bg-bg" />
        <span className="absolute -right-2.5 top-1/2 size-5 -translate-y-1/2 rounded-full border border-line bg-bg" />
      </div>

      {/* Body */}
      <div className="relative flex flex-1 flex-col p-5 pt-9">
        <Monogram name={perk.issuer.name} logoUrl={perk.issuer.logoUrl} size={44} className="absolute -top-[22px] left-5 ring-4 ring-surface" />
        <p className="flex items-center gap-2 text-[13px] text-ink-2">
          <span className="truncate font-medium text-ink">{perk.issuer.name}</span>
          {perk.sample ? (
            <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-3">Sample</span>
          ) : null}
        </p>
        <h3 className="title mt-2 text-[19px]">{perk.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-2">{perk.summary}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          <Chip mono>{ticker}</Chip>
          <Chip>
            {formatShares(perk.minShares)}+ {perk.minShares === 1 ? "share" : "shares"}
          </Chip>
          {perk.minHoldDays > 0 ? <Chip>Held {formatDays(perk.minHoldDays)}</Chip> : <Chip>No wait</Chip>}
        </div>

        <div className="mt-auto flex items-center justify-between pt-5 text-[13px]">
          <span className="text-ink-3">
            {perk.claimed > 0 ? (
              <>
                <span className="font-mono tabular text-ink-2">{formatCompact(perk.claimed)}</span> claimed
                {perk.supply ? <span> of {formatCompact(perk.supply)}</span> : null}
              </>
            ) : perk.sample ? (
              "Sample perk"
            ) : (
              "Be the first to claim"
            )}
          </span>
          {eligibility?.holds && !unlocked ? (
            <span className="inline-flex items-center gap-1 font-medium text-ink-2">
              <Lock className="size-3" /> {gapText(eligibility, perk)}
            </span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
