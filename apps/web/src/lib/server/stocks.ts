import "server-only";
import type { Address, Stock } from "@/lib/types";

const API = "https://api.coinbase.com/v1/tokenized-stocks";

interface ApiToken {
  contract_address: string;
  symbol: string;
  name: string;
  decimals: number;
  multiplier?: number;
  icon_url?: string;
  total_supply?: number;
  nav_price?: number;
  paused_features?: number[];
}

/** The ten listed on base.org/stocks, shown first everywhere. */
export const FEATURED = ["NVDAc", "TSLAc", "AAPLc", "METAc", "GOOGLc", "AMZNc", "MSFTc", "MSTRc", "SPCXc", "SNDKc"];

function clean(name: string) {
  return name
    .replace(/\s*\(Coinbase Tokenized Stock\)\s*/i, "")
    .replace(/,?\s+(Inc\.?|Corp\.?|Corporation|Incorporated|Ltd\.?|plc|Holdings|Company|Co\.)$/i, "")
    .replace(/,?\s+(Class [A-C]|Common Stock)$/i, "")
    .trim();
}

/** Every Coinbase tokenized stock with supply, from the public keyless API. */
export async function getStocks(): Promise<Stock[]> {
  const out: Stock[] = [];
  let pageToken: string | undefined;
  for (let page = 0; page < 6; page++) {
    const url = new URL(API);
    url.searchParams.set("page_size", "500");
    url.searchParams.set("include_zero_supply", "false");
    if (pageToken) url.searchParams.set("page_token", pageToken);
    const res = await fetch(url, { next: { revalidate: 900 } });
    if (!res.ok) throw new Error(`Tokenized stocks API responded ${res.status}`);
    const json = (await res.json()) as { tokens?: ApiToken[]; next_page_token?: string };
    for (const t of json.tokens ?? []) {
      out.push({
        address: t.contract_address as Address,
        symbol: t.symbol,
        ticker: t.symbol.replace(/c$/, ""),
        name: clean(t.name),
        decimals: t.decimals,
        multiplier: t.multiplier ?? 1,
        iconUrl: t.icon_url,
        navPrice: t.nav_price,
        totalSupply: t.total_supply,
        paused: t.paused_features ?? [],
      });
    }
    pageToken = json.next_page_token;
    if (!pageToken) break;
  }
  const rank = (s: Stock) => {
    const i = FEATURED.indexOf(s.symbol);
    return i === -1 ? FEATURED.length : i;
  };
  return out.sort(
    (a, b) =>
      rank(a) - rank(b) ||
      (b.totalSupply ?? 0) * (b.navPrice ?? 0) - (a.totalSupply ?? 0) * (a.navPrice ?? 0) ||
      a.symbol.localeCompare(b.symbol),
  );
}

export async function getStockBySymbol(symbol: string) {
  const stocks = await getStocks();
  return stocks.find((s) => s.symbol.toLowerCase() === symbol.toLowerCase());
}

export interface CorporateAction {
  id: string;
  symbol: string;
  description: string;
  status: "announced" | "applied";
  announcedAt: string;
}

export async function getCorporateActions(): Promise<CorporateAction[]> {
  const res = await fetch(`${API}/corporate-actions`, { next: { revalidate: 900 } });
  if (!res.ok) return [];
  const json = (await res.json()) as Record<string, unknown>;
  const list = (Object.values(json).find(Array.isArray) ?? []) as Array<Record<string, string>>;
  return list.map((a) => ({
    id: a.id,
    symbol: a.symbol,
    description: a.description,
    status: a.status?.endsWith("APPLIED") ? "applied" : "announced",
    announcedAt: a.announced_at,
  }));
}
