"use client";

import { usePathname } from "next/navigation";

/** The landing page ends with the full footer; every other page gets the compact one. */
export function SiteFooter({ full, compact }: { full: React.ReactNode; compact: React.ReactNode }) {
  return usePathname() === "/" ? full : compact;
}
