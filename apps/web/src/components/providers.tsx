"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { WagmiProvider } from "wagmi";
import { wagmiConfig } from "@/lib/wagmi";
import { PassProvider } from "@/hooks/use-pass";
import { WalletDialogProvider } from "@/components/site/wallet-dialog";
import { WalletRestoreProvider } from "@/components/site/wallet-restore";
import { Toaster } from "@/components/ui/toast";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 30_000, refetchOnWindowFocus: false, retry: 1 } },
      }),
  );
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <WagmiProvider config={wagmiConfig}>
        <QueryClientProvider client={queryClient}>
          <WalletRestoreProvider>
            <PassProvider>
              <WalletDialogProvider>
                {children}
                <Toaster />
              </WalletDialogProvider>
            </PassProvider>
          </WalletRestoreProvider>
        </QueryClientProvider>
      </WagmiProvider>
    </ThemeProvider>
  );
}
