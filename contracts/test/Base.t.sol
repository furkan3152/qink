// SPDX-License-Identifier: MIT
pragma solidity 0.8.38;

import {Test} from "forge-std/Test.sol";
import {SeaDrop} from "seadrop/SeaDrop.sol";
import {PublicDrop} from "seadrop/lib/SeaDropStructs.sol";
import {Qink, ICanary, IVaults} from "../src/Qink.sol";
import {InkSeal} from "../src/InkSeal.sol";
import {InkVault} from "../src/InkVault.sol";
import {InkVaults} from "../src/InkVaults.sol";

contract CanaryStub {
    uint256 public silentSince;

    function trip() external {
        silentSince = block.timestamp;
    }
}

abstract contract Base is Test {
    address internal constant CONDUIT = 0x1E0049783F008A0085193E00003D00cd54003c71;

    address internal owner = makeAddr("owner");
    address internal ana = makeAddr("ana");
    address internal bob = makeAddr("bob");
    address internal payout = makeAddr("payout");
    address internal fees = makeAddr("fees");

    CanaryStub internal canary;
    SeaDrop internal drop;
    Qink internal cats;
    InkSeal internal seal;
    InkVaults internal vaults;

    function setUp() public virtual {
        vm.warp(1_800_000_000);
        canary = new CanaryStub();
        drop = new SeaDrop();
        address[] memory allowed = new address[](1);
        allowed[0] = address(drop);
        vm.startPrank(owner);
        cats = new Qink(allowed, ICanary(address(canary)));
        seal = new InkSeal();
        vaults = new InkVaults(address(cats), seal);
        cats.setVaults(IVaults(address(vaults)));
        cats.setArt("ipfs://art/");
        cats.setBaseURI("ipfs://wet");
        cats.updateCreatorPayoutAddress(address(drop), payout);
        cats.updateAllowedFeeRecipient(address(drop), fees, true);
        cats.updatePublicDrop(
            address(drop),
            PublicDrop({
                mintPrice: 0.001 ether,
                startTime: uint48(block.timestamp),
                endTime: uint48(block.timestamp + 7 days),
                maxTotalMintableByWallet: 3333,
                feeBps: 1000,
                restrictFeeRecipients: true
            })
        );
        vm.stopPrank();
    }

    function mint(address to, uint256 n) internal {
        vm.deal(to, 100 ether);
        vm.prank(to);
        drop.mintPublic{value: n * 0.001 ether}(address(cats), fees, address(0), n);
    }

    function node(string memory what, uint256 seed, string memory digest) private returns (bytes memory) {
        string[] memory a = new string[](5);
        a[0] = "node";
        a[1] = "test/seal.mjs";
        a[2] = what;
        a[3] = vm.toString(seed);
        a[4] = digest;
        return vm.ffi(a);
    }

    function keyOf(uint256 seed) internal returns (bytes32) {
        return bytes32(node("key", seed, "0x"));
    }

    function sign(uint256 seed, bytes32 digest) internal returns (bytes memory) {
        return node("sign", seed, vm.toString(digest));
    }

    function openVault(address who, uint256 id, uint256 seed, address guard) internal returns (InkVault vault) {
        bytes32 key = keyOf(seed);
        bytes memory proof = sign(seed, vaults.openDigest(key, guard, who));
        vm.prank(who);
        cats.safeTransferFrom(who, address(vaults), id, abi.encode(key, guard, proof));
        vault = InkVault(payable(vaults.vaultOf(key)));
    }
}
