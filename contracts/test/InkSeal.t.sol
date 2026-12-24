// SPDX-License-Identifier: MIT
pragma solidity 0.8.38;

import {Test} from "forge-std/Test.sol";
import {InkSeal} from "../src/InkSeal.sol";

contract OpenSeal is InkSeal {
    function raw(bytes32 pk, bytes memory m, bytes calldata sig) external view returns (bool) {
        return _verify(pk, m, sig);
    }
}

contract InkSealTest is Test {
    OpenSeal internal seal = new OpenSeal();
    bytes32 internal key;
    bytes internal good;
    bytes32 internal constant MESSAGE = keccak256("a cat walks into a cellar");

    struct Case {
        uint256 id;
        bytes m;
        bytes32 pk;
        bytes sig;
        bool valid;
        string why;
    }

    function setUp() public {
        string[] memory a = new string[](5);
        (a[0], a[1], a[2], a[3], a[4]) = ("node", "test/seal.mjs", "key", "9", "0x");
        key = bytes32(vm.ffi(a));
        (a[2], a[4]) = ("sign", vm.toString(MESSAGE));
        good = vm.ffi(a);
    }

    /// NIST ACVP-Server, SLH-DSA-sigVer-FIPS205, every SHA2-128s case in pure and internal mode.
    function test_nistVectors() public {
        string memory json = vm.readFile("test/data/acvp.json");
        uint256 valid;
        for (uint256 i; i < 28; ++i) {
            string memory item = string.concat("[", vm.toString(i), "]");
            bool want = vm.parseJsonBool(json, string.concat(item, ".valid"));
            bool got = seal.raw(
                vm.parseJsonBytes32(json, string.concat(item, ".pk")),
                vm.parseJsonBytes(json, string.concat(item, ".m")),
                vm.parseJsonBytes(json, string.concat(item, ".sig"))
            );
            assertEq(got, want, vm.parseJsonString(json, string.concat(item, ".why")));
            if (want) ++valid;
        }
        assertEq(valid, 4);
    }

    function test_acceptsNoble() public {
        uint256 before = gasleft();
        assertTrue(seal.verify(key, MESSAGE, good));
        emit log_named_uint("gas", before - gasleft());
    }

    function testFuzz_oneChangedByteFails(uint256 where, uint8 mask) public view {
        where = bound(where, 0, good.length - 1);
        vm.assume(mask != 0);
        bytes memory bad = good;
        bad[where] = bytes1(uint8(bad[where]) ^ mask);
        assertFalse(seal.verify(key, MESSAGE, bad));
    }

    function testFuzz_otherMessageFails(bytes32 other) public view {
        vm.assume(other != MESSAGE);
        assertFalse(seal.verify(key, other, good));
    }

    function testFuzz_otherKeyFails(bytes32 other) public view {
        vm.assume(other != key);
        assertFalse(seal.verify(other, MESSAGE, good));
    }

    function test_wrongLengthFails() public view {
        assertFalse(seal.verify(key, MESSAGE, ""));
        assertFalse(seal.verify(key, MESSAGE, bytes.concat(good, hex"00")));
    }
}
