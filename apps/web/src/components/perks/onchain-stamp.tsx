"use client";

import { useState } from "react";
import { BadgeCheck, ExternalLink, Link2 } from "lucide-react";
import { useAccount, usePublicClient, useReadContract, useSwitchChain, useWriteContract } from "wagmi";
import { base } from "wagmi/chains";
import { Button } from "@/components/ui/button";
import { DATA_SUFFIX, REGISTRY_ADDRESS, registryAbi } from "@/lib/onchain";
import type { Perk } from "@/lib/types";

interface Attestation {
  perkId: number;
  heldSince: number;
  deadline: number;
  signature: `0x${string}`;
}

const reasons: Record<string, string> = {
  AlreadyClaimed: "This wallet has already stamped this perk.",
  NotEnoughShares: "The contract sees fewer shares than this perk needs.",
  HeldTooBriefly: "The holding period isn't long enough yet.",
  AttestationExpired: "That took too long. Try again.",
  PerkInactive: "This perk is paused onchain.",
};

/**
 * Optional last step of a redemption: record the claim in PerkzRegistry. The
 * contract checks the live share balance itself; Perkz only attests how long
 * the shares have been held. Membership then follows the balance onchain.
 */
export function OnchainStamp({ perk }: { perk: Perk }) {
  const { address, chainId } = useAccount();
  const client = usePublicClient({ chainId: base.id });
  const { switchChainAsync } = useSwitchChain();
  const { writeContractAsync } = useWriteContract();
  const [busy, setBusy] = useState<null | "preparing" | "wallet" | "confirming">(null);
  const [hash, setHash] = useState<`0x${string}` | null>(null);
  const [error, setError] = useState<string | null>(null);

  const enabled = Boolean(REGISTRY_ADDRESS && perk.onchainId && address);
  const claimed = useReadContract({
    address: REGISTRY_ADDRESS,
    abi: registryAbi,
    functionName: "claimedAt",
    args: enabled ? [BigInt(perk.onchainId!), address!] : undefined,
    chainId: base.id,
    query: { enabled },
  });

  // A perk only gets a stamp once it exists in the registry.
  const count = useReadContract({
    address: REGISTRY_ADDRESS,
    abi: registryAbi,
    functionName: "perkCount",
    chainId: base.id,
    query: { enabled, staleTime: 60_000 },
  });
  const registered = count.data !== undefined && BigInt(perk.onchainId ?? 0) <= count.data;

  if (!enabled || !REGISTRY_ADDRESS || !registered) return null;
  const stamped = Boolean(hash) || (claimed.data ?? 0n) > 0n;

  async function stamp() {
    setError(null);
    try {
      setBusy("preparing");
      const res = await fetch(`/api/perks/${perk.slug}/attest`, { method: "POST" });
      if (!res.ok) throw new Error("attest");
      const a = (await res.json()) as Attestation;
      if (chainId !== base.id) await switchChainAsync({ chainId: base.id });
      setBusy("wallet");
      const tx = await writeContractAsync({
        address: REGISTRY_ADDRESS!,
        abi: registryAbi,
        functionName: "claim",
        args: [BigInt(a.perkId), BigInt(a.heldSince), BigInt(a.deadline), a.signature],
        chainId: base.id,
        dataSuffix: DATA_SUFFIX,
      });
      setBusy("confirming");
      const receipt = await client?.waitForTransactionReceipt({ hash: tx });
      // A mined transaction can still have reverted; only a success is a stamp.
      if (receipt && receipt.status !== "success") throw new Error("reverted");
      setHash(tx);
      void claimed.refetch();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      const known = Object.keys(reasons).find((k) => msg.includes(k));
      setError(
        known
          ? reasons[known]
          : /reject|denied|cancel/i.test(msg)
            ? "Cancelled in your wallet. Nothing was sent."
            : "The stamp didn't go through. Nothing was recorded.",
      );
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mt-4 rounded-card border border-line p-4">
      {stamped ? (
        <>
          <p className="flex items-center gap-2 text-sm font-medium">
            <BadgeCheck className="size-4 text-positive" /> Stamped on Base
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">
            Any contract can now see you as a member of this perk for as long as you hold the shares.
          </p>
          <a
            href={hash ? `https://basescan.org/tx/${hash}` : `https://basescan.org/address/${REGISTRY_ADDRESS}`}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-medium underline underline-offset-4"
          >
            {hash ? "View the transaction" : "View the registry"} <ExternalLink className="size-3.5" />
          </a>
        </>
      ) : (
        <>
          <p className="flex items-center gap-2 text-sm font-medium">
            <Link2 className="size-4 text-ink-3" /> Make it permanent
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">
            Optional. Record this claim on Base so other apps can recognise you as an owner. One transaction, a
            fraction of a cent in network fees.
          </p>
          <Button variant="outline" size="sm" className="mt-3" loading={busy !== null} onClick={() => void stamp()}>
            {busy === "preparing"
              ? "Preparing"
              : busy === "wallet"
                ? "Confirm in your wallet"
                : busy === "confirming"
                  ? "Waiting for Base"
                  : "Stamp it onchain"}
          </Button>
          {error ? <p className="mt-3 text-[13px] text-negative">{error}</p> : null}
        </>
      )}
    </div>
  );
}
