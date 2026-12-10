// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Script, console} from "forge-std/Script.sol";
import {PerkzRegistry} from "../src/PerkzRegistry.sol";

/// forge script script/Deploy.s.sol --rpc-url $BASE_RPC_URL --broadcast --verify
/// Requires PERKZ_VERIFIER_ADDRESS: the address whose key signs tenure attestations.
contract Deploy is Script {
    function run() external {
        address verifier = vm.envAddress("PERKZ_VERIFIER_ADDRESS");
        vm.startBroadcast();
        PerkzRegistry registry = new PerkzRegistry(verifier);
        vm.stopBroadcast();
        console.log("PerkzRegistry:", address(registry));
    }
}
