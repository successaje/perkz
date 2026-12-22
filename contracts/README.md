# Perkz contracts

`PerkzRegistry` keeps perk rules onchain. Share counts are read live from the
B20 token (`balanceOfUI`), so `isMember` turns false the moment shares are sold.
Holding periods are attested by the Perkz verifier with an EIP-712 signature.

## Reading the registry

| Call | Returns |
|---|---|
| `getPerk(id)` | The rule: issuer, token, `minShares`, `minHoldSeconds`, `active`, `metadataURI`. Reverts `UnknownPerk` for an id that was never created. |
| `isEligible(id, account)` | True while the perk is active and the account's live `balanceOfUI` is at least `minShares`. Ignores the holding period and whether the account claimed. |
| `isMember(id, account)` | True if the account has claimed the perk **and** `isEligible` still holds. Selling below the minimum, or the issuer pausing the perk with `setActive(id, false)`, makes it false at once. Buying back makes it true again without a new claim. |
| `claimedAt(id, account)` | Block timestamp of the claim, or 0 if never claimed. |

Notes for integrators:

- A wallet claims each perk once (`AlreadyClaimed`). The holding period is checked only at claim
  time; afterwards membership follows the balance alone.
- `claim` needs a verifier signature only when `minHoldSeconds` is not 0. The signed message is
  EIP-712 `Tenure(address account, address token, uint256 heldSince, uint256 deadline)` under the
  domain name `PerkzRegistry`, version `1`, with the chain id and this contract's address.
- Only the perk's issuer can pause or resume it. Only the registry owner can change the verifier
  or transfer ownership. Neither can alter a perk's rule: there is no function to do so.

```bash
forge install foundry-rs/forge-std --no-git   # once
forge test
```

Deploy to Base:

```bash
export PERKZ_VERIFIER_ADDRESS=0x…   # address of the attestation signing key
forge script script/Deploy.s.sol --rpc-url $BASE_RPC_URL --broadcast --verify
```
