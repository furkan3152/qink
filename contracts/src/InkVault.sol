// SPDX-License-Identifier: MIT
pragma solidity 0.8.38;

import {InkSeal} from "./InkSeal.sol";

/// @title  InkVault
/// @notice An account that obeys one hash-based key instead of a wallet key. Holds anything: cats, other NFTs, tokens, ETH.
/// @dev    Deployed as a minimal proxy by InkVaults. No admin, no upgrade path, no pause. There is one way to make it act, `run`,
///         and one way to inherit it, `inherit`. It has no ERC-1271 on purpose: a vault must not sign marketplace orders.
///         If `guard` is set, that wallet has to send every `run` as well, so the key alone is not enough. An heir does not need it.
///         No outside audit yet.
contract InkVault {
    /// @dev `gas` is the least that must reach the call, zero if it does not matter. It is signed, because whoever sends the transaction
    ///      picks its gas, and a contract that swallows failures could otherwise be starved.
    struct Call {
        address to;
        uint256 value;
        uint256 gas;
        bytes data;
    }

    bytes32 public constant RUN = keccak256("QINK run(uint256 chain,address vault,uint256 nonce,uint256 deadline,bytes32 calls)");
    bytes32 public constant NEW_KEY = keccak256("QINK new key(uint256 chain,address vault,uint256 nonce,bytes32 key)");
    bytes32 public constant INHERIT = keccak256("QINK inherit(uint256 chain,address vault,uint256 nonce,address guard)");
    uint256 public constant MIN_PATIENCE = 30 days;

    InkSeal public immutable seal;
    address public immutable vaults;

    /// @notice SLH-DSA-SHA2-128s public key that commands this vault.
    bytes32 public key;
    /// @notice Second lock: the wallet that must send every `run`. Zero means the key alone is enough.
    address public guard;
    uint64 public lastSeen;
    /// @notice Goes up by one with every accepted signature, so none can be used twice.
    uint256 public nonce;
    /// @notice Key that may take over after `patience` seconds without a sign of life. Zero means nobody.
    bytes32 public heir;
    uint64 public patience;

    event Ran(uint256 indexed nonce, uint256 calls);
    event KeyChanged(bytes32 key);
    event GuardChanged(address guard);
    event HeirChanged(bytes32 heir, uint64 patience);
    event Inherited(bytes32 key, address guard);

    error NotVaults();
    error NotSelf();
    error NotGuard();
    error Expired();
    error BadSeal();
    error EmptyKey();
    error TooSoon(uint256 opensAt);
    error PatienceTooShort();
    error MoreGas();

    constructor(InkSeal seal_) {
        seal = seal_;
        vaults = msg.sender;
    }

    /// @dev Called once by the factory in the transaction that creates the vault.
    function open(bytes32 key_, address guard_) external {
        if (msg.sender != vaults || key != 0) revert NotVaults();
        key = key_;
        guard = guard_;
        lastSeen = uint64(block.timestamp);
        emit KeyChanged(key_);
        if (guard_ != address(0)) emit GuardChanged(guard_);
    }

    receive() external payable {}

    // ------------------------------------------------------------------ acting

    /// @notice The message the key has to sign for `run`.
    function runDigest(Call[] calldata calls, uint256 nonce_, uint256 deadline) public view returns (bytes32) {
        return keccak256(abi.encode(RUN, block.chainid, address(this), nonce_, deadline, keccak256(abi.encode(calls))));
    }

    /// @notice Runs `calls` in order, all or nothing. An empty list is a sign of life for the heir clock.
    function run(Call[] calldata calls, uint256 deadline, bytes calldata sig)
        external
        payable
        returns (bytes[] memory results)
    {
        if (guard != address(0) && msg.sender != guard) revert NotGuard();
        if (block.timestamp > deadline) revert Expired();
        uint256 n = nonce;
        if (!seal.verify(key, runDigest(calls, n, deadline), sig)) revert BadSeal();
        nonce = n + 1;
        lastSeen = uint64(block.timestamp);

        results = new bytes[](calls.length);
        for (uint256 i; i < calls.length; ++i) {
            if (calls[i].gas != 0 && gasleft() < calls[i].gas * 64 / 63 + 50_000) revert MoreGas();
            (bool ok, bytes memory out) = calls[i].to.call{value: calls[i].value}(calls[i].data);
            if (!ok) {
                assembly ("memory-safe") {
                    revert(add(out, 32), mload(out))
                }
            }
            results[i] = out;
        }
        emit Ran(n, calls.length);
    }

    // ------------------------------------------------------------------ settings, reachable only through `run`

    modifier onlySelf() {
        if (msg.sender != address(this)) revert NotSelf();
        _;
    }

    /// @notice The message a new key has to sign before the vault accepts it. `run` has already moved the nonce when this is checked,
    ///         so sign for the nonce of the `run` plus one.
    function newKeyDigest(bytes32 key_, uint256 nonce_) public view returns (bytes32) {
        return keccak256(abi.encode(NEW_KEY, block.chainid, address(this), nonce_, key_));
    }

    function setKey(bytes32 key_, bytes calldata proof) external onlySelf {
        if (key_ == 0) revert EmptyKey();
        if (!seal.verify(key_, newKeyDigest(key_, nonce), proof)) revert BadSeal();
        key = key_;
        emit KeyChanged(key_);
    }

    function setGuard(address guard_) external onlySelf {
        guard = guard_;
        emit GuardChanged(guard_);
    }

    function setHeir(bytes32 heir_, uint64 patience_) external onlySelf {
        if (heir_ != 0 && patience_ < MIN_PATIENCE) revert PatienceTooShort();
        heir = heir_;
        patience = patience_;
        emit HeirChanged(heir_, patience_);
    }

    // ------------------------------------------------------------------ inheritance

    function inheritDigest(address guard_, uint256 nonce_) public view returns (bytes32) {
        return keccak256(abi.encode(INHERIT, block.chainid, address(this), nonce_, guard_));
    }

    /// @notice Hands the vault to the heir key once the owner has been silent for longer than `patience`. Anyone may send it.
    function inherit(address guard_, bytes calldata sig) external {
        bytes32 heir_ = heir;
        if (heir_ == 0) revert EmptyKey();
        uint256 opensAt = uint256(lastSeen) + patience;
        if (block.timestamp <= opensAt) revert TooSoon(opensAt);
        uint256 n = nonce;
        if (!seal.verify(heir_, inheritDigest(guard_, n), sig)) revert BadSeal();
        nonce = n + 1;
        lastSeen = uint64(block.timestamp);
        key = heir_;
        guard = guard_;
        heir = 0;
        patience = 0;
        emit Inherited(heir_, guard_);
    }

    // ------------------------------------------------------------------ receiving

    function onERC721Received(address, address, uint256, bytes calldata) external pure returns (bytes4) {
        return this.onERC721Received.selector;
    }

    function onERC1155Received(address, address, uint256, uint256, bytes calldata) external pure returns (bytes4) {
        return this.onERC1155Received.selector;
    }

    function onERC1155BatchReceived(address, address, uint256[] calldata, uint256[] calldata, bytes calldata)
        external
        pure
        returns (bytes4)
    {
        return this.onERC1155BatchReceived.selector;
    }

    function supportsInterface(bytes4 id) external pure returns (bool) {
        return id == 0x01ffc9a7 // ERC-165
            || id == 0x150b7a02 // ERC-721 receiver
            || id == 0x4e2312e0; // ERC-1155 receiver
    }
}
