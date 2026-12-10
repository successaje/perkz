"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWalletDialog } from "@/components/site/wallet-dialog";
import { usePass } from "@/hooks/use-pass";

export function HeroCta({ inverted }: { inverted?: boolean }) {
  const { mode } = usePass();
  const { open } = useWalletDialog();
  const primary = inverted ? "accent" : "primary";
  return (
    <div className="flex flex-wrap items-center gap-3">
      {mode === "none" ? (
        <Button size="lg" variant={primary} onClick={open}>
          See your pass <ArrowRight className="size-4" />
        </Button>
      ) : (
        <Button size="lg" variant={primary} asChild>
          <Link href="/pass">
            Open your pass <ArrowRight className="size-4" />
          </Link>
        </Button>
      )}
      <Button
        size="lg"
        variant={inverted ? "ghost" : "secondary"}
        className={inverted ? "text-bg/70 hover:bg-bg/10 hover:text-bg" : undefined}
        asChild
      >
        <Link href="/perks">Browse perks</Link>
      </Button>
    </div>
  );
}
