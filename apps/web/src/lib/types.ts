export type Address = `0x${string}`;

export interface Stock {
  address: Address;
  /** Token symbol, e.g. "TSLAc". */
  symbol: string;
  /** Underlying ticker, e.g. "TSLA". */
  ticker: string;
  name: string;
  decimals: number;
  /** Share-equivalents per raw token. Changes on splits and dividends. */
  multiplier: number;
  iconUrl?: string;
  navPrice?: number;
  totalSupply?: number;
  /** B20 pausable feature ordinals: 0 transfer, 1 mint, 2 burn, 3 seize. */
  paused: number[];
}

export type PerkKind = "discount" | "access" | "content" | "role" | "event" | "allowlist";

export type Benefit =
  | { type: "code"; code: string; url?: string }
  | { type: "link"; url: string; label: string }
  | { type: "note"; text: string };

export interface Issuer {
  id: string;
  name: string;
  tagline: string;
  url?: string;
  /** Path to the issuer's uploaded logo, when they added one. */
  logoUrl?: string;
}

export interface Perk {
  id: string;
  slug: string;
  issuer: Issuer;
  symbol: string;
  kind: PerkKind;
  title: string;
  summary: string;
  description: string;
  terms: string[];
  /** Large text on the ticket stub, e.g. "10%". */
  value: string;
  /** Small text under it, e.g. "off". */
  valueLabel: string;
  minShares: number;
  minHoldDays: number;
  supply?: number;
  claimed: number;
  endsAt?: string;
  status: "live" | "paused" | "ended" | "draft";
  /** Sample perks are illustrative and issued by fictional businesses. */
  sample: boolean;
  ownerAddress?: Address;
  /** Id of this perk in PerkzRegistry, when it has been put onchain. */
  onchainId?: number;
  createdAt: string;
}

export interface Holding {
  stock: Stock;
  /** Raw ERC-20 units, as a decimal string. */
  raw: string;
  /** Share-equivalents (raw × multiplier). */
  shares: number;
  /** Unix seconds of the first transfer in the current unbroken holding. */
  heldSince?: number;
  /**
   * Since when the balance has never been below each level, in shares, earliest
   * first. A perk's holding period is read from the floor at its own minimum.
   */
  floors?: Array<{ since: number; amount: number }>;
  tenure: "known" | "unavailable";
}

export interface Eligibility {
  state: "unlocked" | "locked" | "unknown";
  holds: boolean;
  sharesOk: boolean;
  daysOk: boolean | null;
  shares: number;
  /** Days the holder has stayed at or above this perk's minimum. Topping up restarts it. */
  heldDays: number | null;
  missingShares: number;
  missingDays: number | null;
  /** 0–1, how close the holder is to unlocking. */
  progress: number;
}

export interface Redemption {
  id: string;
  perkId: string;
  holderRef: string;
  sharesBucket: string;
  heldDays: number | null;
  createdAt: string;
}
