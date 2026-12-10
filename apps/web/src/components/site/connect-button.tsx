"use client";

import Link from "next/link";
import { DropdownMenu } from "radix-ui";
import { Copy, ExternalLink, LogOut, Sparkles, Store, Ticket } from "lucide-react";
import { useAccount, useDisconnect } from "wagmi";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useBasename } from "@/hooks/use-basename";
import { usePass } from "@/hooks/use-pass";
import { useSession } from "@/hooks/use-session";
import { shortAddress } from "@/lib/format";
import { useWalletDialog } from "./wallet-dialog";
import { useWalletRestore } from "./wallet-restore";

function Avatar({ seed }: { seed: string }) {
  const n = parseInt(seed.slice(2, 8), 16) || 0;
  const a = n % 360;
  return (
    <span
      className="size-5 rounded-full ring-1 ring-line"
      style={{ background: `conic-gradient(from ${a}deg, var(--accent), var(--ink) 55%, var(--accent))` }}
      aria-hidden
    />
  );
}

const item =
  "flex cursor-pointer select-none items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-sm text-ink outline-none transition-colors data-[highlighted]:bg-surface-2";

export function ConnectButton({ size = "md" }: { size?: "sm" | "md" }) {
  const { open } = useWalletDialog();
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const { mode, stopDemo, restoring } = usePass();
  const { forget } = useWalletRestore();
  const { signOut } = useSession();
  const basename = useBasename(mode === "wallet" ? address : undefined);

  if (restoring) {
    return (
      <span
        className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-surface px-2 text-sm text-ink-3 sm:pr-3.5"
        role="status"
      >
        <span className="size-5 animate-pulse rounded-full bg-surface-2" />
        <span className="hidden sm:inline">Reconnecting…</span>
      </span>
    );
  }

  if (mode === "none") {
    return (
      <Button size={size} onClick={open}>
        Connect
      </Button>
    );
  }

  const demo = mode === "demo";
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface px-2 text-sm font-medium sm:pr-3.5 transition-colors duration-150 hover:border-line-strong data-[state=open]:border-line-strong"
        >
          {demo ? (
            <span className="flex size-6 items-center justify-center rounded-full bg-accent text-accent-ink">
              <Sparkles className="size-3.5" />
            </span>
          ) : (
            <Avatar seed={address ?? "0x0"} />
          )}
          <span className="hidden tabular sm:inline">{demo ? "Sample pass" : (basename ?? shortAddress(address ?? ""))}</span>
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 w-60 rounded-card border border-line bg-surface p-1.5 shadow-float data-[state=open]:animate-[fade-up_160ms_var(--ease-perks)]"
        >
          <div className="px-2.5 pb-2 pt-1.5">
            <p className="eyebrow">{demo ? "Viewing" : "Connected"}</p>
            <p className="mt-0.5 font-mono text-[13px] text-ink">
              {demo ? "Sample holder" : (basename ?? shortAddress(address ?? "", 10, 8))}
            </p>
          </div>
          <DropdownMenu.Separator className="my-1 h-px bg-line" />
          <DropdownMenu.Item asChild className={item}>
            <Link href="/pass">
              <Ticket className="size-4 text-ink-3" /> My pass
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild className={item}>
            <Link href="/studio">
              <Store className="size-4 text-ink-3" /> Studio
            </Link>
          </DropdownMenu.Item>
          {!demo && address ? (
            <>
              <DropdownMenu.Item
                className={item}
                onSelect={() => {
                  void navigator.clipboard.writeText(address);
                  toast("Address copied");
                }}
              >
                <Copy className="size-4 text-ink-3" /> Copy address
              </DropdownMenu.Item>
              <DropdownMenu.Item asChild className={item}>
                <a href={`https://basescan.org/address/${address}`} target="_blank" rel="noreferrer">
                  <ExternalLink className="size-4 text-ink-3" /> View on Basescan
                </a>
              </DropdownMenu.Item>
            </>
          ) : null}
          <DropdownMenu.Separator className="my-1 h-px bg-line" />
          {demo ? (
            <>
              <DropdownMenu.Item className={item} onSelect={open}>
                <ExternalLink className="size-4 text-ink-3" /> Connect a real wallet
              </DropdownMenu.Item>
              <DropdownMenu.Item className={item} onSelect={stopDemo}>
                <LogOut className="size-4 text-ink-3" /> Leave sample pass
              </DropdownMenu.Item>
            </>
          ) : (
            <DropdownMenu.Item
              className={item}
              onSelect={() => {
                forget();
                if (isConnected) disconnect();
                void signOut();
              }}
            >
              <LogOut className="size-4 text-ink-3" /> Disconnect
            </DropdownMenu.Item>
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
