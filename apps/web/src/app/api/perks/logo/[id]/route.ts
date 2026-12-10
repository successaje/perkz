import { getLogo } from "@/lib/server/store";

/** Serves an issuer's logo. Only raster images are ever stored, and the response is locked down accordingly. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const logo = await getLogo((await params).id).catch(() => undefined);
  const match = logo?.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(match[2], "base64"), {
    headers: {
      "content-type": match[1],
      "cache-control": "public, max-age=3600, stale-while-revalidate=86400",
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'",
    },
  });
}
