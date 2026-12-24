// SPDX-License-Identifier: MIT
pragma solidity 0.8.38;

import {ERC721SeaDrop} from "seadrop/ERC721SeaDrop.sol";
import {ERC721ContractMetadata, ISeaDropTokenContractMetadata} from "seadrop/ERC721ContractMetadata.sol";

interface IVaults {
    function cats() external view returns (address);
    function isVault(address who) external view returns (bool);
}

interface ICanary {
    function silentSince() external view returns (uint256);
}

/// @title  Q!NK
/// @notice 3,333 cats made of ink. Minted on OpenSea through SeaDrop.
/// @dev    What this adds to OpenSea's own token contract:
///         - the supply can never go above 3,333;
///         - pictures are matched to ids by the hash of a block that is chosen after the mint is over (`startDrying`, then `dry`);
///         - three editions of every picture: awake, asleep while the cat is in a vault, alarm once the canary is silent;
///         - OpenSea's blanket approval does not reach cats that are in a vault.
contract Qink is ERC721SeaDrop {
    uint256 public constant CATS = 3333;
    uint256 public constant DRYING_BLOCKS = 60;
    /// @dev EIP-2935: hashes of the last 8,191 blocks.
    address internal constant HISTORY = 0x0000F90827F1C53a10cb7A02335B175320002935;

    ICanary public immutable canary;
    IVaults public vaults;

    /// @notice Folder of the pictures, "ipfs://.../", with awake/, asleep/ and alarm/ inside. Fixed once drying has started.
    string public art;
    /// @notice Block whose hash decides the order. Zero until drying starts.
    uint256 public dryBlock;
    bool public isDry;
    uint16 public shift;
    address public driedBy;

    event MetadataUpdate(uint256 _tokenId);
    event VaultsSet(address vaults);
    event ArtSet(string art);
    event Drying(uint256 dryBlock);
    event Dry(uint256 shift, address by);

    error SupplyIsFixed();
    error AlreadySet();
    error NotOurVaults();
    error StillMinting();
    error StillWet();
    error NoArt();
    error StillSinging();

    constructor(address[] memory allowedSeaDrop, ICanary canary_) ERC721SeaDrop("Q!NK", "QINK", allowedSeaDrop) {
        canary = canary_;
        _maxSupply = CATS;
        emit MaxSupplyUpdated(CATS);
    }

    // ------------------------------------------------------------------ set up

    /// @notice Names the cellar. Can be done once.
    function setVaults(IVaults vaults_) external onlyOwner {
        if (address(vaults) != address(0)) revert AlreadySet();
        if (vaults_.cats() != address(this)) revert NotOurVaults();
        vaults = vaults_;
        emit VaultsSet(address(vaults_));
    }

    function setArt(string calldata art_) external onlyOwner {
        if (dryBlock != 0) revert AlreadySet(); // before anybody can know the order
        art = art_;
        emit ArtSet(art_);
    }

    /// @dev OpenSea Studio sends 3,333 with every publish. Once drying has started the number is fixed and sending it again changes nothing.
    function setMaxSupply(uint256 newMaxSupply)
        public
        override(ERC721ContractMetadata, ISeaDropTokenContractMetadata)
    {
        if (newMaxSupply > CATS) revert SupplyIsFixed();
        if (dryBlock != 0) {
            _onlyOwnerOrSelf();
            if (newMaxSupply != CATS && newMaxSupply != _maxSupply) revert SupplyIsFixed();
            return;
        }
        super.setMaxSupply(newMaxSupply);
    }

    // ------------------------------------------------------------------ reveal

    /// @notice Ends the mint and picks the future block that decides the order. Open to anyone once all cats are out; before that only
    ///         the owner can call it, and the supply stays at what was minted.
    function startDrying() external {
        if (dryBlock != 0) revert AlreadySet();
        if (bytes(art).length == 0) revert NoArt();
        uint256 minted = _totalMinted();
        if (minted == 0 || (minted < CATS && msg.sender != owner())) revert StillMinting();
        if (minted < _maxSupply) {
            _maxSupply = minted;
            emit MaxSupplyUpdated(minted);
        }
        dryBlock = block.number + DRYING_BLOCKS;
        emit Drying(dryBlock);
    }

    /// @notice Reads the hash of the chosen block and fixes the order for good. Anyone may call it.
    /// @dev    The hash stays readable for 8,191 blocks through EIP-2935, so nobody can wait for a draw they do not like to expire and get
    ///         another. Only if all of those pass without a single call, a new block is chosen. The sequencer, which builds the blocks,
    ///         could in theory lean on the result.
    function dry() external {
        if (isDry) revert AlreadySet();
        uint256 chosen = dryBlock;
        if (chosen == 0 || block.number <= chosen) revert StillWet();
        bytes32 h = blockhash(chosen);
        if (h == 0) h = _oldHash(chosen);
        if (h == 0) {
            dryBlock = block.number + DRYING_BLOCKS;
            emit Drying(dryBlock);
            return;
        }
        isDry = true;
        driedBy = msg.sender;
        shift = uint16(uint256(keccak256(abi.encode(h, block.chainid, address(this)))) % CATS);
        emit Dry(shift, msg.sender);
        emit BatchMetadataUpdate(1, _nextTokenId() - 1);
    }

    function _oldHash(uint256 number) private view returns (bytes32) {
        (bool ok, bytes memory out) = HISTORY.staticcall(abi.encode(number));
        return ok && out.length == 32 ? bytes32(out) : bytes32(0);
    }

    // ------------------------------------------------------------------ pictures

    /// @notice Number of the picture that belongs to cat `id`, 1 to 3333.
    function plateOf(uint256 id) public view returns (uint256) {
        if (!isDry) revert StillWet();
        return (id - 1 + shift) % CATS + 1;
    }

    function isAsleep(uint256 id) public view returns (bool) {
        return _isVault(ownerOf(id));
    }

    function tokenURI(uint256 id) public view override returns (string memory) {
        if (!isDry) return super.tokenURI(id);
        if (!_exists(id)) revert URIQueryForNonexistentToken();
        string memory edition = canary.silentSince() != 0 ? "alarm/" : isAsleep(id) ? "asleep/" : "awake/";
        return string.concat(art, edition, _toString(plateOf(id)));
    }

    /// @notice Tells marketplaces to fetch every picture again after the canary went silent. Anyone may ring.
    function ring() external {
        if (canary.silentSince() == 0) revert StillSinging();
        emit BatchMetadataUpdate(1, _nextTokenId() - 1);
    }

    // ------------------------------------------------------------------ vaults

    function _isVault(address who) internal view returns (bool) {
        return address(vaults) != address(0) && who.code.length != 0 && vaults.isVault(who);
    }

    /// @dev OpenSea's conduit is approved for every wallet out of the box. Not for vaults.
    function isApprovedForAll(address owner, address operator)
        public
        view
        override
        returns (bool)
    {
        if (operator == _CONDUIT && _isVault(owner)) return false;
        return super.isApprovedForAll(owner, operator);
    }

    function _beforeTokenTransfers(address from, address to, uint256 id, uint256 quantity) internal override {
        super._beforeTokenTransfers(from, to, id, quantity);
        if (from != address(0) && (_isVault(from) || _isVault(to))) emit MetadataUpdate(id);
    }
}
