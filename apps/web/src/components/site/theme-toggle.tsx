"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="relative inline-flex size-9 items-center justify-center rounded-full text-ink-2 transition-colors duration-150 hover:bg-surface-2 hover:text-ink"
    >
      <Sun className={`absolute size-[18px] transition-all duration-200 ease-perks ${dark ? "scale-50 rotate-90 opacity-0" : "scale-100 opacity-100"}`} />
      <Moon className={`absolute size-[18px] transition-all duration-200 ease-perks ${dark ? "scale-100 opacity-100" : "scale-50 -rotate-90 opacity-0"}`} />
    </button>
  );
}
