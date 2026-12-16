# Origins of Indestructium — Dedicated Server Deployment & Operations

## 1. Prerequisites
- **Java:** Eclipse Adoptium JDK `21` (`temurin-21`, Java `21.0.x`).
- **NeoForge:** `1.21.1` / `21.1.264`.
- **Memory:** Allocate `-Xms2G -Xmx6G` minimum (`8G` recommended for 4+ concurrent players).

## 2. Client-Only Mod Filtering
When assembling a dedicated server `mods/` directory from `overrides/mods/` + CurseForge `manifest.json`:
- Exclude every mod marked `side = 'client'` in `pack-meta/mods-index/*.pw.toml` (47 mods, including `sodium`, `iris`, `iris-flywheel-compat`, `polytone`, `watermedia`, `drippyloadingscreen`, `immediatelyfast`, `entity_model_features`, `entity_texture_features`, leaving ~190 server-compatible JARs).
- Verify `overrides/config/`, `overrides/kubejs/`, and `overrides/config/progressivequests/packs/` (`active.pqa` + `packs/<packHash>/generations/<genHash>/manifest.pqm`) are synced verbatim from the pack release.

## 3. Configuration & Save Hygiene
- `overrides/config/progressiveskills-common.toml`: keeps `install_starter_pack = false` and `boss_assist_share_rules = true` (`boss_assist_radius_blocks = 96.0`).
- `overrides/config/progressivequests-server.toml`: enables native adapters (`emi = true`, `progressiveskills = true`, `quest_token_api = true`, `ftbteams = true`, etc.).
- Never overwrite JARs in a live running server `mods/` folder with bare `cp`; always stop the server first or replace atomically (`sync_mod_jar.py` / `mv -f`).

## 4. Verification & Rollback
1. Run `python3 tools/audit_pack.py` before packaging (`0` hard errors required).
2. Confirm server boot logs show `KubeJS Server: Loaded 12/12 KubeJS server scripts with 0 errors`, `ProgressiveStages: Loaded 51 stage definition(s)` (TOML stages + datapack), `ProgressiveSkills` `ooi:progression` active, and `ProgressiveQuests` `progressivequests:default` generation loaded.
3. Back up `world/`, `config/progressivequests/`, and `config/progressivestages/` before any pack version upgrade.
