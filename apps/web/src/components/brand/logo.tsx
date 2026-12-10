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

/**
 * The mark, alive: it sways like a ticket on a hook, its perforation runs,
 * and a small stamp lands on it every few seconds. Used in the footer.
 */
export function AnimatedMark({ size = 56, className }: { size?: number; className?: string }) {
  return (
    <span className={cn("relative inline-block text-ink", className)} style={{ width: size, height: size }} aria-hidden>
      <svg
        viewBox="0 0 32 32"
        className="size-full origin-top"
        style={{ animation: "sway 5.5s cubic-bezier(0.4, 0, 0.2, 1) infinite" }}
      >
        <path
          fill="currentColor"
          d="M8 2h16a6 6 0 0 1 6 6v3.2a4.8 4.8 0 0 0 0 9.6V24a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6v-3.2a4.8 4.8 0 0 0 0-9.6V8a6 6 0 0 1 6-6Z"
        />
        <path
          d="M16 6v20"
          stroke="var(--bg)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="2.2 2"
          style={{ animation: "perforate 1.6s linear infinite" }}
        />
      </svg>
      <span
        className="absolute -bottom-1 -right-1.5 flex items-center justify-center rounded-full bg-accent text-accent-ink ring-2 ring-bg"
        style={{ width: size * 0.42, height: size * 0.42, animation: "restamp 5.5s cubic-bezier(0.4, 0, 0.2, 1) infinite" }}
      >
        <svg viewBox="0 0 16 16" className="size-[62%]">
          <path d="M3.5 8.4l3 3 6-6.4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </span>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-ink", className)}>
      <LogoMark />
      <span className="text-[21px] font-bold leading-none tracking-[-0.055em]">perkz</span>
    </span>
  );
}

/**
 * "Built on Base", using the official lockup from brand.base.org. The lockup
 * is never recoloured or redrawn; the white version is swapped in on dark.
 */
export function BuiltOnBase({ className }: { className?: string }) {
  return (
    <a
      href="https://base.org"
      target="_blank"
      rel="noreferrer"
      aria-label="Built on Base"
      className={cn(
        "inline-flex items-center gap-2 text-[13px] text-ink-2 transition-opacity hover:opacity-80",
        className,
      )}
    >
      Built on
      {/* Base's own wordmark (the "Basemark"), unaltered, from its brand kit. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/basemark-blue.svg" alt="Base" className="h-[13px] w-auto" />
    </a>
  );
}

function hue(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * An issuer's avatar: their uploaded logo when there is one, otherwise their
 * initials on ink. The logo is painted over the initials, so if it ever fails
 * to load the initials are simply what shows.
 */
export function Monogram({
  name,
  size = 28,
  className,
  logoUrl,
}: {
  name: string;
  size?: number;
  className?: string;
  logoUrl?: string;
}) {
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const tilt = (hue(name) % 5) - 2;
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[28%] bg-ink text-bg",
        className,
      )}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <span className="font-bold tracking-tight" style={{ fontSize: size * 0.38, transform: `rotate(${tilt}deg)` }}>
        {initials}
      </span>
      {logoUrl ? (
        <span className="absolute inset-0 bg-surface bg-cover bg-center" style={{ backgroundImage: `url("${logoUrl}")` }} />
      ) : null}
    </span>
  );
}
