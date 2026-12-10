import Link from "next/link";
import { CompactFooter } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="flex-1">
    <div className="container-page flex flex-col items-center pt-28 text-center">
      <p className="serif-accent text-[120px] leading-none text-ink-3">404</p>
      <h1 className="title mt-6 text-3xl">This ticket isn&apos;t valid here.</h1>
      <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-ink-2">
        The page moved, expired, or never existed. The perks are still where you left them.
      </p>
      <div className="mt-7 flex gap-3">
        <Button asChild>
          <Link href="/perks">Browse perks</Link>
        </Button>
        <Button variant="secondary" asChild>
          <Link href="/">Home</Link>
        </Button>
      </div>
    </div>
      </main>
      <CompactFooter />
    </>
  );
}
