# Perkz — build spec

> Own the stock. Get the perks.

Perkz is the shareholder-benefits layer for tokenized stocks on Base. A holder
proves they own shares with one signature. A brand, creator or community decides
what owning those shares unlocks. When the shares are sold, the perk goes away.

This document is the product, design and engineering spec. It describes the
whole product, not a first slice of it.

---

## 1. Why this exists

**The behaviour is old and loved.** Japan's shareholder-benefit programmes
(kabunushi yutai) send holders meal vouchers, rice and theme-park tickets, and
are a main reason retail investors there pick one stock over another. Cruise
lines give onboard credit to anyone holding 100 shares. Each of these makes
ownership feel like membership.

**The plumbing is broken.** To claim a shareholder benefit today you mail or
upload a brokerage statement. The company cannot check it, cannot tell when you
sold, and sees your account number in the process. Only the company itself can
run a programme, because only it has the register.

**Tokenized stocks fix the plumbing.** A Coinbase tokenized stock on Base is a
B20 token in a self-custodied wallet. The register is public and live. Anyone
can ask "does this wallet hold at least N shares, and since when?" and get a
true answer in under a second. So anyone can run a shareholder programme: the
company, a fan shop, a newsletter, a Discord, a launchpad.

**What Perkz adds** is the part the chain does not give you: tenure, privacy,
revocation, a place to discover perks, and a ten-line integration.

## 2. Product principles

1. **Membership, not trading.** Nothing in Perkz buys, sells or prices a stock.
2. **One signature.** No transaction, no gas and no approval to prove a holding.
3. **Prove the share, not the wallet.** An issuer learns "holds ≥ N of TICKER
   for ≥ D days" and a per-issuer pseudonym. Never the address or the portfolio.
4. **Selling is the off switch.** Every proof is short-lived or re-checked.
5. **Honest about what a token is.** Perks are club benefits from the issuer of
   the perk. They are not rights in the company, and never votes.
6. **Restrictions are features.** Ineligible, paused and insufficient states are
   designed screens, not error toasts.

## 3. People

| Person | Wants | Perkz gives them |
|---|---|---|
| **Holder** | Recognition and value for owning | A pass, a list of what it unlocks, one-tap redemption |
| **Issuer** (brand, shop, creator, community, launchpad) | Loyal customers who are literally invested | A rule builder, a ticket, redemption analytics, revocation |
| **Developer** | Gate anything on shareholding | `verify` API, signed pass tokens, a drop-in button, webhooks, onchain view |

## 4. Core concepts

- **Stock** — a Coinbase-issued B20 token, identified by contract address. Share
  counts are always shown in share-equivalents (`balanceOfUI`), stored raw.
- **Holding** — a wallet's position in one stock: shares now, and tenure.
- **Tenure** — the earliest moment after which the wallet's balance never fell
  below the required amount. "Held 2 shares for 41 days."
