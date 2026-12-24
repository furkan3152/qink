// SPDX-License-Identifier: MIT
pragma solidity 0.8.38;

/// @title  Canary
/// @notice Sings for as long as nobody is known to be able to forge an Ethereum signature.
/// @dev    `bird` is the address of a point on secp256k1 that was picked by hashing a sentence, so nobody has ever held its private key.
///         A valid signature from it can only be a forgery. The first one takes the bounty and silences the bird for good.
///         It proves that the curve can be forged, not how. And its silence is a promise in one direction only: whoever can forge
///         signatures and prefers to keep quiet will not come here first.
///         There is no owner. Ether sent here leaves only with a forgery.
contract Canary {
    string public constant SENTENCE = "Q!NK canary. Nobody holds the key to this bird.";
    bytes32 public constant CLAIM = keccak256("QINK silence(uint256 chain,address canary,address by)");
    uint256 internal constant P = 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f;

    uint256 public immutable x;
    uint256 public immutable y;
    address public immutable bird;

    /// @notice When the bird went silent. Zero while it sings.
    uint256 public silentSince;
    address public silencedBy;

    event Fed(address indexed by, uint256 amount, uint256 bounty);
    event Silent(address indexed by, uint256 bounty);

    error AlreadySilent();
    error NotAForgery();
    error PayoutFailed();

    /// @dev Hash to a candidate x until x^3 + 7 is a square, then take the even root.
    constructor() payable {
        bytes32 seed = keccak256(bytes(SENTENCE));
        uint256 px;
        uint256 py;
        for (uint256 i;; ++i) {
            px = uint256(keccak256(abi.encode(seed, i))) % P;
            uint256 rhs = addmod(mulmod(mulmod(px, px, P), px, P), 7, P);
            py = _pow(rhs, (P + 1) / 4);
            if (mulmod(py, py, P) == rhs) break;
        }
        if (py & 1 == 1) py = P - py;
        x = px;
        y = py;
        bird = address(uint160(uint256(keccak256(abi.encode(px, py)))));
        if (msg.value != 0) emit Fed(msg.sender, msg.value, msg.value);
    }

    /// @notice The message that has to be signed by `bird`. It names the claimer, so a forgery cannot be copied from the mempool.
    function digest(address by) public view returns (bytes32) {
        return keccak256(abi.encode(CLAIM, block.chainid, address(this), by));
    }

    function silence(uint8 v, bytes32 r, bytes32 s) external {
        if (silentSince != 0) revert AlreadySilent();
        if (ecrecover(digest(msg.sender), v, r, s) != bird) revert NotAForgery();
        silentSince = block.timestamp;
        silencedBy = msg.sender;
        uint256 bounty = address(this).balance;
        emit Silent(msg.sender, bounty);
        (bool ok,) = msg.sender.call{value: bounty}("");
        if (!ok) revert PayoutFailed();
    }

    /// @notice Adds to the bounty. There is no way to get it back.
    receive() external payable {
        if (silentSince != 0) revert AlreadySilent();
        emit Fed(msg.sender, msg.value, address(this).balance);
    }

    function _pow(uint256 base, uint256 e) private view returns (uint256 out) {
        (bool ok, bytes memory r) = address(5).staticcall(abi.encode(32, 32, 32, base, e, P));
        require(ok);
        out = abi.decode(r, (uint256));
    }
}
