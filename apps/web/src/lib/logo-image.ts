/**
 * Turns a picked image file into a small square logo, in the browser, before
 * anything is uploaded: centre-cropped, 192px, WebP where the browser can
 * encode it and JPEG otherwise.
 */
const SIZE = 192;
const MAX_CHARS = 130_000;
export const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];

export async function fileToLogo(file: File): Promise<string> {
  if (!LOGO_TYPES.includes(file.type)) throw new Error("Use a PNG, JPEG or WebP image.");
  if (file.size > 8 * 1024 * 1024) throw new Error("That image is over 8 MB. Pick a smaller one.");

  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error("That file couldn't be read as an image.");

  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser can't process images.");

  // White behind transparent logos, so they read on both themes.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, SIZE, SIZE);
  const side = Math.min(bitmap.width, bitmap.height);
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  bitmap.close();

  for (const [type, quality] of [["image/webp", 0.86], ["image/jpeg", 0.86], ["image/jpeg", 0.7]] as const) {
    const url = canvas.toDataURL(type, quality);
    // Browsers that can't encode WebP silently return PNG; skip that and fall through to JPEG.
    if (url.startsWith(`data:${type};`) && url.length <= MAX_CHARS) return url;
  }
  throw new Error("That image is too detailed to shrink. Try a simpler one.");
}
