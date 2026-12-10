import { ImageResponse } from "next/og";
import { formatDays, formatShares } from "@/lib/format";
import { HomeCard, OG_SIZE, ogFonts, PerkCardImage } from "@/lib/server/og";
import { getPerk } from "@/lib/server/store";

export const alt = "A shareholder perk on Perkz";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const perk = await getPerk((await params).slug);
  const fonts = await ogFonts();
  if (!perk) return new ImageResponse(<HomeCard />, { ...size, fonts });
  const rule =
    `${formatShares(perk.minShares)}+ ${perk.minShares === 1 ? "share" : "shares"}` +
    (perk.minHoldDays > 0 ? ` · held ${formatDays(perk.minHoldDays)}` : "");
  return new ImageResponse(
    (
      <PerkCardImage
        issuer={perk.issuer.name}
        title={perk.title}
        value={perk.value}
        label={perk.valueLabel}
        ticker={perk.symbol.replace(/c$/, "")}
        rule={rule}
        sample={perk.sample}
      />
    ),
    { ...size, fonts },
  );
}
