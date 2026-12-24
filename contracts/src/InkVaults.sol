// SPDX-License-Identifier: MIT
pragma solidity 0.8.38;

import {InkSeal} from "./InkSeal.sol";
import {InkVault} from "./InkVault.sol";

interface ICats {
    function safeTransferFrom(address from, address to, uint256 id) external;
}

/// @title  InkVaults
/// @notice The cellar. One cat opens one vault: send a cat here with a key and the proof that you hold it, and the cat lands in a new vault.
/// @dev    `cats.safeTransferFrom(you, vaults, id, abi.encode(key, guard, proof))` does everything in one transaction, without approvals.
///         A vault's address depends only on its first key, so it can be worked out, and paid into, before it exists.
///         Send cats with `safeTransferFrom`. Anything that is pushed here with a plain transfer has no way out.
contract InkVaults {
    bytes32 public constant OPEN = keccak256("QINK open(uint256 chain,address vaults,bytes32 key,address guard,address from)");

    address public immutable cats;
    InkSeal public immutable seal;
    address public immutable model;

    mapping(address vault => bool) public isVault;
    uint256 public count;

    event Opened(address indexed vault, bytes32 indexed key, address indexed from, address guard, uint256 cat);

    error NotCats();
    error EmptyKey();
    error BadSeal();
    error AlreadyOpen(address vault);
    error NotBuilt();

    constructor(address cats_, InkSeal seal_) {
        cats = cats_;
        seal = seal_;
        model = address(new InkVault(seal_));
    }

    /// @notice Address of the vault that `key` opens or would open.
    function vaultOf(bytes32 key) public view returns (address) {
        return address(uint160(uint256(keccak256(abi.encodePacked(bytes1(0xff), address(this), key, keccak256(_code()))))));
    }

    /// @notice The message a key has to sign to open its vault. Naming the sender and the guard keeps anybody else from opening it first
    ///         with a different second lock, and proves that the key was not mistyped.
    function openDigest(bytes32 key, address guard, address from) public view returns (bytes32) {
        return keccak256(abi.encode(OPEN, block.chainid, address(this), key, guard, from));
    }

    /// @dev An EIP-1167 proxy with one change: a call without data stops at once instead of going through the model. Plain ETH then fits in
    ///      the 2,300 gas that `transfer` and `send` pass on.
    ///      calldatasize push1(5) jumpi stop jumpdest | the usual 45 bytes, with their jump moved by 6
    function _code() private view returns (bytes memory) {
        return abi.encodePacked(
            hex"3d603380600a3d3981f3", hex"36600557005b", hex"363d3d373d3d3d363d73", model, hex"5af43d82803e903d91603157fd5bf3"
        );
    }

    function onERC721Received(address, address from, uint256 id, bytes calldata data) external returns (bytes4) {
        if (msg.sender != cats) revert NotCats();
        (bytes32 key, address guard, bytes memory proof) = abi.decode(data, (bytes32, address, bytes));
        if (key == 0) revert EmptyKey();
        address vault = vaultOf(key);
        if (isVault[vault]) revert AlreadyOpen(vault);
        if (!seal.verify(key, openDigest(key, guard, from), proof)) revert BadSeal();

        bytes memory code = _code();
        address built;
        assembly ("memory-safe") {
            built := create2(0, add(code, 32), mload(code), key)
        }
        if (built != vault) revert NotBuilt();
        isVault[vault] = true;
        ++count;
        InkVault(payable(vault)).open(key, guard);
        ICats(cats).safeTransferFrom(address(this), vault, id);
        emit Opened(vault, key, from, guard, id);
        return this.onERC721Received.selector;
    }
}
