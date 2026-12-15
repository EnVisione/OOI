# Origins of Indestructium — Developer Internals

## Repository Layout

- `manifest.json`: CurseForge modpack manifest (`projectID`, `fileID`, loader `neoforge-21.1.264`, `recommendedRam: 7136`, `255` entries covering `241` mods + `14` resourcepacks/shaders).
- `pack-meta/`:
  - `mmc-pack.json`: Prism Launcher component lock (`net.minecraft` `1.21.1`, `net.neoforged` `21.1.264`, `org.lwjgl3` `3.3.3`).
  - `instance.cfg`: Prism Launcher instance settings (`Java 21.0.7`, `MaxMemAlloc=7136`).
  - `mods-index/*.pw.toml`: Packwiz/Prism mod index metadata (`241` CurseForge entries with filenames, SHA-1 digests, and project/file IDs).
  - `modlist.md`: Generated table of all `245` managed JARs (`241` indexed + `4` custom pack overrides).
- `overrides/`:
  - `config/`: Mod configurations, `ProgressiveStages/` stage TOML definitions (`50` showcase + progression stages), `ftbquests/` (`4` chapter groups, `39` chapters, `758` quests, `4` reward tables), `fancymenu/`, `jei/client/` (migrated by `MezzConfig 0.7.4`), `almostunified/`, and `item_obliterator.json5`.
  - `kubejs/`: Startup (`1`), client (`1`), and server (`9`) scripts, custom assets, and Curios data hooks.
- `tools/`:
  - `audit_pack.py`: Static verification engine (Zip integrity, `neoforge.mods.toml`/`mods.toml` + recursive Jar-in-Jar dependency resolution matching NeoForge `VersionSupportMatrix`, duplicate `modId` check, `.pw.toml` SHA-1 parity, `manifest.json` parity, config JSON/TOML syntax).
  - `update_mods.py`: Safe CurseForge/Modrinth updater with `PINNED_CF_PROJECTS`, `modId`-drift rejection, MC `1.21.1` range validation, and atomic JAR deployment.
  - `sync_mod_jar.py`: Standalone atomic JAR deployer (`validate_jar` + same-directory `.tmp` write + `fsync` + `os.replace`).

## Architecture Invariants

1. **Platform & Loader Lock:** Stay on Minecraft `1.21.1`, NeoForge `21.1.264`, and Java `21` unless explicitly upgrading the pack platform. Note that `loader-4.0.45.jar` (`VersionSupportMatrix`) aliases `mod.minecraft` to `[1.21.1, 1.21]` and `mod.neoforge` to `[21.1.264, 21.0.166]`.
2. **WaterMedia / WaterVision / FancyMenu Chain:** `over_stars_content` (`LoreCutscenePlayer`) requires `watervision >= 0.1.0-alpha`, which requires `watermedia [2.1.30, 2.2)`. Never upgrade `watermedia` to `3.x` or `fancymenu` past `3.9.1` (`drippyloadingscreen` past `3.1.2`) unless `over_stars_content` is ported off `watervision`.
3. **Sodium / Veil / Sable Chain:** `sable 2.0.6` bundles `veil 4.3.2` via Jar-in-Jar. Keep `sodium` at `0.8.13+mc1.21.1`, `reeses_sodium_options` at `2.2.6`, `createbetterfps` at `1.1.5`, and `chloride` at `1.8.1` until Sable ships a Veil `>= 4.5.3` build and Chloride's overlap with Reese/DistractionFreeRecipes/ToastControl is intentionally reconciled.
4. **Atomic JAR Deployment:** Never overwrite live `mods/*.jar` in-place with bare `cp` or `shutil.copy2`. Always validate zip integrity first, write to a same-directory hidden `.tmp` file, and atomically rename via `os.replace`.
5. **No Duplicate Mod IDs:** Always keep `depend2.jar` (unindexed `watervision` duplicate from `v1a`) removed.
