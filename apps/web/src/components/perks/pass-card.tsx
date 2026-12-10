"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Guilloche } from "@/components/brand/guilloche";
import { LogoMark } from "@/components/brand/logo";
import { StockIcon } from "@/components/brand/stock-icon";
import { cn } from "@/lib/cn";
import { formatDate, formatDays, formatShares } from "@/lib/format";
import type { Stock } from "@/lib/types";

export interface PassCardProps {
  stock: Pick<Stock, "symbol" | "ticker" | "name" | "iconUrl">;
  shares: number;
  heldDays: number | null;
  heldSince?: number;
  unlocked?: number;
  serial?: string;
  interactive?: boolean;
  dimmed?: boolean;
  className?: string;
}

/**
 * The holder pass. Always drawn in the opposite tone to the page, like a card
 * lying on a table: ink on paper in light mode, paper on ink in dark mode.
 */
export function PassCard({
  stock,
  shares,
  heldDays,
  heldSince,
  unlocked,
  serial,
  interactive = true,
  dimmed,
  className,
}: PassCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rx = useSpring(useTransform(py, [-0.5, 0.5], [5, -5]), { stiffness: 220, damping: 22 });
  const ry = useSpring(useTransform(px, [-0.5, 0.5], [-7, 7]), { stiffness: 220, damping: 22 });
  const glareX = useTransform(px, [-0.5, 0.5], ["20%", "80%"]);

  return (
    <motion.div
      ref={ref}
      onPointerMove={(e) => {
        if (!interactive || e.pointerType === "touch" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width - 0.5);
        py.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1100 }}
      className={cn(
        "@container grain relative isolate aspect-[1.586/1] w-full select-none overflow-hidden rounded-hero bg-ink text-bg shadow-float",
        "transition-opacity duration-300 ease-perks",
        dimmed && "opacity-45 saturate-0",
        className,
      )}
    >
      <Guilloche seed={stock.symbol} className="text-bg opacity-[0.16]" />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 w-1/2 -translate-x-1/2 bg-gradient-to-r from-transparent via-bg/[0.07] to-transparent"
        style={{ left: glareX }}
      />

      <div className="relative flex h-full flex-col justify-between p-[6.5%]">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <StockIcon symbol={stock.symbol} iconUrl={stock.iconUrl} size={36} className="ring-bg/20" />
            <div className="leading-tight">
              <p className="font-mono text-[13px] font-medium tracking-wide">{stock.ticker}</p>
              <p className="max-w-[150px] truncate text-xs opacity-60">{stock.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 opacity-70">
            <span className="font-mono text-[10px] tracking-[0.14em]">HOLDER PASS</span>
            <LogoMark className="size-4" />
          </div>
        </div>

        <div>
          <p className="display text-[clamp(34px,11cqw,56px)] tabular">{formatShares(shares)}</p>
          <p className="mt-1 text-[13px] opacity-60">{shares === 1 ? "share" : "shares"}</p>
        </div>

        <div className="flex items-end justify-between gap-3">
          <dl className="flex gap-5 font-mono text-[10px] tracking-[0.1em]">
            <div>
              <dt className="opacity-50">HELD</dt>
              <dd className="mt-0.5 text-xs tracking-normal">{heldDays === null ? "—" : formatDays(heldDays)}</dd>
            </div>
            {heldSince ? (
              <div className="hidden min-[380px]:block">
                <dt className="opacity-50">SINCE</dt>
                <dd className="mt-0.5 text-xs tracking-normal">{formatDate(heldSince * 1000)}</dd>
              </div>
            ) : null}
            {serial ? (
              <div className="hidden sm:block">
                <dt className="opacity-50">№</dt>
                <dd className="mt-0.5 text-xs tracking-normal">{serial}</dd>
              </div>
            ) : null}
          </dl>
          {unlocked !== undefined ? (
            <span
              className={cn(
                "shrink-0 rounded-full px-2.5 py-1 text-xs font-medium",
                unlocked > 0 ? "bg-accent text-accent-ink" : "bg-bg/10",
              )}
            >
              {unlocked > 0 ? `${unlocked} unlocked` : "No perks yet"}
            </span>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}
