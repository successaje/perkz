import type { Metadata } from "next";
import { StudioHome } from "@/components/studio/home";

export const metadata: Metadata = {
  title: "Studio",
  description: "Run a shareholder programme for any tokenized stock on Base.",
};

export default function StudioPage() {
  return <StudioHome />;
}
