import type { Holding, Stock } from "@/lib/types";

export const DEMO_ADDRESS = "0x5a3791e0000000000000000000000000000c0de5" as const;

const positions: Array<{ symbol: string; shares: number; days: number }> = [
  { symbol: "NVDAc", shares: 3.2, days: 96 },
  { symbol: "TSLAc", shares: 1.5, days: 41 },
  { symbol: "AAPLc", shares: 2, days: 62 },
  { symbol: "MSFTc", shares: 0.04, days: 12 },
  { symbol: "SPCXc", shares: 0.5, days: 5 },
];

/** A sample pass, so anyone can walk the product without owning shares. */
export function demoHoldings(stocks: Stock[], now = Date.now()): Holding[] {
  return positions.flatMap(({ symbol, shares, days }) => {
    const stock = stocks.find((s) => s.symbol === symbol);
    if (!stock) return [];
    return [
      {
        stock,
        raw: String(Math.round((shares / stock.multiplier) * 10 ** stock.decimals)),
        shares,
        heldSince: Math.floor(now / 1000) - days * 86400,
        tenure: "known" as const,
      },
    ];
  });
}
