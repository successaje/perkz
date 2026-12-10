import type { Metadata } from "next";
import { PassView } from "@/components/perks/pass-view";

export const metadata: Metadata = { title: "My pass" };

export default function PassPage() {
  return <PassView />;
}
