"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAccount } from "wagmi";
import { useWalletRestore } from "@/components/site/wallet-restore";
import { DEMO_ADDRESS, demoHoldings } from "@/data/demo";
import type { Address, Holding, Perk, Stock } from "@/lib/types";

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  return res.json() as Promise<T>;
}

export function useStocks() {
  return useQuery({
    queryKey: ["stocks"],
    queryFn: () => getJson<{ stocks: Stock[] }>("/api/stocks").then((r) => r.stocks),
    staleTime: 10 * 60_000,
  });
}

export function usePerks() {
  return useQuery({
    queryKey: ["perks"],
    queryFn: () => getJson<{ perks: Perk[] }>("/api/perks").then((r) => r.perks),
  });
}

interface PassContext {
  /** "none": nothing connected. "demo": sample pass. "wallet": a real wallet. */
  mode: "none" | "demo" | "wallet";
  address?: Address;
  holdings: Holding[];
  holdingFor: (symbol: string) => Holding | undefined;
  isLoading: boolean;
  /** A wallet was connected before this page load and is being reconnected. */
  restoring: boolean;
  isError: boolean;
  tenureAvailable: boolean;
  startDemo: () => void;
  stopDemo: () => void;
  refetch: () => void;
}

const Ctx = createContext<PassContext | null>(null);
const DEMO_KEY = "perkz:demo";

export function PassProvider({ children }: { children: React.ReactNode }) {
  const { address, isConnected } = useAccount();
  const [demo, setDemo] = useState(false);
  const stocks = useStocks();
  const { restoring } = useWalletRestore();

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDemo(sessionStorage.getItem(DEMO_KEY) === "1");
    } catch {}
  }, []);

  const startDemo = useCallback(() => {
    setDemo(true);
    try {
      sessionStorage.setItem(DEMO_KEY, "1");
    } catch {}
  }, []);
  const stopDemo = useCallback(() => {
    setDemo(false);
    try {
      sessionStorage.removeItem(DEMO_KEY);
    } catch {}
  }, []);

  const live = useQuery({
    queryKey: ["holdings", address],
    enabled: Boolean(isConnected && address),
    queryFn: () =>
      getJson<{ holdings: Holding[]; tenureAvailable: boolean }>(`/api/holdings?address=${address}`),
  });

  const value = useMemo<PassContext>(() => {
    const mode: PassContext["mode"] = isConnected && address ? "wallet" : demo ? "demo" : "none";
    const holdings =
      mode === "wallet" ? (live.data?.holdings ?? []) : mode === "demo" ? demoHoldings(stocks.data ?? []) : [];
    return {
      mode,
      address: mode === "wallet" ? address : mode === "demo" ? DEMO_ADDRESS : undefined,
      holdings,
      holdingFor: (symbol) => holdings.find((h) => h.stock.symbol === symbol),
      isLoading: mode === "wallet" ? live.isLoading : mode === "demo" ? stocks.isLoading : restoring,
      restoring: mode === "none" && restoring,
      isError: mode === "wallet" ? live.isError : false,
      tenureAvailable: mode === "wallet" ? (live.data?.tenureAvailable ?? true) : true,
      startDemo,
      stopDemo,
      refetch: () => void live.refetch(),
    };
  }, [isConnected, address, demo, live, stocks.data, stocks.isLoading, startDemo, stopDemo, restoring]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePass() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePass must be used inside PassProvider");
  return ctx;
}
