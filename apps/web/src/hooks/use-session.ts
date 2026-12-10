"use client";

import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createSiweMessage } from "viem/siwe";
import { useAccount, useSignMessage } from "wagmi";

/** Sign-In with Ethereum. One signature, no transaction, valid for a week. */
export function useSession() {
  const { address } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const qc = useQueryClient();

  const me = useQuery({
    queryKey: ["session"],
    queryFn: async () => ((await (await fetch("/api/auth/me")).json()) as { address: string | null }).address,
    staleTime: 60_000,
  });

  const signedIn = Boolean(address && me.data && me.data.toLowerCase() === address.toLowerCase());

  const signIn = useCallback(async () => {
    if (!address) throw new Error("No wallet connected");
    const { nonce } = (await (await fetch("/api/auth/nonce")).json()) as { nonce: string };
    const message = createSiweMessage({
      address,
      chainId: 8453,
      domain: window.location.host,
      nonce,
      uri: window.location.origin,
      version: "1",
      statement: "Prove you hold these shares. This signature is free and moves nothing.",
    });
    const signature = await signMessageAsync({ message });
    const res = await fetch("/api/auth/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message, signature }),
    });
    if (!res.ok) throw new Error("Signature could not be verified");
    await qc.invalidateQueries({ queryKey: ["session"] });
  }, [address, signMessageAsync, qc]);

  const signOut = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await qc.invalidateQueries({ queryKey: ["session"] });
  }, [qc]);

  return { signedIn, signIn, signOut, isLoading: me.isLoading };
}
