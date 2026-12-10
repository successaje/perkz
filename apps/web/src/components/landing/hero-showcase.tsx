"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Stamp } from "@/components/brand/stamp";
import { PassCard } from "@/components/perks/pass-card";
import { Ticket } from "@/components/perks/ticket";
import { evaluate } from "@/lib/eligibility";
import type { Holding, Perk, Stock } from "@/lib/types";

const script = [
  { symbol: "TSLAc", shares: 1.5, days: 41 },
  { symbol: "NVDAc", shares: 3.2, days: 96 },
  { symbol: "AAPLc", shares: 2, days: 124 },
  { symbol: "MSFTc", shares: 1, days: 9 },
];

const ease = [0.4, 0, 0.2, 1] as const;

export function HeroShowcase({ stocks, perks }: { stocks: Stock[]; perks: Perk[] }) {
  const frames = script.flatMap((s) => {
    const stock = stocks.find((x) => x.symbol === s.symbol);
    const perk = perks.find((p) => p.symbol === s.symbol);
    return stock && perk ? [{ ...s, stock, perk }] : [];
  });
  const [i, setI] = useState(0);

  useEffect(() => {
    if (frames.length < 2) return;
    const id = setInterval(() => setI((x) => (x + 1) % frames.length), 4200);
    return () => clearInterval(id);
  }, [frames.length]);

  if (frames.length === 0) return null;
  const f = frames[i];
  const holding: Holding = { stock: f.stock, raw: "0", shares: f.shares, tenure: "known" };

  return (
    <div className="relative mx-auto w-full max-w-[520px] pb-8 pt-4 sm:pb-28 lg:[@media(max-height:840px)]:max-w-[440px] lg:[@media(max-height:700px)]:max-w-[380px]">
      {/* A second card underneath gives the stack depth. */}
      <div
        aria-hidden
        className="absolute inset-x-6 top-0 aspect-[1.586/1] -rotate-[5deg] rounded-hero border border-line bg-surface-2"
      />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={f.symbol}
          initial={{ opacity: 0, y: 14, rotate: 1.5 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.36, ease }}
          className="relative"
        >
          <PassCard
            stock={f.stock}
            shares={f.shares}
            heldDays={f.days}
            serial={`${f.stock.ticker}-${String(1000 + f.days * 7).slice(-4)}`}
            unlocked={1}
          />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 -mt-10 ml-0 mr-5 sm:absolute sm:-bottom-1 sm:-left-8 sm:right-16 sm:mr-0 sm:mt-0">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={f.perk.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.36, ease, delay: 0.12 }}
          >
            <div className="relative">
              <Ticket
                perk={{ ...f.perk, sample: false }}
                stock={f.stock}
                eligibility={evaluate({ minShares: 0, minHoldDays: 0 }, holding)}
                className="shadow-float"
              />
              <motion.div
                initial={{ opacity: 0, scale: 1.7, rotate: -18 }}
                animate={{ opacity: 1, scale: 1, rotate: -8 }}
                transition={{ duration: 0.24, ease, delay: 0.75 }}
                className="absolute -bottom-7 right-1 sm:-right-5"
              >
                <Stamp animate={false} className="size-[84px] rotate-0 drop-shadow-md" />
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
