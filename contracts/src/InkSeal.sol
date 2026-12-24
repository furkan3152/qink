// SPDX-License-Identifier: MIT
pragma solidity 0.8.38;

/// @title  InkSeal
/// @notice Checks an SLH-DSA-SHA2-128s signature (FIPS 205, pure mode) over a 32-byte message with the context "QINK-VAULT-V1".
/// @dev    Stateless, no owner, nothing to configure. The only primitive it leans on is SHA-256, through the precompile at 0x02.
///         pk  = PK.seed (16) || PK.root (16)
///         sig = R (16) || 14 FORS trees, each secret (16) + path (12 * 16) || 7 XMSS layers, each WOTS+ (35 * 16) + path (9 * 16)
///         Tested against the 28 NIST ACVP cases for this parameter set. It has had no outside audit.
contract InkSeal {
    bytes internal constant CONTEXT = "QINK-VAULT-V1";
    uint256 internal constant SIG_BYTES = 7856;

    /// @return valid True only when `sig` was made for `message` by the owner of `pk`. Never reverts on a bad signature.
    function verify(bytes32 pk, bytes32 message, bytes calldata sig) external view returns (bool valid) {
        // FIPS 205 algorithm 24: M' = 0x00 || len(ctx) || ctx || M
        return _verify(pk, abi.encodePacked(uint8(0), uint8(CONTEXT.length), CONTEXT, message), sig);
    }

    /// @dev FIPS 205 algorithm 20.
    ///      Hash addresses (ADRSc) are kept as one left-aligned word:
    ///      layer << 248 | tree << 184 | type << 176 | keypair << 144 | chain or height << 112 | hash or index << 80
    ///      Every hash is SHA-256(PK.seed || 48 zero bytes || ADRSc (22) || data) cut to 16 bytes. The buffer for it starts at `B`:
    ///      seed at +0, zeros at +16, address at +64 (`A`), data at +86 (`I`). `Q` is a side area for roots and chain ends.
    function _verify(bytes32 pk, bytes memory m, bytes calldata sig) internal view returns (bool valid) {
        if (sig.length != SIG_BYTES) return false;
        assembly ("memory-safe") {
            let N := not(0xffffffffffffffffffffffffffffffff) // keeps the high 16 bytes
            let S := sig.offset
            let B := mload(0x40)
            let Q := add(B, 0x400)
            let ok := 1

            // ---- message digest: SHA-256(R || pk || SHA-256(R || pk || M') || 0x00000000), first 30 bytes
            {
                let len := mload(m)
                calldatacopy(Q, S, 16)
                mstore(add(Q, 16), pk)
                mcopy(add(Q, 48), add(m, 32), len)
                ok := staticcall(gas(), 2, Q, add(48, len), add(B, 32), 32)
                mcopy(B, Q, 32) // R || PK.seed
                mstore(add(B, 64), 0)
                ok := and(ok, staticcall(gas(), 2, B, 68, 0, 32))
            }
            let digest := mload(0)
            let tree := and(shr(32, digest), 0x3fffffffffffff) // 54 bits
            let leaf := and(shr(16, digest), 0x1ff) // 9 bits

            mstore(B, and(pk, N))
            mstore(add(B, 32), 0)
            let A := add(B, 64)
            let I := add(B, 86)
            let P := add(S, 16) // read head in the signature

            // ---- FORS: 14 trees of height 12
            {
                let base := or(or(shl(184, tree), shl(176, 3)), shl(144, leaf))
                for { let i := 0 } lt(i, 14) { i := add(i, 1) } {
                    let t := or(shl(12, i), and(shr(sub(244, mul(i, 12)), digest), 0xfff))
                    mstore(A, or(base, shl(80, t)))
                    calldatacopy(I, P, 16)
                    P := add(P, 16)
                    let s := shl(4, and(t, 1)) // 0 when the node is a left child, 16 when it is a right one
                    ok := and(ok, staticcall(gas(), 2, B, 102, add(I, s), 16))
                    for { let j := 1 } lt(j, 13) { j := add(j, 1) } {
                        calldatacopy(add(I, xor(s, 16)), P, 16)
                        P := add(P, 16)
                        t := shr(1, t)
                        mstore(sub(A, 10), shr(80, or(base, or(shl(112, j), shl(80, t))))) // address only, data untouched
                        s := shl(4, and(t, 1))
                        let to := add(I, s)
                        if eq(j, 12) { to := add(Q, shl(4, i)) }
                        ok := and(ok, staticcall(gas(), 2, B, 118, to, 16))
                    }
                }
                mstore(A, or(or(shl(184, tree), shl(176, 4)), shl(144, leaf)))
                mcopy(I, Q, 224)
                ok := and(ok, staticcall(gas(), 2, B, 310, 0, 32))
            }
            let node := and(mload(0), N)

            // ---- hypertree: 7 layers of XMSS, height 9 each
            for { let l := 0 } lt(l, 7) { l := add(l, 1) } {
                let where := or(shl(248, l), shl(184, tree))
                let base := or(where, shl(144, leaf))
                // 32 message digits and 3 checksum digits, four bits each, from the top of `d`
                let sum := 480
                for { let x := shr(128, node) } x { x := shr(4, x) } { sum := sub(sum, and(x, 15)) }
                let d := or(node, shl(116, sum))
                for { let c := 0 } lt(c, 35) { c := add(c, 1) } {
                    mstore(A, or(base, shl(112, c)))
                    calldatacopy(I, P, 16)
                    P := add(P, 16)
                    for { let h := and(shr(sub(252, shl(2, c)), d), 15) } lt(h, 15) { h := add(h, 1) } {
                        mstore8(add(B, 85), h)
                        ok := and(ok, staticcall(gas(), 2, B, 102, I, 16))
                    }
                    mcopy(add(Q, shl(4, c)), I, 16)
                }
                mstore(A, or(base, shl(176, 1)))
                mcopy(I, Q, 560)
                let t := leaf
                let s := shl(4, and(t, 1))
                ok := and(ok, staticcall(gas(), 2, B, 646, Q, 16))
                mcopy(add(I, s), Q, 16)
                base := or(where, shl(176, 2))
                for { let j := 1 } lt(j, 10) { j := add(j, 1) } {
                    calldatacopy(add(I, xor(s, 16)), P, 16)
                    P := add(P, 16)
                    t := shr(1, t)
                    mstore(sub(A, 10), shr(80, or(base, or(shl(112, j), shl(80, t)))))
                    s := shl(4, and(t, 1))
                    ok := and(ok, staticcall(gas(), 2, B, 118, add(I, s), 16))
                }
                node := and(mload(I), N) // t is 0 after nine steps, so the root sits on the left
                leaf := and(tree, 0x1ff)
                tree := shr(9, tree)
            }
            valid := and(ok, eq(node, shl(128, pk)))
        }
    }
}
