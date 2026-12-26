# Perkz on X: profile and posts

Everything for setting up the account and the first posts. Images are in this folder.

## Profile

| Field | Use |
|---|---|
| Name | Perkz |
| Handle | `@perkzonbase` (created 11 Dec 2026): https://x.com/perkzonbase |
| Bio (140 of 160 characters) | Own the stock. Get the perks. Shareholder perks for tokenized stocks on Base: prove you hold with one free signature. Not investment advice. |
| Location | Base |
| Website | https://perkz.fun |
| Profile picture | `x-profile-picture.png` (1024×1024; X crops it to a circle, the mark stays inside) |
| Banner | `x-banner.png` (1500×500; the bottom-left corner is left empty for the profile picture) |
| Pinned post | The submission post, once it is up |

## Posts

Post 1 to 3 a few hours apart, each tagging @buildonbase: the form asks for three build-in-public links. Post 4 is optional. The submission post goes last, with the video.

X counts any link as 23 characters; the counts below allow for that.

### 1 · numbers (post-numbers.png)

241 of 280 characters.

```
We replayed every transfer of Tesla's tokenized stock on Base. 1.14 million of them.

8,475 wallets hold it. Only 274 hold a tenth of a share or more.

Most owners are small. They still count, so Perkz perks start at 0.1 share.

@buildonbase
```

### 2 · checkout (post-checkout.png)

259 of 280 characters.

```
A shop pastes one script tag. A shareholder clicks "I'm a shareholder", signs once, and the total drops.

The shop's server learns "holds 0.1+ TSLA, 30+ days". Never the address. Never the balance.

Try the demo checkout: perkz.fun/demo/shop

@buildonbase
```

### 3 · onchain (post-onchain.png)

254 of 280 characters.

```
First holder claim on PerkzRegistry, live and verified on Base.

isMember(perk, wallet) reads your share balance when it's called. Sell the shares and it turns false on its own. No keeper, no revocation transaction.

basescan.org/address/0xD471AE011F565a28Cfa29c63f6F36727ac47602E

@buildonbase
```

### 4 · founding holder (no image; the link shows its own card)

224 of 280 characters.

```
The first 100 holders of tokenized NVDA on Base can claim a Founding Holder spot on Perkz.

Needs 0.01 share. One free signature to redeem, one optional transaction to stamp it onchain.

perkz.fun/perks/perkz-founding-holder-one-of-the-first-1d50

@buildonbase
```

### Submission post (attach the demo video; post-launch.png if the video isn't ready)

263 of 280 characters.

```
You own a piece of the company. Has anyone ever said thanks?

Perkz turns tokenized shares on Base into a membership card. Prove you hold with one free signature, get the perk, lose it when you sell.

Built for Stocks Maxxing @buildonbase

perkz.fun
```

## Posts after the hackathon

One a day. Each image is 1600×900; attach it to the post. The first post needs no image: its link has its own preview card.

### 5 · agents (no image; the link carries the card)

```
An AI agent can now draft a perk on Perkz.

It sends the perk to one endpoint and hands you a link. You read it, and publish from your own wallet. The agent never holds a key.

perkz.fun/agents
```

### 6 · pause (post-pause.png)

```
Pausing a perk on Perkz now pauses it onchain too.

One transaction from the issuer's wallet switches it off in the registry. If the wallet says no, nothing changes anywhere. The site and the chain can't disagree.
```

### 7 · logo (post-logo.png)

```
Issuers can now add or replace their logo after publishing a perk.

One rule we enforce in the product: never the logo of the company whose stock you're rewarding. The perk is yours, not theirs.
```

### 8 · tests (post-tests.png)

The image says 25 tests as of 22 Dec 2026. Update the number in `generate.mjs` and render again if you post it later.

```
Perkz now runs its tests on every push.

25 so far, including the check that stops anyone linking their perk to someone else's onchain registration.

github.com/successaje/perkz
```

### 9 · the old idea (post-offchain.png)

Sources for every figure are in the main README, under "This already exists off chain".

```
Shareholder perks aren't new. About 1,600 listed companies in Japan run them, roughly 40% of the market.

Elsewhere they faded once shares moved into brokers' accounts and companies lost sight of their holders.

Onchain, proving you hold is one free signature.

perkz.fun
```

### Holiday card (happy-holidays.gif)

A six-second loop, 960×540. Made from `holiday.html` with `node render-gif.mjs happy-holidays.gif`.

```
Happy holidays from Perkz.

Admit everyone. No shares required.

Thank you for a year of building. See you in 2027.
```

## Rules for anything else you post

- No prices, returns, or whether to buy a stock.
- The eight sample perks are from fictional shops. Never present them as real businesses.
- The one onchain claim so far is our own wallet. Say "first claim", not "users are claiming".
- Numbers with a holding period (for example "207 qualify at 30 days") are upper bounds. Prefer the exact ones used above.
- Do not use Base's or Coinbase's logo in images, and do not imply endorsement.

## Remaking the images

`generate.mjs` writes one HTML page per image; render each with headless Chrome at the size it prints (`--screenshot`, `--window-size`).
