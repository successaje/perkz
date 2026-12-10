"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { StockIcon } from "@/components/brand/stock-icon";
import { EmptyState, Skeleton } from "@/components/ui/empty-state";
import { Segmented } from "@/components/ui/segmented";
import { usePass, usePerks, useStocks } from "@/hooks/use-pass";
import { cn } from "@/lib/cn";
import { evaluate } from "@/lib/eligibility";
import { Ticket } from "./ticket";

type View = "all" | "unlocked" | "close";

export function PerkDirectory() {
  const perks = usePerks();
  const stocks = useStocks();
  const pass = usePass();
  const [view, setView] = useState<View>("all");
  const [symbol, setSymbol] = useState<string | null>(null);

  const bySymbol = useMemo(() => new Map((stocks.data ?? []).map((s) => [s.symbol, s])), [stocks.data]);

  const rows = useMemo(
    () =>
      (perks.data ?? []).map((perk) => ({
        perk,
        eligibility: pass.mode === "none" ? undefined : evaluate(perk, pass.holdingFor(perk.symbol)),
      })),
    [perks.data, pass],
  );

  const counts = {
    all: rows.length,
    unlocked: rows.filter((r) => r.eligibility?.state === "unlocked").length,
    close: rows.filter((r) => r.eligibility && r.eligibility.holds && r.eligibility.state !== "unlocked").length,
  };

  const symbols = useMemo(() => [...new Set((perks.data ?? []).map((p) => p.symbol))], [perks.data]);

  const visible = rows
    .filter((r) => !symbol || r.perk.symbol === symbol)
    .filter((r) => {
      if (view === "unlocked") return r.eligibility?.state === "unlocked";
      if (view === "close") return r.eligibility?.holds && r.eligibility.state !== "unlocked";
      return true;
    })
    .sort((a, b) => (b.eligibility?.progress ?? 0) - (a.eligibility?.progress ?? 0));

  return (
    <div className="mt-10">
      <div className="flex flex-wrap items-center gap-3">
        {pass.mode !== "none" ? (
          <Segmented
            label="Filter by status"
            value={view}
            onChange={setView}
            options={[
              { value: "all", label: "All", count: counts.all },
              { value: "unlocked", label: "Unlocked", count: counts.unlocked },
              { value: "close", label: "Almost", count: counts.close },
            ]}
          />
        ) : null}
        <div className="flex flex-wrap items-center gap-1.5">
          {symbols.map((s) => {
            const stock = bySymbol.get(s);
            const active = symbol === s;
            return (
              <button
                key={s}
                type="button"
                aria-pressed={active}
                onClick={() => setSymbol(active ? null : s)}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-full border pl-1.5 pr-3 font-mono text-xs transition-colors duration-150",
                  active ? "border-ink bg-ink text-bg" : "border-line text-ink-2 hover:border-line-strong hover:text-ink",
                )}
              >
                <StockIcon symbol={s} iconUrl={stock?.iconUrl} size={22} />
                {s.replace(/c$/, "")}
              </button>
            );
          })}
        </div>
      </div>

      {perks.isLoading ? (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          className="mt-8"
          icon={<SearchX className="size-5" />}
          title="Nothing here yet"
          body={
            view === "unlocked"
              ? "None of these are unlocked by what you hold today. The Almost tab shows how close you are."
              : "No perks match this filter."
          }
        />
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {visible.map(({ perk, eligibility }) => (
            <Link key={perk.id} href={`/perks/${perk.slug}`} className="block rounded-card">
              <Ticket perk={perk} stock={bySymbol.get(perk.symbol)} eligibility={eligibility} />
            </Link>
          ))}
        </div>
      )}

      <p className="mt-6 text-[13px] text-ink-3">
        Perks marked Sample come from fictional issuers and show how the product works. Perkz is not affiliated with
        the companies shown.
      </p>
    </div>
  );
}
