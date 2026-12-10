"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { Dialog } from "radix-ui";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, QrCode, Sparkles, Wallet, X } from "lucide-react";
import { useConnect, useConnectors, type Connector } from "wagmi";
import { Spinner } from "@/components/ui/button";
import { usePass } from "@/hooks/use-pass";
import { cn } from "@/lib/cn";

const Ctx = createContext<{ open: () => void } | null>(null);

export function useWalletDialog() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useWalletDialog must be used inside WalletDialogProvider");
  return ctx;
}

function label(c: Connector) {
  if (c.id === "baseAccount") return "Base Account";
  if (c.id === "injected") return "Browser wallet";
  return c.name;
}

function hint(c: Connector) {
  if (c.id === "baseAccount") return "Passkey sign-in, no extension";
  if (c.id === "walletConnect") return "Scan a QR code with your phone";
  if (c.id === "injected") return "Use the wallet in this browser";
  return "Browser extension";
}

function Glyph({ c }: { c: Connector }) {
  const box = "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl";
  if (c.icon) {
    return (
      <span className={cn(box, "bg-surface-2")}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={c.icon} alt="" width={40} height={40} className="size-full object-contain" />
      </span>
    );
  }
  if (c.id === "baseAccount") {
    return (
      <span className={cn(box, "bg-base-blue")}>
        <span className="size-[18px] rounded-[4px] bg-white" />
      </span>
    );
  }
  return (
    <span className={cn(box, "bg-surface-2 text-ink-2")}>
      {c.id === "walletConnect" ? <QrCode className="size-5" /> : <Wallet className="size-5" />}
    </span>
  );
}

const ease = [0.4, 0, 0.2, 1] as const;

export function WalletDialogProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const connectors = useConnectors();
  const { connect, isPending, variables, error, reset } = useConnect();
  const { startDemo } = usePass();

  const list = useMemo(() => {
    const named = connectors.filter((c) => c.type === "injected" && c.id !== "injected");
    const base = connectors.filter((c) => c.id === "baseAccount");
    const wc = connectors.filter((c) => c.id === "walletConnect");
    // The generic "browser wallet" row only appears when no named wallet was detected.
    const generic = named.length === 0 ? connectors.filter((c) => c.id === "injected") : [];
    return [...base, ...named, ...generic, ...wc];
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
        <AnimatePresence>
          {isOpen ? (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild forceMount>
                <motion.div
                  className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16, ease }}
                />
              </Dialog.Overlay>

              {/* A flex wrapper does the positioning, so the panel itself only ever animates. */}
              <div className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
                <Dialog.Content asChild forceMount>
                  <motion.div
                    className={cn(
                      "pointer-events-auto flex max-h-[min(640px,calc(100dvh-24px))] w-full flex-col overflow-hidden bg-surface shadow-float outline-none",
                      "rounded-t-[28px] sm:max-w-[380px] sm:rounded-[28px] sm:border sm:border-line",
                    )}
                    initial={{ opacity: 0, y: 24, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 16, scale: 0.98 }}
                    transition={{ duration: 0.2, ease }}
                  >
                    <span className="mx-auto mt-2.5 h-1 w-9 shrink-0 rounded-full bg-line-strong sm:hidden" aria-hidden />

                    <div className="flex items-center justify-between px-5 pb-1 pt-4 sm:pt-5">
                      <Dialog.Title className="title text-[19px]">Connect a wallet</Dialog.Title>
                      <Dialog.Close
                        aria-label="Close"
                        className="-mr-1.5 flex size-8 items-center justify-center rounded-full text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink"
                      >
                        <X className="size-4" />
                      </Dialog.Close>
                    </div>
                    <Dialog.Description className="px-5 text-[13px] leading-relaxed text-ink-2">
                      Read-only. Perkz can never move your shares.
                    </Dialog.Description>

                    <div className="mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain px-3">
                      <ul className="space-y-1">
                        {list.map((c, i) => {
                          const busy = isPending && variables?.connector === c;
                          const detected = c.type === "injected" && c.id !== "injected";
                          return (
                            <li key={c.uid}>
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() => connect({ connector: c }, { onSuccess: () => setOpen(false) })}
                                className="group flex w-full items-center gap-3 rounded-2xl p-2 text-left transition-colors duration-150 hover:bg-surface-2 disabled:opacity-60"
                              >
                                <Glyph c={c} />
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-[15px] font-medium">{label(c)}</span>
                                  <span className="block truncate text-xs text-ink-3">{hint(c)}</span>
                                </span>
                                {busy ? (
                                  <Spinner className="mr-1 text-ink-2" />
                                ) : i === 0 ? (
                                  <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-ink-2 group-hover:bg-bg">
                                    Recommended
                                  </span>
                                ) : detected ? (
                                  <span className="flex items-center gap-1.5 pr-1 text-[11px] text-ink-3">
                                    <span className="size-1.5 rounded-full bg-positive" /> Installed
                                  </span>
                                ) : (
                                  <ChevronRight className="mr-1 size-4 text-ink-3 transition-transform duration-150 group-hover:translate-x-0.5" />
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                      {error ? (
                        <p className="mx-2 mt-2 rounded-xl bg-negative/10 px-3 py-2 text-[13px] text-negative">
                          {/reject|denied|cancel/i.test(error.message)
                            ? "Connection cancelled."
                            : "Couldn't connect. Try again or pick another wallet."}
                        </p>
                      ) : null}
                    </div>

                    <div className="shrink-0 border-t border-line p-3">
                      <button
                        type="button"
                        onClick={() => {
                          startDemo();
                          setOpen(false);
                        }}
                        className="group flex w-full items-center gap-3 rounded-2xl p-2 text-left transition-colors duration-150 hover:bg-surface-2"
                      >
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-ink">
                          <Sparkles className="size-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[15px] font-medium">No shares yet? Try a sample pass</span>
                          <span className="block truncate text-xs text-ink-3">Explore everything without a wallet</span>
                        </span>
                        <ChevronRight className="mr-1 size-4 text-ink-3 transition-transform duration-150 group-hover:translate-x-0.5" />
                      </button>
                      <p className="px-2 pb-1 pt-2.5 text-[11px] leading-relaxed text-ink-3">
                        Tokenized stocks are available only in eligible jurisdictions outside the US. Perkz does not
                        sell or trade them.
                      </p>
                    </div>
                  </motion.div>
                </Dialog.Content>
              </div>
            </Dialog.Portal>
          ) : null}
        </AnimatePresence>
      </Dialog.Root>
    </Ctx.Provider>
  );
}
