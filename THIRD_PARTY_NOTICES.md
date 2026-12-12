# Third-party notices

This independent community fork is maintained for Tacocat. It is not an official HoYoverse product and does not claim to be the original ASPirine service.

## Calculation engine and interface

- Original project: ASPirine, https://github.com/aspirineilia/genshin_calc_pub
- Maintained upstream: EugW/calculator, https://github.com/EugW/calculator
- Upstream contributors credited in its interface: EugW, Darten, ASPirine.
- Base commit: `6080b3ea1764cbd0e8e6d20fbaa23ded89d35ce4` (upstream package 3.7.7).
- License: MIT. The original copyright and full permission notice are preserved in `LICENSE` and in the deployed `LICENSE.txt`.

## Game resources

Genshin Impact names, illustrations, icons, fonts, and other game resources belong to miHoYo / HoYoverse and their respective owners. The software's MIT license does not transfer ownership of these resources. This project uses the resources distributed in the upstream community calculator with attribution.

## Korean game text

Official Korean strings are read from the game TextMap resources mirrored by [DimbreathBot/AnimeGameData](https://github.com/DimbreathBot/AnimeGameData), pinned at `a311cd77d7dafbd2bedc7d3cac4e986c6125b586`. The mirror is a community data project. Matching English/Korean IDs, source file Git blob hashes, calculator aliases, and reviewed name overrides are recorded in `data/locales/ko/official-provenance.json`. Calculator-specific interface text and mechanic summaries are separately authored translations. HoYoverse retains rights to game resources.

## MANOR visual system

The owner requested reuse of the visual style of [Tacocat070116/manor-identity-v](https://github.com/Tacocat070116/manor-identity-v), reviewed at commit `e51ee8fe8819b99a013a4b36970b475a66a510be`. This calculator adapts its mint and dark palettes, Korean system typography, card and control shapes, and navigation treatment. It remains a separate calculator project.

## Packages

Third-party npm packages retain their respective licenses. Exact versions and origins are recorded in `package-lock.json`. No original project's analytics account or Google OAuth credentials are configured for this deployment.
