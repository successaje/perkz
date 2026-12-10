"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, CircleSlash, Pause, Play } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { useSession } from "@/hooks/use-session";
import { cn } from "@/lib/cn";
import type { Perk, Stock } from "@/lib/types";
import { PutOnchain } from "./put-onchain";

const action =
  "inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[13px] text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink";

/**
 * Everything a perk's publisher can do to it: put it onchain, pause or resume,
 * cap, end, and copy its link. Used in Studio and on the perk's own page, so
 * the owner never has to leave the perk to manage it.
 */
export function OwnerControls({
  perk,
  stock,
  className,
  onEnded,
}: {
  perk: Perk;
  stock?: Stock;
  className?: string;
  onEnded?: () => void;
}) {
  const qc = useQueryClient();
  const router = useRouter();
  const session = useSession();

  async function change(patch: { status?: Perk["status"]; supply?: number | null; removeLogo?: true; summary?: string }, done: string) {
    try {
      // Changes need a signed-in session; ask for the signature only when it's missing.
      if (!session.signedIn) await session.signIn();
      const res = await fetch(`/api/studio/perks/${perk.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error("update_failed");
      await Promise.all([qc.invalidateQueries({ queryKey: ["studio"] }), qc.invalidateQueries({ queryKey: ["perks"] })]);
      router.refresh();
      toast(done);
      if (patch.status === "ended") onEnded?.();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      toast(/reject|denied|cancel/i.test(msg) ? "Signature cancelled. Nothing changed." : "Couldn't update the perk", "error");
    }
  }

  const live = perk.status === "live";

  return (
    <span className={cn("flex flex-wrap items-center gap-1", className)}>
      <PutOnchain perk={perk} stock={stock} />
      <button
        type="button"
        className={action}
        onClick={() => void change({ status: live ? "paused" : "live" }, live ? "Perk paused" : "Perk is live again")}
      >
        {live ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
        {live ? "Pause" : "Resume"}
      </button>
      <button
        type="button"
        className={action}
        onClick={() => {
          const v = window.prompt("Limit total redemptions to (leave empty for no limit):", perk.supply ? String(perk.supply) : "");
          if (v === null) return;
          const n = Number(v);
          if (v.trim() === "") void change({ supply: null }, "Limit removed");
          else if (Number.isInteger(n) && n > 0) void change({ supply: n }, `Limited to ${n}`);
          else toast("Enter a whole number", "error");
        }}
      >
        Cap{perk.supply ? ` · ${perk.supply}` : ""}
      </button>
      <button
        type="button"
        className={action}
        onClick={() => {
          const v = window.prompt("One-line summary shown under the title (4 to 120 characters):", perk.summary);
          if (v === null) return;
          const next = v.replace(/\s+/g, " ").trim();
          if (next.length < 4 || next.length > 120) toast("Keep it between 4 and 120 characters", "error");
          else if (next !== perk.summary) void change({ summary: next }, "Summary updated");
        }}
      >
        Edit summary
      </button>
      {perk.issuer.logoUrl ? (
        <button type="button" className={action} onClick={() => void change({ removeLogo: true }, "Logo removed")}>
          Remove logo
        </button>
      ) : null}
      <button
        type="button"
        className={cn(action, "hover:bg-negative/10 hover:text-negative")}
        onClick={() => {
          if (window.confirm(`End "${perk.title}"? It disappears for everyone and can't be reopened.`)) {
            void change({ status: "ended" }, "Perk ended");
          }
        }}
      >
        <CircleSlash className="size-3.5" /> End
      </button>
      <button
        type="button"
        className={action}
        onClick={() => {
          void navigator.clipboard.writeText(`${window.location.origin}/perks/${perk.slug}`);
          toast("Link copied");
        }}
      >
        Copy link <ArrowUpRight className="size-3.5" />
      </button>
    </span>
  );
}
