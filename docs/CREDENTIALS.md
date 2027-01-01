# Credentials

Everything runs locally with none of these: sessions and signing keys are
generated per process, balances are read through the public Base RPC, and the
sample pass needs no wallet. The list below is what turns that into a real
deployment. Put values in `apps/web/.env.local`; never commit them.

| # | Variable | What it is | Where to get it | Needed for |
|---|---|---|---|---|
| 1 | `ALCHEMY_API_KEY` | Alchemy API key; the free tier covers Base | dashboard.alchemy.com → create app → Base Mainnet | Holding periods, and a reliable RPC. Without it only "no minimum" perks verify. (`ETHERSCAN_API_KEY` also works, but Base needs a paid Etherscan plan) |
| 2 | `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` | Reown project id | cloud.reown.com | Mobile-wallet QR in the connect dialog |
| 3 | `BASE_RPC_URL`, `NEXT_PUBLIC_BASE_RPC_URL` | Base mainnet RPC endpoint | Coinbase Developer Platform, Alchemy or QuickNode | Reliable balance reads under load |
| 4 | `MAINNET_RPC_URL` (optional) | Ethereum mainnet RPC endpoint | Alchemy or QuickNode | Reading a wallet's Basename through `/api/name`, which resolves it on Ethereum mainnet. Without it the default public endpoint is used, and a failed lookup shows the short address |
| 5 | `PERKZ_SECRET` | 32 random bytes | `openssl rand -hex 32` | Production sessions and holder pseudonyms |
| 6 | `PASS_SIGNING_JWK` | Ed25519 private key (JWK) | Command in `.env.example` | Production pass tokens |
| 7 | `DATABASE_URL` | Postgres connection string | Neon, Supabase or Vercel Postgres | Replacing the local JSON store |
| 8 | Deployer wallet + Basescan key | A funded Base wallet, used once | Your own wallet | Deploying `PerkzRegistry` |
| 9 | `PERKZ_VERIFIER_ADDRESS` + its key | A dedicated signing key for tenure attestations | Generate a fresh key; keep it server-side | Onchain claims with a holding period |
| 10 | Hosting | Vercel project linked to this repo | vercel.com | A public URL |
| 11 | Domain | e.g. `perkz.xyz` | Any registrar | Production; SIWE binds to the domain |

Not credentials, but needed before launch:

- **Base brand assets.** The footer uses a plain blue square next to "Built on
  Base". Swap in the official lockup from `brand.base.org/base-brand.zip`.
- **A wallet holding tokenized stocks**, to test the real path end to end.
  These are available only in eligible jurisdictions outside the US.
- **Legal review** of `/legal/*`. The current text is a plain-language draft.

## Status (10 Dec 2026)

Live at https://perkz.fun (Vercel project `perkz`, team "successaje's projects"). The original address, https://perkz-delta.vercel.app, still works and must keep working: the eight perks registered onchain store links to it.

| Item | State |
|---|---|
| `ALCHEMY_API_KEY` | Set locally and on Vercel (app "Perkz", Base Mainnet) |
| `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` | Set locally and on Vercel |
| `PERKZ_SECRET`, `PASS_SIGNING_JWK` | Generated; set locally and on Vercel |
| `DATABASE_URL` | Neon Postgres `perkz-db` (free plan), connected through Vercel |
| `ETHERSCAN_API_KEY` | Set locally. Used to verify the contract on Basescan; its free plan does not serve Base transfer history |
| `PERKZ_VERIFIER_KEY` | Generated; set locally and on Vercel. Public address `0x4a477e7Cb0EE63D685a205b49410dcf912ba1BAd` |
| `NEXT_PUBLIC_BUILDER_CODE` | Set locally and on Vercel; appended to every onchain claim |
| Contract deployment | Live on Base at `0xD471AE011F565a28Cfa29c63f6F36727ac47602E`; verified on Basescan; all eight sample perks registered |
| `NEXT_PUBLIC_PERKZ_REGISTRY_ADDRESS` | Set locally and on Vercel |
| Custom domain | `perkz.fun`, bought through Vercel on 10 Dec 2026 for one year ($1.99; renews at $27) |
