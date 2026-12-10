import { cn } from "@/lib/cn";

/** The Perkz mark: a square with two ticket notches bitten out of its sides. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-7", className)} aria-hidden>
      <path
        fill="currentColor"
        d="M8 2h16a6 6 0 0 1 6 6v3.2a4.8 4.8 0 0 0 0 9.6V24a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6v-3.2a4.8 4.8 0 0 0 0-9.6V8a6 6 0 0 1 6-6Z"
      />
      <path
        d="M16 9v2.2M16 14.9v2.2M16 20.8V23"
        stroke="var(--bg)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-ink", className)}>
      <LogoMark />
      <span className="display text-[21px] leading-none tracking-[-0.05em]">perkz</span>
    </span>
  );
}

/** "Built on Base" attribution. Base Blue is used here and nowhere else. */
export function BuiltOnBase({ className }: { className?: string }) {
  return (
    <a
      href="https://base.org"
      target="_blank"
      rel="noreferrer"
      className={cn(
        "inline-flex items-center gap-2 text-[13px] text-ink-2 transition-colors hover:text-ink",
        className,
      )}
    >
      <span className="size-3.5 rounded-[3px] bg-base-blue" aria-hidden />
      Built on Base
    </a>
  );
}
