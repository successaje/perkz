import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Fraunces, Martian_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

// One voice, three registers, none of them the usual crypto grotesk.
// Display: Fraunces, a soft old-style serif with a "wonk" axis. It reads like the engraving on a
//   share certificate, and its italic carries the emotional word in each headline.
// Text and interface: Bricolage Grotesque, a grotesk with ink traps and visible character at any size.
// Data: Martian Mono, wide and engineered, for tickers, serials and amounts.
const display = Fraunces({
  variable: "--ff-display",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["SOFT", "WONK", "opsz"],
});
const text = Bricolage_Grotesque({ variable: "--ff-body", subsets: ["latin"], axes: ["opsz", "wdth"] });
const mono = Martian_Mono({ variable: "--ff-data", subsets: ["latin"], axes: ["wdth"] });

export const metadata: Metadata = {
  title: { default: "Perkz — Own the stock. Get the perks.", template: "%s · Perkz" },
  description:
    "Shareholder perks for tokenized stocks on Base. Prove you hold the shares with one signature and unlock what owners deserve.",
  applicationName: "Perkz",
  metadataBase: new URL("https://perkz.fun"),
  openGraph: { siteName: "Perkz", type: "website", url: "https://perkz.fun" },
  twitter: { card: "summary_large_image", site: "@perkzonbase", creator: "@perkzonbase" },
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
      className={`${text.variable} ${display.variable} ${mono.variable}`}
    >
      <body className="flex min-h-dvh flex-col">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
