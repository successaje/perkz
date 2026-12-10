"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/cn";
import { ConnectButton } from "./connect-button";
import { ThemeToggle } from "./theme-toggle";

const nav = [
  { href: "/perks", label: "Perks" },
  { href: "/pass", label: "My pass" },
  { href: "/studio", label: "For issuers" },
  { href: "/developers", label: "Developers" },
];

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,border-color] duration-200 ease-perks",
        scrolled ? "border-line bg-bg/80 backdrop-blur-xl" : "border-transparent bg-bg",
      )}
    >
      <div className="container-page flex h-16 items-center gap-6">
        <Link href="/" aria-label="Perkz home" className="rounded-md">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {nav.map((n) => {
            const active = pathname === n.href || pathname.startsWith(`${n.href}/`);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "rounded-full px-3 py-1.5 text-sm transition-colors duration-150",
                  active ? "bg-surface-2 text-ink" : "text-ink-2 hover:text-ink",
                )}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          <ConnectButton />
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger
              aria-label="Open menu"
              className="ml-0.5 flex size-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-2 md:hidden"
            >
              <Menu className="size-5" />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Content className="fixed inset-0 z-50 flex flex-col bg-bg p-5 outline-none data-[state=open]:animate-[fade-up_200ms_var(--ease-perks)] md:hidden">
                <div className="flex h-11 items-center justify-between">
                  <Logo />
                  <Dialog.Close aria-label="Close menu" className="flex size-10 items-center justify-center rounded-full hover:bg-surface-2">
                    <X className="size-5" />
                  </Dialog.Close>
                </div>
                <Dialog.Title className="sr-only">Menu</Dialog.Title>
                <nav className="mt-10 flex flex-col" aria-label="Mobile">
                  {nav.map((n) => (
                    <Link key={n.href} href={n.href} className="display border-b border-line py-5 text-[32px]">
                      {n.label}
                    </Link>
                  ))}
                </nav>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
