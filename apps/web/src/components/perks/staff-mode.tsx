"use client";

import { useEffect, useState } from "react";
import { Dialog } from "radix-ui";
import { QrCode, X } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Qr } from "@/components/ui/qr";
import type { Perk } from "@/lib/types";

function useCountdown(until: number) {
  const [left, setLeft] = useState(() => Math.max(0, until - Math.floor(Date.now() / 1000)));
  useEffect(() => {
    const id = setInterval(() => setLeft(Math.max(0, until - Math.floor(Date.now() / 1000))), 1000);
    return () => clearInterval(id);
  }, [until]);
  return left;
}

/**
 * Full-screen "show this to staff" view. The QR opens /scan on any phone
 * camera, where the proof is checked. The screen is kept awake while open.
 */
export function StaffMode({ perk, token, expiresAt }: { perk: Perk; token: string; expiresAt: number }) {
  const [open, setOpen] = useState(false);
  const left = useCountdown(expiresAt);
  const expired = left === 0;
  const url = typeof window === "undefined" ? "" : `${window.location.origin}/scan#t=${token}`;

  useEffect(() => {
    if (!open || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    navigator.wakeLock
      .request("screen")
      .then((l) => (lock = l))
      .catch(() => {});
    return () => void lock?.release().catch(() => {});
  }, [open]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button variant="outline" className="w-full">
          <QrCode className="size-4" /> Show to staff
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Content className="fixed inset-0 z-[60] flex flex-col items-center justify-between bg-accent p-6 text-accent-ink outline-none">
          <div className="flex w-full max-w-sm items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-medium">
              <LogoMark className="size-6" /> Perkz
            </span>
            <Dialog.Close aria-label="Close" className="flex size-10 items-center justify-center rounded-full bg-accent-ink/10">
              <X className="size-5" />
            </Dialog.Close>
          </div>

          <div className="flex w-full max-w-sm flex-col items-center text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] opacity-60 [font-stretch:80%]">
              {perk.issuer.name}
            </p>
            <Dialog.Title className="title mt-2 text-[26px]">{perk.title}</Dialog.Title>
            <div className={`mt-6 rounded-[28px] bg-white p-4 shadow-float transition-opacity ${expired ? "opacity-25" : ""}`}>
              {url ? <Qr value={url} size={264} /> : null}
            </div>
            <p className="display mt-6 text-[56px] tabular">
              {expired ? "Expired" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}
            </p>
            <Dialog.Description className="mt-1 text-sm opacity-70">
              {expired ? "Close this and redeem again for a fresh code." : "Staff: scan with any phone camera to check."}
            </Dialog.Description>
          </div>

          <p className="max-w-sm text-center text-xs leading-relaxed opacity-60">
            Proves a verified holding. Shares no wallet address and no balance.
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
