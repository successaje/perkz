import { cn } from "@/lib/cn";

type Tone = "neutral" | "accent" | "positive" | "warn" | "negative" | "outline";

const tones: Record<Tone, string> = {
  neutral: "bg-surface-2 text-ink-2",
  accent: "bg-accent text-accent-ink",
  positive: "bg-positive/12 text-positive",
  warn: "bg-warn/12 text-warn",
  negative: "bg-negative/12 text-negative",
  outline: "border border-line text-ink-2",
};

export function Pill({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-xs font-medium tabular",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
