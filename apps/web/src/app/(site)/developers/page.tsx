import type { Metadata } from "next";
import Link from "next/link";
import { BuiltOnBase } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { Pill } from "@/components/ui/pill";

export const metadata: Metadata = {
  title: "Developers",
  description: "Gate anything on shareholding. One endpoint, signed pass tokens, an onchain view.",
};

const verify = `const res = await fetch("https://perkz-delta.vercel.app/api/v1/verify", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ token }), // the pass token from the holder's browser
});

const proof = await res.json();
// {
//   valid: true,
//   perk: "garage-nine-holders-ten",
//   holder: "hld_9fK2mQx7Lr0aTz3B",   // unique to you, never an address
//   symbol: "TSLAc",
//   shares: "1+",                     // a range, not a balance
//   heldDays: 41,
//   expiresAt: 1796912345
// }`;

const button = `<!-- Where the discount offer sits -->
<script src="https://perkz-delta.vercel.app/button.js" data-perk="your-perk-slug"></script>

<script>
  document.addEventListener("perkz:verified", async (e) => {
    // e.detail = { perk, token, expiresAt }
    await fetch("/checkout/apply-shareholder-discount", {
      method: "POST",
      body: JSON.stringify({ token: e.detail.token }),
    });
  });
</script>`;

const offline = `import { createRemoteJWKSet, jwtVerify } from "jose";

const keys = createRemoteJWKSet(
  new URL("https://perkz-delta.vercel.app/.well-known/jwks.json"),
);

// Verifies the EdDSA signature and expiry without calling Perkz.
const { payload } = await jwtVerify(token, keys, { issuer: "perkz" });`;

const contract = `interface IPerkzRegistry {
  // Live balance only. True the moment a wallet holds enough.
  function isEligible(uint256 perkId, address account) external view returns (bool);

  // Claimed once, and still holding. Flips to false after a sale.
  function isMember(uint256 perkId, address account) external view returns (bool);
}`;

const reads = `import { createPublicClient, http, parseAbi } from "viem";
import { base } from "viem/chains";

const client = createPublicClient({ chain: base, transport: http() });

// Share-equivalents, with splits and reinvested dividends applied.
const shares = await client.readContract({
  address: TSLAc,
  abi: parseAbi(["function balanceOfUI(address) view returns (uint256)"]),
  functionName: "balanceOfUI",
  args: [holder],
});`;

const endpoints = [
  ["GET", "/api/stocks", "Every tokenized stock with supply, multiplier and icon."],
  ["GET", "/api/holdings?address=", "Live positions and holding periods for a wallet."],
  ["GET", "/api/perks", "All live perks."],
  ["POST", "/api/v1/verify", "Check a pass token. Returns what it proves."],
  ["GET", "/.well-known/jwks.json", "Public keys for offline verification."],
];

function Section({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-line py-14">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-14">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="title mt-3 text-3xl">{title}</h2>
        </div>
        <div className="min-w-0 space-y-5 text-[15px] leading-relaxed text-ink-2">{children}</div>
      </div>
    </section>
  );
}

export default function DevelopersPage() {
  return (
    <div className="container-page pt-12 md:pt-16">
      <p className="eyebrow">Developers</p>
      <h1 className="display mt-4 max-w-4xl text-[clamp(40px,6.4vw,68px)]">
        Sign in with <span className="serif-accent">shares.</span>
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-2">
        Gate a checkout, a page or a role on shareholding. You never touch a wallet and never see an address.
      </p>
      <div className="mt-7 flex flex-wrap items-center gap-4">
        <Button asChild>
          <Link href="/studio/new">Create a perk</Link>
        </Button>
        <Button variant="secondary" asChild>
          <a href="https://github.com/successaje/perkz" target="_blank" rel="noreferrer">
            GitHub
          </a>
        </Button>
        <BuiltOnBase />
      </div>

      <div className="mt-14">
        <Section id="flow" eyebrow="How it fits" title="Three moving parts">
          <ol className="space-y-4">
            {[
              ["The holder redeems", "On your perk page, or through your own button. They sign one message; Perkz reads the chain."],
              ["Their browser gets a pass token", "A short-lived, signed statement that the rule was met. It lasts fifteen minutes."],
              ["Your server checks it", "Call verify, or check the signature yourself. Then apply the benefit."],
            ].map(([h, p], i) => (
              <li key={h} className="flex gap-4">
                <span className="serif-accent text-2xl leading-none text-ink-3">{i + 1}</span>
                <span>
                  <span className="block font-medium text-ink">{h}</span>
                  {p}
                </span>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="button" eyebrow="Drop-in button" title="Two tags on your page">
          <p>
            The button opens a small Perkz window where the holder connects and signs. When their shares check out, the
            window closes and your page receives a pass token. You never load a wallet library.
          </p>
          <CodeBlock title="checkout.html" code={button} />
          <p>
            Options: <code className="font-mono text-[13px] text-ink">data-label</code> changes the text and{" "}
            <code className="font-mono text-[13px] text-ink">data-theme</code> takes{" "}
            <code className="font-mono text-[13px] text-ink">light</code>,{" "}
            <code className="font-mono text-[13px] text-ink">dark</code> or{" "}
            <code className="font-mono text-[13px] text-ink">auto</code>. Always verify the token on your server before
            applying anything.
          </p>
          <p>
            <Link href="/demo/shop" className="font-medium text-ink underline underline-offset-4">
              Try it on the demo checkout
            </Link>
          </p>
        </Section>

        <Section id="verify" eyebrow="Verify API" title="One call from your server">
          <p>Send the token. Get back the facts it proves, and nothing that identifies the person.</p>
          <CodeBlock title="verify.ts" code={verify} />
          <p>
            Prefer not to call out? Pass tokens are standard EdDSA JWTs. Check them against the published keys.
          </p>
          <CodeBlock title="offline.ts" code={offline} />
        </Section>

        <Section id="endpoints" eyebrow="Reference" title="Endpoints">
          <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
            {endpoints.map(([m, p, d]) => (
              <li key={p} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3.5">
                <Pill tone={m === "POST" ? "accent" : "neutral"} className="font-mono">
                  {m}
                </Pill>
                <code className="font-mono text-[13px] text-ink">{p}</code>
                <span className="w-full text-[13px] sm:ml-auto sm:w-auto">{d}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="contract" eyebrow="Onchain" title="A view any contract can read">
          <p>
            <code className="font-mono text-[13px] text-ink">PerkzRegistry</code> keeps perk rules onchain and checks
            balances live, so another contract can gate on shareholding with no keeper and no oracle. Membership ends by
            itself when the shares move.
          </p>
          <CodeBlock title="IPerkzRegistry.sol" code={contract} />
          <p>Reading a position yourself? Use the share-equivalent balance, never the raw one.</p>
          <CodeBlock title="read-shares.ts" code={reads} />
        </Section>

        <Section id="trust" eyebrow="Trust model" title="What you are trusting">
          <p>
            Today Perkz reads the chain for you and signs what it finds. You trust it to read honestly and to keep
            addresses private. Balances are checked at the moment of redemption against Base mainnet.
          </p>
          <p>
            Next, the proof moves into the holder&apos;s browser as a storage proof against a Base block hash. You will
            verify it directly and Perkz will never learn the address either.
          </p>
        </Section>
      </div>
    </div>
  );
}
