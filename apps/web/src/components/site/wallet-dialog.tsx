"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { Dialog } from "radix-ui";
import { ArrowRight, Sparkles, Wallet, X } from "lucide-react";
import { useConnect, useConnectors, type Connector } from "wagmi";
import { Spinner } from "@/components/ui/button";
import { LogoMark } from "@/components/brand/logo";
import { usePass } from "@/hooks/use-pass";
import { cn } from "@/lib/cn";

const Ctx = createContext<{ open: () => void } | null>(null);

export function useWalletDialog() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useWalletDialog must be used inside WalletDialogProvider");
  return ctx;
}

const order = ["baseAccount", "walletConnect"];

function label(c: Connector) {
  if (c.id === "baseAccount") return "Base Account";
  if (c.id === "injected") return "Browser wallet";
  return c.name;
}

function hint(c: Connector) {
  if (c.id === "baseAccount") return "Passkey sign-in, no extension";
  if (c.id === "walletConnect") return "Scan with a mobile wallet";
  if (c.id === "injected") return "Whatever is installed here";
  return "Detected in this browser";
}

function Glyph({ c }: { c: Connector }) {
  if (c.icon) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={c.icon} alt="" className="size-9 rounded-[10px]" />;
  }
  if (c.id === "baseAccount") {
    return (
      <span className="flex size-9 items-center justify-center rounded-[10px] bg-base-blue">
        <span className="size-4 rounded-[3px] bg-white" />
      </span>
    );
  }
  return (
    <span className="flex size-9 items-center justify-center rounded-[10px] bg-surface-2 text-ink-2">
      <Wallet className="size-[18px]" />
    </span>
  );
}

export function WalletDialogProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const connectors = useConnectors();
  const { connect, isPending, variables, error, reset } = useConnect();
  const { startDemo } = usePass();

  const list = useMemo(() => {
    const discovered = connectors.filter((c) => c.type === "injected" && c.id !== "injected");
    const rest = connectors.filter((c) => !(c.type === "injected" && c.id !== "injected"));
    // Hide the generic "browser wallet" row when a named one was discovered.
    const cleaned = rest.filter((c) => c.id !== "injected" || discovered.length === 0);
    return [...cleaned, ...discovered].sort((a, b) => {
      const ia = order.indexOf(a.id);
      const ib = order.indexOf(b.id);
      if (a.id === "baseAccount") return -1;
      if (b.id === "baseAccount") return 1;
      return (ia === -1 ? 1 : ia + 2) - (ib === -1 ? 1 : ib + 2);
    });
  }, [connectors]);

  const open = useCallback(() => {
    reset();
    setOpen(true);
  }, [reset]);

  const value = useMemo(() => ({ open }), [open]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <Dialog.Root open={isOpen} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] data-[state=open]:animate-[fade-up_160ms_var(--ease-perks)]" />
          <Dialog.Content
            className={cn(
              "fixed z-50 w-full bg-surface shadow-float outline-none",
              "inset-x-0 bottom-0 rounded-t-hero p-5 pb-8",
              "sm:inset-auto sm:left-1/2 sm:top-1/2 sm:max-w-[400px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-hero sm:p-6",
              "data-[state=open]:animate-fade-up",
            )}
          >
            <div className="flex items-start justify-between">
              <LogoMark className="size-9 text-ink" />
              <Dialog.Close
                aria-label="Close"
                className="-mr-1 -mt-1 flex size-8 items-center justify-center rounded-full text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink"
              >
                <X className="size-4" />
              </Dialog.Close>
            </div>
            <Dialog.Title className="title mt-5 text-[22px]">Connect to see your pass</Dialog.Title>
            <Dialog.Description className="mt-1.5 text-sm leading-relaxed text-ink-2">
              Perkz only reads your balances. It can never move your shares.
            </Dialog.Description>

            <div className="mt-5 flex flex-col gap-2">
              {list.map((c) => {
                const busy = isPending && variables?.connector === c;
                return (
                  <button
                    key={c.uid}
                    type="button"
                    disabled={isPending}
                    onClick={() => connect({ connector: c }, { onSuccess: () => setOpen(false) })}
                    className="group flex items-center gap-3 rounded-card border border-line p-3 text-left transition-colors duration-150 hover:border-line-strong hover:bg-surface-2 disabled:opacity-60"
                  >
                    <Glyph c={c} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-medium">{label(c)}</span>
                      <span className="block truncate text-[13px] text-ink-3">{hint(c)}</span>
                    </span>
                    {busy ? (
                      <Spinner className="text-ink-2" />
                    ) : (
                      <ArrowRight className="size-4 -translate-x-1 text-ink-3 opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100" />
                    )}
                  </button>
                );
              })}
            </div>

            {error ? (
              <p className="mt-3 rounded-control bg-negative/10 px-3 py-2 text-[13px] text-negative">
                {error.message.split("\n")[0]}
              </p>
            ) : null}

            <div className="my-5 flex items-center gap-3 text-ink-3">
              <span className="h-px flex-1 bg-line" />
              <span className="eyebrow">or</span>
              <span className="h-px flex-1 bg-line" />
            </div>

            <button
              type="button"
              onClick={() => {
                startDemo();
                setOpen(false);
              }}
              className="flex w-full items-center gap-3 rounded-card bg-accent p-3 text-left text-accent-ink transition-[filter] duration-150 hover:brightness-95"
            >
              <span className="flex size-9 items-center justify-center rounded-[10px] bg-accent-ink/10">
                <Sparkles className="size-[18px]" />
              </span>
              <span className="flex-1">
                <span className="block text-[15px] font-medium">Try a sample pass</span>
                <span className="block text-[13px] opacity-70">Walk the product without owning shares</span>
              </span>
            </button>

            <p className="mt-5 text-xs leading-relaxed text-ink-3">
              Tokenized stocks are available only in eligible jurisdictions outside the US. Perkz does not sell or
              trade them.
            </p>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </Ctx.Provider>
  );
}
