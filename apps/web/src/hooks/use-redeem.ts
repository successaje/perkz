"use client";

import { useCallback, useState } from "react";
import { usePass } from "@/hooks/use-pass";
import { useSession } from "@/hooks/use-session";
import type { Benefit, Perk } from "@/lib/types";

export interface RedeemResult {
  benefit: Benefit;
  passToken: string;
  expiresAt: number;
  redemption: { id: string; repeat: boolean };
  demo: boolean;
}

export type RedeemPhase = "idle" | "signing" | "verifying" | "done";

export const redeemSteps = [
  "Reading your balance on Base",
  "Checking how long you've held",
  "Issuing a private proof",
];

const messages: Record<string, string> = {
  not_eligible: "Your holding no longer meets this perk's rule.",
  tenure_unavailable: "We can't verify your holding period right now. Try again shortly.",
  sold_out: "Every one of these has been claimed.",
  not_signed_in: "Sign the message to prove this wallet is yours.",
};

/** Sign in if needed, verify the holding against the chain, and return the benefit and proof. */
export function useRedeem(perk: Pick<Perk, "slug">) {
  const pass = usePass();
  const session = useSession();
  const [phase, setPhase] = useState<RedeemPhase>("idle");
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<RedeemResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const redeem = useCallback(async () => {
    setError(null);
    try {
      if (pass.mode === "wallet" && !session.signedIn) {
        setPhase("signing");
        await session.signIn();
      }
      setPhase("verifying");
      setStep(0);
      const tick = setInterval(() => setStep((s) => Math.min(s + 1, redeemSteps.length - 1)), 520);
      const [res] = await Promise.all([
        fetch(`/api/perks/${perk.slug}/redeem`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ demo: pass.mode === "demo" }),
        }),
        new Promise((r) => setTimeout(r, 1700)),
      ]);
      clearInterval(tick);
      const json = (await res.json()) as RedeemResult & { error?: string };
      if (!res.ok) {
        setPhase("idle");
        setError(messages[json.error ?? ""] ?? "Something went wrong. Nothing was changed.");
        return null;
      }
      setResult(json);
      setPhase("done");
      return json;
    } catch (err) {
      setPhase("idle");
      const msg = err instanceof Error ? err.message : "";
      setError(
        /reject|denied|cancel/i.test(msg)
          ? "Signature cancelled. Nothing was changed."
          : "Something went wrong. Nothing was changed.",
      );
      return null;
    }
  }, [pass.mode, perk.slug, session]);

  return { phase, step, result, error, redeem };
}
