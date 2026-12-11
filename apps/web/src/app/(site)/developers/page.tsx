import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BuiltOnBase } from "@/components/brand/logo";
import { Callout, DocSection, Endpoint, Fields, Inline } from "@/components/docs/blocks";
import { Code } from "@/components/docs/code";
import { DocsNav, type NavGroup } from "@/components/docs/docs-nav";

export const metadata: Metadata = {
  title: "Developer docs",
  description: "Gate a checkout, a page or a role on shareholding. One script tag, one endpoint, one onchain view.",
};

const BASE = "https://perkz.fun";
const REGISTRY = "0xD471AE011F565a28Cfa29c63f6F36727ac47602E";

const nav: NavGroup[] = [
  {
    title: "Get started",
    items: [
      { id: "overview", label: "Overview" },
      { id: "quickstart", label: "Quickstart" },
    ],
  },
  {
    title: "Guides",
    items: [
      { id: "button", label: "Drop-in button" },
      { id: "verify", label: "Verify a proof" },
      { id: "counter", label: "Counter check" },
      { id: "pass-token", label: "Pass token" },
      { id: "agents", label: "For AI agents" },
    ],
  },
  {
    title: "API reference",
    items: [
      { id: "ep-verify", label: "Verify", method: "POST" },
      { id: "ep-verify-code", label: "Verify a code", method: "POST" },
      { id: "ep-perks", label: "List perks", method: "GET" },
      { id: "ep-stocks", label: "List stocks", method: "GET" },
      { id: "ep-holdings", label: "Holdings", method: "GET" },
      { id: "ep-reach", label: "Reach", method: "GET" },
      { id: "ep-jwks", label: "Signing keys", method: "GET" },
      { id: "ep-draft", label: "Draft a perk", method: "POST" },
      { id: "ep-draft-status", label: "Draft status", method: "GET" },
      { id: "errors", label: "Errors" },
    ],
  },
  {
    title: "Onchain",
    items: [
      { id: "contract", label: "PerkzRegistry" },
      { id: "trust", label: "Trust model" },
    ],
  },
];

const quickstartHtml = `<!-- 1. Put the button where the offer is -->
<script src="${BASE}/button.js" data-perk="your-perk-slug"></script>

<!-- 2. Hand the proof to your server -->
<script>
  document.addEventListener("perkz:verified", async (event) => {
    await fetch("/apply-shareholder-discount", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: event.detail.token }),
    });
  });
</script>`;

const quickstartServer = `// 3. Check it before you apply anything
const res = await fetch("${BASE}/api/v1/verify", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ token }),
});
const proof = await res.json();

if (proof.valid && proof.active && proof.perk === "your-perk-slug") {
  applyDiscount(10);
}`;

const verifyCurl = `curl -X POST ${BASE}/api/v1/verify \\
  -H "content-type: application/json" \\
  -d '{"token":"eyJhbGciOiJFZERTQSIs..."}'`;

const verifyNode = `const res = await fetch("${BASE}/api/v1/verify", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ token }),
});
const proof = await res.json();`;

const verifyPython = `import requests

proof = requests.post(
    "${BASE}/api/v1/verify",
    json={"token": token},
    timeout=10,
).json()`;

const verifyResponse = `{
  "valid": true,
  "perk": "garage-nine-holders-ten",
  "title": "10% off everything, for as long as you hold",
  "issuer": "Garage Nine",
  "active": true,
  "holder": "hld_9fK2mQx7Lr0aTz3BvN8w1c",
  "symbol": "TSLAc",
  "shares": "1+",
  "heldDays": 41,
  "expiresAt": 1796916535
}`;

const offline = `import { createRemoteJWKSet, jwtVerify } from "jose";

const keys = createRemoteJWKSet(new URL("${BASE}/.well-known/jwks.json"));

// Checks the EdDSA signature and the expiry. No call to Perkz per request.
const { payload } = await jwtVerify(token, keys, { issuer: "perkz" });`;

