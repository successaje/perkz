"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

export interface NavGroup {
  title: string;
  items: Array<{ id: string; label: string; method?: "GET" | "POST" }>;
}

/** Sidebar for the docs: grouped links with the section in view highlighted. */
export function DocsNav({ groups, variant = "sidebar" }: { groups: NavGroup[]; variant?: "sidebar" | "select" }) {
  const [active, setActive] = useState(groups[0]?.items[0]?.id);

  useEffect(() => {
    const ids = groups.flatMap((g) => g.items.map((i) => i.id));
    // The current section is the last one whose top has passed under the header.
    const update = () => {
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 130) current = id;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    // Scroll events can be coalesced or dropped (anchor jumps, background tabs); a slow tick keeps it honest.
    const tick = setInterval(update, 400);
    return () => {
      window.removeEventListener("scroll", update);
      clearInterval(tick);
    };
  }, [groups]);

  if (variant === "select") {
    return (
      <label className="block">
        <span className="sr-only">Jump to section</span>
        <select
          value={active}
          onChange={(e) => {
            document.getElementById(e.target.value)?.scrollIntoView({ block: "start" });
          }}
          className="h-11 w-full rounded-control border border-line bg-surface px-3 text-[15px] text-ink"
        >
          {groups.map((g) => (
            <optgroup key={g.title} label={g.title}>
              {g.items.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.method ? `${i.method} ` : ""}
                  {i.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
    );
  }

  return (
    <nav aria-label="Documentation" className="text-sm">
      {groups.map((g) => (
        <div key={g.title} className="mb-6">
          <p className="eyebrow mb-2 px-3">{g.title}</p>
          <ul>
            {g.items.map((i) => (
              <li key={i.id}>
                <a
                  href={`#${i.id}`}
                  aria-current={active === i.id ? "location" : undefined}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-lg px-3 py-1.5 transition-colors duration-150",
                    active === i.id ? "bg-surface-2 font-medium text-ink" : "text-ink-2 hover:text-ink",
                  )}
                >
                  <span className="truncate">{i.label}</span>
                  {i.method ? (
                    <span className={cn("font-mono text-[9px] tracking-wide", i.method === "POST" ? "text-positive" : "text-ink-3")}>
                      {i.method}
                    </span>
                  ) : null}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
