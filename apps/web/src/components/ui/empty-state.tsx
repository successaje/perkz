import { cn } from "@/lib/cn";

export function EmptyState({
  icon,
  title,
  body,
  children,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  body?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-hero border border-dashed border-line-strong px-6 py-16 text-center",
        className,
      )}
    >
      {icon ? (
        <span className="mb-5 flex size-12 items-center justify-center rounded-full bg-surface-2 text-ink-2">{icon}</span>
      ) : null}
      <h2 className="title text-2xl">{title}</h2>
      {body ? <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-ink-2">{body}</p> : null}
      {children ? <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div> : null}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-card bg-surface-2", className)} />;
}
