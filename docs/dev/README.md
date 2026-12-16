# Origins of Indestructium — Developer Internals

## Repository Layout

- `manifest.json`: CurseForge modpack manifest (`projectID`, `fileID`, loader `neoforge-21.1.264`, `javaVersion: 21`, `recommendedRam: 7136`, `245` entries covering `231` CurseForge mods synced with `pack-meta/mods-index/` + `14` CurseForge resourcepacks/shaderpacks; `emiffect` is Modrinth-indexed in `pack-meta/mods-index/`).
- `pack-meta/`:
  - `mmc-pack.json`: Prism Launcher component lock (`net.minecraft` `1.21.1`, `net.neoforged` `21.1.264`, `org.lwjgl3` `3.3.3`).
  - `instance.cfg`: Prism Launcher instance settings (`Java 21.0.7`, `MaxMemAlloc=7136`).
  - `mods-index/*.pw.toml`: Packwiz/Prism mod index metadata (`232` indexed entries with filenames, SHA-1 digests, and CurseForge/Modrinth coordinates).
  - `modlist.md`: Generated table of all `237` managed JARs (`232` indexed + `5` custom pack overrides: `over_stars_content-1.0.jar`, `progressivequests-1.0.0.jar`, `progressiveskills-1.0.0.jar`, `quest_token_api-1.0.0.jar`, `progressivestages-3.2.1.jar`).
- `overrides/`:
  - `config/`: Mod configurations, lowercase `progressivestages/stages/` TOML definitions (`51` OOI campaign/tech/contract stages including `challenge1`/`challenge3` anti-cheese `[[temporary_locks]]` & `[[triggers]]`), `quest_token_api/quests/` (`malkuth.json` + boss token profiles), `progressivequests/` (verified generation store with `39` campaign chapters, `758` quests, and `Investigation Codex`), `progressiveskills/` (`ooi:progression` trees), `fancymenu/` (`customization/{title_screen,pause_screen,drippy_loading_overlay}.txt`, `ui_themes/ooi_indestructium.json`, `assets/ooi/`), `defaultoptions/keybindings.txt`, `jei/client/`, `almostunified/`, and `item_obliterator.json5`.
  - `kubejs/`: Startup (`1`), client (`1`, `main.js`), server (`12`, incl. `firstjoinconditions.js`, `campaign_events.js` wiring Nitro's Journal `1..9`, `loot_overrides.js`, `ooibalance.js`, `ierecipes.js`, `createrecipes.js`, `knightrecipes.js`, `magerecipes.js`), PQ/PSK/PS UI theme overrides, and datapack overrides (`cataclysm_spellbooks:technomancy_power`, `armageddon_mod:grant_book_on_first_join`, `over_stars_content` ice spikes ore boost).
- `tools/`:
  - `audit_pack.py`: Static verification engine (Zip integrity, `neoforge.mods.toml`/`mods.toml` + recursive Jar-in-Jar dependency resolution matching NeoForge `VersionSupportMatrix`, duplicate `modId` check, `.pw.toml` SHA-1 parity, `manifest.json` parity, config JSON/TOML syntax).
  - `update_mods.py`: Safe CurseForge/Modrinth updater with `PINNED_CF_PROJECTS`, `modId`-drift rejection, MC `1.21.1` range validation, and atomic JAR deployment.
  - `sync_mod_jar.py`: Standalone atomic JAR deployer (`validate_jar` + same-directory `.tmp` write + `fsync` + `os.replace`).

## Architecture Invariants

1. **Platform & Loader Lock:** Stay on Minecraft `1.21.1`, NeoForge `21.1.264`, and Java `21` unless explicitly upgrading the pack platform. Note that `loader-4.0.45.jar` (`VersionSupportMatrix`) aliases `mod.minecraft` to `[1.21.1, 1.21]` and `mod.neoforge` to `[21.1.264, 21.0.166]`.
2. **WaterMedia 3.0.4 / Cutscene / FancyMenu Chain:** `over_stars_content` (`CutsceneVideoScreen` + `WaterMediaCutsceneClient` + `CutsceneLayoutMath`) depends natively on `watermedia [3.0.4,)` instead of `watervision`. WaterMedia `3.0.4` includes `PlatformAPI` (`YouTubePlatform`, `YtDlpPlatform`, `StreamablePlatform`, etc.) natively and requires client companion `watermedia_binaries` `[3.0.4, 3.1)`, allowing `FancyMenu 3.11.2` and `Drippy Loading Screen 3.2.1` to run unpinned without `watervision` or `watermedia_youtube_plugin`.
3. **Sodium / Veil / Sable Chain:** `sable 2.0.6` bundles `veil 4.3.2` via Jar-in-Jar. Keep `sodium` at `0.8.13+mc1.21.1`, `reeses_sodium_options` at `2.2.6`, `createbetterfps` at `1.1.5`, and `chloride` at `1.8.1` until Sable ships a Veil `>= 4.5.3` build and Chloride's overlap with Reese/DistractionFreeRecipes/ToastControl is intentionally reconciled.
4. **Atomic JAR Deployment:** Never overwrite live `mods/*.jar` in-place with bare `cp` or `shutil.copy2`. Always validate zip integrity first, write to a same-directory hidden `.tmp` file, and atomically rename via `os.replace`.
5. **No Duplicate Mod IDs:** Always keep `depend2.jar` (unindexed `watervision` duplicate from `v1a`) removed.
