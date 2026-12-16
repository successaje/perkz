import { ImageResponse } from "next/og";
import { AgentsCard, OG_SIZE, ogFonts } from "@/lib/server/og";

export const alt = "Perkz for AI agents. Your agent drafts it. You approve it.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(<AgentsCard />, { ...size, fonts: await ogFonts() });
}
