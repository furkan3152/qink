// SPDX-License-Identifier: MIT
pragma solidity 0.8.38;

import {Base} from "./Base.t.sol";
import {InkVault} from "../src/InkVault.sol";
import {InkVaults} from "../src/InkVaults.sol";

contract Bank {
    error Closed(uint256 code);

    function no() external pure {
        revert Closed(7);
    }
}

contract InkVaultTest is Base {
    InkVault internal vault;
    uint256 internal constant KEY = 1;
    uint256 internal constant NEXT = 2;
    uint256 internal constant HEIR = 3;

    function setUp() public override {
        super.setUp();
        mint(ana, 5);
        vault = openVault(ana, 1, KEY, ana);
    }

    function one(address to, uint256 value, bytes memory data) internal pure returns (InkVault.Call[] memory c) {
        c = new InkVault.Call[](1);
        c[0] = InkVault.Call(to, value, 0, data);
    }

    function runAs(address who, uint256 seed, InkVault.Call[] memory c) internal {
        uint256 deadline = vm.getBlockTimestamp() + 1 hours;
        bytes memory sig = sign(seed, vault.runDigest(c, vault.nonce(), deadline));
        vm.prank(who);
        vault.run(c, deadline, sig);
    }

    function test_opening() public {
        assertTrue(vaults.isVault(address(vault)));
        assertEq(vaults.count(), 1);
        assertEq(cats.ownerOf(1), address(vault));
        assertEq(vault.key(), keyOf(KEY));
        assertEq(vault.guard(), ana);
        assertEq(vault.vaults(), address(vaults));
        vm.expectRevert(InkVault.NotVaults.selector);
        vault.open(keyOf(NEXT), bob);
        InkVault model = InkVault(payable(vaults.model()));
        vm.expectRevert(InkVault.NotVaults.selector);
        model.open(keyOf(NEXT), bob);
    }

    function test_openingNeedsTheKeyForThisSenderAndGuard() public {
        bytes32 key = keyOf(NEXT);
        bytes memory proof = sign(NEXT, vaults.openDigest(key, ana, ana));
        vm.prank(ana);
        cats.transferFrom(ana, bob, 3);
        vm.prank(bob); // copies the key and the proof from the mempool
        vm.expectRevert(InkVaults.BadSeal.selector);
        cats.safeTransferFrom(bob, address(vaults), 3, abi.encode(key, ana, proof));
        vm.startPrank(ana);
        vm.expectRevert(InkVaults.BadSeal.selector);
        cats.safeTransferFrom(ana, address(vaults), 2, abi.encode(key, bob, proof));
        vm.expectRevert(InkVaults.EmptyKey.selector);
        cats.safeTransferFrom(ana, address(vaults), 2, abi.encode(bytes32(0), ana, proof));
        cats.safeTransferFrom(ana, address(vaults), 2, abi.encode(key, ana, proof));
        vm.stopPrank();
        assertEq(vaults.count(), 2);
    }

    function test_oneKeyOpensOneVault() public {
        bytes32 key = keyOf(KEY);
        bytes memory proof = sign(KEY, vaults.openDigest(key, ana, ana));
        vm.startPrank(ana);
        vm.expectRevert(abi.encodeWithSelector(InkVaults.AlreadyOpen.selector, address(vault)));
        cats.safeTransferFrom(ana, address(vaults), 2, abi.encode(key, ana, proof));
        cats.safeTransferFrom(ana, address(vault), 2); // a second cat can simply move in
        assertEq(cats.ownerOf(2), address(vault));
    }

    function test_onlyCatsOpenVaults() public {
        vm.expectRevert(InkVaults.NotCats.selector);
        vaults.onERC721Received(ana, ana, 1, abi.encode(keyOf(NEXT), ana, hex""));
    }

    function test_catComesOut() public {
        runAs(ana, KEY, one(address(cats), 0, abi.encodeCall(cats.transferFrom, (address(vault), bob, 1))));
        assertEq(cats.ownerOf(1), bob);
        assertEq(vault.nonce(), 1);
    }

    function test_signatureWorksOnce() public {
        vm.deal(address(vault), 2 ether);
        InkVault.Call[] memory c = one(bob, 1 ether, "");
        uint256 deadline = vm.getBlockTimestamp() + 1 hours;
        bytes memory sig = sign(KEY, vault.runDigest(c, 0, deadline));
        vm.startPrank(ana);
        vault.run(c, deadline, sig);
        assertEq(bob.balance, 1 ether);
        vm.expectRevert(InkVault.BadSeal.selector);
        vault.run(c, deadline, sig);
        vm.stopPrank();
    }

    function test_signatureCoversEverything() public {
        vm.deal(address(vault), 2 ether);
        InkVault.Call[] memory c = one(bob, 1 ether, "");
        uint256 deadline = vm.getBlockTimestamp() + 1 hours;
        bytes memory sig = sign(KEY, vault.runDigest(c, 0, deadline));
        vm.startPrank(ana);
        c[0].to = ana;
        vm.expectRevert(InkVault.BadSeal.selector);
        vault.run(c, deadline, sig);
        c[0].to = bob;
        c[0].value = 2 ether;
        vm.expectRevert(InkVault.BadSeal.selector);
        vault.run(c, deadline, sig);
        c[0].value = 1 ether;
        vm.expectRevert(InkVault.BadSeal.selector);
        vault.run(c, deadline + 1, sig);
        vm.chainId(1);
        vm.expectRevert(InkVault.BadSeal.selector);
        vault.run(c, deadline, sig);
        vm.chainId(31337);
        vm.warp(deadline + 1);
        vm.expectRevert(InkVault.Expired.selector);
        vault.run(c, deadline, sig);
        vm.stopPrank();
    }

    function test_twoLocks() public {
        InkVault.Call[] memory c = one(address(cats), 0, abi.encodeCall(cats.transferFrom, (address(vault), bob, 1)));
        uint256 deadline = vm.getBlockTimestamp() + 1 hours;
        bytes memory sig = sign(KEY, vault.runDigest(c, 0, deadline));
        vm.prank(bob);
        vm.expectRevert(InkVault.NotGuard.selector);
        vault.run(c, deadline, sig);
        bytes memory forged = sign(NEXT, vault.runDigest(c, 0, deadline));
        vm.prank(ana);
        vm.expectRevert(InkVault.BadSeal.selector);
        vault.run(c, deadline, forged);

        runAs(ana, KEY, one(address(vault), 0, abi.encodeCall(vault.setGuard, (address(0)))));
        runAs(bob, KEY, c); // the key alone is enough now, whoever pays the gas
        assertEq(cats.ownerOf(1), bob);
    }

    function test_settingsOnlyThroughRun() public {
        vm.startPrank(ana);
        vm.expectRevert(InkVault.NotSelf.selector);
        vault.setGuard(bob);
        vm.expectRevert(InkVault.NotSelf.selector);
        vault.setHeir(keyOf(HEIR), 60 days);
        vm.expectRevert(InkVault.NotSelf.selector);
        vault.setKey(keyOf(NEXT), "");
        vm.stopPrank();
    }

    function test_changingTheKey() public {
        bytes32 next = keyOf(NEXT);
        InkVault.Call[] memory bad = one(address(vault), 0, abi.encodeCall(vault.setKey, (next, hex"00")));
        uint256 deadline = vm.getBlockTimestamp() + 1 hours;
        bytes memory sig = sign(KEY, vault.runDigest(bad, 0, deadline));
        vm.prank(ana);
        vm.expectRevert(InkVault.BadSeal.selector);
        vault.run(bad, deadline, sig);

        bytes memory proof = sign(NEXT, vault.newKeyDigest(next, 1));
        runAs(ana, KEY, one(address(vault), 0, abi.encodeCall(vault.setKey, (next, proof))));
        assertEq(vault.key(), next);
        InkVault.Call[] memory none = new InkVault.Call[](0);
        sig = sign(KEY, vault.runDigest(none, 1, deadline));
        vm.prank(ana);
        vm.expectRevert(InkVault.BadSeal.selector);
        vault.run(none, deadline, sig);
        runAs(ana, NEXT, none);
        assertTrue(vaults.isVault(address(vault)));
    }

    function test_heir() public {
        bytes32 heir = keyOf(HEIR);
        InkVault.Call[] memory c = one(address(vault), 0, abi.encodeCall(vault.setHeir, (heir, 1 days)));
        uint256 deadline = vm.getBlockTimestamp() + 1 hours;
        bytes memory sig = sign(KEY, vault.runDigest(c, 0, deadline));
        vm.prank(ana);
        vm.expectRevert(InkVault.PatienceTooShort.selector);
        vault.run(c, deadline, sig);

        runAs(ana, KEY, one(address(vault), 0, abi.encodeCall(vault.setHeir, (heir, 180 days))));
        vm.warp(vm.getBlockTimestamp() + 100 days);
        runAs(ana, KEY, new InkVault.Call[](0)); // sign of life
        vm.warp(vm.getBlockTimestamp() + 180 days);
        sig = sign(HEIR, vault.inheritDigest(bob, 2));
        vm.expectRevert(abi.encodeWithSelector(InkVault.TooSoon.selector, vm.getBlockTimestamp()));
        vault.inherit(bob, sig);
        vm.warp(vm.getBlockTimestamp() + 1);
        vm.expectRevert(InkVault.BadSeal.selector);
        vault.inherit(ana, sig);
        vault.inherit(bob, sig);
        assertEq(vault.key(), heir);
        assertEq(vault.guard(), bob);
        assertEq(vault.heir(), 0);
        vm.expectRevert(InkVault.EmptyKey.selector);
        vault.inherit(bob, sig);
        runAs(bob, HEIR, one(address(cats), 0, abi.encodeCall(cats.transferFrom, (address(vault), bob, 1))));
        assertEq(cats.ownerOf(1), bob);
    }

    function test_noHeirNoInheritance() public {
        vm.warp(vm.getBlockTimestamp() + 3650 days);
        vm.expectRevert(InkVault.EmptyKey.selector);
        vault.inherit(bob, "");
    }

    function test_failedCallUndoesTheRun() public {
        Bank bank = new Bank();
        InkVault.Call[] memory c = one(address(bank), 0, abi.encodeCall(bank.no, ()));
        uint256 deadline = vm.getBlockTimestamp() + 1 hours;
        bytes memory sig = sign(KEY, vault.runDigest(c, 0, deadline));
        vm.prank(ana);
        vm.expectRevert(abi.encodeWithSelector(Bank.Closed.selector, 7));
        vault.run(c, deadline, sig);
        assertEq(vault.nonce(), 0);
    }

    function test_paidBeforeItExists() public {
        address later = vaults.vaultOf(keyOf(NEXT));
        vm.deal(later, 1 ether);
        InkVault v = openVault(ana, 2, NEXT, ana);
        assertEq(address(v), later);
        assertEq(later.balance, 1 ether);
    }

    function test_vaultSignsNothingForMarkets() public {
        (bool ok,) = address(vault).call(abi.encodeWithSignature("isValidSignature(bytes32,bytes)", bytes32(0), ""));
        assertFalse(ok);
        assertTrue(vault.supportsInterface(0x4e2312e0));
    }

    // ------------------------------------------------------------------ plain ETH, gas

    function test_takesEthFromOldContracts() public {
        InkVault v = openVault(ana, 3, 31, ana);
        Payer p = new Payer();
        vm.deal(bob, 1 ether);
        vm.cool(vaults.model());
        vm.prank(bob);
        p.pay{value: 1 ether}(address(v));
        assertEq(address(v).balance, 1 ether);
    }

    function test_signedGasStopsStarving() public {
        InkVault v = openVault(ana, 3, 31, address(0));
        Swallow s = new Swallow();
        InkVault.Call[] memory c = new InkVault.Call[](1);
        c[0] = InkVault.Call(address(s), 0, 8_000_000, abi.encodeCall(Swallow.go, ()));
        uint256 until = vm.getBlockTimestamp() + 1 hours;
        bytes memory sig = sign(31, v.runDigest(c, 0, until));
        bytes memory data = abi.encodeCall(InkVault.run, (c, until, sig));
        for (uint256 g = 1_000_000; g < 9_000_000; g += 500_000) {
            vm.prank(bob);
            (bool ok,) = address(v).call{gas: g}(data);
            assertFalse(ok);
            assertEq(v.nonce(), 0);
        }
        vm.prank(bob);
        v.run(c, until, sig);
        assertTrue(s.done());
    }
}

contract Payer {
    function pay(address to) external payable {
        payable(to).transfer(msg.value);
    }
}

contract Swallow {
    bool public done;
    uint256[] internal junk;

    function heavy() external {
        for (uint256 i; i < 300; ++i) junk.push(i);
        done = true;
    }

    function go() external {
        try this.heavy() {} catch {}
    }
}
