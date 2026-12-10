import { sinceAtLeast } from "./floors";
import type { Eligibility, Holding, Perk } from "./types";

/**
 * When the holder's current unbroken stretch at or above `minShares` began.
 * With no minimum given, when they last started holding anything at all.
 */
export function heldSinceFor(holding: Holding | undefined, minShares = 0): number | undefined {
  if (!holding || holding.tenure !== "known" || !holding.heldSince) return undefined;
  if (minShares <= 0) return holding.heldSince;
  if (holding.shares < minShares) return undefined;
  // Histories without floors (the sample pass) hold one unchanging position.
  return holding.floors ? sinceAtLeast(holding.floors, minShares) : holding.heldSince;
}

export function heldDaysOf(holding: Holding | undefined, now = Date.now(), minShares = 0): number | null {
  if (!holding || holding.tenure !== "known" || !holding.heldSince) return null;
  const since = heldSinceFor(holding, minShares);
  return since ? Math.max(0, Math.floor((now / 1000 - since) / 86400)) : 0;
}

export function evaluate(perk: Pick<Perk, "minShares" | "minHoldDays">, holding?: Holding): Eligibility {
  const shares = holding?.shares ?? 0;
  // Measured against this perk's own minimum, not against "holds anything".
  const heldDays = heldDaysOf(holding, Date.now(), perk.minShares);
  const sharesOk = shares >= perk.minShares;
  const daysOk = perk.minHoldDays === 0 ? true : heldDays === null ? null : heldDays >= perk.minHoldDays;
  const missingShares = Math.max(0, perk.minShares - shares);
  const missingDays = heldDays === null ? null : Math.max(0, perk.minHoldDays - heldDays);

  const shareProgress = perk.minShares === 0 ? 1 : Math.min(1, shares / perk.minShares);
  const dayProgress = perk.minHoldDays === 0 ? 1 : heldDays === null ? 0 : Math.min(1, heldDays / perk.minHoldDays);

  let state: Eligibility["state"] = "locked";
  if (sharesOk && daysOk === true) state = "unlocked";
  else if (sharesOk && daysOk === null) state = "unknown";

  return {
    state,
    holds: shares > 0,
    sharesOk,
    daysOk,
    shares,
    heldDays,
    missingShares,
    missingDays,
    progress: (shareProgress + dayProgress) / 2,
  };
}

/** Coarse share ranges, so a pass token never reveals an exact position. */
export function sharesBucket(shares: number) {
  if (shares >= 1000) return "1000+";
  if (shares >= 100) return "100+";
  if (shares >= 10) return "10+";
  if (shares >= 1) return "1+";
  if (shares >= 0.1) return "0.1+";
  return "<0.1";
}
