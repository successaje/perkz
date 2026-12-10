import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Fraunces, Geist, Martian_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

// Body: quiet and legible. Display: a grotesk with ink traps and real character at size.
// Accent: a soft, slightly wonky old-style italic. Data: a wide, engineered mono.
const body = Geist({ variable: "--ff-body", subsets: ["latin"] });
const display = Bricolage_Grotesque({ variable: "--ff-display", subsets: ["latin"], axes: ["opsz", "wdth"] });
const accent = Fraunces({
  variable: "--ff-accent",
  subsets: ["latin"],
  style: ["italic"],
  axes: ["SOFT", "WONK", "opsz"],
});
const mono = Martian_Mono({ variable: "--ff-data", subsets: ["latin"], axes: ["wdth"] });

export const metadata: Metadata = {
  title: { default: "Perkz — Own the stock. Get the perks.", template: "%s · Perkz" },
  description:
    "Shareholder perks for tokenized stocks on Base. Prove you hold the shares with one signature and unlock what owners deserve.",
  applicationName: "Perkz",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafaf8" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0b0d" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${body.variable} ${display.variable} ${accent.variable} ${mono.variable}`}
    >
      <body className="flex min-h-dvh flex-col">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
