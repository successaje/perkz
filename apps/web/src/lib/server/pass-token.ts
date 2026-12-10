import "server-only";
import { exportJWK, generateKeyPair, importJWK, jwtVerify, SignJWT, type JWK } from "jose";

const ISSUER = "perkz";
const TTL_SECONDS = 15 * 60;

type KeyLike = Awaited<ReturnType<typeof generateKeyPair>>["privateKey"];

declare global {
  var __perksSigningKeys: Promise<{ privateKey: KeyLike; publicJwk: JWK }> | undefined;
}

async function loadKeys() {
  if (process.env.PASS_SIGNING_JWK) {
    const jwk = JSON.parse(process.env.PASS_SIGNING_JWK) as JWK;
    const privateKey = (await importJWK(jwk, "EdDSA")) as KeyLike;
    const { d: _d, ...publicJwk } = jwk;
    void _d;
    return { privateKey, publicJwk };
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("PASS_SIGNING_JWK is required in production");
  }
  const { privateKey, publicKey } = await generateKeyPair("EdDSA", { extractable: true });
  return { privateKey, publicJwk: await exportJWK(publicKey) };
}

function keys() {
  globalThis.__perksSigningKeys ??= loadKeys();
  return globalThis.__perksSigningKeys;
}

export interface PassClaims {
  perk: string;
  issuer: string;
  holder: string;
  symbol: string;
  shares: string;
  heldDays: number | null;
}

/** A short-lived credential an issuer can check without ever seeing a wallet. */
export async function signPassToken(claims: PassClaims) {
  const { privateKey } = await keys();
  const expiresAt = Math.floor(Date.now() / 1000) + TTL_SECONDS;
  const token = await new SignJWT({ ...claims })
    .setProtectedHeader({ alg: "EdDSA", kid: "perkz-1", typ: "perkz-pass+jwt" })
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(privateKey);
  return { token, expiresAt };
}

export async function verifyPassToken(token: string) {
  const { publicJwk } = await keys();
  const key = await importJWK(publicJwk, "EdDSA");
  const { payload } = await jwtVerify(token, key, { issuer: ISSUER });
  return payload as unknown as PassClaims & { exp: number; iat: number };
}

export async function jwks() {
  const { publicJwk } = await keys();
  return { keys: [{ ...publicJwk, kid: "perkz-1", use: "sig", alg: "EdDSA" }] };
}