const tokenPayload = `// Header
{ "alg": "EdDSA", "kid": "perkz-1", "typ": "perkz-pass+jwt" }

// Payload
{
  "iss": "perkz",
  "perk": "garage-nine-holders-ten",
  "issuer": "iss_garage9",
  "holder": "hld_9fK2mQx7Lr0aTz3BvN8w1c",
  "symbol": "TSLAc",
  "shares": "1+",
  "heldDays": 41,
  "iat": 1796915635,
  "exp": 1796916535
}`;

const draftCurl = `curl -X POST ${BASE}/api/v1/drafts \\
  -H "content-type: application/json" \\
  -d '{
    "issuerName": "Corner Roasters",
    "symbol": "NVDAc",
    "kind": "discount",
    "title": "A free refill for NVDA owners",
    "summary": "Show your pass and the second cup is on us.",
    "value": "FREE",
    "valueLabel": "refill",
    "minShares": 0.05,
    "minHoldDays": 7,
    "supply": 50,
    "benefit": { "type": "code", "code": "REFILL" }
  }'`;

const draftResponse = `{
  "id": "draft_BlgGgmhfbgzFQGPEXvwpibZa",
  "status": "pending",
  "approveUrl": "${BASE}/studio/approve/draft_BlgGgmhfbgzFQGPEXvwpibZa",
  "statusUrl": "${BASE}/api/v1/drafts/draft_BlgGgmhfbgzFQGPEXvwpibZa",
  "expiresAt": "2026-12-18T10:00:00.000Z"
}`;

const draftStatusResponse = `{
  "id": "draft_BlgGgmhfbgzFQGPEXvwpibZa",
  "status": "published",
  "perk": { "issuerName": "Corner Roasters", "title": "A free refill for NVDA owners", "symbol": "NVDAc", "minShares": 0.05, "minHoldDays": 7 },
  "perkUrl": "${BASE}/perks/corner-roasters-a-free-refill-for-nvda-owners-1f64",
  "onchainId": null,
  "live": true
}`;

const solidity = `interface IPerkzRegistry {
    /// True while the account holds enough shares right now.
    function isEligible(uint256 perkId, address account) external view returns (bool);

    /// True if the account claimed the perk and still holds enough shares.
    function isMember(uint256 perkId, address account) external view returns (bool);
}

contract HoldersOnly {
    IPerkzRegistry constant PERKZ = IPerkzRegistry(${REGISTRY});

    modifier onlyMember(uint256 perkId) {
        require(PERKZ.isMember(perkId, msg.sender), "not a current holder");
        _;
    }
}`;

const viemRead = `import { createPublicClient, http, parseAbi } from "viem";
import { base } from "viem/chains";

const client = createPublicClient({ chain: base, transport: http() });

const member = await client.readContract({
  address: "${REGISTRY}",
  abi: parseAbi(["function isMember(uint256,address) view returns (bool)"]),
  functionName: "isMember",
  args: [1n, holder],
});`;

