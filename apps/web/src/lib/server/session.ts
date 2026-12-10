import "server-only";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { EncryptJWT, jwtDecrypt } from "jose";
import type { Address } from "@/lib/types";
import { serverSecret } from "./secrets";

const COOKIE = "perks_session";
const NONCE_COOKIE = "perks_nonce";
const WEEK = 60 * 60 * 24 * 7;

const key = () => createHash("sha256").update(serverSecret()).digest();

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export async function setNonce(nonce: string) {
  (await cookies()).set(NONCE_COOKIE, nonce, { ...cookieOptions, maxAge: 600 });
}

export async function takeNonce() {
  const jar = await cookies();
  const nonce = jar.get(NONCE_COOKIE)?.value;
  jar.delete(NONCE_COOKIE);
  return nonce;
}

export async function createSession(address: Address) {
  const token = await new EncryptJWT({ address })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt()
    .setExpirationTime(`${WEEK}s`)
    .encrypt(key());
  (await cookies()).set(COOKIE, token, { ...cookieOptions, maxAge: WEEK });
}

export async function getSession(): Promise<{ address: Address } | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtDecrypt(token, key());
    return { address: payload.address as Address };
  } catch {
    return null;
  }
}

export async function clearSession() {
  (await cookies()).delete(COOKIE);
}
