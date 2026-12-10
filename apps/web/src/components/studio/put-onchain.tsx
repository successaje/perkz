"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Link2 } from "lucide-react";
import { parseEventLogs } from "viem";
import { useAccount, usePublicClient, useSwitchChain, useWriteContract } from "wagmi";
import { base } from "wagmi/chains";
import { Spinner } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { DATA_SUFFIX, onchainRule, REGISTRY_ADDRESS, registryAbi } from "@/lib/onchain";
import type { Perk, Stock } from "@/lib/types";

const reasons: Record<string, string> = {
  issuer_mismatch: "That onchain perk was created by a different wallet.",
  stock_mismatch: "That onchain perk is for a different stock.",
  rule_mismatch: "That onchain perk has a different rule.",
  already_onchain: "This perk is already registered onchain. Reload the page.",
  no_such_onchain_perk: "The registry has no perk with that id yet. Try again in a moment.",
};

/**
 * Registers a Studio perk in PerkzRegistry from the issuer's own wallet, then
 * asks the server to link the two. The server re-reads the registry before
 * recording anything, so the link cannot be faked.
 */
export function PutOnchain({ perk, stock }: { perk: Perk; stock?: Stock }) {
  const { chainId } = useAccount();
  const client = usePublicClient({ chainId: base.id });
  const { switchChainAsync } = useSwitchChain();
  const { writeContractAsync } = useWriteContract();
  const qc = useQueryClient();
  const router = useRouter();
  const [busy, setBusy] = useState<null | "wallet" | "confirming" | "linking">(null);
  // Remembered here so the button is gone the moment it succeeds, even on a
  // page whose perk was rendered by the server and hasn't refreshed yet.
  const [linked, setLinked] = useState<number | null>(null);
  const onchainId = perk.onchainId ?? linked;

  if (!REGISTRY_ADDRESS) return null;

  if (onchainId) {
    return (
      <a
        href={`https://basescan.org/address/${REGISTRY_ADDRESS}#readContract`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-positive hover:bg-surface-2"
        title="This perk is registered in PerkzRegistry on Base"
      >
        <Link2 className="size-3.5" /> Onchain #{onchainId} <ExternalLink className="size-3" />
      </a>
    );
  }

  async function run() {
    if (!stock || !client) return toast("Stock details aren't loaded yet", "error");
    try {
      if (chainId !== base.id) await switchChainAsync({ chainId: base.id });
      const rule = onchainRule(perk.minShares, perk.minHoldDays, stock.decimals);
      setBusy("wallet");
      const hash = await writeContractAsync({
        address: REGISTRY_ADDRESS!,
        abi: registryAbi,
        functionName: "createPerk",
        args: [stock.address, rule.minShares, rule.minHoldSeconds, `${window.location.origin}/perks/${perk.slug}`],
        chainId: base.id,
        dataSuffix: DATA_SUFFIX,
      });
      setBusy("confirming");
      const receipt = await client.waitForTransactionReceipt({ hash });
      const [created] = parseEventLogs({ abi: registryAbi, eventName: "PerkCreated", logs: receipt.logs });
      if (!created) throw new Error("no_event");

      setBusy("linking");
      const res = await fetch(`/api/studio/perks/${perk.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ onchainId: Number(created.args.perkId) }),
      });
      if (!res.ok) {
        const { error } = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(error ?? "link_failed");
      }
      setLinked(Number(created.args.perkId));
      router.refresh();
      await Promise.all([qc.invalidateQueries({ queryKey: ["studio"] }), qc.invalidateQueries({ queryKey: ["perks"] })]);
      toast(`Registered onchain as perk #${created.args.perkId}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      toast(
        reasons[msg] ??
          (/reject|denied|cancel/i.test(msg) ? "Cancelled in your wallet. Nothing was sent." : "Couldn't register onchain. Nothing was linked."),
        "error",
      );
    } finally {
      setBusy(null);
    }
  }

  return (
    <button
      type="button"
      disabled={busy !== null}
      onClick={() => void run()}
      title="Register this perk in PerkzRegistry so holders can stamp it on Base. One transaction, a fraction of a cent."
      className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 hover:bg-surface-2 hover:text-ink disabled:opacity-70"
    >
      {busy ? <Spinner className="size-3.5" /> : <Link2 className="size-3.5" />}
      {busy === "wallet" ? "Confirm in wallet" : busy === "confirming" ? "Waiting for Base" : busy === "linking" ? "Linking" : "Put onchain"}
    </button>
  );
}
