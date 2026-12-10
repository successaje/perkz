import { cn } from "@/lib/cn";

/** The redemption stamp. Lands on a ticket when a holding is verified. */
export function Stamp({
  label = "VERIFIED HOLDER",
  className,
  animate = true,
}: {
  label?: string;
  className?: string;
  animate?: boolean;
}) {
  const text = `${label} · PERKZ · ${label} · PERKZ · `;
  return (
    <div
      className={cn(
        "relative size-24 text-accent-ink",
        animate ? "animate-stamp" : "-rotate-8",
        className,
      )}
      aria-label={label}
    >
      <svg viewBox="0 0 100 100" className="size-full">
        <circle cx="50" cy="50" r="49" fill="var(--accent)" />
        <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="0.75" strokeDasharray="1.5 2.5" />
        <circle cx="50" cy="50" r="27" fill="none" stroke="currentColor" strokeWidth="0.75" />
        <defs>
          <path id="stamp-arc" d="M50 50m-36 0a36 36 0 1 1 72 0a36 36 0 1 1 -72 0" />
        </defs>
        <text fontSize="7.6" fontFamily="var(--font-mono)" letterSpacing="1.35" fill="currentColor" fontWeight="500">
          <textPath href="#stamp-arc">{text}</textPath>
        </text>
        <path
          d="M39 51l7.5 7.5L62 42"
          fill="none"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
