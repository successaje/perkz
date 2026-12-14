import { Attribution } from "ox/erc8021";
import { parseAbi } from "viem";
import type { Address } from "./types";

/** The deployed PerkzRegistry on Base. Onchain stamps are hidden until this is set. */
export const REGISTRY_ADDRESS = (process.env.NEXT_PUBLIC_PERKZ_REGISTRY_ADDRESS || undefined) as Address | undefined;

export const registryAbi = parseAbi([
  "function claim(uint256 perkId, uint256 heldSince, uint256 deadline, bytes signature)",
  "function perkCount() view returns (uint256)",
  "function createPerk(address token, uint128 minShares, uint32 minHoldSeconds, string metadataURI) returns (uint256 perkId)",
  "function getPerk(uint256 perkId) view returns ((address issuer, address token, uint128 minShares, uint32 minHoldSeconds, bool active, string metadataURI))",
  "event PerkCreated(uint256 indexed perkId, address indexed issuer, address indexed token, uint128 minShares, uint32 minHoldSeconds, string metadataURI)",
  "function setActive(uint256 perkId, bool active)",
  "event PerkStatusChanged(uint256 indexed perkId, bool active)",
  "function claimedAt(uint256 perkId, address account) view returns (uint64)",
  "function isMember(uint256 perkId, address account) view returns (bool)",
  "function isEligible(uint256 perkId, address account) view returns (bool)",
  "error AlreadyClaimed()",
  "error PerkInactive()",
  "error NotIssuer()",
  "error NotEnoughShares(uint256 held, uint256 required)",
  "error HeldTooBriefly(uint256 heldFor, uint256 required)",
  "error AttestationExpired()",
  "error InvalidAttestation()",
]);

/** EIP-712 shape of the holding-period attestation. Must match PerkzRegistry.TENURE_TYPEHASH. */
export const tenureTypes = {
  Tenure: [
    { name: "account", type: "address" },
    { name: "token", type: "address" },
    { name: "heldSince", type: "uint256" },
    { name: "deadline", type: "uint256" },
  ],
} as const;

export const tenureDomain = (chainId: number, verifyingContract: Address) =>
  ({ name: "PerkzRegistry", version: "1", chainId, verifyingContract }) as const;

/**
 * ERC-8021 suffix carrying Perkz's Builder Code, appended to every claim so
 * the activity is attributed to the app. Undefined until a code is configured.
 */
export const DATA_SUFFIX = process.env.NEXT_PUBLIC_BUILDER_CODE
  ? Attribution.toDataSuffix({ codes: [process.env.NEXT_PUBLIC_BUILDER_CODE] })
  : undefined;

/** A perk's rule in the units the contract stores: share-equivalents in token decimals, and seconds. */
export function onchainRule(minShares: number, minHoldDays: number, decimals: number) {
  return {
    minShares: BigInt(Math.round(minShares * 10 ** decimals)),
    minHoldSeconds: Math.round(minHoldDays * 86400),
  };
}

interface OnchainPerk {
  issuer: Address;
  token: Address;
  minShares: bigint;
  minHoldSeconds: number;
  active: boolean;
}

/**
 * Checks that an onchain perk really is the one a Studio perk claims to be:
 * created by that issuer, for that stock, with the same rule. Without this,
 * anyone could point their perk at someone else's onchain id.
 */
export async function matchesOnchainPerk(
  read: (onchainId: bigint) => Promise<OnchainPerk>,
  onchainId: number,
  expected: { issuer: string; token: string; minShares: number; minHoldDays: number; decimals: number },
): Promise<{ ok: true } | { ok: false; reason: string }> {
  let perk: OnchainPerk;
  try {
    perk = await read(BigInt(onchainId));
  } catch {
    return { ok: false, reason: "no_such_onchain_perk" };
  }
  const rule = onchainRule(expected.minShares, expected.minHoldDays, expected.decimals);
  if (perk.issuer.toLowerCase() !== expected.issuer.toLowerCase()) return { ok: false, reason: "issuer_mismatch" };
  if (perk.token.toLowerCase() !== expected.token.toLowerCase()) return { ok: false, reason: "stock_mismatch" };
  if (perk.minShares !== rule.minShares || Number(perk.minHoldSeconds) !== rule.minHoldSeconds) {
    return { ok: false, reason: "rule_mismatch" };
  }
  return { ok: true };
}

/**
 * What the registry should say for a perk in a given Studio status. Only a live
 * perk is claimable onchain; paused and ended both switch it off there.
 */
export const onchainActiveFor = (status: "draft" | "live" | "paused" | "ended") => status === "live";
