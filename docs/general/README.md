# Origins of Indestructium — General Guide

**Origins of Indestructium** is a Minecraft `1.21.1` NeoForge (`21.1.264`) RPG, engineering, magic, and boss-progression modpack succeeding Over Stars. It ships `237` managed JARs (`231` CurseForge mods + `1` Modrinth mod + `5` custom pack override JARs), plus `14` CurseForge resource packs and shader packs (`245` `manifest.json` entries).

## Core Mod Ecosystems

- **Progression & Custom Pack Core:** `Over Stars Content` (`over_stars_content 1.0`, native WaterMedia `3.0.4` cutscene player, Nitro's Journal, Lore Scrolls, evolved Ring tiers), `ProgressiveStages` (`3.2.1` pixel-art 9-slice theme engine), `Progressive Quests` (`1.0.0`), `ProgressiveSkills` (`1.0.0`), `Quest Token API` (`1.0.0`), `KubeJS` (`2101.7.2-build.381`), and `EMI` (`1.1.24+1.21.1+neoforge`) + `JEI` (`19.76.1.484`).
- **Engineering & Physics:** `Create` (`6.0.10`), `Create Aeronautics` (`1.3.3`), `Create Crafts & Additions` (`1.7.2`), `Create: Connected` (`1.3.4`), `Create: Copycats+` (`3.0.11`), `Create Deco` (`2.1.3`), `Create: Dragons Plus` (`1.11.9`), `Create: Enchantment Industry` (`2.4.2`), `Create Stuff 'N Additions` (`2.1.5a`), `CreateBetterFps` (`1.1.5`), `Sable` (`2.0.6`), `Sable Companion` (`1.6.0`), and `WaystonesSable` (`1.0.7`).
- **Combat, Magic & Bosses:** `Epic Fight` + `Epic Fight: Curios Compat 4.0`, `Iron's Spells 'n Spellbooks` (`3.16.4`), `Ace's Spell Utils` (`1.2.7.5`), `Cataclysm` (`3.33`) + `Cataclysm Spellbooks` (`1.1.11`), `Armageddon` (`3.3.0d-Polished`), `Bosses of Mass Destruction`, `Legendary Monsters` (`2.2.4`), `Relics` (`0.12.14`), and `Simply Swords`.
- **Rendering, Multimedia & UI:** `Sodium` (`0.8.13+mc1.21.1`), `Iris` (`1.8.14-beta.1+mc1.21.1`), `Chloride` (`1.8.1`), `Reese's Sodium Options` (`2.2.6`), `Distant Horizons` (`3.4.1`), `ModernFix` (`5.28.0`), `C2ME` (`0.4.0-alpha.0.124`), `Lithium`, `AllTheLeaks` (`1.1.16`), `WaterMedia` (`3.0.4`) + `WaterMedia: Binaries` (`3.0.4`), `FancyMenu` (`3.11.2`), `Drippy Loading Screen` (`3.2.1`), and `EuphoriaPatcher` (`1.11.7-r5.10.1` paired with `ComplementaryReimagined_r5.10.1.zip`).

## Intentionally Pinned Mods

Five mods remain pinned in [`tools/update_mods.py`](../../tools/update_mods.py) (`PINNED_CF_PROJECTS`) to preserve full cross-mod compatibility on NeoForge `21.1.264`:

| Mod | Pinned Version | Reason |
|---|---|---|
| (Sodium) Chloride | `1.8.1` | Chloride `2.0.x` marks `reeses_sodium_options`, `distraction_free_recipes`, and `toastcontrol` incompatible. |
| Curios API | `9.5.1+1.21.1` | Curios `9.6.x` requires NeoForge `>= 21.1.265`; pack is locked on `21.1.264`. |
| Sodium | `0.8.13+mc1.21.1` | Sodium `0.8.14+` marks `veil <= 4.3.2/4.5.2` incompatible, conflicting with `sable 2.0.6` (bundles `veil 4.3.2`). |
| Reese's Sodium Options | `2.2.6` | Newest release targeting Sodium `0.8.13` (`2.2.7+` requires Sodium `0.8.14`/`0.8.15`). |
| Create Better FPS | `1.1.5` | `1.1.6` requires Sodium `>= 0.8.14-beta.1`. |


## Unified Pixel-Art UI & Narrative Codex

- **Investigation Codex (`What We Currently Know`):** Added directly inside `ProgressiveQuests` (`progressivequests:default/ooi/investigation_codex`) with 10 lore-noun entries and stage-gated `RichDocument` contradiction rewrites across Act II -> Act III.
- **Unified Resource-Pack Skin (`overrides/kubejs/assets/`):** Skins `ProgressiveQuests` (`theme.json`), `ProgressiveSkills` (`progression.json`), and `ProgressiveStages` (`theme.json`) under the shared OOI weathered-iron, brass, parchment, and Indestructium palette (documented in `docs/dev/ui_style_guide.md`).
- **Over Stars Content UIs:** Upgraded `NitroJournalScreen`, `LoreScrollScreen`, `VillageContractBoardScreen` (`over_stars_content:village_contract_board`), and `BossArenaHudOverlay` with Crusenho pixel-art sprites and `Anxel.ttf`.
- **Menus & Splash (`OOI-206`, `OOI-207`, `OOI-227`):** FancyMenu `3.11.2` `ooi_indestructium` theme with global 9-slice iron/brass widgets and Drippy Loading Screen `3.2.1` OOI splash & progress bar.

## Default Keybindings & Controls

Configured in `overrides/config/defaultoptions/keybindings.txt`:

- **`K`:** Open **ProgressiveQuests** Quest Book & Investigation Codex (`key.progressivequests.open_quests`).
- **`O`:** Open **ProgressiveStages** Progression Tree (`key.progressivestages.open_tree`), **`I`:** Progression Guide (`key.progressivestages.open_guide`).
- **`P`:** Open **ProgressiveSkills** Menu (`key.progressiveskills.open_progress`), **`Left Alt`:** Ability Wheel, **`R`:** Cast Selected Ability, **`[` / `]`:** Previous / Next Ability, `` ` ``: Command Palette.
- **`B`:** Open **Epic Fight** Skill GUI (`key.epicfight.skill_gui`), **`N`:** Dodge, **`,`:** Switch Mode, **`.`:** Iron's Spellbooks Spell Wheel.
- Colliding and auxiliary bindings (`dungeonconfig.open`, `kubejs.kubedex`, `socialInteractions`, `iris.keybind.reload`, `iris.keybind.toggleShaders`, `iris.keybind.shaderPackSelection`, `justzoom.keybinds.keybind.open_options`, `craftingtweaks.compress_stack`, `jei.showRecipe`, `jei.showUses`, `chloride.zoom`, `epicfight.emote`, `block_factorys_bosses.dodge_roll`, `copycats.fill_copycat`, `immersivepetroleum.projector.flip`, `shouldersurfing.adjust_camera_*`, `toastcontrol.clear`, `simulated.keyinfo.rotate_mode`, etc.) are unbound or rebound cleanly (`create.toolmenu` / `alt_modifier` -> `Right Alt`, `create.toolbelt` -> `'`, `xaero_open_settings` -> `\`, `xaero_new_waypoint` -> `Keypad 7`, `xaero_enlarge_map` -> `F9`, `shouldersurfing.swap_shoulder` -> `F8`) to eliminate collisions on `K`, `O`, `I`, `P`, `Left Alt`, `R`, `[`, `]`, `B`, `V`, `G`, `Z`, `Y`, `U`, `C`, `H`, `L`, `M`, `J`, `X`, `Tab`, `Right Alt`, and Arrow keys.
