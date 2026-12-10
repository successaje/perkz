// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

/// @notice The slice of a B20 tokenized stock this registry reads. `balanceOfUI` returns
/// share-equivalents: the raw balance scaled by the token's current multiplier, so splits and
/// reinvested dividends are already applied.
interface IShareToken {
    function balanceOfUI(address account) external view returns (uint256);
}

/// @title PerkzRegistry
/// @notice Onchain rules for shareholder perks. Anyone can publish a perk against a tokenized
/// stock. A holder claims it once; membership then follows their live balance, so selling the
/// shares ends it with no keeper, oracle or revocation transaction.
///
/// Trust model: share counts are read from the token at call time and are trustless. Holding
/// periods cannot be read from state, so they are attested by an offchain verifier with an
/// EIP-712 signature. Perks with no holding period need no signature at all.
contract PerkzRegistry {
    struct Perk {
        address issuer;
        address token;
        uint128 minShares; // share-equivalents, in the token's decimals
        uint32 minHoldSeconds;
        bool active;
        string metadataURI;
    }

    bytes32 private constant DOMAIN_TYPEHASH =
        keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)");
    bytes32 public constant TENURE_TYPEHASH =
        keccak256("Tenure(address account,address token,uint256 heldSince,uint256 deadline)");
    uint256 private constant SECP256K1_HALF_N =
        0x7FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF5D576E7357A4501DDFE92F46681B20A0;

    address public owner;
    address public verifier;
    uint256 public perkCount;

    mapping(uint256 perkId => Perk) private _perks;
    mapping(uint256 perkId => mapping(address account => uint64)) public claimedAt;

    event PerkCreated(uint256 indexed perkId, address indexed issuer, address indexed token, uint128 minShares, uint32 minHoldSeconds, string metadataURI);
    event PerkStatusChanged(uint256 indexed perkId, bool active);
    event Claimed(uint256 indexed perkId, address indexed account, uint256 shares);
    event VerifierChanged(address indexed verifier);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    error NotOwner();
    error NotIssuer();
    error ZeroAddress();
    error UnknownPerk();
    error PerkInactive();
    error AlreadyClaimed();
    error NotEnoughShares(uint256 held, uint256 required);
    error HeldTooBriefly(uint256 heldFor, uint256 required);
    error AttestationExpired();
    error InvalidAttestation();

    constructor(address verifier_) {
        if (verifier_ == address(0)) revert ZeroAddress();
        owner = msg.sender;
        verifier = verifier_;
        emit OwnershipTransferred(address(0), msg.sender);
        emit VerifierChanged(verifier_);
    }

    // ───────────── Issuers ─────────────

    function createPerk(address token, uint128 minShares, uint32 minHoldSeconds, string calldata metadataURI)
        external
        returns (uint256 perkId)
    {
        if (token == address(0)) revert ZeroAddress();
        perkId = ++perkCount;
        _perks[perkId] = Perk(msg.sender, token, minShares, minHoldSeconds, true, metadataURI);
        emit PerkCreated(perkId, msg.sender, token, minShares, minHoldSeconds, metadataURI);
    }

    function setActive(uint256 perkId, bool active) external {
        Perk storage perk = _perk(perkId);
        if (msg.sender != perk.issuer) revert NotIssuer();
        perk.active = active;
        emit PerkStatusChanged(perkId, active);
    }

    // ───────────── Holders ─────────────

    /// @notice Claim a perk. `heldSince`, `deadline` and `signature` are ignored when the perk
    /// has no holding period.
    function claim(uint256 perkId, uint256 heldSince, uint256 deadline, bytes calldata signature) external {
        Perk storage perk = _perk(perkId);
        if (!perk.active) revert PerkInactive();
        if (claimedAt[perkId][msg.sender] != 0) revert AlreadyClaimed();

        uint256 shares = IShareToken(perk.token).balanceOfUI(msg.sender);
        if (shares < perk.minShares) revert NotEnoughShares(shares, perk.minShares);

        if (perk.minHoldSeconds != 0) {
            if (block.timestamp > deadline) revert AttestationExpired();
            bytes32 structHash = keccak256(abi.encode(TENURE_TYPEHASH, msg.sender, perk.token, heldSince, deadline));
            if (_recover(_hashTypedData(structHash), signature) != verifier) revert InvalidAttestation();
            uint256 heldFor = heldSince >= block.timestamp ? 0 : block.timestamp - heldSince;
            if (heldFor < perk.minHoldSeconds) revert HeldTooBriefly(heldFor, perk.minHoldSeconds);
        }

        claimedAt[perkId][msg.sender] = uint64(block.timestamp);
        emit Claimed(perkId, msg.sender, shares);
    }

    // ───────────── Views ─────────────

    function getPerk(uint256 perkId) external view returns (Perk memory) {
        return _perk(perkId);
    }

    /// @notice True while `account` holds enough shares right now. Ignores holding period.
    function isEligible(uint256 perkId, address account) public view returns (bool) {
        Perk storage perk = _perk(perkId);
        return perk.active && IShareToken(perk.token).balanceOfUI(account) >= perk.minShares;
    }

    /// @notice True if `account` claimed the perk and still holds enough shares.
    /// Flips to false as soon as the shares are sold or moved.
    function isMember(uint256 perkId, address account) external view returns (bool) {
        return claimedAt[perkId][account] != 0 && isEligible(perkId, account);
    }

    function domainSeparator() public view returns (bytes32) {
        return keccak256(
            abi.encode(DOMAIN_TYPEHASH, keccak256("PerkzRegistry"), keccak256("1"), block.chainid, address(this))
        );
    }

    // ───────────── Admin ─────────────

    function setVerifier(address verifier_) external {
        if (msg.sender != owner) revert NotOwner();
        if (verifier_ == address(0)) revert ZeroAddress();
        verifier = verifier_;
        emit VerifierChanged(verifier_);
    }

    function transferOwnership(address newOwner) external {
        if (msg.sender != owner) revert NotOwner();
        if (newOwner == address(0)) revert ZeroAddress();
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }

    // ───────────── Internal ─────────────

    function _perk(uint256 perkId) private view returns (Perk storage perk) {
        perk = _perks[perkId];
        if (perk.issuer == address(0)) revert UnknownPerk();
    }

    function _hashTypedData(bytes32 structHash) private view returns (bytes32) {
        return keccak256(abi.encodePacked("\x19\x01", domainSeparator(), structHash));
    }

    function _recover(bytes32 digest, bytes calldata signature) private pure returns (address signer) {
        if (signature.length != 65) revert InvalidAttestation();
        bytes32 r = bytes32(signature[0:32]);
        bytes32 s = bytes32(signature[32:64]);
        uint8 v = uint8(signature[64]);
        if (uint256(s) > SECP256K1_HALF_N || (v != 27 && v != 28)) revert InvalidAttestation();
        signer = ecrecover(digest, v, r, s);
        if (signer == address(0)) revert InvalidAttestation();
    }
}
