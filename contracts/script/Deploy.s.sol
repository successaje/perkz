// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Script, console} from "forge-std/Script.sol";
import {PerkzRegistry} from "../src/PerkzRegistry.sol";

/// Deploys PerkzRegistry on Base and registers the eight sample perks, in the order the app
/// expects (ids 1 to 8, matching `onchainId` in apps/web/src/data/perks.ts).
///
///   export PERKZ_VERIFIER_ADDRESS=0x…   # address of the app's PERKZ_VERIFIER_KEY
///   forge script script/Deploy.s.sol --rpc-url $BASE_RPC_URL --broadcast --account <keystore-name>
contract Deploy is Script {
    // Coinbase tokenized stocks on Base (8 decimals). From api.coinbase.com/v1/tokenized-stocks.
    address constant TSLA = 0xb2000000000000000000001e800a7f5189430cD0;
    address constant NVDA = 0xb20000000000000000000078ee7ce2fE4908108C;
    address constant AAPL = 0xb200000000000000000000C2e324d24d7eEcd1fb;
    address constant SPCX = 0xb2000000000000000000007b9fcbd005511aCBd5;
    address constant MSTR = 0xb2000000000000000000004884b426556b92883d;
    address constant META = 0xb2000000000000000000008bC8786B856E61707C;
    address constant GOOGL = 0xb2000000000000000000002D0BA3164cc74f58B7;
    address constant MSFT = 0xB200000000000000000000Ab99cFa739E253872B;

    uint128 constant SHARE = 1e8;
    string constant BASE_URI = "https://perkz-delta.vercel.app/perks/";

    function run() external {
        address verifier = vm.envAddress("PERKZ_VERIFIER_ADDRESS");
        vm.startBroadcast();
        PerkzRegistry registry = new PerkzRegistry(verifier);
        _add(registry, TSLA, SHARE / 10, 30 days, "garage-nine-holders-ten");
        _add(registry, NVDA, SHARE / 2, 14 days, "tensor-club-earnings-room");
        _add(registry, AAPL, SHARE / 10, 90 days, "margin-notes-annual-letter");
        _add(registry, SPCX, SHARE / 4, 0, "orbit-room-launch-seats");
        _add(registry, MSTR, SHARE / 10, 30 days, "stacks-bookshop-fifteen");
        _add(registry, META, SHARE / 10, 7 days, "feedback-loop-early-access");
        _add(registry, GOOGL, SHARE / 10, 60 days, "search-party-holder-ama");
        _add(registry, MSFT, SHARE / 10, 0, "blue-screen-diner-dessert");
        vm.stopBroadcast();
        console.log("PerkzRegistry:", address(registry));
        console.log("Perks registered:", registry.perkCount());
    }

    function _add(PerkzRegistry registry, address token, uint128 minShares, uint32 minHold, string memory slug)
        private
    {
        registry.createPerk(token, minShares, minHold, string.concat(BASE_URI, slug));
    }
}
