import type { Metadata } from "next";
import { DemoShop } from "@/components/demo/shop";

export const metadata: Metadata = {
  title: "Demo shop",
  description: "A fictional checkout showing the Perkz shareholder button.",
  robots: { index: false },
};

export default function DemoShopPage() {
  return <DemoShop />;
}
