# Changelog

All notable changes to **Origins of Indestructium** are documented in this file.

## [1.0.0] - 2026-12-15 (Release Candidate Staged)

### Phase 3: Custom Mod Suite, M1 Stabilization, Campaign & Unified UI
- **Audit & Baseline Stabilization (`M1`):**
  - Updated `manifest.json` `"javaVersion": 21`, resolved all `187` missing items (`354` `ftbquests:missing_item` references across `28` chapters), fixed swapped `chapter_1`/`chapter_2` titles and `chapter_6_reclemation.snbt`, unified `Telperion` structure IDs, resolved `irons_spellbooks:blood_staff` blacklist conflict and `cataclysm_spellbooks:technomancy_power` recipe references, normalized `4` JSON configs, and removed `watervision`/`examplemod` leftovers.
  - Resolved ProgressiveStages case-sensitive split-brain (`config/ProgressiveStages/` -> lowercase `config/progressivestages/`), purged `50` showcase demo stages, authored `51` OOI campaign stages + per-stage `[[triggers]]`, migrated legacy `/gamestage` usages, and authored `config/quest_token_api/quests/malkuth.json` + boss session profiles.
  - Corrected mod side metadata (`loot-journal-neoforge.pw.toml` + `11` worldgen/utility mods -> `side = 'both'`; `polytone.pw.toml` & `iris-flywheel-compat.pw.toml` -> `side = 'client'`).
  - Configured `overrides/config/defaultoptions/keybindings.txt` (`K` -> `progressivequests.open_quests`, `O` -> `progressivestages.open_tree`, `I` -> `progressivestages.open_guide`, `P` -> `progressiveskills.open_progress`, `Left Alt`/`[`/`]`/`R`/`` ` `` -> abilities, `B` -> `epicfight.skill_gui`, unbound/rebound collisions across `Right Alt`, `M`, Arrows, `J`, `Tab`, `X`, `C`, `Keypad +`, `Middle Mouse`) and cleaned `ftblibrary-client.snbt`.
- **Custom Mod Suite Updates (`overrides/mods/`):**
  - **`Quest Token API 1.0.0`** (`quest_token_api-1.0.0.jar`, `sha256=4d40b1bcfd58097ca226f648882c183cd91f203c64af3d723ca543010cf70bfe`): Cleaned `Bus.MOD` registration, aligned `neo_version = 21.1.264`, fixed `QuestTokenCommand.parseAssignment` error handling + added `/qtapi release_failed`, fixed structure exit lifecycle across teleport/death/disconnect, bounded `StructureFinder` radius/probes/time budget, hardened `StructureResetEngine` cleanup & `SavedData` per-entry fault isolation, added duplicate-assignment & search-cooldown guards, and expanded tiered `docs/` (`16/16` unit tests pass).
  - **`ProgressiveStages 3.2.1`** (`progressivestages-3.2.1.jar`, `sha256=da327f6290c19695a617f4dc9337d81ef8b3b6f8f1669359a6083313890cc451`): Added custom 9-slice pixel-art `StageUiTheme` engine (`04_Stone_Theme`, `05_Metal_Theme`, `04_TabletBook`, `gdp_icons`, `unlockBanner`, `fillbarBlue`), fixed Stage Tree `Zoom: XX%` overlap with the pixel legend, verified `117/117` GameTests + live in-game screenshots.
  - **`ProgressiveSkills 1.0.0`** (`progressiveskills-1.0.0.jar`, `sha256=c7a68a7fcfb35ccec38eb1ec5251355a2f983d186735587c81cee8a68b1e17fa`): Animated spellbook UI with blur-free rendering, non-truncating feedback banners, reopen page memory, retouched RPG Ability HUD card with a compact stepped remaining-abilities icon tray above it (custom icon medallions, cooldown sweep, charges/toggle status, live `[R]`/`[L-Alt]` keybind caps, optional direct slot keybind badges only when bound, and live corner HUD editor preview), retouched Radial Ability Wheel & Page 4 Abilities icon loadout, data-driven custom texture icons across all tabs (`32` 64x64 icons in `kubejs/assets/ooi/textures/gui/psk_icons/`), `10` custom Attributes (`trees/attr_*.toml`), `10` custom Skills + bound perk trees, `1` Class Slot (`ooi:vocation`), `4` Classes with `Spellblade Accord` Class Synergy, `8` Abilities (active/toggle/passive), and `10` initial `ooi:skill_points` (`87` OOI definitions, `install_starter_pack = false`).
  - **`ProgressiveQuests 1.0.0`** (`progressivequests-1.0.0.jar`, `sha256=f6a9b39a7163f4910e2d1e4a3136f06653f7aeee7bc136673155815aed1db0f5`): Animated spellbook UI with blur-free rendering, dynamic non-truncating feedback banners, nested sub-group chapter trees (`7` groups across `48` chapters, `768` quests), uncapped zoom-out bird's-eye overview (`5%–250%`), fullscreen expandable map mode (`+` bottom-left, click quest to inspect), authoritative claimed-reward clearing (`READY!` -> `COMPLETED`), scrollable full prose & FTB-style task summaries, reopen page memory, first-person offhand open book view, and thematic item icons on every group and chapter (`Identity` split into nested `Ways of the Mage` 8 elemental schools + `Ways of the Knight` 2 chapters with connected flexible RPG trees).
  - **`Over Stars Content 1.0`** (`over_stars_content-1.0.jar`, `sha256=91e7a217414f3ff24941ca7ba0042329d5e7f7f29086e84793e1650b05a020ba`): Added `NitroJournalScreen` (9-chapter spread + weathering + page-turn SFX + responsive row spacing + Epilogue seal labels), `LoreScrollScreen` (`the_ring_of_control`, `decimation`, `cursium_war`), `VillageContractBoardBlock` & `VillageContractBoardScreen` (`villageaccept` trust gate + cached stage lookup + pixel-width contract summaries), `BossArenaHudOverlay`, `The One Ring` server-synced tier progression (mainhand/offhand glow, non-mutating Tier-0 defaults, cross-dimension team pruning), `atomic_synthesiser` fluid/bucket textures, Survival block mining tags (`indestructium_block` / `village_contract_board`), vanilla 1.21.1 enchanting & armor-trim item tags + `indestructium_ingot` repair support, fixed NeoForge `1.21.1` GeckoLib `IndestructiumArmorRenderer` registration, dedicated-server dist isolation, wall-clock cutscene fades & safe camera restore, deterministic archive packaging, and `7/7` JUnit tests.
- **Gate 1/2 Pack Integrity & Cleanup:**
  - Retired legacy quest/skill JARs and orphaned configs (`ftb-quests`, `questkilltask`, `puffish_skills`, `pufferfish_unofficial_additions`, `puffish_attributes`, `irons_spells_dynamic_skilltree`, `epicskills`, `tyzs_skills`, plus `~215` uninstalled-mod configs including `ars_nouveau`, `Mekanism`, `coldsweat`, `apotheosis`, `attributefix/{apothic_attributes,ars_nouveau,cold_sweat,parcool}`), purged stray `.bak`/`.migrated`/`.owner`/UUID/runtime files, removed dead `curiosslot.js` & example/duplicate stubs, replaced invalid `relics:bastion_ring` with `relics:ring_of_the_seven_deadly_sins`, wired Nitro's Journal `1..9` unlocks across `campaign_events.js`, wired `ProgressiveStages` trigger grants across `villageaccept`/`raidwin`/`knight`/`mage`/`identity_chosen`/`steampunk`/`steampunk1`/`malkuth`/`geburah`/`chesed`/`leviathan`, fixed PQ Ch I Q1 `#minecraft:village` + Codex unique locale keys (`packs/<packHash>/generations/<genHash>/manifest.pqm` + `active.pqa` regenerated), synced 12 `theme.json` PNG dimensions, authored FancyMenu `title_screen.txt`/`pause_screen.txt`/`drippy_loading_overlay.txt`, fixed Drippy offsets & `iris.properties`, eliminated remaining keybind collisions, fixed KubeJS blockers (`ierecipes` 4-slot Arc Furnace + `"secondaries"` + `high_power_biodiesel` removal + `#c:creosote` fluid, `knightrecipes` IE `IngredientWithSize` + scythes/daggers, `createrecipes` + `challenge3.toml` pulley unlocks, `altar.js` motion/cooldown, `theoneringcurios` server-only non-boss-breaking buffs, `firstjoinconditions` world-day guard, `loot_overrides` `the_ring_of_control` drop, `web_server.json` disabled), and aligned `manifest.json` (`245` entries: `231` CF mods + `14` CF resourcepacks/shaderpacks) with `232` `.pw.toml` indices (`231` CF + `1` Modrinth `emiffect`) and `5` custom override JARs (`237` managed JARs).
- **Unified OOI UI & Campaign Systems (`M3`–`M6`):**
  - Unified pixel-art resource-pack theme overrides across `kubejs/assets/{progressivequests,progressiveskills,progressivestages}/ui/` plus FancyMenu `3.11.2` (`ooi_indestructium.json`) & Drippy Loading Screen `3.2.1`.
  - Updated `12/12` KubeJS server scripts (`1/1` startup, `1/1` client), Engineering Challenges `1`–`6`, Act I–III progression triggers, Ice Spikes ore boost, ATi structure loot, and Indestructium gear/combat hooks.
  - Verified statically via `tools/audit_pack.py` (`0` hard errors across `237` JARs, `232` `.pw.toml` indices + `5` override JARs; both live-instance and `--repo-only`).

### Phase 2: WaterMedia 3.0.4 Port & Multimedia Stack Upgrade
- Reconstructed lost source code for `over_stars_content-1.0.jar` in `/home/envy/Projects/Over-Stars-Content` (`beta/neoforge-1.21.1/1.0.0`, commit `d4beee3`) and replaced its `watervision` dependency with a built-in fullscreen WaterMedia `3.0.4` cutscene player (`CutsceneVideoScreen` + `WaterMediaCutsceneClient` + `CutsceneLayoutMath`, using async `MRL` preload, `PlayerAPI.player`, `GLEngine`, and `ALEngine`), verified with 4 JUnit 5 tests and atomically deployed.
- Removed obsolete `watervision-NF-mc1.21.1-v0.1.0-alpha.jar` (`CurseForge 1167473`) and `watermedia_youtube_plugin-2.1.2.jar` (`CurseForge 1395870`, superseded by WaterMedia `3.0.4`'s native `PlatformAPI` / `YouTubePlatform` / `YtDlpPlatform` extractors).
- Added required client native companion `watermedia_binaries-3.0.4.jar` (`CurseForge 1029438:9982052`, FFmpeg `9.0.3` via JavaCPP).
- Unpinned and upgraded **WaterMedia** stack and additional newly released mods:
  - **WATERMeDIA: Multimedia API**: `watermedia-2.1.37.jar` -> `watermedia-3.0.4.jar` (CurseForge `869524:9982138`, Release)
  - **FancyMenu**: `fancymenu_neoforge_3.9.1_MC_1.21.1.jar` -> `fancymenu_neoforge_3.11.2_MC_1.21.1.jar` (CurseForge `367706:10203525`, Release)
  - **Drippy Loading Screen**: `drippyloadingscreen_neoforge_3.1.2_MC_1.21.1.jar` -> `drippyloadingscreen_neoforge_3.2.1_MC_1.21.1.jar` (CurseForge `511770:10238421`, Release)
  - **EMIffect (Status Effects EMI Plugin)**: `emiffect-neoforge-2.1.5+mc1.21.1.jar` -> `emiffect-neoforge-2.1.6+mc1.21.1.jar` (Modrinth `705gWllI:S6Q6duUj`, Release)
  - **Towers of the Wild Modded**: `totw_modded-neoforge-1.21-1.1.2.jar` -> `totw_modded-neoforge-1.21-1.1.3.jar` (Modrinth `54eqfZSC:3XBeMgVM`, Release)
- Reduced intentional ecosystem pin count in `tools/update_mods.py` from `10` down to `5` (`Chloride 1.8.1`, `Curios API 9.5.1+1.21.1`, `Sodium 0.8.13+mc1.21.1`, `Reese's Sodium Options 2.2.6`, `Create Better FPS 1.1.5`).

#### Phase 2 Verification (2026-12-15, Superseded by Phase 3)
- **Static Audit (`tools/audit_pack.py`):** Passed with `0` hard errors across `244` JARs (`242` top-level `modId`s, `352` total providers including Jar-in-Jar, `240` `.pw.toml` indices + `4` custom pack overrides, 100% SHA-1 and `manifest.json` parity).
- **Live Client Boot:** Reached main menu cleanly in `31.735s` (`ModernFix`, `0` new crash reports, `0` `ModLoadingException`, `0` `MixinApplyError`). WaterMedia `3.0.4` loaded all `5` modules cleanly (`WaterMediaConfig`, `WaterMediaBinaries`, `NetworkAPI`, `CodecsAPI` with FFmpeg `9.0.3`, and `PlayerAPI`).
- **Live Singleplayer QuickPlay World Join (`ooi_verify_test`):** Booted in `36.586s` (`ModernFix`), integrated server started cleanly, player `EnVyOnMyMind` joined cleanly (`0` new crash reports), EMI baked `56,689` recipes (`9,154 ms` reload), and KubeJS loaded `1/1` startup + `1/1` client + `9/9` server scripts (`0` errors, `0` failed recipes).

### Phase 1: Mod Updates & Compatibility Verification
- Updated **88** mods to their latest mutually compatible Minecraft `1.21.1` NeoForge releases (`91` total JAR transitions including dependency-alignment pins below).
- Removed duplicate unindexed override JAR `depend2.jar` (`watervision` `0.1.0-alpha`, duplicated alongside `watervision-NF-mc1.21.1-v0.1.0-alpha.jar`).
- Updated bundled shaderpack `ComplementaryReimagined_r5.9.3.zip` -> `ComplementaryReimagined_r5.10.1.zip` (`CurseForge 627557:10018745`) to match `EuphoriaPatcher-1.11.7-r5.10.1-neoforge.jar`.
- Kept Minecraft `1.21.1`, NeoForge `21.1.264`, Java `21`, and the 4 custom pack overrides (`over_stars_content-1.0.jar`, `progressivequests-1.0.0.jar`, `progressiveskills-1.0-SNAPSHOT.jar`, `quest_token_api-1.0-SNAPSHOT.jar`) preserved.

#### Verification (2026-12-15)
- **Static Audit (`tools/audit_pack.py`):** Passed with `0` hard errors across `245` JARs (`243` top-level `modId`s, `352` total providers including Jar-in-Jar, `241` `.pw.toml` indices + `4` custom pack overrides, 100% SHA-1 and `manifest.json` parity).
- **Live Client Boot:** Reached main menu cleanly in `41.026s` (`ModernFix`, `0` new crash reports, `0` `ModLoadingException`, `0` `MixinApplyError`).
- **Live Singleplayer QuickPlay World Join:** Booted in `47.266s` (`ModernFix`), integrated server loaded all dimensions and datapacks, player `EnVyOnMyMind` joined cleanly (`0` new crash reports), and EMI baked `56,689` recipes (`9,628 ms` reload).
- **Custom Pack & Scripting Verification:**
  - **KubeJS (`2101.7.2-build.381`):** `1/1` startup script (`0` errors, `0` warnings), `1/1` client script (`0` errors, `0` warnings), `9/9` server scripts (`0` errors, `0` warnings; `424` added, `462` removed, `10` modified, `0` failed recipes).
  - **ProgressiveStages (`3.2.0`):** Loaded `50` stage definitions and registered FTB Library, Curios, KubeJS, Lootr, and Create integrations.
  - **FTB Quests (`2101.1.41`):** Loaded `4` chapter groups, `39` chapters, `758` quests, and `4` reward tables.
  - **Pack Overrides:** `over_stars_content 1.0`, `progressivequests 1.0.0`, `progressiveskills 1.0-SNAPSHOT`, and `quest_token_api 1.0-SNAPSHOT` initialized cleanly in-world.
  - **MezzConfig (`0.7.4`) / JEI (`19.76.1.484`):** Automatically migrated `config/jei/jei-client.ini` into `config/jei/client/jei-client.ini`.

#### Pinned Mods (10)
- **WaterMedia (`2.1.37`, `CF 869524:7281929`):** Pinned because `watervision 0.1.0-alpha` strictly requires `[2.1.30, 2.2)` and `over_stars_content` requires `watervision`.
- **WATERViSION: Videoplayer (`0.1.0-alpha`, `CF 1167473:7043267`):** Latest NeoForge `1.21.1` release; requires WaterMedia `2.1.x`.
- **WATERMeDIA: Platform Extension (`2.1.2`, `CF 1395870:7543999`):** Requires WaterMedia `[2.1.37, 2.2)`.
- **FancyMenu (`3.9.1`, `CF 367706:8089432`, switched from `3.9.14`):** Newest `1.21.1` NeoForge release without the optional `watermedia >= 3.0.0.19` constraint (`3.9.6+` rejects WaterMedia `2.1.37`).
- **Drippy Loading Screen (`3.1.2`, `CF 511770:8032784`, switched from `3.1.5`):** Newest release compatible with FancyMenu `3.9.1` (`3.1.5+` requires FancyMenu `>= 3.9.9`).
- **(Sodium) Chloride (`1.8.1`, `CF 931925:8462029`):** Pinned because Chloride `2.0.x` marks `reeses_sodium_options`, `distraction_free_recipes`, and `toastcontrol` incompatible.
- **Curios API (`9.5.1+1.21.1`, `CF 309927:6529130`):** Pinned because `9.6.x` requires NeoForge `>= 21.1.265` while the pack is locked on `21.1.264`.
- **Sodium (`0.8.13+mc1.21.1`, `CF 394468:8756580`):** Pinned because `0.8.14+` marks `veil <= 4.3.2/4.5.2` incompatible, conflicting with `sable 2.0.6` (which bundles `veil 4.3.2`).
- **Reese's Sodium Options (`2.2.6`, `CF 511319:9739754`, updated from `2.2.4`):** Newest release targeting Sodium `0.8.13` (`2.2.7+` requires Sodium `0.8.14`/`0.8.15`).
- **Create Better FPS (`1.1.5`, `CF 1217518:8908301`):** Pinned because `1.1.6` requires Sodium `>= 0.8.14-beta.1`.

#### Updated Mods (88)
- **[EMF] Entity Model Features [Fabric & Forge]**: `entity_model_features-3.3.12-1.21-neoforge.jar` -> `entity_model_features-3.3.16-1.21-neoforge.jar` (CurseForge `844662:10152426`, Release)
- **[ETF] Entity Texture Features - [Fabric & Forge]**: `entity_texture_features-7.2.6-1.21-neoforge.jar` -> `entity_texture_features-7.2.9-1.21-neoforge.jar` (CurseForge `568563:10151970`, Release)
- **Abandoned Watchtowers**: `Abandoned Watchtowers 7.0.1 NeoForge 1.21.1.jar` -> `watchtower_building-7.2-neoforge-1.21.1.jar` (CurseForge `1274025:9628023`, Release)
- **Ace's Spell Utils**: `aces_spell_utils-1.2.7.4-1.21.1.jar` -> `aces_spell_utils-1.2.7.5-1.21.1.jar` (CurseForge `1299492:9300944`, Release)
- **AllTheLeaks (Memory Leak Fix)**: `alltheleaks-1.1.13+1.21.1-neoforge.jar` -> `alltheleaks-1.1.16-1.21.1-neoforge.jar` (CurseForge `1091339:9498307`, Release)
- **Almanac Lib**: `almanac-neoforge-1.21.1-1.26.10.3.jar` -> `almanac-neoforge-1.21.1-1.26.11.1.jar` (CurseForge `1115285:9415978`, Release)
- **AmbientSounds 6**: `AmbientSounds_NEOFORGE_v6.3.11_mc1.21.1.jar` -> `AmbientSounds_NEOFORGE_v6.3.12_mc1.21.1.jar` (CurseForge `254284:10214243`, Release)
- **Architectury API**: `architectury-13.0.11-neoforge.jar` -> `architectury-13.0.12-neoforge.jar` (CurseForge `419699:9608861`, Release)
- **Armageddon**: `Armageddon for NeoForge 1.21.1 (v3.2.0) - Polished.jar` -> `Armageddon-for-NeoForge-1.21.1-v3.3.0d-Polished.jar` (CurseForge `1110642:9651621`, Release)
- **AzureLib**: `azurelib-neo-1.21.1-3.1.23-alpha.2.jar` -> `azurelib-neo-1.21.1-3.2.11.jar` (CurseForge `817423:10130663`, Release)
- **BadOptimizations**: `BadOptimizations-2.4.1-1.21.1.jar` -> `BadOptimizations-3.0.1-1.20.6-1.21.8.jar` (CurseForge `949555:9858852`, Release)
- **Balm**: `balm-neoforge-1.21.1-21.0.66.jar` -> `balm-neoforge-1.21.1-21.0.68.jar` (CurseForge `531761:10032224`, Release)
- **Chat Animation [Smooth Chat]**: `chatanimation-neoforge-1.3.5+mc1.21.jar` -> `chatanimation-neoforge-1.3.6-mc1.21.jar` (CurseForge `892086:10304191`, Release)
- **Cloth Config API (Fabric/Forge/NeoForge)**: `cloth-config-15.0.140-neoforge.jar` -> `cloth-config-15.0.166-neoforge.jar` (CurseForge `348521:10271212`, Release)
- **Collective**: `collective-1.21.1-8.62.jar` -> `collective-1.21.1-8.99.jar` (CurseForge `342584:10312157`, Release)
- **Concurrent Chunk Management Engine**: `c2me-neoforge-mc1.21.1-0.4.0-alpha.0.123.jar` -> `c2me-neoforge-mc1.21.1-0.4.0-alpha.0.124.jar` (CurseForge `533097:9344813`, Alpha)
- **Controlling**: `Controlling-neoforge-1.21.1-19.0.5.jar` -> `Controlling-neoforge-1.21.1-19.0.7.jar` (CurseForge `250398:9874881`, Release)
- **Create Aeronautics**: `create-aeronautics-bundled-1.21.1-1.3.2.jar` -> `create-aeronautics-bundled-1.21.1-1.3.3.jar` (CurseForge `676721:9711672`, Release)
- **Create Crafts & Additions**: `createaddition-1.6.0.jar` -> `createaddition-1.7.2.jar` (CurseForge `439890:9029800`, Release)
- **Create Stuff 'N Additions**: `create-stuff-additions1.21.1_v2.1.4b.jar` -> `create-stuff-additions_neoforge-1.21.1_v2.1.5a.jar` (CurseForge `466792:9968955`, Release)
- **Create: Connected**: `create_connected-1.3.3-mc1.21.1.jar` -> `create_connected-1.3.4-mc1.21.1.jar` (CurseForge `947914:9868814`, Release)
- **Create: Copycats+**: `copycats-3.0.9+mc.1.21.1-neoforge.jar` -> `copycats-3.0.11-mc.1.21.1-neoforge.jar` (CurseForge `968398:9504789`, Release)
- **CreativeCore**: `CreativeCore_NEOFORGE_v2.13.51_mc1.21.1.jar` -> `CreativeCore_NEOFORGE_v2.13.58_mc1.21.1.jar` (CurseForge `257814:10218629`, Release)
- **Distant Horizons: A Level of Detail mod**: `DistantHorizons-3.3.3-1.21.1-fabric-neoforge.jar` -> `DistantHorizons-3.4.1-1.21.1-fabric-neoforge.jar` (CurseForge `508933:10154168`, Release)
- **Distraction Free Recipes (EMI / REI / JEI)**: `distraction_free_recipes-neoforge-1.2.2-1.21.1.jar` -> `distraction_free_recipes-2.0.0-1.21.1-neoforge.jar` (CurseForge `1167848:10148828`, Release)
- **EMI Loot**: `emi_loot-0.7.9+1.21+neoforge.jar` -> `emi_loot-0.7.10-1.21-neoforge.jar` (CurseForge `681783:9429011`, Release)
- **Enhanced Boss Bars (Fabric/Forge/NeoForge)**: `enhanced_boss_bars-1.1.2-1.21.1-neoforge.jar` -> `enhanced_boss_bars-1.1.3-1.21.1-neoforge.jar` (CurseForge `1063296:9292243`, Release)
- **Entity Culling Fabric/Forge**: `entityculling-neoforge-1.11.3-mc1.21.1.jar` -> `entityculling-neoforge-1.12.3-mc1.21.1.jar` (CurseForge `448233:10144400`, Release)
- **Epic Fight: Curios Compat 4.0**: `EpicFight x Curios Compat 3.0.jar` -> `EpicFight x Curios Compat [NeoForge] 4.0.jar` (CurseForge `1389133:9296370`, Release)
- **Epic Structures: Villages **: `epic-structures-villages-2.0.0.jar` -> `Epic-Villages-2.0.1.jar` (CurseForge `1308486:10017371`, Release)
- **Euphoria Patches**: `EuphoriaPatcher-1.10.5-r5.9.3-neoforge.jar` -> `EuphoriaPatcher-1.11.7-r5.10.1-neoforge.jar` (CurseForge `915902:10204692`, Release)
- **Every Compat (Wood Good)**: `everycomp-1.21-2.11.55-neoforge.jar` -> `everycomp-1.21-2.11.64-neoforge.jar` (CurseForge `628539:10080277`, Release)
- **Extreme sound muffler - (Neo)Forge**: `ExtremeSoundMuffler-3.57_NeoForge-1.21.jar` -> `ExtremeSoundMuffler-4.07_NeoForge-1.21.1.jar` (CurseForge `363363:10188149`, Release)
- **First-person Model**: `firstperson-neoforge-2.7.3-mc1.21.1.jar` -> `firstperson-neoforge-2.8.0-mc1.21.1.jar` (CurseForge `333287:10220180`, Release)
- **Fragmentum 🧩 NeoForge**: `fragmentum-5.4.0+1.21.1-neoforge.jar` -> `fragmentum-5.6.0-1.21.1-neoforge.jar` (CurseForge `1123977:10076951`, Release)
- **FTB Filter System**: `ftb-filter-system-neoforge-21.1.4.jar` -> `ftb-filter-system-neoforge-21.1.5.jar` (CurseForge `943925:9698388`, Release)
- **FTB Library (NeoForge)**: `ftb-library-neoforge-2101.1.37.jar` -> `ftb-library-neoforge-2101.1.41.jar` (CurseForge `404465:10116940`, Release)
- **FTB Quests (NeoForge)**: `ftb-quests-neoforge-2101.1.36.jar` -> `ftb-quests-neoforge-2101.1.41.jar` (CurseForge `289412:10134835`, Release)
- **FTB Teams (NeoForge)**: `ftb-teams-neoforge-2101.1.11.jar` -> `ftb-teams-neoforge-2101.1.12.jar` (CurseForge `404468:9434081`, Release)
- **FTB XMod Compat**: `ftb-xmod-compat-neoforge-21.1.13.jar` -> `ftb-xmod-compat-neoforge-21.1.15.jar` (CurseForge `889915:10118842`, Release)
- **Fusion (Connected Textures)**: `fusion-1.3.16-neoforge-mc1.21.1.jar` -> `fusion-1.3.17-neoforge-mc1.21.1.jar` (CurseForge `854949:10041117`, Release)
- **Fzzy Config**: `fzzy_config-0.7.7+1.21+neoforge.jar` -> `fzzy_config-0.7.7+fix1+1.21+neoforge.jar` (CurseForge `1005914:9326327`, Release)
- **GeckoLib**: `geckolib-neoforge-1.21.1-4.9.3.jar` -> `geckolib-neoforge-1.21.1-4.9.6.jar` (CurseForge `388172:9939003`, Release)
- **Gnetum**: `gnetum-3.3.6.jar` -> `gnetum-3.3.7.jar` (CurseForge `1220460:9643902`, Release)
- **Gravestone x Curios API Compat**: `gravestonecurioscompat-1.21.1-NeoForge-3.0.1.jar` -> `gravestonecurioscompat-1.21.1-NeoForge-4.2.1.jar` (CurseForge `1139062:9541637`, Release)
- **Grim kingdoms: Lost structures & ruins Vanilla Edition**: `Grim kingdoms Vanilla (1.21+26+).jar` -> `Grim-kingdoms-structures-Vanilla-1.21-26-2.0.2.jar` (CurseForge `1508633:10310712`, Release)
- **Iceberg [Neo/Forge]**: `Iceberg-1.21.1-neoforge-1.3.2.jar` -> `Iceberg-1.21.1-neoforge-1.3.3.jar` (CurseForge `520110:10170717`, Release)
- **Iron's Lib**: `irons_lib-1.21.1-2.2.0.jar` -> `irons_lib-1.21.1-2.4.0.jar` (CurseForge `1492763:9687938`, Release)
- **Iron's Spells 'n Spellbooks**: `irons_spellbooks-1.21.1-3.16.3.jar` -> `irons_spellbooks-1.21.1-3.16.4.jar` (CurseForge `855414:9702219`, Release)
- **Ixeris**: `Ixeris-4.6.10+1.21.1-neoforge.jar` -> `Ixeris-4.7.1-1.21.1-neoforge.jar` (CurseForge `1285307:10298780`, Release)
- **Just Enough Items (JEI)**: `jei-1.21.1-neoforge-19.64.0.455.jar` -> `jei-1.21.1-neoforge-19.76.1.484.jar` (CurseForge `238222:9882346`, Release)
- **Just Zoom**: `justzoom_neoforge_3.0.1_MC_1.21.1.jar` -> `justzoom_neoforge_3.1.0_MC_1.21.1.jar` (CurseForge `561885:9325459`, Release)
- **Knight Lib**: `knightlib-neoforge-1.21.1-2.0.5.jar` -> `knightlib-neoforge-1.21.1-2.1.1.jar` (CurseForge `1105855:10058217`, Release)
- **Knight Quest [Reforged]**: `knightquest-neoforge-1.21.1-1.9.3.jar` -> `knightquest-neoforge-1.21.1-1.9.4.jar` (CurseForge `1018043:9490146`, Release)
- **Kotlin for Forge**: `kotlinforforge-5.12.0-all.jar` -> `kotlinforforge-5.13.0-all.jar` (CurseForge `351264:9641139`, Release)
- **KubeJS**: `kubejs-neoforge-2101.7.2-build.377.jar` -> `kubejs-neoforge-2101.7.2-build.381.jar` (CurseForge `238086:9396059`, Release)
- **LambDynamicLights**: `lambdynamiclights-4.8.11+1.21.1.jar` -> `lambdynamiclights-4.8.12-1.21.1.jar` (CurseForge `393442:10123501`, Release)
- **Legendary Monsters**: `legendary_monsters-2.2.3 MC 1.21.1.jar` -> `legendary_monsters-2.2.4 MC 1.21.1.jar` (CurseForge `944035:9301784`, Release)
- **Let Me Despawn**: `letmedespawn-neoforge-1.21.1-1.26.10.2.jar` -> `letmedespawn-neoforge-1.21.1-1.26.11.1.jar` (CurseForge `663477:9415983`, Release)
- **Lios Spiral Tower Villages**: `spiral_tower_village-0.0.4.jar` -> `spiral_tower_village-0.0.5.jar` (CurseForge `1280127:10184494`, Release)
- **Loot Journal: Pickup Notifier 🧩 NeoForge**: `loot_journal-neoforge-1.21.1-6.2.2.jar` -> `loot_journal-7.1.0-1.21.1-neoforge.jar` (CurseForge `1120395:10174440`, Release)
- **MezzConfig**: `mezz_config-1.21.1-neoforge-0.6.8-standalone.jar` -> `mezz_config-1.21.1-neoforge-0.7.4-standalone.jar` (CurseForge `1689768:10304554`, Beta)
- **ModernFix**: `modernfix-neoforge-5.27.26+mc1.21.1.jar` -> `modernfix-neoforge-5.28.0-mc1.21.1.jar` (CurseForge `790626:9861439`, Release)
- **Moonlight Lib**: `moonlight-1.21.1-3.7.2-neoforge.jar` -> `moonlight-1.21.1-3.9.6-neoforge.jar` (CurseForge `499980:10270295`, Release)
- **MoreCulling**: `moreculling-neoforge-1.21.1-1.0.10.jar` -> `moreculling-neoforge-1.21.1-1.0.11.jar` (CurseForge `630104:9398803`, Release)
- **Not Enough Animations**: `notenoughanimations-neoforge-1.12.6-mc1.21.1.jar` -> `notenoughanimations-neoforge-1.12.8-mc1.21.1.jar` (CurseForge `433760:10158121`, Release)
- **Oh The Biomes We've Gone**: `Oh-The-Biomes-Weve-Gone-NeoForge-2.6.3.jar` -> `Oh-The-Biomes-Weve-Gone-NeoForge-2.6.4.jar` (CurseForge `1070751:9839882`, Release)
- **Oh The Trees You'll Grow**: `Oh-The-Trees-Youll-Grow-neoforge-1.21.1-5.3.5.jar` -> `Oh-The-Trees-Youll-Grow-neoforge-1.21.1-5.3.6.jar` (CurseForge `962544:9467823`, Release)
- **Particle Rain**: `particlerain-4.0.2+1.21.1-neoforge.jar` -> `particlerain-4.0.5-1.21.1-neoforge.jar` (CurseForge `421897:10314710`, Release)
- **PlayerRevive**: `PlayerRevive_NEOFORGE_v2.1.2_mc1.21.1.jar` -> `PlayerRevive_NEOFORGE_v2.1.3_mc1.21.1.jar` (CurseForge `266890:9790494`, Release)
- **Polytone**: `polytone-1.21-5.2.0-neoforge.jar` -> `polytone-1.21-5.3.8-neoforge.jar` (CurseForge `958094:9519538`, Release)
- **ProgressiveStages**: `progressivestages-3.1.1.jar` -> `progressivestages-3.2.0.jar` (CurseForge `1460273:9380815`, Release)
- **Pufferfish's Attributes [Fabric & Forge & NeoForge]**: `puffish_attributes-0.8.3-1.21-neoforge.jar` -> `puffish_attributes-0.8.4-1.21-neoforge.jar` (CurseForge `991341:9780058`, Release)
- **Puzzles Lib**: `puzzleslib-v21.1.65-mc1.21.1+neoforge.jar` -> `puzzleslib-v21.1.66-mc1.21.1+neoforge.jar` (CurseForge `495476:9331322`, Release)
- **Quests Kill Task Tweaks**: `Quest-Kill-Task-neoforge-0.3.1+1.21.1.jar` -> `Quest-Kill-Task-neoforge-0.4.2-1.21.1.jar` (CurseForge `1161828:9824033`, Release)
- **Reliable Recipes**: `reliable_recipes-3.7.1+1.21.1-neoforge.jar` -> `reliable_recipes-3.9.1-1.21.1-neoforge.jar` (CurseForge `1414959:10171166`, Release)
- **Reliable Remover**: `reliable_remover-3.8.1+1.21.1-neoforge.jar` -> `reliable_remover-3.10.1-1.21.1-neoforge.jar` (CurseForge `1420447:10171113`, Release)
- **Relics**: `relics-1.21.1-0.12.9.jar` -> `relics-1.21.1-0.12.14.jar` (CurseForge `445274:10309306`, Beta)
- **Reliquified Artifacts**: `reliquified_artifacts-1.21.1-1.0.9.jar` -> `reliquified_artifacts-1.21.1-1.0.13.jar` (CurseForge `1100379:9961632`, Beta)
- **Savage Ender Dragon**: `dragonfight-1.21-5.0.jar` -> `dragonfight-1.21.1-5.1.jar` (CurseForge `523327:9615234`, Release)
- **ShatterLib | OctoLib**: `OctoLib-NEOFORGE-0.6.2+1.21.jar` -> `OctoLib-NEOFORGE-0.6.3.3-1.21.jar` (CurseForge `916747:9809320`, Release)
- **Shoulder Surfing Reloaded**: `ShoulderSurfing-NeoForge-1.21.1-5.2.0.jar` -> `ShoulderSurfing-NeoForge-1.21.1-5.4.0.jar` (CurseForge `243190:10252020`, Release)
- **Sound Physics Remastered**: `sound-physics-remastered-neoforge-1.21.1-1.5.2.jar` -> `sound-physics-remastered-neoforge-1.21.1-1.5.5.jar` (CurseForge `535489:10138891`, Beta)
- **Structure Layout Optimizer**: `structure_layout_optimizer-neoforge-1.0.12.jar` -> `structure_layout_optimizer-neoforge-1.0.13.jar` (CurseForge `1087831:9619387`, Release)
- **Towers of the Wild Modded**: `totw_modded-neoforge-1.21-1.0.9.jar` -> `totw_modded-neoforge-1.21-1.1.2.jar` (CurseForge `859365:10297123`, Release)
- **TxniLib**: `txnilib-neoforge-1.0.24-1.21.1.jar` -> `txnilib-2.1.0-1.21.1-neoforge.jar` (CurseForge `1104882:10297730`, Release)
- **Villager Names**: `villagernames-1.21.1-8.9.jar` -> `villagernames-1.21.1-9.0.jar` (CurseForge `345854:9510920`, Release)
- **Waystones**: `waystones-neoforge-1.21.1-21.1.46.jar` -> `waystones-neoforge-1.21.1-21.1.48.jar` (CurseForge `245755:10031522`, Release)

## [v1a] - Baseline Import (2026-12-15)

### Baseline Snapshot
- Imported Origins of Indestructium `v1a` (Minecraft `1.21.1`, NeoForge `21.1.264`) from CurseForge manifest (`255` manifest entries: `241` indexed mods + `14` resourcepacks/shaders, plus `4` custom pack override JARs and duplicate `depend2.jar`).
- Overrides include `config/`, `kubejs/` (`1` startup script, `1` client script, `9` server scripts), `resourcepacks/` (`6` packs including `OSQuestTheme.zip`), and `shaderpacks/`.