export default function DevelopersPage() {
  return (
    <div className="container-page pt-10 md:pt-14">
      {/* Page header */}
      <header className="border-b border-line pb-10">
        <p className="eyebrow">Developers · API v1</p>
        <h1 className="display mt-4 max-w-3xl text-[clamp(38px,5.6vw,60px)]">
          Sign in with <span className="serif-accent">shares.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-2">
          Gate a checkout, a page or a role on shareholding. You never load a wallet library and never see an address.
        </p>
        <dl className="mt-7 flex flex-wrap gap-x-8 gap-y-4 text-[13px]">
          <div>
            <dt className="eyebrow">Base URL</dt>
            <dd className="mt-1.5 rounded-md bg-surface-2 px-2.5 py-1 font-mono text-ink">{BASE}</dd>
          </div>
          <div>
            <dt className="eyebrow">Format</dt>
            <dd className="mt-1.5 py-1 text-ink-2">JSON over HTTPS</dd>
          </div>
          <div>
            <dt className="eyebrow">Network</dt>
            <dd className="mt-1.5 py-1 text-ink-2">Base mainnet · chain 8453</dd>
          </div>
          <div>
            <dt className="eyebrow">Status</dt>
            <dd className="mt-1.5 inline-flex items-center gap-2 py-1 text-ink-2">
              <span className="size-2 rounded-full bg-positive" /> Early access
            </dd>
          </div>
        </dl>
      </header>

      <div className="grid gap-10 pt-10 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-14">
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto pb-6">
            <DocsNav groups={nav} />
            <div className="mt-2 space-y-2.5 border-t border-line px-3 pt-5 text-[13px]">
              <a
                href="https://github.com/successaje/perkz"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-ink-2 hover:text-ink"
              >
                GitHub <ArrowUpRight className="size-3.5" />
              </a>
              <a
                href={`https://basescan.org/address/${REGISTRY}#code`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-ink-2 hover:text-ink"
              >
                Contract on Basescan <ArrowUpRight className="size-3.5" />
              </a>
              <BuiltOnBase className="pt-1" />
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="sticky top-16 z-20 -mx-5 mb-8 bg-bg/90 px-5 py-3 backdrop-blur-xl lg:hidden">
            <DocsNav groups={nav} variant="select" />
          </div>
          <DocSection id="overview" title="Overview">
            <p>
              Perkz answers one question for you: <strong>does this person hold at least N shares of a tokenized stock,
              and have they held them for at least D days?</strong> It reads Base to find out, and hands you a signed
              answer that contains no wallet address.
            </p>
            <div className="grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-3">
              {[
                ["1", "The holder redeems", "On your perk page or through your own button. They sign one free message."],
                ["2", "They get a pass token", "A signed statement that the rule was met. It lasts fifteen minutes."],
                ["3", "Your server checks it", "One request to Perkz, or verify the signature yourself."],
              ].map(([n, h, p]) => (
                <div key={n} className="bg-surface p-5">
                  <p className="serif-accent text-2xl leading-none text-ink-3">{n}</p>
                  <p className="mt-4 font-medium text-ink">{h}</p>
                  <p className="mt-1 text-[14px] leading-relaxed">{p}</p>
                </div>
              ))}
            </div>
            <p>
              Before you write any code,{" "}
              <Link href="/studio/new" className="font-medium text-ink underline underline-offset-4">
                create a perk in Studio
              </Link>
              . Its slug is the identifier used throughout these docs.
            </p>
          </DocSection>

          <DocSection id="quickstart" eyebrow="Five minutes" title="Quickstart">
            <p>Two tags on your page and one request from your server.</p>
            <Code samples={[{ label: "checkout.html", code: quickstartHtml }]} />
            <Code samples={[{ label: "server.js", code: quickstartServer }]} />
            <Callout>
              Always verify on your server. The browser event tells you a proof exists; only the verify call tells you
              it is genuine and still valid.
            </Callout>
            <p>
              See it working on the{" "}
              <Link href="/demo/shop" className="font-medium text-ink underline underline-offset-4">
                demo checkout
              </Link>
              .
            </p>
          </DocSection>

          <DocSection id="button" eyebrow="Guide" title="Drop-in button">
            <p>
              <Inline>button.js</Inline> renders an &ldquo;I&apos;m a shareholder&rdquo; button inside a shadow root, so
              your styles and ours never collide. Clicking it opens a small Perkz window where the holder connects and
              signs. When their shares check out, the window closes and your page receives the proof.
            </p>
            <Fields
              title="Script attributes"
              rows={[
                { name: "data-perk", type: "string", required: true, description: "The slug of the perk to verify." },
                { name: "data-label", type: "string", description: "Button text. Defaults to \"I'm a shareholder\"." },
                {
                  name: "data-theme",
                  type: "light | dark | auto",
                  description: "Button colours. auto follows the visitor's system setting. Defaults to auto.",
                },
              ]}
            />
            <Fields
              title="Event: perkz:verified"
              rows={[
                { name: "detail.perk", type: "string", description: "The perk slug that was verified." },
                { name: "detail.token", type: "string", description: "The pass token. Send this to your server." },
                { name: "detail.expiresAt", type: "number", description: "Unix seconds when the token stops being valid." },
              ]}
            />
            <p>
              The event bubbles from the button, so you can listen on <Inline>document</Inline> or on any ancestor.
            </p>
          </DocSection>

          <DocSection id="verify" eyebrow="Guide" title="Verify a proof">
            <p>
              Send the token to <Inline>POST /api/v1/verify</Inline>. Check three things in the response before you
              act: <Inline>valid</Inline> is true, <Inline>active</Inline> is true, and <Inline>perk</Inline> is the
              slug you expect.
            </p>
            <Code
              samples={[
                { label: "cURL", code: verifyCurl },
                { label: "Node", code: verifyNode },
                { label: "Python", code: verifyPython },
              ]}
            />
            <p>
              Prefer not to call out on every request? Pass tokens are standard JWTs signed with EdDSA. Verify them
              against the published keys and cache the key set.
            </p>
            <Code samples={[{ label: "offline.ts", code: offline }]} />
            <Callout tone="warn">
              Offline verification proves the token is genuine and unexpired. It cannot tell you whether the issuer has
              since paused the perk; only the API returns <Inline>active</Inline>.
            </Callout>
          </DocSection>

          <DocSection id="counter" eyebrow="Guide" title="Counter check">
            <p>
              For physical shops there is nothing to integrate. After redeeming, the holder taps{" "}
              <strong>Show to staff</strong> and a QR code fills their screen. Staff scan it with any phone camera,
              which opens <Inline>{BASE}/scan</Inline> and shows Valid, Not valid or Perk ended.
            </p>
            <p>
              The proof travels in the URL fragment, which browsers never send to a server, and is removed from the
              address bar as soon as the page reads it. You can also open{" "}
              <Link href="/scan" className="font-medium text-ink underline underline-offset-4">
                the counter check
              </Link>{" "}
              on a shop device and scan from there.
            </p>
          </DocSection>

          <DocSection id="pass-token" eyebrow="Guide" title="Pass token">
            <p>A pass token is a compact JWT. It is safe to pass through a browser because it contains no address.</p>
            <Code samples={[{ label: "Decoded token", code: tokenPayload }]} />
            <Fields
              title="Claims"
              rows={[
                { name: "perk", type: "string", description: "Slug of the perk the holder qualified for." },
                {
                  name: "holder",
                  type: "string",
                  description:
                    "A reference for this holder that is stable for one issuer and different for every other issuer. Use it to recognise a returning holder. It cannot be reversed into an address.",
                },
                { name: "symbol", type: "string", description: "The tokenized stock, for example TSLAc." },
                {
                  name: "shares",
                  type: "string",
                  description: "A range, never an exact balance: <0.1, 0.1+, 1+, 10+, 100+ or 1000+.",
                },
                {
                  name: "heldDays",
                  type: "number | null",
                  description: "Whole days of unbroken holding. Null if the holding period could not be verified, which is only allowed for perks that have none.",
                },
                { name: "exp", type: "number", description: "Expiry, fifteen minutes after issue." },
              ]}
            />
          </DocSection>

          {/* ───────── API reference ───────── */}
          <div className="border-t border-line pt-12">
            <p className="eyebrow mb-3">Reference</p>
            <h2 className="title text-[30px]">API</h2>
            <p className="mt-4 max-w-2xl text-[15px] leading-[1.7] text-ink-2">
              All endpoints are under <Inline>{BASE}</Inline>, return JSON, and need no API key during early access.
              Read endpoints are safe to call from a browser.
            </p>
          </div>

          <DocSection id="agents" eyebrow="Guide" title="For AI agents">
            <p>
              An assistant can set up a perk for someone without ever holding a wallet. The agent drafts; the person
              approves. Nothing is published, and nothing goes onchain, until a person opens the link and signs with
              their own wallet.
            </p>
            <ol className="list-decimal space-y-2 pl-5">
              <li>
                Pick a stock from <Inline>GET /api/stocks</Inline> and, if useful, size the audience with{" "}
                <Inline>GET /api/reach</Inline>.
              </li>
              <li>
                Send the perk to <Inline>POST /api/v1/drafts</Inline>. You get back an <Inline>approveUrl</Inline>.
              </li>
              <li>
                Give that link to the person. They see the whole perk, including what holders will receive, and publish
                it with one free signature. They become its issuer.
              </li>
              <li>
                On the perk page they can register it in PerkzRegistry with one transaction. Poll{" "}
                <Inline>statusUrl</Inline> to see <Inline>published</Inline>, and later an <Inline>onchainId</Inline>.
              </li>
            </ol>
            <Callout>
              The approval link is the only key to a draft. Send it only to the person who will issue the perk. A
              plain-text version of this guide for agents is at{" "}
              <a href="/llms.txt" className="underline underline-offset-2">
                /llms.txt
              </a>
              .
            </Callout>
          </DocSection>

          <Endpoint
            id="ep-verify"
            method="POST"
            path="/api/v1/verify"
            summary="Checks a pass token and returns what it proves. Returns 200 with valid: false for a token that is expired, malformed or not issued by Perkz."
            params={{
              title: "Body",
              rows: [{ name: "token", type: "string", required: true, description: "The pass token from the holder's browser or QR code." }],
            }}
            returns={[
              { name: "valid", type: "boolean", description: "Signature and expiry are good." },
              { name: "active", type: "boolean", description: "The perk is live. False if the issuer paused or ended it." },
              { name: "perk", type: "string", description: "Perk slug." },
              { name: "holder", type: "string", description: "Issuer-specific holder reference." },
              { name: "shares", type: "string", description: "Share range." },
              { name: "heldDays", type: "number | null", description: "Days held." },
              { name: "expiresAt", type: "number", description: "Unix seconds." },
            ]}
            samples={[
              { label: "cURL", code: verifyCurl },
              { label: "Node", code: verifyNode },
              { label: "Python", code: verifyPython },
            ]}
            response={verifyResponse}
          />

          <Endpoint
            id="ep-verify-code"
            method="POST"
            path="/api/v1/verify-code"
            summary="Checks a plain-text code. Every holder's code ends in a personal suffix, so this tells you the code is genuine and which holder it belongs to. A code proves a past redemption, not a current holding: for a live check, use the button or the scan."
            params={{
              title: "Body",
              rows: [
                { name: "perk", type: "string", required: true, description: "The perk's slug." },
                { name: "code", type: "string", required: true, description: "The code the customer entered. Case is ignored." },
              ],
            }}
            returns={[
              { name: "valid", type: "boolean", description: "The code was issued by Perkz for this perk." },
              { name: "holder", type: "string", description: "Issuer-specific holder reference. The same code always maps to the same holder." },
              { name: "redeemedAt", type: "string", description: "When that holder redeemed, as an ISO timestamp." },
              { name: "active", type: "boolean", description: "The perk is live." },
            ]}
            samples={[
              {
                label: "cURL",
                code: `curl -X POST ${BASE}/api/v1/verify-code \\
  -H "content-type: application/json" \\
  -d '{"perk":"your-perk-slug","code":"HOLDER-10-7K3QF"}'`,
              },
            ]}
            response={`{
  "valid": true,
  "perk": "your-perk-slug",
  "active": true,
  "holder": "hld_9fK2mQx7Lr0aTz3BvN8w1c",
  "redeemedAt": "2026-12-10T18:40:12.000Z"
}`}
          />

          <Endpoint
            id="ep-perks"
            method="GET"
            path="/api/perks"
            summary="Every live or paused perk, with its rule. Benefits such as discount codes are never included; they are released only on redemption."
            samples={[{ label: "cURL", code: `curl ${BASE}/api/perks` }]}
            response={`{
  "perks": [
    {
      "id": "perk_garage9",
      "slug": "garage-nine-holders-ten",
      "issuer": { "id": "iss_garage9", "name": "Garage Nine", "tagline": "..." },
      "symbol": "TSLAc",
      "kind": "discount",
      "title": "10% off everything, for as long as you hold",
      "minShares": 0.1,
      "minHoldDays": 30,
      "claimed": 0,
      "status": "live",
      "onchainId": 1
    }
  ]
}`}
          />

          <Endpoint
            id="ep-stocks"
            method="GET"
            path="/api/stocks"
            summary="Every Coinbase tokenized stock on Base that has supply, read from the public tokenized-stocks API and cached for fifteen minutes."
            samples={[{ label: "cURL", code: `curl ${BASE}/api/stocks` }]}
            response={`{
  "stocks": [
    {
      "address": "0xb2000000000000000000001e800a7f5189430cD0",
      "symbol": "TSLAc",
      "ticker": "TSLA",
      "name": "Tesla",
      "decimals": 8,
      "multiplier": 1,
      "iconUrl": "https://metadata.coinbase.com/...",
      "paused": []
    }
  ]
}`}
          />

          <Endpoint
            id="ep-holdings"
            method="GET"
            path="/api/holdings"
            summary="Live positions for a wallet across every tokenized stock, in share-equivalents, with the start of each unbroken holding."
            params={{
              title: "Query",
              rows: [{ name: "address", type: "0x address", required: true, description: "The wallet to read." }],
            }}
            returns={[
              { name: "shares", type: "number", description: "Raw balance multiplied by the stock's current multiplier." },
              { name: "heldSince", type: "number", description: "Unix seconds since which the balance has stayed at or above this perk's minimum." },
              {
                name: "tenure",
                type: "known | unavailable",
                description: "unavailable when the transfer history could not be reconciled with the live balance.",
              },
            ]}
            samples={[{ label: "cURL", code: `curl "${BASE}/api/holdings?address=0x..."` }]}
            response={`{
  "holdings": [
    {
      "stock": { "symbol": "TSLAc", "ticker": "TSLA", "decimals": 8 },
      "raw": "150000000",
      "shares": 1.5,
      "heldSince": 1793370000,
      "tenure": "known"
    }
  ],
  "tenureAvailable": true
}`}
          />

          <Endpoint
            id="ep-reach"
            method="GET"
            path="/api/reach"
            summary="How many wallets satisfy a rule right now. The first request for a stock starts indexing its full transfer history and returns a running count with status: indexing; call again until it reads ready."
            params={{
              title: "Query",
              rows: [
                { name: "symbol", type: "string", required: true, description: "For example TSLAc." },
                { name: "minShares", type: "number", description: "Minimum share-equivalents. Defaults to 0." },
                { name: "minHoldDays", type: "number", description: "Minimum days held. Defaults to 0." },
              ],
            }}
            returns={[
              { name: "status", type: "ready | indexing | unavailable", description: "Whether the index has caught up with the chain." },
              { name: "qualifying", type: "number", description: "Wallets that meet the rule." },
              { name: "holders", type: "number", description: "Wallets holding any amount. Pools and bots are excluded." },
              { name: "coverage", type: "number", description: "Indexed balances divided by reported supply. Close to 1 when sound." },
            ]}
            samples={[{ label: "cURL", code: `curl "${BASE}/api/reach?symbol=TSLAc&minShares=0.1&minHoldDays=30"` }]}
            response={`{
  "status": "ready",
  "qualifying": 207,
  "holders": 8475,
  "coverage": 1,
  "transfers": 1143521,
  "asOf": 1796919874685
}`}
          />

          <Endpoint
            id="ep-jwks"
            method="GET"
            path="/.well-known/jwks.json"
            summary="The public keys that sign pass tokens, as a JSON Web Key Set. Cache it; the response allows five minutes."
            samples={[{ label: "cURL", code: `curl ${BASE}/.well-known/jwks.json` }]}
            response={`{
  "keys": [
    { "kty": "OKP", "crv": "Ed25519", "x": "...", "kid": "perkz-1", "use": "sig", "alg": "EdDSA" }
  ]
}`}
          />

          <Endpoint
            id="ep-draft"
            method="POST"
            path="/api/v1/drafts"
            summary="Prepare a perk for a person to approve. Creates nothing public. Drafts expire after seven days; at most 20 an hour per caller."
            params={{
              title: "Body",
              rows: [
                { name: "issuerName", type: "string", required: true, description: "Who offers the perk. 2 to 40 characters." },
                { name: "symbol", type: "string", required: true, description: "A symbol from /api/stocks, for example NVDAc." },
                { name: "kind", type: "string", required: true, description: "discount, access, content, role, event or allowlist." },
                { name: "title", type: "string", required: true, description: "4 to 80 characters." },
                { name: "summary", type: "string", required: true, description: "One line. 4 to 120 characters." },
                { name: "value", type: "string", required: true, description: "The big text on the ticket stub, up to 6 characters. For example 10% or FREE." },
                { name: "valueLabel", type: "string", description: "Small text under it, up to 12 characters. For example off." },
                { name: "minShares", type: "number", required: true, description: "Minimum share-equivalents a holder needs." },
                { name: "minHoldDays", type: "integer", required: true, description: "Minimum days held at that level. 0 for none." },
                { name: "supply", type: "integer", description: "Limit on total redemptions." },
                { name: "benefit", type: "object", required: true, description: "What verified holders receive: { type: \"code\", code } or { type: \"link\", url, label } or { type: \"note\", text }." },
                { name: "issuerTagline, description", type: "string", description: "Optional extra copy." },
              ],
            }}
            returns={[
              { name: "id", type: "string", description: "The draft's id." },
              { name: "approveUrl", type: "string", description: "Give this to the person who will issue the perk." },
              { name: "statusUrl", type: "string", description: "Poll this to learn when it is published." },
              { name: "expiresAt", type: "string", description: "When an unapproved draft is discarded." },
            ]}
            samples={[{ label: "cURL", code: draftCurl }]}
            response={draftResponse}
          />

          <Endpoint
            id="ep-draft-status"
            method="GET"
            path="/api/v1/drafts/{id}"
            summary="Where a draft stands. The benefit itself is never returned."
            returns={[
              { name: "status", type: "pending | published", description: "Whether a person has approved it." },
              { name: "perkUrl", type: "string", description: "The live perk, once published." },
              { name: "onchainId", type: "number | null", description: "Its id in PerkzRegistry, once the issuer has registered it on Base." },
              { name: "live", type: "boolean", description: "False if the issuer has paused or ended it." },
            ]}
            samples={[{ label: "cURL", code: `curl ${BASE}/api/v1/drafts/draft_BlgGgmhfbgzFQGPEXvwpibZa` }]}
            response={draftStatusResponse}
          />

          <DocSection id="errors" eyebrow="Reference" title="Errors">
            <p>
              Errors are JSON objects with an <Inline>error</Inline> code. Verify is the exception: a bad token is a
              normal answer, so it returns 200 with <Inline>valid: false</Inline>.
            </p>
            <div className="overflow-hidden rounded-card border border-line bg-surface">
              <table className="w-full text-left text-[14px]">
                <thead className="border-b border-line text-[12px] text-ink-3">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 font-medium">Code</th>
                    <th className="px-4 py-2.5 font-medium">Meaning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {[
                    ["200", "invalid_or_expired", "Verify: the token is expired, malformed or not ours."],
                    ["400", "missing_token", "Verify: no token in the body."],
                    ["200", "unknown_code", "Verify a code: no holder of this perk was issued that code."],
                    ["400", "invalid_address", "Holdings: the address is not a valid 0x address."],
                    ["400", "invalid_input", "Reach: unknown stock or a negative number."],
                    ["503", "chain_unavailable", "Base could not be read. Retry shortly."],
                    ["503", "stocks_unavailable", "The tokenized-stocks list could not be fetched."],
                  ].map(([s, c, m]) => (
                    <tr key={c}>
                      <td className="px-4 py-2.5 font-mono text-[12.5px] tabular text-ink">{s}</td>
                      <td className="px-4 py-2.5 font-mono text-[12.5px] text-ink">{c}</td>
                      <td className="px-4 py-2.5 text-ink-2">{m}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DocSection>

          <DocSection id="contract" eyebrow="Onchain" title="PerkzRegistry">
            <p>
              Perk rules also live in a contract on Base, so another contract can gate on shareholding with no keeper
              and no oracle. Share balances are read from the stock token at call time, which means{" "}
              <Inline>isMember</Inline> turns false the moment shares are sold.
            </p>
            <dl className="grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2">
              <div className="bg-surface p-4">
                <dt className="eyebrow">Address · Base mainnet</dt>
                <dd className="mt-2 break-all font-mono text-[12.5px] text-ink">{REGISTRY}</dd>
              </div>
              <div className="bg-surface p-4">
                <dt className="eyebrow">Source</dt>
                <dd className="mt-2">
                  <a
                    href={`https://basescan.org/address/${REGISTRY}#code`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-ink underline underline-offset-4"
                  >
                    Verified on Basescan <ArrowUpRight className="size-3.5" />
                  </a>
                </dd>
              </div>
            </dl>
            <Code
              samples={[
                { label: "Solidity", code: solidity },
                { label: "viem", code: viemRead },
              ]}
            />
            <Fields
              title="Functions"
              rows={[
                { name: "isEligible(perkId, account)", type: "view → bool", description: "Live balance meets the perk's minimum. Ignores holding period." },
                { name: "isMember(perkId, account)", type: "view → bool", description: "The account claimed the perk and still holds enough." },
                { name: "getPerk(perkId)", type: "view → Perk", description: "Issuer, token, minimum shares, minimum holding seconds, active flag and metadata link." },
                {
                  name: "claim(perkId, heldSince, deadline, signature)",
                  type: "write",
                  description: "Records a claim. The contract checks shares itself; the signature attests the holding period and is only needed when the perk has one.",
                },
                { name: "createPerk(token, minShares, minHoldSeconds, metadataURI)", type: "write → perkId", description: "Registers a perk. The caller becomes its issuer." },
              ]}
            />
            <p>
              Perk ids 1 to 8 are the sample perks, in the order they appear from <Inline>/api/perks</Inline> as{" "}
              <Inline>onchainId</Inline>. Minimum shares use the token&apos;s eight decimals, so 0.1 share is{" "}
              <Inline>10000000</Inline>.
            </p>
          </DocSection>

          <DocSection id="trust" eyebrow="Onchain" title="Trust model">
            <p>
              <strong>What you trust today.</strong> Perkz reads Base on your behalf and signs what it finds. You are
              trusting it to read honestly and to keep addresses private. Balances are checked at the moment of
              redemption, and a holding period is only reported when the wallet&apos;s transfer history adds up to its
              live balance.
            </p>
            <p>
              <strong>What you do not have to trust.</strong> Onchain, share balances are read by the contract itself.
              The only thing Perkz attests there is how long the shares have been held, so a compromised signing key
              could misstate a holding period but never invent a holding.
            </p>
            <p>
              <strong>Where it is going.</strong> The proof moves into the holder&apos;s browser as a storage proof
              against a Base block hash. You will verify it directly, and Perkz will never learn the address either.
            </p>
          </DocSection>
        </div>
      </div>
    </div>
  );
}
