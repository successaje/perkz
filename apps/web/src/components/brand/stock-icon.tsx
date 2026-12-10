"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

export function StockIcon({
  symbol,
  iconUrl,
  size = 32,
  className,
}: {
  symbol: string;
  iconUrl?: string | null;
  size?: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const ticker = symbol.replace(/c$/, "");
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-2 ring-1 ring-line",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {iconUrl && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={iconUrl}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          className="size-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="font-mono font-medium text-ink-2" style={{ fontSize: Math.max(9, size * 0.3) }}>
          {ticker.slice(0, 2)}
        </span>
      )}
    </span>
  );
}
