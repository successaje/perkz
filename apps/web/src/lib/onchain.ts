import { Attribution } from "ox/erc8021";
import { parseAbi } from "viem";
import type { Address } from "./types";

/** The deployed PerkzRegistry on Base. Onchain stamps are hidden until this is set. */
export const REGISTRY_ADDRESS = (process.env.NEXT_PUBLIC_PERKZ_REGISTRY_ADDRESS || undefined) as Address | undefined;

export const registryAbi = parseAbi([
  "function claim(uint256 perkId, uint256 heldSince, uint256 deadline, bytes signature)",
  "function perkCount() view returns (uint256)",
  "function claimedAt(uint256 perkId, address account) view returns (uint64)",
  "function isMember(uint256 perkId, address account) view returns (bool)",
  "function isEligible(uint256 perkId, address account) view returns (bool)",
  "error AlreadyClaimed()",
  "error PerkInactive()",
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
