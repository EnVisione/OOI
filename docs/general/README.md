# Origins of Indestructium — General Guide

**Origins of Indestructium** is a Minecraft `1.21.1` NeoForge (`21.1.264`) RPG, engineering, magic, and boss-progression modpack succeeding Over Stars. It ships `245` managed JARs (`241` CurseForge-indexed mods plus `4` custom pack override JARs), `6` resource packs, and shaders.

## Core Mod Ecosystems

- **Progression & Custom Pack Core:** `Over Stars Content` (`over_stars_content`), `ProgressiveStages` (`3.2.0`), `Progressive Quests` (`1.0.0`), `ProgressiveSkills` (`1.0-SNAPSHOT`), `Quest Token API` (`1.0-SNAPSHOT`), `FTB Quests` (`2101.1.41`), `KubeJS` (`2101.7.2-build.381`), and `EMI` (`1.1.24+1.21.1+neoforge`) + `JEI` (`19.76.1.484`).
- **Engineering & Physics:** `Create` (`6.0.10`), `Create Aeronautics` (`1.3.3`), `Create Crafts & Additions` (`1.7.2`), `Create: Connected` (`1.3.4`), `Create: Copycats+` (`3.0.11`), `Create Deco` (`2.1.3`), `Create: Dragons Plus` (`1.11.9`), `Create: Enchantment Industry` (`2.4.2`), `Create Stuff 'N Additions` (`2.1.5a`), `CreateBetterFps` (`1.1.5`), `Sable` (`2.0.6`), `Sable Companion` (`1.6.0`), and `WaystonesSable` (`1.0.7`).
- **Combat, Magic & Bosses:** `Epic Fight` + `Epic Fight: Curios Compat 4.0`, `Iron's Spells 'n Spellbooks` (`3.16.4`), `Ace's Spell Utils` (`1.2.7.5`), `Cataclysm` (`3.33`) + `Cataclysm Spellbooks` (`1.1.11`), `Armageddon` (`3.3.0d-Polished`), `Bosses of Mass Destruction`, `Legendary Monsters` (`2.2.4`), `Relics` (`0.12.14`), and `Simply Swords`.
- **Rendering, Performance & UI:** `Sodium` (`0.8.13+mc1.21.1`), `Iris` (`1.8.14-beta.1+mc1.21.1`), `Chloride` (`1.8.1`), `Reese's Sodium Options` (`2.2.6`), `Distant Horizons` (`3.4.1`), `ModernFix` (`5.28.0`), `C2ME` (`0.4.0-alpha.0.124`), `Lithium`, `AllTheLeaks` (`1.1.16`), `FancyMenu` (`3.9.1`), `Drippy Loading Screen` (`3.1.2`), and `EuphoriaPatcher` (`1.11.7-r5.10.1` paired with `ComplementaryReimagined_r5.10.1.zip`).

## Intentionally Pinned Mods

Ten mods are pinned in [`tools/update_mods.py`](../../tools/update_mods.py) (`PINNED_CF_PROJECTS`) to preserve full cross-mod compatibility on NeoForge `21.1.264`:

| Mod | Pinned Version | Reason |
|---|---|---|
| WaterMedia | `2.1.37` | `watervision 0.1.0-alpha` strictly requires `[2.1.30, 2.2)` and `over_stars_content` requires `watervision`. |
| WATERViSION: Videoplayer | `0.1.0-alpha` | Latest `1.21.1` NeoForge release; requires WaterMedia `2.1.x`. |
| WATERMeDIA: Platform Extension | `2.1.2` | Requires WaterMedia `[2.1.37, 2.2)`. |
| FancyMenu | `3.9.1` | Newest `1.21.1` NeoForge release without the optional `watermedia >= 3.0.0.19` constraint (`3.9.6+` rejects WaterMedia `2.1.37`). |
| Drippy Loading Screen | `3.1.2` | Newest release accepting FancyMenu `3.9.1` (`3.1.5+` requires FancyMenu `>= 3.9.9`). |
| (Sodium) Chloride | `1.8.1` | Chloride `2.0.x` marks `reeses_sodium_options`, `distraction_free_recipes`, and `toastcontrol` incompatible. |
| Curios API | `9.5.1+1.21.1` | Curios `9.6.x` requires NeoForge `>= 21.1.265`; pack is locked on `21.1.264`. |
| Sodium | `0.8.13+mc1.21.1` | Sodium `0.8.14+` marks `veil <= 4.3.2/4.5.2` incompatible, conflicting with `sable 2.0.6` (bundles `veil 4.3.2`). |
| Reese's Sodium Options | `2.2.6` | Newest release targeting Sodium `0.8.13` (`2.2.7+` requires Sodium `0.8.14`/`0.8.15`). |
| Create Better FPS | `1.1.5` | `1.1.6` requires Sodium `>= 0.8.14-beta.1`. |
