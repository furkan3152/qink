// SPDX-License-Identifier: MIT
pragma solidity 0.8.38;

import {Script, console2} from "forge-std/Script.sol";
import {Canary} from "../src/Canary.sol";
import {ICanary, IVaults, Qink} from "../src/Qink.sol";
import {InkSeal} from "../src/InkSeal.sol";
import {InkVaults} from "../src/InkVaults.sol";

/// @notice Puts everything on the chain from one wallet. That wallet owns the collection, so use the one you will open OpenSea Studio with.
///         forge script script/Deploy.s.sol --rpc-url https://rpc-gel.inkonchain.com --broadcast --interactives 1 \
///           --verify --verifier blockscout --verifier-url https://explorer.inkonchain.com/api/
///         Optional: ART=ipfs://…/  WET=ipfs://…  PROVENANCE=0x…  BOUNTY=<wei for the canary>
contract Deploy is Script {
    address internal constant SEADROP = 0x00005EA00Ac477B1030CE78506496e8C2dE24bf5;

    function run() external {
        address drop = vm.envOr("SEADROP", SEADROP);
        require(drop.code.length != 0, "SeaDrop is not on this chain");
        address[] memory allowed = new address[](1);
        allowed[0] = drop;
        string memory art = vm.envOr("ART", string(""));
        string memory wet = vm.envOr("WET", string(""));
        bytes32 provenance = vm.envOr("PROVENANCE", bytes32(0));

        vm.startBroadcast();
        Canary canary = new Canary{value: vm.envOr("BOUNTY", uint256(0))}();
        Qink cats = new Qink(allowed, ICanary(address(canary)));
        InkSeal seal = new InkSeal();
        InkVaults vaults = new InkVaults(address(cats), seal);
        cats.setVaults(IVaults(address(vaults)));
        if (bytes(art).length != 0) cats.setArt(art);
        if (bytes(wet).length != 0) cats.setBaseURI(wet);
        if (provenance != 0) cats.setProvenanceHash(provenance);
        vm.stopBroadcast();

        console2.log("cats  ", address(cats));
        console2.log("vaults", address(vaults));
        console2.log("canary", address(canary));
        console2.log("seal  ", address(seal));
    }
}
