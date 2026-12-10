"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { EmptyState, Skeleton } from "@/components/ui/empty-state";
import { Segmented } from "@/components/ui/segmented";
import { kindLabels } from "@/data/perks";
import { usePass, usePerks } from "@/hooks/use-pass";
import { cn } from "@/lib/cn";
import { evaluate } from "@/lib/eligibility";
import type { Perk } from "@/lib/types";
import { ExploreHero } from "./explore-hero";
import { kindIcons, PerkCard } from "./perk-card";

type Sort = "featured" | "easiest" | "popular" | "newest";
type Status = "all" | "unlocked" | "close";

const effort = (p: Perk) => p.minHoldDays * 10 + p.minShares;

function FilterChip({
  active,
  onClick,
  children,
  count,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  count?: number;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors duration-150",
        active ? "border-ink bg-ink text-bg" : "border-line bg-surface text-ink-2 hover:border-line-strong hover:text-ink",
      )}
    >
      {children}
      {count !== undefined ? (
        <span className={cn("font-mono text-[11px] tabular", active ? "opacity-60" : "text-ink-3")}>{count}</span>
      ) : null}
    </button>
  );
}

export function PerkDirectory() {
  const perks = usePerks();
  const pass = usePass();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("featured");
  const [status, setStatus] = useState<Status>("all");
  const [kind, setKind] = useState<Perk["kind"] | null>(null);
  const [symbol, setSymbol] = useState<string | null>(null);

  const live = useMemo(() => (perks.data ?? []).filter((p) => p.status === "live"), [perks.data]);

  const rows = useMemo(
    () =>
      live.map((perk, index) => ({
        perk,
        index,
        eligibility: pass.mode === "none" ? undefined : evaluate(perk, pass.holdingFor(perk.symbol)),
      })),
    [live, pass],
  );

  const kinds = useMemo(() => {
    const m = new Map<Perk["kind"], number>();
    for (const p of live) m.set(p.kind, (m.get(p.kind) ?? 0) + 1);
    return [...m.entries()];
  }, [live]);
  const symbols = useMemo(() => [...new Set(live.map((p) => p.symbol))], [live]);

  const q = query.trim().toLowerCase();
  const visible = rows
    .filter((r) => !kind || r.perk.kind === kind)
    .filter((r) => !symbol || r.perk.symbol === symbol)
    .filter((r) =>
      status === "unlocked"
        ? r.eligibility?.state === "unlocked"
        : status === "close"
          ? r.eligibility?.holds && r.eligibility.state !== "unlocked"
          : true,
    )
    .filter(
      (r) =>
        !q ||
        [r.perk.title, r.perk.summary, r.perk.issuer.name, r.perk.symbol, kindLabels[r.perk.kind]].some((t) =>
          t.toLowerCase().includes(q),
        ),
    )
    .sort((a, b) => {
      if (sort === "easiest") return effort(a.perk) - effort(b.perk);
      if (sort === "popular") return b.perk.claimed - a.perk.claimed || a.index - b.index;
      if (sort === "newest") return b.perk.createdAt.localeCompare(a.perk.createdAt) || a.index - b.index;
      // Featured: what you already qualify for floats up, then catalogue order.
      return (b.eligibility?.progress ?? 0) - (a.eligibility?.progress ?? 0) || a.index - b.index;
    });

  const counts = {
    unlocked: rows.filter((r) => r.eligibility?.state === "unlocked").length,
    close: rows.filter((r) => r.eligibility?.holds && r.eligibility.state !== "unlocked").length,
  };

  return (
    <>
      {/* The banner runs edge to edge; everything below sits in the page column. */}
      <ExploreHero query={query} onQuery={setQuery} total={live.length} perks={live} />
    <div className="container-page">
      <div className="sticky top-16 z-30 -mx-5 bg-bg/85 px-5 py-3 backdrop-blur-xl md:-mx-8 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Segmented
              label="Sort perks"
              value={sort}
              onChange={setSort}
              options={[
                { value: "featured", label: "Featured" },
                { value: "easiest", label: "Easiest" },
                { value: "popular", label: "Most claimed" },
                { value: "newest", label: "Newest" },
              ]}
            />
            {pass.mode !== "none" ? (
              <Segmented
                label="Filter by status"
                value={status}
                onChange={setStatus}
                options={[
                  { value: "all", label: "All" },
                  { value: "unlocked", label: "Unlocked", count: counts.unlocked },
                  { value: "close", label: "Almost", count: counts.close },
                ]}
              />
            ) : null}
          </div>
          <p className="font-mono text-xs text-ink-3 tabular">
            {visible.length} {visible.length === 1 ? "perk" : "perks"}
          </p>
        </div>

        <div className="-mx-5 mt-3 flex gap-1.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
          {kinds.map(([k, n]) => {
            const Icon = kindIcons[k];
            return (
              <FilterChip key={k} active={kind === k} onClick={() => setKind(kind === k ? null : k)} count={n}>
                <Icon className="size-3.5" /> {kindLabels[k]}
              </FilterChip>
            );
          })}
          <span className="mx-1 hidden w-px self-stretch bg-line md:block" aria-hidden />
          {symbols.map((s) => (
            <FilterChip key={s} active={symbol === s} onClick={() => setSymbol(symbol === s ? null : s)}>
              <span className="font-mono text-xs">{s.replace(/c$/, "")}</span>
            </FilterChip>
          ))}
        </div>
      </div>

      {perks.isLoading ? (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-[380px] rounded-[20px]" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          className="mt-5"
          icon={<SearchX className="size-5" />}
          title="Nothing matches"
          body={
            status === "unlocked"
              ? "None of these are unlocked by what you hold today. The Almost tab shows how close you are."
              : "Try a different search or clear a filter."
          }
        />
      ) : (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map(({ perk, eligibility }) => (
            <Link key={perk.id} href={`/perks/${perk.slug}`} className="block rounded-[20px]">
              <PerkCard perk={perk} eligibility={eligibility} />
            </Link>
          ))}
        </div>
      )}

      <p className="mt-8 text-[13px] text-ink-3">
        Perks marked Sample come from fictional issuers and show how the product works. Issuers are independent of the
        companies whose stock they reward.
      </p>
    </div>
    </>
  );
}
