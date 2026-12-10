// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Test} from "forge-std/Test.sol";
import {PerkzRegistry} from "../src/PerkzRegistry.sol";

/// @dev Minimal stand-in for a B20 tokenized stock: raw balances plus a multiplier.
contract MockShareToken {
    mapping(address => uint256) public balanceOf;
    uint256 public uiMultiplier = 1e18;

    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
    }

    function transfer(address to, uint256 amount) external {
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
    }

    function setMultiplier(uint256 m) external {
        uiMultiplier = m;
    }

    function balanceOfUI(address account) external view returns (uint256) {
        return balanceOf[account] * uiMultiplier / 1e18;
    }
}

contract PerkzRegistryTest is Test {
    PerkzRegistry registry;
    MockShareToken token;

    uint256 constant VERIFIER_KEY = 0xA11CE;
    address verifier = vm.addr(VERIFIER_KEY);
    address issuer = makeAddr("issuer");
    address holder = makeAddr("holder");
    address other = makeAddr("other");

    uint128 constant ONE_SHARE = 1e8; // B20 stocks use 8 decimals
    uint32 constant THIRTY_DAYS = 30 days;

    function setUp() public {
        vm.warp(1_800_000_000);
        registry = new PerkzRegistry(verifier);
        token = new MockShareToken();
    }

    function _create(uint128 minShares, uint32 minHold) internal returns (uint256 id) {
        vm.prank(issuer);
        id = registry.createPerk(address(token), minShares, minHold, "ipfs://perk");
    }

    function _attest(uint256 key, address account, uint256 heldSince, uint256 deadline)
        internal
        view
        returns (bytes memory)
    {
        bytes32 structHash =
            keccak256(abi.encode(registry.TENURE_TYPEHASH(), account, address(token), heldSince, deadline));
        bytes32 digest = keccak256(abi.encodePacked("\x19\x01", registry.domainSeparator(), structHash));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(key, digest);
        return abi.encodePacked(r, s, v);
    }

    function test_createPerk_storesRule() public {
        uint256 id = _create(ONE_SHARE, THIRTY_DAYS);
        PerkzRegistry.Perk memory perk = registry.getPerk(id);
        assertEq(perk.issuer, issuer);
        assertEq(perk.token, address(token));
        assertEq(perk.minShares, ONE_SHARE);
        assertEq(perk.minHoldSeconds, THIRTY_DAYS);
        assertTrue(perk.active);
        assertEq(registry.perkCount(), 1);
    }

    function test_claim_withoutHoldingPeriod_needsNoSignature() public {
        uint256 id = _create(ONE_SHARE, 0);
        token.mint(holder, ONE_SHARE);
        vm.prank(holder);
        registry.claim(id, 0, 0, "");
        assertTrue(registry.isMember(id, holder));
    }

    function test_claim_revertsBelowMinimum() public {
        uint256 id = _create(ONE_SHARE, 0);
        token.mint(holder, ONE_SHARE - 1);
        vm.prank(holder);
        vm.expectRevert(abi.encodeWithSelector(PerkzRegistry.NotEnoughShares.selector, ONE_SHARE - 1, ONE_SHARE));
        registry.claim(id, 0, 0, "");
    }

    function test_claim_withAttestedTenure() public {
        uint256 id = _create(ONE_SHARE, THIRTY_DAYS);
        token.mint(holder, 2 * ONE_SHARE);
        uint256 heldSince = block.timestamp - 41 days;
        uint256 deadline = block.timestamp + 15 minutes;
        bytes memory sig = _attest(VERIFIER_KEY, holder, heldSince, deadline);
        vm.prank(holder);
        registry.claim(id, heldSince, deadline, sig);
        assertTrue(registry.isMember(id, holder));
        assertEq(registry.claimedAt(id, holder), block.timestamp);
    }

    function test_claim_revertsWhenHeldTooBriefly() public {
        uint256 id = _create(ONE_SHARE, THIRTY_DAYS);
        token.mint(holder, ONE_SHARE);
        uint256 heldSince = block.timestamp - 12 days;
        uint256 deadline = block.timestamp + 15 minutes;
        bytes memory sig = _attest(VERIFIER_KEY, holder, heldSince, deadline);
        vm.prank(holder);
        vm.expectRevert(abi.encodeWithSelector(PerkzRegistry.HeldTooBriefly.selector, 12 days, THIRTY_DAYS));
        registry.claim(id, heldSince, deadline, sig);
    }

    function test_claim_revertsOnWrongSigner() public {
        uint256 id = _create(ONE_SHARE, THIRTY_DAYS);
        token.mint(holder, ONE_SHARE);
        uint256 heldSince = block.timestamp - 60 days;
        uint256 deadline = block.timestamp + 15 minutes;
        bytes memory sig = _attest(0xBAD, holder, heldSince, deadline);
        vm.prank(holder);
        vm.expectRevert(PerkzRegistry.InvalidAttestation.selector);
        registry.claim(id, heldSince, deadline, sig);
    }

    function test_claim_revertsWhenAttestationIsForSomeoneElse() public {
        uint256 id = _create(ONE_SHARE, THIRTY_DAYS);
        token.mint(other, ONE_SHARE);
        uint256 heldSince = block.timestamp - 60 days;
        uint256 deadline = block.timestamp + 15 minutes;
        bytes memory sig = _attest(VERIFIER_KEY, holder, heldSince, deadline);
        vm.prank(other);
        vm.expectRevert(PerkzRegistry.InvalidAttestation.selector);
        registry.claim(id, heldSince, deadline, sig);
    }

    function test_claim_revertsAfterDeadline() public {
        uint256 id = _create(ONE_SHARE, THIRTY_DAYS);
        token.mint(holder, ONE_SHARE);
        uint256 heldSince = block.timestamp - 60 days;
        uint256 deadline = block.timestamp + 15 minutes;
        bytes memory sig = _attest(VERIFIER_KEY, holder, heldSince, deadline);
        vm.warp(deadline + 1);
        vm.prank(holder);
        vm.expectRevert(PerkzRegistry.AttestationExpired.selector);
        registry.claim(id, heldSince, deadline, sig);
    }

    function test_claim_revertsTwice() public {
        uint256 id = _create(ONE_SHARE, 0);
        token.mint(holder, ONE_SHARE);
        vm.startPrank(holder);
        registry.claim(id, 0, 0, "");
        vm.expectRevert(PerkzRegistry.AlreadyClaimed.selector);
        registry.claim(id, 0, 0, "");
        vm.stopPrank();
    }

    function test_membership_endsWhenSharesAreSold() public {
        uint256 id = _create(ONE_SHARE, 0);
        token.mint(holder, ONE_SHARE);
        vm.startPrank(holder);
        registry.claim(id, 0, 0, "");
        assertTrue(registry.isMember(id, holder));
        token.transfer(other, ONE_SHARE / 2);
        vm.stopPrank();
        assertFalse(registry.isMember(id, holder));
        assertFalse(registry.isMember(id, other)); // holding alone is not membership
    }

    function test_membership_returnsWhenSharesAreBoughtBack() public {
        uint256 id = _create(ONE_SHARE, 0);
        token.mint(holder, ONE_SHARE);
        vm.startPrank(holder);
        registry.claim(id, 0, 0, "");
        token.transfer(other, ONE_SHARE);
        vm.stopPrank();
        assertFalse(registry.isMember(id, holder));
        token.mint(holder, ONE_SHARE);
        assertTrue(registry.isMember(id, holder));
    }

    function test_eligibility_followsTheMultiplier() public {
        uint256 id = _create(ONE_SHARE, 0);
        token.mint(holder, ONE_SHARE / 2); // half a share
        assertFalse(registry.isEligible(id, holder));
        token.setMultiplier(2e18); // 2-for-1 split: raw balance unchanged, shares doubled
        assertTrue(registry.isEligible(id, holder));
    }

    function test_pause_onlyIssuer_andBlocksClaims() public {
        uint256 id = _create(ONE_SHARE, 0);
        token.mint(holder, ONE_SHARE);

        vm.prank(other);
        vm.expectRevert(PerkzRegistry.NotIssuer.selector);
        registry.setActive(id, false);

        vm.prank(issuer);
        registry.setActive(id, false);
        assertFalse(registry.isEligible(id, holder));

        vm.prank(holder);
        vm.expectRevert(PerkzRegistry.PerkInactive.selector);
        registry.claim(id, 0, 0, "");
    }

    function test_unknownPerk_reverts() public {
        vm.expectRevert(PerkzRegistry.UnknownPerk.selector);
        registry.isEligible(99, holder);
    }

    function test_setVerifier_onlyOwner() public {
        vm.prank(other);
        vm.expectRevert(PerkzRegistry.NotOwner.selector);
        registry.setVerifier(other);

        registry.setVerifier(other);
        assertEq(registry.verifier(), other);
    }

    function testFuzz_claim_respectsMinimum(uint128 minShares, uint128 balance) public {
        minShares = uint128(bound(minShares, 1, type(uint64).max));
        balance = uint128(bound(balance, 0, type(uint64).max));
        uint256 id = _create(minShares, 0);
        token.mint(holder, balance);
        vm.prank(holder);
        if (balance < minShares) {
            vm.expectRevert(abi.encodeWithSelector(PerkzRegistry.NotEnoughShares.selector, balance, minShares));
            registry.claim(id, 0, 0, "");
        } else {
            registry.claim(id, 0, 0, "");
            assertTrue(registry.isMember(id, holder));
        }
    }
}
