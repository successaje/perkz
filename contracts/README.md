# Perkz contracts

`PerkzRegistry` keeps perk rules onchain. Share counts are read live from the
B20 token (`balanceOfUI`), so `isMember` turns false the moment shares are sold.
Holding periods are attested by the Perkz verifier with an EIP-712 signature.

```bash
forge install foundry-rs/forge-std --no-git   # once
forge test
```

Deploy to Base:

```bash
export PERKZ_VERIFIER_ADDRESS=0x…   # address of the attestation signing key
forge script script/Deploy.s.sol --rpc-url $BASE_RPC_URL --broadcast --verify
```
