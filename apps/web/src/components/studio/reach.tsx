"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { Spinner } from "@/components/ui/button";
import { formatCompact } from "@/lib/format";

interface Reach {
  status: "ready" | "indexing" | "unavailable";
  qualifying: number;
  holders: number;
  transfers: number;
  asOf: number | null;
}

function useDebounced<T>(value: T, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

const n = (x: number) => new Intl.NumberFormat("en-US").format(x);

/**
 * "How many wallets qualify today", read from the chain. While a stock is
 * being indexed for the first time the number is a running count and says so.
 */
export function ReachMeter({ symbol, minShares, minHoldDays }: { symbol: string; minShares: number; minHoldDays: number }) {
  const params = useDebounced({ symbol, minShares, minHoldDays }, 350);
  const ok = Number.isFinite(params.minShares) && params.minShares >= 0;

  const { data, isLoading, isError } = useQuery({
    queryKey: ["reach", params.symbol, params.minShares, params.minHoldDays],
    enabled: ok,
    staleTime: 60_000,
    queryFn: async () => {
      const res = await fetch(
        `/api/reach?symbol=${params.symbol}&minShares=${params.minShares}&minHoldDays=${params.minHoldDays}`,
      );
      if (!res.ok) throw new Error("reach");
      return (await res.json()) as Reach;
    },
    // Each request advances the index a little further, so keep asking until it's done.
    refetchInterval: (q) => (q.state.data?.status === "indexing" ? 1500 : false),
  });

  const ticker = symbol.replace(/c$/, "");
  const indexing = data?.status === "indexing";
  const share = data && data.holders > 0 ? Math.round((data.qualifying / data.holders) * 100) : 0;

  return (
    <div className="rounded-card border border-line bg-surface p-5">
      <p className="eyebrow flex items-center gap-1.5">
        <Users className="size-3.5" /> Who qualifies today
      </p>
      {isError || data?.status === "unavailable" ? (
        <p className="mt-3 text-sm text-ink-2">Holder counts aren&apos;t available right now. You can still publish.</p>
      ) : isLoading || !data ? (
        <p className="mt-3 flex items-center gap-2 text-sm text-ink-2">
          <Spinner /> Reading holders of {ticker} from Base…
        </p>
      ) : (
        <>
          <p className="mt-2 flex items-baseline gap-2">
            <span className="display text-[44px] tabular">{n(data.qualifying)}</span>
            <span className="text-[15px] text-ink-2">
              {data.qualifying === 1 ? "wallet" : "wallets"}
              {indexing ? " so far" : ""}
            </span>
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-500 ease-perks"
              style={{ width: `${Math.max(share, data.qualifying > 0 ? 2 : 0)}%` }}
            />
          </div>
          <p className="mt-2.5 text-[13px] leading-relaxed text-ink-2">
            {indexing ? (
              <span className="inline-flex items-center gap-1.5">
                <Spinner className="size-3.5" /> Indexing {ticker} for the first time: {formatCompact(data.transfers)}{" "}
                transfers read. The count will keep rising.
              </span>
            ) : (
              <>
                {share}% of the {n(data.holders)} wallets holding {ticker}
                {data.asOf
                  ? `, as of ${new Date(data.asOf).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                  : ""}
                . Pools and trading bots are left out.
                {minHoldDays > 0
                  ? " With a holding period this is an upper bound: wallets that topped up recently are checked exactly when they redeem."
                  : ""}
              </>
            )}
          </p>
        </>
      )}
    </div>
  );
}
