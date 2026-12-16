# Perkz

**Own the stock. Get the perks.**

[![CI](https://github.com/successaje/perkz/actions/workflows/ci.yml/badge.svg)](https://github.com/successaje/perkz/actions/workflows/ci.yml)

Live: **[perkz.fun](https://perkz.fun)** · [Explore perks](https://perkz.fun/perks) · [Demo checkout](https://perkz.fun/demo/shop) · [Counter check](https://perkz.fun/scan) · [@perkzonbase on X](https://x.com/perkzonbase) · [Launch film, 90 seconds](https://x.com/perkzonbase/status/2131306147328188854)

---

## You own a piece of the company. Has anyone ever said thanks?

A share used to arrive as a certificate, with engraved borders, a serial number and a letter from the
chairman. Then it became a line in a broker's app. Today you can hold a company for ten years, sit
through every bad quarter, and the company will never learn your name.

It doesn't have to be that way. In Japan, shareholder gifts (*kabunushi yutai*) are a national habit:
meal vouchers, rice, theme-park tickets. People pick stocks for them and keep those stocks for years.
A few Western companies do the same. To claim it, you mail in a brokerage statement and wait.

**Perkz makes owning a stock feel like belonging to something again.** If you hold tokenized shares
on Base, your wallet becomes a membership card. Shops, writers and communities decide what owners
get. You prove you're an owner with one free signature. Sell the shares, and the perk goes away.

## The problem

1. **Ownership is invisible.** A shareholder and a stranger look identical at a checkout. The only
   proof is a brokerage statement, which nobody can verify and which shows far more than it should.
2. **Only the company can run a shareholder programme**, because only it has the register. So
   almost none exist.
3. **Tokenized stocks have one use: trading.** About 2.6% of tokenized stock supply is put to any
   other use onchain ([RedStone, Oct 2026](https://www.redstone.finance/research/tokenized-stocks-2026/)).
   Millions of people hold them and can do nothing with that fact.

Tokenized stocks quietly fix the first two. A Coinbase tokenized stock on Base is a token in a wallet
you control. The register is public and live. Anyone can ask "does this wallet hold at least 0.1
TSLA, and since when?" and get a true answer in under a second. **So anyone can reward owners**, not
only the company on the certificate.

## What Perkz does

| For | What they get |
|---|---|
| **Holders** | A pass showing every stock they hold, how long they've held it, and what it unlocks. One signature to redeem. No gas, no transaction, nothing moves. |
| **Shops, creators, communities** | A three-minute builder: pick a stock, set a minimum holding and holding time, attach a benefit. A live count of how many wallets qualify before they publish. |
| **Developers** | One script tag for an "I'm a shareholder" button, one endpoint to verify the proof, and an onchain view any contract can read. |
| **AI agents** | One endpoint to draft a perk for someone. The person reviews it and publishes from their own wallet; the agent never holds a key. See [/llms.txt](https://perkz.fun/llms.txt). |

Three things make it more than a token gate:

- **Tenure.** Perkz replays a wallet's transfer history to know how long shares have been held, so a
  perk can reward patience ("held 90 days"), not just a balance.
- **Privacy.** The shop learns "holds at least 0.1 TSLA for 30+ days" and a reference unique to that
  shop. Never the address, the exact balance, or anything else in the wallet.
- **Selling is the off switch.** Proofs last fifteen minutes. Onchain membership is read from the
  live balance. Nobody has to police it.

## See it in 60 seconds

No wallet or shares needed.

1. Open the [site](https://perkz.fun) and choose **Connect → Try a sample pass**.
2. Open any unlocked perk and press **Redeem**. Watch the checks run and the ticket get stamped.
3. Press **Show to staff**, then open the [counter check](https://perkz.fun/scan) to see
   what a shop sees.
4. Open the [demo checkout](https://perkz.fun/demo/shop), click **I'm a shareholder**,
   and watch the total drop from $168.00 to $151.20, with the exact data the shop's server received.
5. Open [Create a perk](https://perkz.fun/studio/new) and move the minimum. The count
   of qualifying wallets is read from Base.

## What the chain says today

Perkz indexed every transfer of TSLAc on Base (1,143,521 of them, 10 December 2026). The indexed
balances add up to exactly the token's reported supply.

| Rule | Wallets that qualify |
|---|---|
| Hold any TSLA | 8,475 |
| 0.1+ share | 274 |
| 0.1+ share, held 30 days | 207 |
| 1+ share, held 30 days | 67 |

Most holders own a fraction of a share. That is why Perkz defaults to a tenth of a share, and why
the builder shows this number before a perk is published.

## How it works

```mermaid
sequenceDiagram
    participant H as Holder
    participant P as Perkz
    participant B as Base
    participant S as Shop
    H->>P: Connect wallet, sign one message (free)
    P->>B: Read balanceOfUI and transfer history
    B-->>P: Shares held, held since
    P-->>H: Pass token (15 min, signed, no address inside)
    H->>S: Token, via button, QR or code
    S->>P: POST /api/v1/verify
    P-->>S: valid · stock · share range · days held · shop-specific reference
    S-->>H: Discount, room, seat, early access
```

- **Reading shares.** Balances come from the B20 token's share-equivalent balance, so splits and
  reinvested dividends are already applied.
- **Holding period.** Measured against each perk's own minimum: the clock starts when the wallet's
  balance last rose to that amount and has not dropped below it since. Topping up from 0.05 to 0.1
  shares starts a new clock for a 0.1-share perk. It is only trusted if the replayed history equals
  the balance the chain reports. (`pnpm test` in `apps/web` covers top-ups, partial sales and dips.)
- **Pass token.** A standard EdDSA-signed JWT. Shops can verify it offline against
  `/.well-known/jwks.json`.
- **Onchain.** `PerkzRegistry` stores perk rules and exposes `isMember(perkId, account)`, which is
  true only while the wallet still holds enough. 16 tests pass, and the app's signing code is
  tested against it on a local chain. Live on Base at
  [`0xD471…602E`](https://basescan.org/address/0xD471AE011F565a28Cfa29c63f6F36727ac47602E).

Trust model, stated plainly: today Perkz reads the chain for you and signs what it finds. The next
step moves the proof into the holder's browser as a storage proof, so Perkz never sees the address
either.

Known limits, also stated plainly:

- **Onchain membership comes back on a buy-back.** The contract checks the holding period once, at
  claim time. After that `isMember` follows the live balance: sell and it turns false, buy back and
  it turns true again without a new holding period. Pass tokens do not have this gap; they re-check
  the holding period every time. The fix is claims that expire and must be renewed with a fresh
  attestation, which needs a new registry version.
- **The holding period is attested, not proven.** The contract verifies balances itself but trusts
  Perkz's signature for time held. That signing key is a single point of trust until storage proofs
  replace it.
- **The "who qualifies" count is an upper bound for perks with a holding period.** The holder index
  dates each wallet from when it last rose from zero, so a wallet that topped up recently is
  counted early. Redemption itself uses the exact per-minimum rule above.
- **Only Coinbase tokenized stocks are supported.** The list comes from Coinbase's own API. A
  token that merely carries a stock ticker is never treated as a stock.

## Why Base, why now

- **The asset only exists here.** Coinbase tokenized stocks launched on Base in August 2026 as B20
  tokens: real shares, self-custodied, readable by anyone.
- **Base wants stocks to do more than trade.** Perkz gives holding itself a purpose, which is a
  reason to keep shares onchain and in a wallet.
- **The holders are international.** These stocks are offered outside the US. For many of those
  holders, owning a piece of a global company is new and meaningful. Recognition matters more there.
- **Every perk is a reason to hold.** Issuers reward time held, so Perkz pushes toward patient
  ownership.

## What's real and what isn't yet

| Working today | Not yet |
|---|---|
| Live balances and holding periods from Base mainnet | A redemption or claim by a holder outside the team. The one real claim so far is our own |
| Sample pass, redeem flow, stamps, private proofs | More real issuers. Two real perks are live; the other eight are labelled samples |
| Embeddable button, popup, demo checkout with server-side verify | Webhooks and automatic revocation of standing memberships |
| QR "show to staff" mode and counter check | Shopify and Discord integrations, wallet passes, alerts |
| Perk builder with templates, optional logo and a live "who qualifies" count | Legal review of the terms, privacy policy and disclosures |
| Studio: publish, pause, cap, end, register onchain. Pausing or ending also switches the perk off in the registry, from the issuer's wallet | |
| Add, replace or remove an issuer logo after publishing | |
| Agent-drafted perks: draft by API, approve and publish from your wallet | |
| A real onchain claim: [first stamp on Base](https://basescan.org/tx/0x703b59487fbadc735bb46b9dafaf95b59a7d1d2fe5fdb32ad21dfe0ad733f1f0), 10 Dec 2026 | |
| Postgres storage, deployed on Vercel | |

## In this repo

```
apps/web     The product. Next.js 16, React 19, Tailwind 4, wagmi + viem
contracts    PerkzRegistry and its tests (Foundry)
docs         SPEC.md (product, design, engineering) · CREDENTIALS.md (environment)
             video/ (the launch film: source, site captures, renderer) · social/ (X kit)
```

## Run it

```bash
pnpm install
pnpm dev
```

It runs with no configuration: sessions and signing keys are generated per process, balances come
from the public Base RPC, and the sample pass needs no wallet. Holding periods and the qualifying
count need `ALCHEMY_API_KEY`. See [docs/CREDENTIALS.md](docs/CREDENTIALS.md).

```bash
pnpm --filter web test        # unit tests, no extra dependencies
pnpm --filter web lint
pnpm --filter web typecheck
```

The same three run on every push ([CI](https://github.com/successaje/perkz/actions/workflows/ci.yml)).

```bash
cd contracts && forge install foundry-rs/forge-std --no-git && forge test
```

## Where this goes

1. **Reach.** Shopify app, Discord bot, webhooks, Apple and Google Wallet passes.
2. **Depth.** Tiers, shares that are lent or pooled still counting, several linked wallets, perks
   for holding through a split or a dividend.
3. **Trustless.** Browser-side storage proofs and an open perk standard, so any app can list and
   honour perks.
4. **The company itself.** Once independent shops prove owners respond, the natural next issuer is
   the listed company. Perkz becomes the place a company meets the people who own it.

## Disclosures

Perkz is not affiliated with, endorsed by, or sponsored by Coinbase, Base, or any company whose
stock is shown. Company names identify the tokenized stock only. Perks are benefits offered by the
issuer of each perk. They are not shareholder rights and never include voting rights in any
company. Tokenized stocks are available only in eligible jurisdictions outside the US. Perkz does
not sell, trade or price securities, and nothing here is investment advice.