- **Rule** — `stock`, `minShares`, `minHoldDays`, optional `tier` ladder.
- **Perk** — a rule plus a benefit, published by an issuer.
- **Benefit kinds** — discount code (single or pooled unique codes), secret
  link, gated content, Discord role, event ticket (QR), allowlist spot,
  API-verified (issuer's own system calls `verify`).
- **Pass** — the holder's view of everything they hold and what it unlocks.
- **Pass token** — a short-lived signed credential (JWT, EdDSA) stating the rule
  was met, bound to a per-issuer pseudonym. Verifiable offline against JWKS.
- **Stamp** — an optional onchain, non-transferable record that a perk was
  claimed. `isMember(perk, account)` is true only while the live balance still
  satisfies the rule.

## 5. Experience

### 5.1 Holder
1. Land on the site. Hero shows a pass card building itself from real tickers.
2. Connect a wallet (Base Account, Coinbase Wallet, browser wallet,
   WalletConnect). First connect shows a one-time eligibility notice.
3. **Pass** shows one card per holding: logo, shares, tenure, tier, and how many
   perks it unlocks. Upcoming dividends and splits for held stocks appear as a
   quiet timeline.
4. **Perks** lists every live perk as a ticket. Unlocked tickets are in colour.
   Locked ones say exactly what is missing ("0.6 more shares", "19 more days").
5. Open a perk. A checklist shows each requirement with live status.
6. **Redeem.** Sign one message. A verifying sequence reads the chain, a stamp
   lands on the ticket, the benefit is revealed and can be copied or opened.
7. Sell. The pass card dims, the perk relocks, the issuer is notified.

### 5.2 Issuer
1. **Studio** → New perk.
2. Pick a stock, set minimum shares and minimum days held. A live counter shows
   how many wallets qualify right now.
3. Choose the benefit and fill it in. The ticket preview updates as you type.
4. Publish. Share the perk link or embed the button.
5. Watch redemptions, active members and revocations. Export pseudonymous rows.

### 5.3 Developer
```ts
// server
const res = await fetch("https://perkz.xyz/api/v1/verify", {
  method: "POST",
  headers: { authorization: `Bearer ${PERKZ_SECRET_KEY}` },
  body: JSON.stringify({ token }),          // pass token from the browser
});
const { valid, perk, holder, shares, heldDays, expiresAt } = await res.json();
```
```html
<!-- browser -->
<script src="https://perkz.xyz/button.js" data-perk="tsla-accessories-10"></script>
```
Webhooks: `redemption.created`, `membership.revoked`, `membership.restored`.
Onchain: `PerkzRegistry.isMember(perkId, account)`.

### 5.4 States that must be designed
Not connected · wrong network · no holdings · holds but too few shares · holds
but not long enough · transfer paused on the token · wallet not authorised by
the token's policy · perk sold out · perk expired · already redeemed · signature
rejected · tenure provider unavailable · stock removed from the list.

## 6. Screens

| Route | Purpose | Key components |
|---|---|---|
| `/` | Story and conversion | Header, hero with live pass card, ticker marquee, how it works, ticket wall, privacy explainer, issuer section with code, stats, FAQ, CTA, footer |
| `/perks` | Directory | Filters (stock, kind, status), ticket grid, empty states |
| `/perks/[slug]` | One perk | Ticket, requirement checklist, redeem flow, issuer card, terms |
| `/pass` | Holder home | Pass cards, unlocked perks, corporate-action timeline, history |
| `/studio` | Issuer home | Perk table, stats |
| `/studio/new` | Create | Three-step builder with live ticket preview and reach counter |
| `/studio/[id]` | Manage | Redemptions, members, codes, webhooks, pause |
| `/developers` | Docs | Quickstart, API reference, button, webhooks, contract |
| `/legal/*` | Terms, privacy, disclosures | — |

## 7. Design system

### 7.1 Idea
A share used to be a certificate: engraved borders, a serial number, a
signature. A perk is a ticket: a stub and a perforation. Perkz is drawn from
those two objects, rendered with the restraint of Base's own surfaces
(grayscale first, one accent, generous space, pill controls, quick motion).

### 7.2 Brand
- **Name** Perkz. **Mark** a ticket-notched square: a rounded square with two
  semicircular bites on its sides. Works at 16px.
- **Voice** Warm, plain, a little dry. "Shareholders get treated better."
  Never hype, never "alpha", never price talk.
- **Relationship to Base** "Built on Base" appears in the footer and on the
  developers page, using the official lockup from brand.base.org and the
  partnership spacing rules. Base Blue is reserved for that lockup. Perkz never
  heroes Base Blue as its own colour.
- **Company logos** Stock icons come from the Coinbase tokenized-stocks API and
  are used only to identify the token. Every page that shows them carries the
  line "Perkz is not affiliated with the companies shown."

### 7.3 Colour
Semantic tokens, defined for light and dark. Contrast AA in both.

| Token | Light | Dark | Use |
|---|---|---|---|
| `bg` | `#FAFAF8` | `#0A0B0D` | Page |
| `surface` | `#FFFFFF` | `#131417` | Cards |
| `surface-2` | `#F2F2EF` | `#1A1C20` | Insets, tiles |
| `line` | `#E6E6E1` | `#26292E` | Hairlines |
| `ink` | `#0A0B0D` | `#F5F5F2` | Text, primary buttons |
| `ink-2` | `#5B616E` | `#A3A8B3` | Secondary text |
| `ink-3` | `#8A909C` | `#6F7581` | Tertiary text |
| `accent` | `#C6F24E` | `#C6F24E` | The one highlight: unlocked, stamp, focus |
| `accent-ink` | `#1A2600` | `#1A2600` | Text on accent |
| `positive` | `#1F8A3B` | `#7BD88F` | Met requirement |
| `warn` | `#B26A00` | `#F2B84B` | Almost there |
| `negative` | `#C4321C` | `#FF7A66` | Failed, revoked |

Accent is a fill, never text on a light background. One accent per view.

### 7.4 Type
- **Geist** for interface and headlines. Medium weight, tracking −3% on display,
  leading 100–110%.
- **Instrument Serif Italic** for one emotional word per headline.
- **Geist Mono** for tickers, serials, amounts, timestamps. Tabular figures.

Scale: 12, 13, 14, 16, 18, 22, 28, 40, 56, 76.

### 7.5 Shape and space
4px grid. Radius 10 (controls), 16 (cards), 24 (hero objects), full (pills).
Hairlines over shadows. One soft shadow level for floating layers.

### 7.6 Motion
- Curve `cubic-bezier(0.4, 0, 0.2, 1)` everywhere. Feedback 120–240ms,
  sequences under 800ms.
- Signature moments: ticker text scramble on the hero; pass card assembling;
  the **stamp** (scale 1.6→1, 4° rotation settle, 220ms) on redemption; ticket
  tear on reveal; card dimming on revocation.
- `prefers-reduced-motion` removes travel and keeps opacity.

### 7.7 Components
Button (primary, secondary, ghost, accent; sm/md/lg; loading) · Pill · Input ·
Select · Stepper · Segmented control · Tabs · Dialog · Sheet (mobile) · Tooltip ·
Toast · Skeleton · Ticket · PassCard · StockIcon · RequirementRow · Stamp ·
CodeBlock · StatTile · EmptyState · ConnectButton · WalletDialog · AccountMenu ·
ThemeToggle · Header · Footer · Marquee · Guilloche (generated engraving).

### 7.8 Wallet connect
A custom dialog on wagmi. Order: Base Account, Coinbase Wallet, browser wallet,
WalletConnect. Shows last-used. After connect: avatar pill with shortened
address or basename, network guard, copy, explorer link, disconnect.

## 8. Architecture

```
apps/web        Next.js (App Router), React 19, Tailwind 4, wagmi + viem
contracts       Foundry — PerkzRegistry
packages/sdk    @perkz/sdk — verify(), <PerkzButton/>, button.js   (planned)
```

### 8.1 Data sources
| Need | Source | Credential |
|---|---|---|
| Stock list, icons, multipliers, corporate actions | `api.coinbase.com/v1/tokenized-stocks` | none |
| Live balances (`balanceOfUI`), pause and policy checks | Base RPC, multicall | optional RPC key |
| Transfer history for tenure | Etherscan v2 API (chain 8453) or Alchemy transfers | API key |
| Basenames and avatars | Base RPC | none |

### 8.2 Tenure
Fetch the wallet's transfers for the stock, replay them into a balance timeline
in raw units, and find the earliest timestamp `t` such that balance ≥ required
for all time after `t`. `heldDays = floor((now − t) / 86400)`.
Known limit: shares supplied to a lending market or pool leave the wallet and
reset tenure. Position adapters (Aave, Morpho, Aerodrome) are on the roadmap.

### 8.3 Proof and privacy
1. Holder signs a SIWE message. Server sets an encrypted session cookie.
2. On redeem, the server evaluates the rule against chain data.
3. It records the redemption under `holderRef = HMAC(secret, address ‖ issuerId)`.
   The same holder is the same `holderRef` for one issuer and unlinkable across
   issuers.
4. It returns the benefit and a pass token, signed EdDSA, with claims
   `{ perk, issuer, holder, symbol, shares, heldDays, iss, iat, exp }`. `holder`
   is the `holderRef` above. `shares` is a range, never the balance: `<0.1`,
   `0.1+`, `1+`, `10+`, `100+` or `1000+`. `heldDays` is a whole number of days
   measured against the perk's own minimum shares, or `null` when tenure is not
   known. Lifetime is 15 minutes.
5. Issuers verify with `POST /api/v1/verify` or offline with `/.well-known/jwks.json`.

Trust model, stated plainly: v1 trusts the Perkz verifier to read the chain
honestly and to keep the address private. v2 replaces the verifier with a
storage proof generated in the browser, so the issuer checks a proof against a
Base block hash and Perkz never learns the address.

### 8.4 Revocation
- Pass tokens expire quickly.
- For standing benefits (roles, memberships) an indexer follows `Transfer`
  events for members and re-evaluates. Falling below the rule fires
  `membership.revoked`. A grace window is configurable per perk.
- Onchain, `isMember` reads the live balance, so revocation needs no keeper.

### 8.5 Contract — `PerkzRegistry`
- `createPerk(token, minShares, minHoldSeconds, metadataURI)` → `perkId`.
- `claim(perkId, heldSince, deadline, signature)` checks live `balanceOfUI`
  onchain and an EIP-712 attestation of tenure from the verifier, then records a
  non-transferable stamp.
- `isEligible(perkId, account)` — live balance only.
- `isMember(perkId, account)` — stamped and still eligible.
- Issuer can pause or close a perk. Owner can rotate the verifier.

### 8.6 API
| Method | Path | Auth |
|---|---|---|
| GET | `/api/stocks` | public |
| GET | `/api/holdings?address=` | public |
| GET | `/api/corporate-actions?symbols=` | public |
| GET · POST | `/api/auth/nonce` · `/api/auth/verify` · `/api/auth/logout` | — |
| GET | `/api/perks`, `/api/perks/[slug]` | public |
| GET | `/api/perks/[slug]/eligibility` | session |
| POST | `/api/perks/[slug]/redeem` | session |
| GET · POST · PATCH | `/api/studio/perks…` | session (issuer) |
| POST | `/api/v1/verify` | issuer secret key |
| GET | `/.well-known/jwks.json` | public |

### 8.7 Data model
`issuers(id, owner_address, name, url, logo, secret_key_hash, webhook_url)`
`perks(id, slug, issuer_id, stock_address, symbol, min_shares, min_hold_days,
kind, title, summary, terms, benefit jsonb, supply, starts_at, ends_at, status)`
`codes(id, perk_id, code, redemption_id)`
`redemptions(id, perk_id, holder_ref, shares_bucket, held_days, created_at,
revoked_at)`
`webhook_deliveries(id, issuer_id, event, payload, status, attempts)`

## 9. Security and compliance
- Server never stores raw addresses next to redemptions; only `holderRef`.
- Secrets in environment only. Issuer keys stored hashed.
- Rate limits per IP and per session on redeem and verify.
- One-time eligibility notice: tokenized stocks are available only in eligible
  jurisdictions outside the US; Perkz does not sell them.
- No language implying company endorsement, shareholder rights or votes.
- No US-targeted trading surfaces; Perkz has no trading surface at all.

## 10. Metrics
Wallets that connected · passes with ≥1 unlocked perk · redemptions · active
members · share of redeemers still holding after 30/90 days (the number issuers
care about) · issuers live · verify calls.

## 11. Roadmap
1. **Foundation** — design system, landing, wallet, live holdings, directory,
   redeem with pass tokens, studio, verify API, registry contract.
2. **Reach** — embeddable button and SDK, Shopify app, Discord bot, webhooks,
   indexer-driven revocation, QR tickets.
3. **Depth** — tiers, position adapters, multi-wallet passes, stamps gallery,
   corporate-action perks ("held through the split").
4. **Trustless** — browser storage proofs, onchain verification, open perk
   standard so other apps can list and honour perks.

## 12. Credentials
See `docs/CREDENTIALS.md`.
