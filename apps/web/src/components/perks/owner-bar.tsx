"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Settings2 } from "lucide-react";
import { useAccount } from "wagmi";
import { OwnerControls } from "@/components/studio/owner-controls";
import type { Perk, Stock } from "@/lib/types";

/**
 * Shown at the top of a perk's page, only to the wallet that published it.
 * The same controls as Studio, where the owner already is.
 */
export function OwnerBar({ perk, stock }: { perk: Perk; stock?: Stock }) {
  const { address } = useAccount();
  const router = useRouter();
  if (!address || !perk.ownerAddress || perk.ownerAddress.toLowerCase() !== address.toLowerCase()) return null;

  const live = perk.status === "live";
  return (
    <div className="mb-8 rounded-card border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink">
            <Settings2 className="size-[18px]" />
          </span>
          <div className="min-w-0">
            <p className="text-[15px] font-medium">You published this perk</p>
            <p className="flex flex-wrap items-center gap-x-2 text-[13px] text-ink-2">
              <span className={live ? "inline-flex items-center gap-1.5 text-positive" : "inline-flex items-center gap-1.5 text-warn"}>
                <span className="size-1.5 rounded-full bg-current" />
                {live ? "Live" : "Paused"}
              </span>
              <span>
                {perk.claimed} redeemed{perk.supply ? ` of ${perk.supply}` : ""}
              </span>
              <span>{perk.onchainId ? `Onchain #${perk.onchainId}` : "Not onchain yet"}</span>
            </p>
          </div>
        </div>
        <Link href="/studio" className="text-[13px] text-ink-2 underline underline-offset-4 hover:text-ink">
          All my perks
        </Link>
      </div>
      <div className="mt-3 border-t border-line pt-3">
        <OwnerControls perk={perk} stock={stock} onEnded={() => router.push("/studio")} />
      </div>
      {!perk.onchainId ? (
        <p className="mt-2 text-xs leading-relaxed text-ink-3">
          Put it onchain so holders can stamp their claim on Base. One transaction from your wallet, a fraction of a cent.
        </p>
      ) : null}
    </div>
  );
}
