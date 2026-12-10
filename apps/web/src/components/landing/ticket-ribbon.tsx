import { Monogram } from "@/components/brand/logo";
import type { Perk } from "@/lib/types";

function Stub({ perk }: { perk: Perk }) {
  return (
    <div className="flex h-[72px] w-[260px] shrink-0 overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="flex min-w-0 flex-1 items-center gap-3 px-3.5">
        <Monogram name={perk.issuer.name} logoUrl={perk.issuer.logoUrl} size={30} />
        <div className="min-w-0">
          <p className="truncate text-[11px] text-ink-3">{perk.issuer.name}</p>
          <p className="truncate text-[13px] font-medium">{perk.title}</p>
        </div>
      </div>
      <div className="flex w-[70px] flex-col items-center justify-center border-l border-dashed border-line-strong bg-accent text-accent-ink">
        <p className="display text-[20px]">{perk.value}</p>
        <p className="font-mono text-[8px] uppercase tracking-[0.12em] opacity-60">{perk.valueLabel}</p>
      </div>
    </div>
  );
}

/** Two rows of perk stubs sliding past each other, like tickets on a counter. Decorative. */
export function TicketRibbon({ perks }: { perks: Perk[] }) {
  if (perks.length < 3) return null;
  const a = perks;
  const b = [...perks].reverse();
  return (
    <div
      aria-hidden
      className="pointer-events-none flex flex-col gap-3 [mask-image:linear-gradient(to_right,transparent,black_14%,black_86%,transparent)]"
    >
      {[a, b].map((row, i) => (
        <div key={i} className="overflow-hidden">
          <div
            className="flex w-max gap-3"
            style={{ animation: `${i === 0 ? "ribbon" : "ribbon-back"} ${i === 0 ? 46 : 58}s linear infinite` }}
          >
            {[...row, ...row].map((p, j) => (
              <Stub key={`${p.id}-${j}`} perk={p} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
