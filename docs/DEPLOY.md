# Putting Perkz onchain

> **Status, 10 Dec 2026.** `PerkzRegistry` is live on Base at
> [`0xD471AE011F565a28Cfa29c63f6F36727ac47602E`](https://basescan.org/address/0xD471AE011F565a28Cfa29c63f6F36727ac47602E),
> deployed from `0x9384…EDda` with the correct verifier. Source is verified on Basescan. Sample perks 1 to 3 are registered;
> 4 to 8 are not yet. To finish, run `script/SeedRemaining.s.sol` (see "Finishing a partial run").

The app is ready for onchain claims. Three things are needed from the project owner, in this order.
None of them involve sharing a private key with anyone.

## 1. Get a Builder Code

Register the project on the Base Dashboard and copy the code from
**Settings → Project Settings → Builder Code** (it looks like `bc_b7k3p9da`).

Set it as `NEXT_PUBLIC_BUILDER_CODE` in `apps/web/.env.local` and in the Vercel project. Every
onchain claim then carries the code, so the activity is attributed to Perkz.

## 2. Deploy the registry

You need a wallet with a little ETH on Base. Deployment plus the eight sample perks costs well under
a dollar in fees.

Import the wallet into Foundry's encrypted keystore once (the key is typed into your own terminal
and never leaves your machine):

```bash
cast wallet import perkz-deployer --interactive
```

Then deploy. The verifier address below is the public address of the app's `PERKZ_VERIFIER_KEY`,
which is already set locally and on Vercel.

```bash
cd contracts
forge install foundry-rs/forge-std --no-git   # once
export PERKZ_VERIFIER_ADDRESS=0x4a477e7Cb0EE63D685a205b49410dcf912ba1BAd
forge script script/Deploy.s.sol \
  --rpc-url https://mainnet.base.org \
  --account perkz-deployer \
  --broadcast
```

The script prints `PerkzRegistry: 0x…` and registers the eight sample perks as ids 1 to 8, which is
the order the app expects.

Optional, to show verified source on Basescan: add `--verify --etherscan-api-key <key>`.

## 3. Tell the app where it is

Set `NEXT_PUBLIC_PERKZ_REGISTRY_ADDRESS` to the printed address in `apps/web/.env.local` and in the
Vercel project, then redeploy. "Stamp it onchain" appears after a real-wallet redemption.

## Finishing a partial run

`SeedRemaining.s.sol` reads how many perks exist and creates only the missing ones. It checks that
the existing ones match the sample order first, and it is safe to run again.

```bash
cd contracts
PERKZ_REGISTRY=0xD471AE011F565a28Cfa29c63f6F36727ac47602E forge script script/SeedRemaining.s.sol \
  --rpc-url https://mainnet.base.org --account perkz-deployer --broadcast
```

## What has been tested

On a local chain with Base's chain id:

- the app's own signing code produces an attestation the contract accepts;
- an attestation from any other key is rejected (`InvalidAttestation`);
- a claim with the Builder Code suffix appended succeeds, and the calldata ends in the ERC-8021 marker;
- `isMember` turns false once the holder sells below the minimum.

Not yet tested: a claim on Base mainnet from a wallet holding a real tokenized stock.

## If the verifier key ever leaks

Generate a new key, set it as `PERKZ_VERIFIER_KEY`, and call `setVerifier(newAddress)` on the
registry from the deployer wallet. Share counts are always checked by the contract itself, so a
leaked verifier key can only misstate how long shares have been held.
