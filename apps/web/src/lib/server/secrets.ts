import "server-only";
import { createHmac, randomBytes } from "node:crypto";

declare global {
  var __perksDevSecret: string | undefined;
}

/**
 * One server secret drives sessions and holder pseudonyms. In development a
 * random one is generated per process, so sessions reset on restart.
 */
export function serverSecret(): string {
  if (process.env.PERKZ_SECRET) return process.env.PERKZ_SECRET;
  if (process.env.NODE_ENV === "production") {
    throw new Error("PERKZ_SECRET is required in production");
  }
  globalThis.__perksDevSecret ??= randomBytes(32).toString("hex");
  return globalThis.__perksDevSecret;
}

/**
 * The same wallet is the same reference for one issuer, and unlinkable between
 * issuers. Issuers never see the address.
 */
export function holderRef(address: string, issuerId: string) {
  return (
    "hld_" +
    createHmac("sha256", serverSecret())
      .update(`${address.toLowerCase()}|${issuerId}`)
      .digest("base64url")
      .slice(0, 22)
  );
}

/**
 * A code that belongs to one holder. The issuer's base code gets a short
 * suffix derived from the perk and the holder, so a code posted in a group
 * chat can be traced to whoever redeemed it and told apart from the others.
 */
export function personalCode(baseCode: string, perkId: string, ref: string) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const digest = createHmac("sha256", serverSecret()).update(`code|${perkId}|${ref}`).digest();
  let suffix = "";
  for (let i = 0; i < 5; i++) suffix += alphabet[digest[i] % alphabet.length];
  return `${baseCode}-${suffix}`;
}
