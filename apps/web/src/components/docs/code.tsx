"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";

export interface Sample {
  label: string;
  code: string;
}

function tint(line: string) {
  const comment = line.match(/^(\s*)(\/\/.*|#.*|<!--.*-->)$/);
  if (comment) {
    return (
      <>
        {comment[1]}
        <span className="text-white/40">{comment[2]}</span>
      </>
    );
  }
  return line.split(/("[^"]*"|'[^']*'|`[^`]*`)/g).map((p, i) =>
    /^["'`]/.test(p) ? (
      <span key={i} className="text-[#c6f24e]">
        {p}
      </span>
    ) : (
      <span key={i}>{p}</span>
    ),
  );
}

/** A code panel. Always dark, like a terminal, with tabs for several languages and a copy button. */
export function Code({ samples, title, className }: { samples: Sample[]; title?: string; className?: string }) {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const sample = samples[Math.min(active, samples.length - 1)];

  return (
    <figure className={cn("overflow-hidden rounded-card border border-white/10 bg-[#0d0e11] text-[#e9e9e4]", className)}>
      <figcaption className="flex items-center justify-between gap-3 border-b border-white/10 pl-2 pr-1.5">
        <div className="flex min-w-0 items-center">
          {samples.length > 1 ? (
            <div role="tablist" className="flex">
              {samples.map((s, i) => (
                <button
                  key={s.label}
                  role="tab"
                  type="button"
                  aria-selected={i === active}
                  onClick={() => setActive(i)}
                  className={cn(
                    "relative h-10 px-3 font-mono text-xs transition-colors",
                    i === active ? "text-white" : "text-white/45 hover:text-white/80",
                  )}
                >
                  {s.label}
                  {i === active ? <span className="absolute inset-x-3 bottom-0 h-px bg-[#c6f24e]" /> : null}
                </button>
              ))}
            </div>
          ) : (
            <span className="truncate px-2 font-mono text-xs leading-10 text-white/45">{title ?? sample.label}</span>
          )}
        </div>
        <button
          type="button"
          aria-label="Copy code"
          onClick={() => {
            void navigator.clipboard.writeText(sample.code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1400);
          }}
          className="flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2 font-mono text-[11px] text-white/55 transition-colors hover:bg-white/10 hover:text-white"
        >
          {copied ? <Check className="size-3.5 text-[#c6f24e]" /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </figcaption>
      <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-[1.75] [font-stretch:80%]">
        <code>
          {sample.code.split("\n").map((line, i) => (
            <span key={i} className="block min-h-[1.75em]">
              {tint(line)}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
