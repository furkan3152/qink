// SPDX-License-Identifier: MIT
pragma solidity 0.8.38;

import {Test} from "forge-std/Test.sol";
import {Canary} from "../src/Canary.sol";

contract CanaryTest is Test {
    uint256 internal constant P = 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f;
    Canary internal canary;
    address internal ana = makeAddr("ana");

    function setUp() public {
        vm.warp(1_800_000_000);
        canary = new Canary{value: 1 ether}();
    }

    function test_birdIsAPointOnTheCurve() public view {
        uint256 x = canary.x();
        uint256 y = canary.y();
        assertEq(mulmod(y, y, P), addmod(mulmod(mulmod(x, x, P), x, P), 7, P));
        assertEq(y & 1, 0);
        assertEq(canary.bird(), address(uint160(uint256(keccak256(abi.encodePacked(x, y))))));
    }

    /// Worked out a second time, outside Solidity.
    function test_birdMatchesIndependentCalculation() public view {
        assertEq(canary.bird(), 0xeAdaFff11076fba9B64F6c438EA301b369f3BAD1);
    }

    function test_ordinarySignatureDoesNothing() public {
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(1, canary.digest(ana));
        vm.prank(ana);
        vm.expectRevert(Canary.NotAForgery.selector);
        canary.silence(v, r, s);
        vm.expectRevert(Canary.NotAForgery.selector);
        canary.silence(0, 0, 0);
    }

    function test_forgeryTakesTheBountyOnce() public {
        bytes32 r = bytes32(uint256(1));
        bytes32 s = bytes32(uint256(2));
        vm.mockCall(address(1), abi.encode(canary.digest(ana), uint8(27), r, s), abi.encode(canary.bird()));
        vm.expectRevert(Canary.NotAForgery.selector); // the same forgery sent by somebody else
        canary.silence(27, r, s);
        vm.prank(ana);
        canary.silence(27, r, s);
        assertEq(ana.balance, 1 ether);
        assertEq(canary.silentSince(), block.timestamp);
        assertEq(canary.silencedBy(), ana);
        vm.prank(ana);
        vm.expectRevert(Canary.AlreadySilent.selector);
        canary.silence(27, r, s);
        (bool ok,) = address(canary).call{value: 1}("");
        assertFalse(ok);
    }

    function test_feeding() public {
        (bool ok,) = address(canary).call{value: 2 ether}("");
        assertTrue(ok);
        assertEq(address(canary).balance, 3 ether);
    }
}
