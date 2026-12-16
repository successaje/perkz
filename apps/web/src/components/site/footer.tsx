import Link from "next/link";
import { AnimatedMark, BuiltOnBase } from "@/components/brand/logo";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/perks", label: "Browse perks" },
      { href: "/pass", label: "My pass" },
      { href: "/get-started", label: "Don't own any yet?" },
      { href: "/#how", label: "How it works" },
      { href: "/#privacy", label: "Privacy" },
    ],
  },
  {
    title: "Issuers",
    links: [
      { href: "/studio", label: "Studio" },
      { href: "/studio/new", label: "Create a perk" },
      { href: "/scan", label: "Counter check" },
      { href: "/demo/shop", label: "Demo checkout" },
    ],
  },
  {
    title: "Developers",
    links: [
      { href: "/developers", label: "Quickstart" },
      { href: "/developers#verify", label: "Verify API" },
      { href: "/developers#contract", label: "Contract" },
      { href: "/agents", label: "For AI agents" },
      { href: "https://github.com/successaje/perkz", label: "GitHub" },
      { href: "https://x.com/perkzonbase", label: "X (@perkzonbase)" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/legal/terms", label: "Terms" },
    { href: "https://x.com/perkzonbase", label: "X" },
      { href: "/legal/privacy", label: "Privacy policy" },
      { href: "/legal/disclosures", label: "Disclosures" },
    ],
  },
];

/**
 * Inner pages get a quiet one-band footer: people there are working, not being
 * introduced to the product. The full footer below is for the landing page.
 */
export function CompactFooter() {
  const links = [
    { href: "/perks", label: "Perks" },
    { href: "/developers", label: "Developers" },
    { href: "/get-started", label: "Don't own any yet?" },
    { href: "/legal/disclosures", label: "Disclosures" },
    { href: "/legal/privacy", label: "Privacy" },
    { href: "/legal/terms", label: "Terms" },
  ];
  return (
    <footer className="mt-24 border-t border-line">
      <div className="container-page py-8">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <Link href="/" aria-label="Perkz home" className="inline-flex items-center gap-3 rounded-md">
            <AnimatedMark size={30} />
            <span className="text-[21px] font-bold leading-none tracking-[-0.055em]">perkz</span>
          </Link>
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="text-[13px] text-ink-2 transition-colors hover:text-ink">
                {l.label}
              </Link>
            ))}
          </nav>
          <BuiltOnBase />
        </div>
        <p className="mt-6 text-xs leading-relaxed text-ink-3">
          © 2026 Perkz. Not affiliated with Coinbase, Base, or any company whose stock is shown. Perks are offered by
          their issuers and are never shareholder or voting rights. Tokenized stocks are available only in eligible
          jurisdictions outside the US. Not investment advice.
        </p>
      </div>
    </footer>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="container-page py-14">
        <div className="grid gap-12 md:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <Link href="/" aria-label="Perkz home" className="inline-flex items-center gap-4 rounded-md">
              <AnimatedMark size={60} />
              <span className="text-[34px] font-bold leading-none tracking-[-0.055em]">perkz</span>
            </Link>
            <p className="mt-6 max-w-[240px] text-sm leading-relaxed text-ink-2">
              Shareholders get treated better. Own the stock, get the perks.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 text-[13px] text-ink-2">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-positive opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-positive" />
              </span>
              Reading Base mainnet
            </p>
          </div>
          {columns.map((c) => (
            <div key={c.title}>
              <p className="text-sm font-medium">{c.title}</p>
              <ul className="mt-4 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-sm text-ink-2 transition-colors hover:text-ink">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 border-t border-line pt-8">
          <p className="max-w-3xl text-xs leading-relaxed text-ink-3">
            Perkz is not affiliated with, endorsed by, or sponsored by Coinbase, Base, or any company whose stock is
            shown. Company names and marks identify the tokenized stock only. Perks are club benefits offered by the
            issuer of each perk. They are not shareholder rights and never include voting rights in any company.
            Tokenized stocks are available only in eligible jurisdictions outside the US. Perkz does not sell, trade or
            price securities, and nothing here is investment advice.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <p className="text-[13px] text-ink-3">© 2026 Perkz</p>
            <BuiltOnBase />
          </div>
        </div>
      </div>
      <div className="overflow-hidden" aria-hidden>
        <p className="display -mb-[0.19em] select-none text-center text-[31vw] leading-[0.8] text-surface-2 md:text-[26vw]">
          perkz
        </p>
      </div>
    </footer>
  );
}
