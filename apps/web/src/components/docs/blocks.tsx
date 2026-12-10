import { cn } from "@/lib/cn";
import { Code, type Sample } from "./code";

export function DocSection({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-line py-12 first:border-t-0 first:pt-0">
      {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
      <h2 className="title text-[30px]">{title}</h2>
      <div className="mt-4 space-y-4 text-[15px] leading-[1.7] text-ink-2 [&_strong]:font-medium [&_strong]:text-ink">
        {children}
      </div>
    </section>
  );
}

export function Inline({ children }: { children: React.ReactNode }) {
  return <code className="rounded-md bg-surface-2 px-1.5 py-0.5 font-mono text-[12.5px] text-ink">{children}</code>;
}

export function Callout({ tone = "note", children }: { tone?: "note" | "warn"; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "rounded-card border-l-2 px-4 py-3 text-[14px] leading-relaxed",
        tone === "warn" ? "border-warn bg-warn/10 text-ink" : "border-ink bg-surface-2 text-ink",
      )}
    >
      {children}
    </div>
  );
}

export interface Field {
  name: string;
  type: string;
  required?: boolean;
  description: string;
}

export function Fields({ title, rows }: { title: string; rows: Field[] }) {
  return (
    <div>
      <p className="mb-2 text-[13px] font-medium text-ink">{title}</p>
      <dl className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
        {rows.map((r) => (
          <div key={r.name} className="grid gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-[minmax(0,190px)_1fr]">
            <dt className="flex flex-wrap items-baseline gap-x-2">
              <code className="font-mono text-[12.5px] text-ink">{r.name}</code>
              <span className="font-mono text-[11px] text-ink-3">{r.type}</span>
              {r.required ? <span className="font-mono text-[10px] uppercase tracking-wide text-negative">required</span> : null}
            </dt>
            <dd className="text-[14px] leading-relaxed text-ink-2">{r.description}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** One API endpoint: what it is on the left, a request and response on the right. */
export function Endpoint({
  id,
  method,
  path,
  summary,
  auth = "None",
  params,
  returns,
  samples,
  response,
}: {
  id: string;
  method: "GET" | "POST";
  path: string;
  summary: string;
  auth?: string;
  params?: { title: string; rows: Field[] };
  returns?: Field[];
  samples: Sample[];
  response: string;
}) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-line py-10">
      <div className="flex flex-wrap items-center gap-2.5">
        <span
          className={cn(
            "rounded-md px-2 py-1 font-mono text-[11px] font-medium tracking-wide",
            method === "POST" ? "bg-positive/15 text-positive" : "bg-surface-2 text-ink-2",
          )}
        >
          {method}
        </span>
        <code className="font-mono text-[15px] text-ink">{path}</code>
      </div>
      <div className="mt-5 grid gap-6 xl:grid-cols-2">
        <div className="min-w-0 space-y-5">
          <p className="text-[15px] leading-[1.7] text-ink-2">{summary}</p>
          <p className="text-[13px] text-ink-3">
            Authentication: <span className="text-ink-2">{auth}</span>
          </p>
          {params ? <Fields title={params.title} rows={params.rows} /> : null}
          {returns ? <Fields title="Response fields" rows={returns} /> : null}
        </div>
        <div className="min-w-0 space-y-3">
          <Code samples={samples} />
          <Code samples={[{ label: "Response", code: response }]} title="200 · application/json" />
        </div>
      </div>
    </section>
  );
}
