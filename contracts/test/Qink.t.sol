// SPDX-License-Identifier: MIT
pragma solidity 0.8.38;

import {Base} from "./Base.t.sol";
import {Qink, ICanary, IVaults} from "../src/Qink.sol";
import {InkVault} from "../src/InkVault.sol";
import {ERC721SeaDropStructsErrorsAndEvents as Drops} from "seadrop/lib/ERC721SeaDropStructsErrorsAndEvents.sol";

contract QinkTest is Base {
    event BatchMetadataUpdate(uint256 _fromTokenId, uint256 _toTokenId);
    event MetadataUpdate(uint256 _tokenId);

    function dryAll() internal {
        vm.prank(owner);
        cats.startDrying();
        vm.roll(cats.dryBlock() + 1);
        cats.dry();
    }

    function test_mintThroughSeaDrop() public {
        mint(ana, 3);
        assertEq(cats.balanceOf(ana), 3);
        assertEq(cats.ownerOf(1), ana);
        assertEq(payout.balance, 0.0027 ether);
        assertEq(fees.balance, 0.0003 ether);
        assertEq(cats.tokenURI(1), "ipfs://wet");
    }

    function test_supplyNeverPasses3333() public {
        assertEq(cats.maxSupply(), 3333);
        vm.startPrank(owner);
        vm.expectRevert(Qink.SupplyIsFixed.selector);
        cats.setMaxSupply(3334);
        cats.setMaxSupply(3333); // what Studio sends when it publishes
        Drops.MultiConfigureStruct memory config;
        config.maxSupply = 3333;
        config.seaDropImpl = address(drop);
        cats.multiConfigure(config);
        config.maxSupply = 4000;
        vm.expectRevert();
        cats.multiConfigure(config);
        vm.stopPrank();
        mint(ana, 3333);
        vm.deal(bob, 1 ether);
        vm.prank(bob);
        vm.expectRevert();
        drop.mintPublic{value: 0.001 ether}(address(cats), fees, address(0), 1);
    }

    function test_onlyTheOwnerEndsTheMintEarly() public {
        mint(ana, 10);
        vm.expectRevert(Qink.StillMinting.selector);
        cats.startDrying();
        vm.prank(owner);
        cats.startDrying();
        assertEq(cats.maxSupply(), 10);
        vm.prank(ana);
        vm.expectRevert();
        drop.mintPublic{value: 0.001 ether}(address(cats), fees, address(0), 1);
        vm.prank(owner);
        vm.expectRevert(Qink.SupplyIsFixed.selector);
        cats.setMaxSupply(3332);
        vm.expectRevert(Qink.AlreadySet.selector);
        cats.startDrying();
    }

    function test_anyoneRevealsASoldOutCollection() public {
        mint(ana, 3333);
        vm.expectRevert(Qink.StillWet.selector);
        cats.dry();
        vm.prank(bob);
        cats.startDrying();
        vm.expectRevert(Qink.StillWet.selector);
        cats.dry();
        vm.roll(cats.dryBlock() + 1);
        vm.expectEmit(address(cats));
        emit BatchMetadataUpdate(1, 3333);
        vm.prank(bob);
        cats.dry();
        assertEq(cats.driedBy(), bob);
        assertTrue(cats.isDry());
        vm.expectRevert(Qink.AlreadySet.selector);
        cats.dry();
        // every picture is used exactly once
        bool[] memory seen = new bool[](3334);
        for (uint256 id = 1; id <= 3333; ++id) {
            uint256 plate = cats.plateOf(id);
            assertTrue(plate >= 1 && plate <= 3333 && !seen[plate]);
            seen[plate] = true;
        }
        assertEq(cats.tokenURI(1), string.concat("ipfs://art/awake/", vm.toString(cats.plateOf(1))));
        vm.prank(owner);
        vm.expectRevert(Qink.AlreadySet.selector);
        cats.setArt("ipfs://other/");
    }

    function test_missedBlockPicksANewOne() public {
        mint(ana, 5);
        vm.prank(owner);
        cats.startDrying();
        uint256 first = cats.dryBlock();
        vm.roll(first + 400);
        cats.dry();
        assertFalse(cats.isDry());
        assertEq(cats.dryBlock(), first + 400 + 60);
        vm.roll(cats.dryBlock() + 1);
        cats.dry();
        assertTrue(cats.isDry());
    }

    function test_noRevealWithoutArt() public {
        mint(ana, 1);
        vm.startPrank(owner);
        cats.setArt("");
        vm.expectRevert(Qink.NoArt.selector);
        cats.startDrying();
    }

    function test_pictureFollowsTheCat() public {
        mint(ana, 4);
        dryAll();
        string memory plate = vm.toString(cats.plateOf(2));
        assertEq(cats.tokenURI(2), string.concat("ipfs://art/awake/", plate));
        InkVault vault = openVault(ana, 2, 1, ana);
        assertEq(cats.ownerOf(2), address(vault));
        assertTrue(cats.isAsleep(2));
        assertEq(cats.tokenURI(2), string.concat("ipfs://art/asleep/", plate));

        vm.expectRevert(Qink.StillSinging.selector);
        cats.ring();
        canary.trip();
        assertEq(cats.tokenURI(2), string.concat("ipfs://art/alarm/", plate));
        vm.expectEmit(address(cats));
        emit BatchMetadataUpdate(1, 4);
        cats.ring();
    }

    function test_marketplaceConduitCannotTouchAVaultedCat() public {
        mint(ana, 2);
        assertTrue(cats.isApprovedForAll(ana, CONDUIT));
        InkVault vault = openVault(ana, 1, 1, ana);
        assertFalse(cats.isApprovedForAll(address(vault), CONDUIT));
        vm.startPrank(CONDUIT);
        vm.expectRevert();
        cats.transferFrom(address(vault), bob, 1);
        cats.transferFrom(ana, bob, 2);
        assertEq(cats.ownerOf(2), bob);
    }

    function test_settersBelongToTheOwner() public {
        vm.startPrank(ana);
        vm.expectRevert();
        cats.setVaults(IVaults(address(1)));
        vm.expectRevert();
        cats.setArt("x");
        vm.expectRevert();
        cats.setMaxSupply(1);
        vm.stopPrank();
        vm.prank(owner);
        vm.expectRevert(Qink.AlreadySet.selector);
        cats.setVaults(IVaults(address(1)));
    }

    function test_interfacesOpenSeaLooksFor() public view {
        bytes4[7] memory ids =
            [bytes4(0x1890fe8e), 0x9c154415, 0xad0d7f6c, 0x49064906, 0x2a55205a, 0x80ac58cd, 0x5b5e139f];
        for (uint256 i; i < ids.length; ++i) {
            assertTrue(cats.supportsInterface(ids[i]));
        }
    }

    // ------------------------------------------------------------------ the order cannot be steered

    function test_lateDryStillUsesTheChosenBlock() public {
        mint(ana, 10);
        vm.prank(owner);
        cats.startDrying();
        uint256 chosen = cats.dryBlock();
        vm.roll(chosen + 1);
        uint256 expected = uint256(keccak256(abi.encode(blockhash(chosen), block.chainid, address(cats)))) % 3333;
        bytes32 h = blockhash(chosen);
        address history = 0x0000F90827F1C53a10cb7A02335B175320002935;
        vm.etch(history, hex"00");
        vm.mockCall(history, abi.encode(chosen), abi.encode(h));
        vm.roll(chosen + 5000);
        cats.dry();
        assertEq(cats.shift(), expected);
        assertTrue(cats.isDry());
    }

    function test_artIsFixedOnceDryingStarts() public {
        mint(ana, 10);
        vm.startPrank(owner);
        cats.startDrying();
        vm.expectRevert(Qink.AlreadySet.selector);
        cats.setArt("ipfs://other/");
        vm.stopPrank();
    }

    function test_studioCanStillPublishAfterAnEarlyEnd() public {
        mint(ana, 10);
        vm.startPrank(owner);
        cats.startDrying();
        cats.setMaxSupply(3333);
        assertEq(cats.maxSupply(), 10);
        vm.expectRevert(Qink.SupplyIsFixed.selector);
        cats.setMaxSupply(11);
        vm.stopPrank();
        vm.prank(bob);
        vm.expectRevert();
        cats.setMaxSupply(3333);
    }

    function test_onlyOurOwnCellarFits() public {
        address[] memory allowed = new address[](1);
        allowed[0] = address(drop);
        vm.startPrank(owner);
        Qink other = new Qink(allowed, ICanary(address(canary)));
        vm.expectRevert(Qink.NotOurVaults.selector);
        other.setVaults(IVaults(address(vaults)));
        vm.stopPrank();
    }
}
