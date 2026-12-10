import type { Metadata } from "next";
import { Scanner } from "@/components/scan/scanner";

export const metadata: Metadata = {
  title: "Scan a pass",
  description: "Check a holder's Perkz proof at the counter.",
};

export default function ScanPage() {
  return <Scanner />;
}
