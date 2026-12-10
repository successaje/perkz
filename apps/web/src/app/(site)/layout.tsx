import { CompactFooter, Footer } from "@/components/site/footer";
import { SiteFooter } from "@/components/site/site-footer";
import { Header } from "@/components/site/header";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <SiteFooter full={<Footer />} compact={<CompactFooter />} />
    </>
  );
}
