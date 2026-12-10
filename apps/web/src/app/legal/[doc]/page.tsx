import type { Metadata } from "next";
import { notFound } from "next/navigation";

const docs: Record<string, { title: string; updated: string; sections: Array<[string, string]> }> = {
  disclosures: {
    title: "Disclosures",
    updated: "December 2026",
    sections: [
      ["What Perkz is", "Perkz is software that reads public blockchain balances and lets third parties offer benefits to wallets that hold tokenized stocks. Perkz is not a broker, exchange, adviser or issuer of securities."],
      ["No affiliation", "Perkz is not affiliated with, endorsed by or sponsored by Coinbase, Base, or any company whose stock is referenced. Company names, tickers and logos are used only to identify the tokenized stock."],
      ["Perks are not shareholder rights", "A perk is a benefit offered by the party that published it. It is not issued by the underlying company, it is not a dividend or distribution, and it never includes voting or any other right in any company."],
      ["Eligibility", "Coinbase tokenized stocks are available only to persons in eligible jurisdictions outside the United States. Perkz does not sell, trade, price or recommend any security, and nothing on Perkz is an offer or solicitation."],
      ["Sample perks", "Perks labelled Sample are illustrative and published by fictional issuers. They cannot be redeemed for goods or services."],
      ["No advice", "Nothing on Perkz is financial, investment, legal or tax advice. Do not buy or hold a security in order to obtain a perk without considering the risks of the security itself."],
    ],
  },
  privacy: {
    title: "Privacy policy",
    updated: "December 2026",
    sections: [
      ["What we read", "When you connect a wallet, Perkz reads that wallet's public token balances and transfer history on Base to compute your holdings and holding periods."],
      ["What we store", "A session cookie that proves you control your wallet. For each redemption: the perk, a pseudonymous holder reference unique to the issuer, a share range, a holding period and a timestamp. We do not store your address alongside redemptions."],
      ["What issuers receive", "That a holder met the rule, a share range, a holding period, and the pseudonymous reference. Never your address, exact balance or other holdings."],
      ["What we don't do", "We don't sell personal data, run advertising trackers, or ask for your name or email to use the product."],
      ["Public data", "Blockchain data is public by nature. Perkz cannot make onchain activity private; it only avoids linking it to your redemptions."],
    ],
  },
  terms: {
    title: "Terms of use",
    updated: "December 2026",
    sections: [
      ["Using Perkz", "You may use Perkz to view your holdings, redeem perks you qualify for, and publish perks you are entitled to offer. You are responsible for the wallet you connect."],
      ["Issuers", "If you publish a perk, you are its issuer. You must deliver what you promise, must not imply endorsement by any company whose stock is named, and must comply with the laws that apply to your offer."],
      ["Holders", "Eligibility is checked against the chain at the time of redemption and may be re-checked. A perk can end if your holding changes, if the issuer withdraws it, or if it runs out."],
      ["No warranty", "Perkz is provided as is. Perkz is not responsible for an issuer's failure to honour a perk, for the performance of any security, or for losses arising from use of third-party wallets or networks."],
      ["Changes", "These terms may change as the product develops. Continued use after a change means you accept it."],
    ],
  },
};

type Props = { params: Promise<{ doc: string }> };

export function generateStaticParams() {
  return Object.keys(docs).map((doc) => ({ doc }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = docs[(await params).doc];
  return d ? { title: d.title } : {};
}

export default async function LegalPage({ params }: Props) {
  const d = docs[(await params).doc];
  if (!d) notFound();
  return (
    <article className="container-page max-w-3xl pt-12 md:pt-16">
      <p className="eyebrow">Legal · Updated {d.updated}</p>
      <h1 className="display mt-4 text-[clamp(36px,5.4vw,56px)]">{d.title}</h1>
      <p className="mt-5 rounded-card bg-surface-2 px-4 py-3 text-sm leading-relaxed text-ink-2">
        This is a plain-language draft for a product in development. It has not been reviewed by counsel and should be
        before launch.
      </p>
      <div className="mt-10 space-y-9">
        {d.sections.map(([h, p]) => (
          <section key={h}>
            <h2 className="title text-xl">{h}</h2>
            <p className="mt-2.5 text-[16px] leading-[1.7] text-ink-2">{p}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
