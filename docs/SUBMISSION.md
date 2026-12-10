# Stocks Maxxing submission kit

Everything needed to submit Perkz: the demo script, the X posts, and an answer for every field on
the form. Text in `[brackets]` is yours to fill in.

## Deadline and steps

The campaign page says **11:59 PM UTC on 12 December 2026**. The form itself says 11:59 PM EST.
Treat the earlier one, UTC, as the deadline.

1. Record the demo (script below) with Loom or any screen recorder.
2. Post it on X, tagging **@buildonbase**. Copy the post's URL.
3. Fill in the [final submission form](https://forms.gle/VRVdzrCpBsSBXHNQA) using the answers below.

The first real onchain claim is done (10 Dec 2026), so the demo can show a real stamp.

---

## Demo video script (about 2 minutes)

Base's brief for this idea asks to see four things: **join, prove a holding, use a benefit, and
lose eligibility after selling**. The script hits all four, in that order.

Record at 1280×800 or larger, light mode, browser zoom 100%. Speak slowly; the pauses are fine.

| Time | On screen | Say |
|---|---|---|
| 0:00 | `perkz.fun`, hero | "You can own a piece of a company for years and it will never learn your name. Perkz changes that. If you hold tokenized stocks on Base, your wallet becomes a membership card." |
| 0:12 | Scroll to the numbers band | "These are real numbers, read from Base." Then read the two middle numbers off the screen: how many wallets hold the stock shown, and how many of them already qualify for a live perk. *(On 10 Dec it showed NVDA: 18,635 wallets, 4,181 qualifying. Say what is on screen, not these.)* |
| 0:24 | Click **Connect**, then your wallet (or **Try a sample pass**) | "Joining is one click. Perkz only reads balances. It can never move your shares." |
| 0:32 | **My pass** | "This is my pass. Every stock I hold, how many shares, and how long I've held them." |
| 0:42 | **Perks**, hover a few cards, open the Garage Nine perk | "Shops and communities decide what owners get. This one is ten percent off for anyone holding a tenth of a Tesla share for thirty days." |
| 0:54 | Click **Redeem**; let the checks run and the stamp land | "To prove it I sign one message. No transaction, no gas. Perkz checks the chain, and the ticket is stamped." |
| 1:06 | Open **What the issuer sees** | "The shop learns that I qualify. It never sees my address, my balance, or anything else I own." |
| 1:16 | Click **Show to staff**; then show `/scan` reading it as Valid | "In a shop, I show this code. Staff scan it with any phone camera and see valid or not." |
| 1:28 | `/demo/shop`, click **I'm a shareholder**, watch the total drop | "Online, it's one button. The shop's server checks the proof and the total drops from one sixty-eight to one fifty-one twenty." |
| 1:42 | Back on the perk, click **Stamp it onchain** *(real wallet only)* | "And I can make it permanent on Base. The contract checks my shares itself." |
| 1:52 | Landing page sliders: drag **Shares you hold** to zero | "Sell, and it's gone. Proofs expire in fifteen minutes, and the contract reads my live balance. Nobody has to police it." |
| 2:02 | **Create a perk**, change the minimum, watch the count | "Any shop can do this in three minutes, and see how many wallets qualify before they publish." |
| 2:12 | Hero again | "Own the stock. Get the perks. Perkz dot fun." |

**Checked on the live site on 11 Dec 2026**, desktop and phone width, light and dark: every step
below works with the sample pass. Two notes from that run:

- The demo checkout opens a small popup. Allow popups for perkz.fun before recording.
- At 1:42, use the Founding Holder perk with your own wallet: it already reads "Stamped on Base"
  with a link to the real transaction, so there is nothing to wait for on camera.

**If you are using the sample pass:** say so once, at 0:24: "I'm using a sample pass here so you can
follow along without a wallet." Skip the 1:42 row; the onchain stamp only appears for real wallets.

**If you hold a real tokenized stock:** use your wallet throughout, do the 1:42 stamp, and at 1:52
show the real thing if you are willing: sell below the minimum, reload the perk, and show it locked.

Do not say anything about prices, returns, or whether to buy a stock. Do not imply the fictional
shops are real businesses; the perks are labelled "Sample" on screen.

---

## X posts

### Submission post (attach the video)

```
You own a piece of the company. Has anyone ever said thanks?

Perkz turns tokenized shares on Base into a membership card. Prove you hold with one free signature, get the perk, lose it when you sell.

Built for Stocks Maxxing @buildonbase

perkz.fun
```

### Three build-in-public posts

The form asks for your top three progress posts. If you have not posted any yet, these are true
and can go out before you submit, a few hours apart. Tag @buildonbase on each.

```
We replayed every transfer of Tesla's tokenized stock on Base. 1,143,521 of them.

8,475 wallets hold it. Only 67 hold a full share for 30 days. 207 hold a tenth.

So Perkz perks start at 0.1 share. Most owners are small, and they count. @buildonbase
```

```
A shop pastes one script tag. A shareholder clicks "I'm a shareholder", signs once, and the total drops.

The shop's server learns "holds 0.1+ TSLA for 30+ days". Never the address. Never the balance.

Try the demo checkout: perkz.fun/demo/shop @buildonbase
```

```
PerkzRegistry is live and verified on Base.

isMember(perk, wallet) reads your share balance at call time. Sell your shares and it turns false on its own. No keeper, no revocation transaction.

basescan.org/address/0xD471AE011F565a28Cfa29c63f6F36727ac47602E @buildonbase
```

---

## Form answers

| Field | Answer |
|---|---|
| Email | `[your email]` |
| Full legal name | `[your legal name]` |
| Telegram handle | `[your handle]` |
| Twitter handle | `[your handle]` |
| Project name | Perkz |
| One liner | Shareholder perks for tokenized stocks on Base: prove you hold with one signature, get the perk, lose it when you sell. |
| Project socials | `[Perkz X account, if you make one; otherwise your own]` · https://perkz.fun |
| Builder Code | `[the value of NEXT_PUBLIC_BUILDER_CODE in apps/web/.env.local]` |
| Entry type | Build New |
| Primary Base track | Meme and Community Economies |
| Final partner | None |
| Deployment status | Live on Base Mainnet |
| Tokenized stocks integrated | Tick all ten. In "Other", write: "Reads all 236 Coinbase tokenized stocks on Base" |
| App / protocol contract address | `0xD471AE011F565a28Cfa29c63f6F36727ac47602E` (PerkzRegistry, verified on Basescan) |
| Project token + pool addresses | N/A |
| Token launch date | Leave blank |
| Live product URL | https://perkz.fun |
| GitHub / technical docs | https://github.com/successaje/perkz |
| Public X submission post URL | `[paste after posting]` |
| Top 3 build-in-public tweets | `[paste the three URLs]` |
| Collect and use contact details | Yes |
| Read the Official Rules | Yes |
| Conditions | Yes, I have read and accept |

### Project details (paste as one answer)

```
(i) User and problem
Holders of tokenized stocks, and the shops, creators and communities who want them as customers. Ownership is invisible: a shareholder and a stranger look the same at a checkout, the only proof is a brokerage statement nobody can verify, and only the company itself can run a shareholder programme. Tokenized stocks on Base make the register public and live, so anyone can reward owners. Perkz is the layer that makes that usable.

(ii) What is unique
- Tenure, not just balance. Perkz replays a wallet's transfer history so a perk can require "held 30 days", and only trusts the result if it reconciles with the live balance.
- Privacy. The issuer learns "holds 0.1+ TSLA for 30+ days" and a reference unique to that issuer. Never the address, the exact balance or other holdings.
- Selling is the off switch. Proofs last 15 minutes, and the onchain view isMember() reads the live share balance, so membership ends by itself.
- Built for merchants. A three-minute perk builder that shows how many wallets qualify before publishing, one script tag for an "I'm a shareholder" button, and a QR counter check for physical shops.
- No token, no trading. Perkz never buys, sells or prices a stock.

(iii) What shipped, all during the campaign (Dec 2026)
- perkz.fun: holder pass, explore page, redeem flow with private proofs, embeddable button with a demo checkout, QR "show to staff" mode and counter check, perk builder with templates and a live "who qualifies" count, issuer studio.
- PerkzRegistry on Base mainnet, verified, with all eight sample perks registered. Claims carry our Builder Code.
- A holder index over every transfer of ten tokenized stocks (about 22.6 million transfers), reconciled against reported supply.
- First real perk, published from Studio on 10 Dec 2026: "10% off at Turkey Republic, for as long as you hold", for holders of 0.1+ NVDAc (1,943 wallets qualified at publication). https://perkz.fun/perks/turkey-republic-10-off-at-turkey-republic-for-as-2a-7
- First holder claim onchain, 10 Dec 2026: "Founding Holder", open to the first hundred holders of 0.01+ NVDAc, claimed by our own wallet holding 0.023 NVDAc. isMember() now returns true for it and will turn false if the shares are sold. https://perkz.fun/perks/perkz-founding-holder-one-of-the-first-1d50
- The other eight perks shown are samples from fictional issuers, labelled as such.

(iv) How tokenized stocks are used
Perkz reads Coinbase tokenized stocks (B20) directly: share-equivalent balances via balanceOfUI so splits and reinvested dividends are applied, the public tokenized-stocks API for the stock list, multipliers and corporate actions, and transfer history for holding periods. The registry contract calls balanceOfUI on the stock token at claim time and on every isMember read. Holding a stock is the entire basis of the product.
```

### Core metrics (paste as one answer; update the bracketed numbers first)

```
Perkz has no token and no trading, so volume and token-holder metrics do not apply. Honest numbers as of [date]:

Onchain
- Contract: PerkzRegistry, live and verified on Base mainnet.
- Transactions: 14 (1 deployment, 8 sample registrations, 4 registrations from Studio, 1 holder claim). Two of the Studio registrations are unused duplicates from testing.
- Holder claims: 1, by the team's own wallet: https://basescan.org/tx/0x703b59487fbadc735bb46b9dafaf95b59a7d1d2fe5fdb32ad21dfe0ad733f1f0 (Founding Holder, perk 12, 10 Dec 2026).
- First transaction carrying our Builder Code: https://basescan.org/tx/0x0c8ad1e4f83560545e55d2537345b3417945648487136efadb5dc823daece831 (Turkey Republic's perk, registered as perk 9 on 10 Dec 2026).
- Source: https://basescan.org/address/0xD471AE011F565a28Cfa29c63f6F36727ac47602E

Addressable holders, read from Base
- 10 tokenized stocks fully indexed: about 22.6 million transfers, about 82,600 wallet-stock holdings.
- TSLAc: 8,475 holding wallets; 207 qualify at 0.1+ share held 30 days.
- NVDAc: 18,570 holding wallets. GOOGLc: 11,707. AAPLc: 11,352.
- Source: the live count at https://perkz.fun/studio/new

Usage
- Launched publicly on 10 Dec 2026. Real issuers: 2 (Turkey Republic, and Perkz itself). Redemptions by real wallets: 1, our own. [update if more] Unique wallets connected: [number, if known].
- We do not run analytics trackers, so we have no DAU or WAU figure.
```

### Support needed (paste)

```
Three things, in order:
1. Introductions to two or three merchants or communities on Base willing to run a first real perk. One real issuer matters more than any feature.
2. Guidance from the Coinbase tokenized-stocks team on how shares supplied to Aave or Morpho should count toward a holding, so lending a share does not cost a holder their perks.
3. Distribution inside Base App, where these holders already are.
```

---

## Strengthen it before you submit

In order of impact. None are required.

1. **Done: one real onchain claim.** Perk 12, by our own wallet. The next one that matters is a
   claim by someone who is not us: share the Founding Holder link with any NVDAc holder.
2. **Done: the repo is public** (10 Dec 2026). Its history was checked for secrets first.
3. **Post the three progress posts** so the form's build-in-public field has real links.
4. **Done: the real perk is onchain** as perk 9, with the Builder Code attached. Nobody has claimed that one yet.
