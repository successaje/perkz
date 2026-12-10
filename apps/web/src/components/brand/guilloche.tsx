import { cn } from "@/lib/cn";

function hash(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Engraved line-work in the manner of a share certificate. Deterministic per
 * seed, so every stock gets its own pattern.
 */
export function Guilloche({
  seed,
  className,
  lines = 22,
}: {
  seed: string;
  className?: string;
  lines?: number;
}) {
  const h = hash(seed);
  const f1 = 2 + (h % 4);
  const f2 = 5 + ((h >> 4) % 5);
  const amp = 18 + ((h >> 8) % 14);
  const W = 400;
  const H = 240;
  const paths: string[] = [];
  for (let l = 0; l < lines; l++) {
    const phase = (l / lines) * Math.PI * 2;
    let d = "";
    for (let x = 0; x <= W; x += 4) {
      const t = (x / W) * Math.PI * 2;
      const y =
        H / 2 +
        Math.sin(t * f1 + phase) * amp * 1.6 +
        Math.sin(t * f2 - phase * 2) * amp * 0.55 +
        (l - lines / 2) * 3.2;
      d += `${x === 0 ? "M" : "L"}${x} ${y.toFixed(1)}`;
    }
    paths.push(d);
  }
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className={cn("pointer-events-none absolute inset-0 size-full", className)}
      aria-hidden
    >
      {paths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="currentColor" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}
