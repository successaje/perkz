"use client";

import { useEffect, useRef, useState } from "react";
import { Guilloche } from "@/components/brand/guilloche";
import { cn } from "@/lib/cn";

/**
 * A full-bleed dark band. The landing page alternates paper and ink, and each
 * ink band arrives with a wipe from the left edge to the right.
 *
 * The band carries the `dark` class, so everything inside it picks up the dark
 * theme's tokens: components need no special colours to sit on ink.
 *
 * Like Reveal, it is fully visible by default and only animates when it
 * starts below the fold, so it can never be left blank.
 */
export function Band({
  id,
  children,
  className,
  pattern,
  from = "left",
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
  /** Seed for a faint drifting engraving behind the content. */
  pattern?: string;
  /** Which edge the ink sweeps in from. Bands down the page alternate. */
  from?: "left" | "right";
}) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"static" | "hidden" | "shown">("static");

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.85) return;
    setState("hidden");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState("shown");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} id={id} className={cn("dark band-ink relative isolate overflow-hidden text-ink", className)}>
      {/* The ink itself: wipes in from the left. */}
      <div
        aria-hidden
        className={cn(
          "band-ink-fill absolute inset-0 -z-20",
          from === "left" ? "origin-left" : "origin-right",
          state !== "static" && "transition-transform duration-[900ms] ease-perks",
          state === "hidden" && "scale-x-0",
        )}
      />
      {pattern ? (
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 -z-10 opacity-[0.09]",
            state !== "static" && "transition-opacity delay-500 duration-700",
            state === "hidden" && "opacity-0",
          )}
        >
          <div className="absolute inset-y-0 left-0 flex w-[200%]" style={{ animation: "drift 90s linear infinite" }}>
            <div className="relative h-full w-1/2">
              <Guilloche seed={pattern} lines={36} />
            </div>
            <div className="relative h-full w-1/2">
              <Guilloche seed={pattern} lines={36} />
            </div>
          </div>
        </div>
      ) : null}
      <div
        className={cn(
          // Wait for the ink to arrive before the words appear on it.
          state !== "static" && "transition-[opacity,transform] delay-[600ms] duration-700 ease-perks",
          state === "hidden" && "translate-y-5 opacity-0",
        )}
      >
        {children}
      </div>
    </section>
  );
}
