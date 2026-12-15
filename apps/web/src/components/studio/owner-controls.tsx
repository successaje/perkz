"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, CircleSlash, ImagePlus, Pause, Play, RefreshCw } from "lucide-react";
import { useAccount, usePublicClient, useReadContract, useSwitchChain, useWriteContract } from "wagmi";
import { base } from "wagmi/chains";
import { Spinner } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useSession } from "@/hooks/use-session";
import { cn } from "@/lib/cn";
import { fileToLogo, LOGO_TYPES } from "@/lib/logo-image";
import { DATA_SUFFIX, onchainActiveFor, REGISTRY_ADDRESS, registryAbi } from "@/lib/onchain";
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
  const { chainId } = useAccount();
  const client = usePublicClient({ chainId: base.id });
  const { switchChainAsync } = useSwitchChain();
  const { writeContractAsync } = useWriteContract();
  const [chainStep, setChainStep] = useState<null | "wallet" | "confirming">(null);
  const logoInput = useRef<HTMLInputElement>(null);

  async function pickLogo(file: File | undefined) {
    if (!file) return;
    try {
      const logo = await fileToLogo(file);
      const mine = window.confirm(
        "Use this image as the issuer's logo?\n\nOnly upload a logo you have the right to use. Never the logo of the company whose stock you are rewarding.",
      );
      if (mine) await change({ logo }, perk.issuer.logoUrl ? "Logo replaced" : "Logo added");
    } catch (err) {
      toast(err instanceof Error ? err.message : "That image couldn't be used", "error");
    }
  }

  // A perk that was put onchain has a second switch, in the registry. Read it
  // so the two can be kept in step, and so a mismatch is visible to the owner.
  const registered = Boolean(REGISTRY_ADDRESS && perk.onchainId);
  const onchain = useReadContract({
    address: REGISTRY_ADDRESS,
    abi: registryAbi,
    functionName: "getPerk",
    args: [BigInt(perk.onchainId ?? 0)],
    chainId: base.id,
    query: { enabled: registered },
  });
  const chainActive = onchain.data?.active;
  const outOfStep = registered && chainActive !== undefined && chainActive !== onchainActiveFor(perk.status);

  /**
   * Makes the registry agree with a Studio status. Sends nothing when it
   * already does. Throws if the wallet refuses or the transaction fails, so
   * the caller never records a change the chain did not accept.
   */
  async function syncOnchain(status: Perk["status"]) {
    if (!registered || !client) return;
    const want = onchainActiveFor(status);
    const now = await client.readContract({
      address: REGISTRY_ADDRESS!,
      abi: registryAbi,
      functionName: "getPerk",
      args: [BigInt(perk.onchainId!)],
    });
    if (now.active === want) return;
    try {
      if (chainId !== base.id) await switchChainAsync({ chainId: base.id });
      setChainStep("wallet");
      const hash = await writeContractAsync({
        address: REGISTRY_ADDRESS!,
        abi: registryAbi,
        functionName: "setActive",
        args: [BigInt(perk.onchainId!), want],
        chainId: base.id,
        dataSuffix: DATA_SUFFIX,
      });
      setChainStep("confirming");
      const receipt = await client.waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") throw new Error("onchain_reverted");
      void onchain.refetch();
    } finally {
      setChainStep(null);
    }
  }

  async function change(patch: { status?: Perk["status"]; supply?: number | null; removeLogo?: true; logo?: string; summary?: string }, done: string) {
    try {
      // Changes need a signed-in session; ask for the signature only when it's missing.
      if (!session.signedIn) await session.signIn();
      // The chain goes first: if the wallet says no, the site must not claim otherwise.
      if (patch.status) await syncOnchain(patch.status);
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
      toast(
        /reject|denied|cancel/i.test(msg)
          ? "Cancelled in your wallet. Nothing changed."
          : /NotIssuer/.test(msg)
            ? "Only the wallet that put this perk onchain can change it there. Switch to that wallet."
            : /onchain_reverted|connector|not connected/i.test(msg)
              ? "Couldn't change it onchain, so nothing changed. Connect the wallet that published this perk and try again."
              : "Couldn't update the perk",
        "error",
      );
    }
  }

  const live = perk.status === "live";
  const waiting = chainStep === "wallet" ? "Confirm in wallet" : chainStep === "confirming" ? "Waiting for Base" : null;
  const onchainNote = registered ? " One transaction from your wallet switches it onchain too." : "";

  return (
    <span className={cn("flex flex-wrap items-center gap-1", className)}>
      <PutOnchain perk={perk} stock={stock} />
      {outOfStep ? (
        <button
          type="button"
          disabled={chainStep !== null}
          className={cn(action, "bg-warn/10 text-warn hover:bg-warn/15 hover:text-warn")}
          title={
            chainActive
              ? "This perk is switched off here but holders can still claim it onchain. One transaction switches it off there too."
              : "This perk is live here but switched off onchain, so holders cannot stamp it. One transaction switches it back on."
          }
          onClick={() =>
            void syncOnchain(perk.status)
              .then(() => toast("Onchain now matches"))
              .catch((err: unknown) => {
                const msg = err instanceof Error ? err.message : "";
                toast(
                  /reject|denied|cancel/i.test(msg)
                    ? "Cancelled in your wallet. Nothing changed."
                    : /NotIssuer/.test(msg)
                      ? "Only the wallet that put this perk onchain can change it there."
                      : "Couldn't change it onchain. Connect the wallet that published this perk and try again.",
                  "error",
                );
              })
          }
        >
          {chainStep ? <Spinner className="size-3.5" /> : <RefreshCw className="size-3.5" />}
          {waiting ?? (chainActive ? "Still claimable onchain · Fix" : "Off onchain · Fix")}
        </button>
      ) : null}
      {perk.status === "ended" ? null : (
        <button
          type="button"
          disabled={chainStep !== null}
          className={action}
          title={(live ? "Hide this perk and stop new redemptions." : "Make this perk available again.") + onchainNote}
          onClick={() => void change({ status: live ? "paused" : "live" }, live ? "Perk paused" : "Perk is live again")}
        >
          {chainStep && !outOfStep ? <Spinner className="size-3.5" /> : live ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
          {(!outOfStep && waiting) || (live ? "Pause" : "Resume")}
        </button>
      )}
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
      <input
        ref={logoInput}
        type="file"
        accept={LOGO_TYPES.join(",")}
        className="hidden"
        onChange={(e) => {
          void pickLogo(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        className={action}
        title="PNG, JPEG or WebP. It is cropped to a square."
        onClick={() => logoInput.current?.click()}
      >
        <ImagePlus className="size-3.5" /> {perk.issuer.logoUrl ? "Replace logo" : "Add logo"}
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
          if (window.confirm(`End "${perk.title}"? It disappears for everyone and can't be reopened.${registered ? " Your wallet will ask you to confirm one transaction to switch it off onchain." : ""}`)) {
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
