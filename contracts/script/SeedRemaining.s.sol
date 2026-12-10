// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Script, console} from "forge-std/Script.sol";
import {PerkzRegistry} from "../src/PerkzRegistry.sol";

/// Finishes registering the eight sample perks on an existing registry. It reads how many perks
/// already exist and creates only the ones after that, so it is safe to run again after a partial
/// run. It refuses to run if the count is not what a clean sample deployment would have.
///
///   export PERKZ_REGISTRY=0x…
///   forge script script/SeedRemaining.s.sol --rpc-url $BASE_RPC_URL --broadcast --account <keystore-name>
contract SeedRemaining is Script {
    uint128 constant SHARE = 1e8;
    string constant BASE_URI = "https://perkz-delta.vercel.app/perks/";

    struct Sample {
        address token;
        uint128 minShares;
        uint32 minHold;
        string slug;
    }

    function samples() internal pure returns (Sample[8] memory s) {
        s[0] = Sample(0xb2000000000000000000001e800a7f5189430cD0, SHARE / 10, 30 days, "garage-nine-holders-ten");
        s[1] = Sample(0xb20000000000000000000078ee7ce2fE4908108C, SHARE / 2, 14 days, "tensor-club-earnings-room");
        s[2] = Sample(0xb200000000000000000000C2e324d24d7eEcd1fb, SHARE / 10, 90 days, "margin-notes-annual-letter");
        s[3] = Sample(0xb2000000000000000000007b9fcbd005511aCBd5, SHARE / 4, 0, "orbit-room-launch-seats");
        s[4] = Sample(0xb2000000000000000000004884b426556b92883d, SHARE / 10, 30 days, "stacks-bookshop-fifteen");
        s[5] = Sample(0xb2000000000000000000008bC8786B856E61707C, SHARE / 10, 7 days, "feedback-loop-early-access");
        s[6] = Sample(0xb2000000000000000000002D0BA3164cc74f58B7, SHARE / 10, 60 days, "search-party-holder-ama");
        s[7] = Sample(0xB200000000000000000000Ab99cFa739E253872B, SHARE / 10, 0, "blue-screen-diner-dessert");
    }

    function run() external {
        PerkzRegistry registry = PerkzRegistry(vm.envAddress("PERKZ_REGISTRY"));
        uint256 existing = registry.perkCount();
        require(existing <= 8, "registry has more perks than the sample set");
        Sample[8] memory s = samples();

        // Every perk already there must be the sample expected at that id.
        for (uint256 i = 0; i < existing; i++) {
            PerkzRegistry.Perk memory p = registry.getPerk(i + 1);
            require(p.token == s[i].token && p.minShares == s[i].minShares, "existing perk does not match the sample order");
        }

        vm.startBroadcast();
        for (uint256 i = existing; i < 8; i++) {
            registry.createPerk(s[i].token, s[i].minShares, s[i].minHold, string.concat(BASE_URI, s[i].slug));
        }
        vm.stopBroadcast();
        console.log("Perks before:", existing);
        console.log("Perks after: ", registry.perkCount());
    }
}
