# Q!NK

3,333 cats made of ink, on [Ink](https://inkonchain.com). The mint is on OpenSea. Any cat can open a vault that listens to post-quantum
signatures (SLH-DSA, FIPS 205) instead of an ordinary wallet key.

**Not live yet, and no outside audit yet.** Treat a vault as a place for a cat and pocket money until somebody has done one.

| Folder | What is in it |
|---|---|
| `contracts/` | The collection, the vaults, the signature check and the canary. Solidity, Foundry |
| `art/` | The shader that draws the cats, the list of all 3,333, the printer and the IPFS packer |
| `scenes/` | The five rooms and the sets for X, modelled and lit in Blender, baked one light at a time |
| `list/` | The mint list: a small Cloudflare Worker with a D1 database. `node --no-warnings list/test.mjs` tests it |
| `site/` | The website: the building, the gallery, the vault, the launch desk |
| `brand/` | Avatar, name, banners, and everything for X in `brand/x/` |
| `docs/` | [The whole project, in Turkish](docs/tanitim.md), [the world](docs/world.md) [the launch guide, in Turkish](docs/yayin.md), [the X guide, in Turkish](docs/x.md) and [the article about FheCat](docs/makale.md) |

## The contracts

- **`Qink`** is an ERC-721 on top of OpenSea's `ERC721SeaDrop`. After the mint, `startDrying` names a block that does not exist yet and `dry`
  turns its hash into the order of the pictures. The folder of pictures is locked at `startDrying`. `tokenURI` points to `awake/`, `asleep/` or
  `alarm/`, depending on where the cat is and on the canary.
- **`InkVaults`** opens a vault when a cat is sent to it with `safeTransferFrom` and a signed letter. One cat opens one vault. Nobody can
  open, stop or upgrade a vault from outside.
- **`InkVault`** is the vault: a small smart account. Its key is an SLH-DSA-SHA2-128s public key. A wallet can be added as a second lock, the
  key can be changed, and an heir can take over after a silence of the owner's choosing.
- **`InkSeal`** checks SLH-DSA-SHA2-128s signatures in about 760,000 gas. It passes NIST's own test vectors for this set.
- **`Canary`** holds a bounty for a signature by an address whose key nobody has ever had, because the address was made from a hash. If someone
  collects it, ordinary signatures can be forged, and all pictures switch to the alarm edition.

What a vault does not protect from: a mistake in these contracts, lost words, tokens whose issuer can freeze or move them, and Ink itself, whose
bridge and operators sign the ordinary way. An NFT sent to `InkVaults` with plain `transferFrom` is lost, so always use the site or `safeTransferFrom`.

```bash
cd contracts && npm install && forge test
```

## The site

```bash
cd site && npm install && npm run dev
```

`site/src/deployed.json` holds the addresses. While it is empty the site is there to read and look at.
`site/src/doors.ts` says which doors visitors may use: the gallery, the mint, the vaults, the canary and the practice vault. Filling in the addresses
opens none of them. While the vaults are shut, the cellar is a building site (`scenes/works.py`): the cat forges the ring of the vault plate by plate.
`/desk` puts the contracts on the chain from a browser wallet. After a change in `contracts/`, refresh what the desk deploys with
`forge build` and `node site/scripts/artifacts.mjs`, which also checks that the verification files compile to exactly the same code.

`node site/test/rehearsal.mjs` plays the whole life of a cat on a local chain through the real pages: launch desk, SeaDrop mint, drying,
opening a vault, sending ETH out of it, waking the cat. It needs Foundry and Playwright.
With `FORK=https://rpc-gel.inkonchain.com` in front it does the same on a copy of Ink itself, against the SeaDrop that is deployed there. Nothing is spent.

`node site/scripts/pictures.mjs http://localhost:5173` takes the banners in `brand/` straight from the rooms while `VITE_EVERY_ROOM=1 npm run dev` is running.
`node site/scripts/x.mjs` takes the pictures for X: the article cover, a second header and the posters. `node site/scripts/story.mjs` takes the three pictures inside the article from the sets in `scenes/story.py`. The header comes from `pictures.mjs`, the profile picture from `logo.mjs`.
`node site/scripts/film.mjs film` draws the frames of the night shift film from `scenes/machine.py` and `scenes/story.py`, `film_sound.py` makes its sound, and `film.mjs stills` takes the pictures the list needs.
`node site/scripts/logo.mjs` writes the name, the avatar and the icons from `site/src/ui/letters.ts`. The letters ! N K are drawn after
Gravitas One by Sorkin Type, SIL Open Font License.

## The cats

```bash
cd art
node tools/roll.mjs        # picks the 3,333 cats and writes collection.json
node tools/print.mjs       # draws them in three editions into site/public/cats
node tools/pack.mjs        # gets pictures and metadata ready for IPFS
```

Q!NK used to be [FheCat](https://github.com/FheCat/FheCat). It is a new set of contracts and new drawings. Nothing here depends on it.

Q!NK is not run by, or connected to, Ink, Kraken, OpenSea or NIST.
