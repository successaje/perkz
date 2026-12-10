import { cn } from "@/lib/cn";

/** Minimal syntax tinting: comments and strings only, so it reads in both themes. */
function tint(line: string) {
  const comment = line.match(/^(\s*)(\/\/.*|<!--.*-->|#.*)$/);
  if (comment) {
    return (
      <>
        {comment[1]}
        <span className="text-ink-3">{comment[2]}</span>
      </>
    );
  }
  const parts = line.split(/("[^"]*"|`[^`]*`)/g);
  return parts.map((p, i) =>
    /^["`]/.test(p) ? (
      <span key={i} className="text-positive">
        {p}
      </span>
    ) : (
      <span key={i}>{p}</span>
    ),
  );
}

export function CodeBlock({ code, title, className }: { code: string; title?: string; className?: string }) {
  return (
    <figure className={cn("min-w-0 max-w-full overflow-hidden rounded-card border border-line bg-surface", className)}>
      {title ? (
        <figcaption className="flex items-center gap-2 border-b border-line px-4 py-2.5">
          <span className="flex gap-1.5" aria-hidden>
            <i className="size-2.5 rounded-full bg-line-strong" />
            <i className="size-2.5 rounded-full bg-line-strong" />
            <i className="size-2.5 rounded-full bg-line-strong" />
          </span>
          <span className="ml-2 font-mono text-xs text-ink-3">{title}</span>
        </figcaption>
      ) : null}
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-[1.7] text-ink">
        <code>
          {code.split("\n").map((line, i) => (
            <span key={i} className="block">
              {tint(line) || " "}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
