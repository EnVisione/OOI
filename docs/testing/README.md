# Origins of Indestructium — Testing & Verification

## 1. Static Pre-Boot Checks

Run before launching Prism Launcher after any mod update or script/config change:
```bash
python3 tools/audit_pack.py
```
Verify:
- Exit code `0` (`AUDIT PASSED: 0 hard errors.`).
- Zero duplicate top-level `modId`s.
- All `required`, installed `optional`, and `incompatible` version ranges satisfied for Minecraft `1.21.1` and NeoForge `21.1.264`.
- 100% SHA-1 and filename parity between `minecraft/mods/`, `minecraft/mods/.index/*.pw.toml`, and `manifest.json`.

## 2. Live Boot & Singleplayer World-Join Verification

1. Record pre-launch `minecraft/crash-reports/` entries and `minecraft/logs/latest.log` timestamp.
2. Boot to main menu via Prism Launcher:
   ```bash
   prismlauncher -l "Origins of Indestructium-v1a" -a EnVyOnMyMind
   ```
   Confirm `ModernFix Game took ... seconds to start`, `SoundEngine` / shader initialization, and `0` new crash reports or `ModLoadingException`/`MixinApplyError` entries.
3. Run a singleplayer world-join test against a disposable save (`-w <world>`), then remove the disposable save afterward:
   ```bash
   prismlauncher -l "Origins of Indestructium-v1a" -a EnVyOnMyMind -w ooi_verify_test
   ```
   Confirm:
   - Integrated server starts across all dimensions and player joins cleanly.
   - `logs/kubejs/startup.log`, `server.log`, and `client.log` report `0` script errors and `0` failed KubeJS recipes.
   - `EMI` completes recipe reload cleanly.
   - `ProgressiveStages`, `ProgressiveQuests`, `ProgressiveSkills`, `Quest Token API`, `Over Stars Content`, and `FTB Quests` initialize cleanly.

## 3. Recorded Verification Results (2026-12-15)

### Phase 2 (WaterMedia 3.0.4 + FancyMenu 3.11.2 + Drippy 3.2.1 + Rebuilt `over_stars_content`)
- **Static Audit (`tools/audit_pack.py`):** `0` hard errors across `244` JARs (`242` top-level `modId`s, `352` total providers including Jar-in-Jar, `240` `.pw.toml` indices + `4` custom pack overrides).
- **Live Client Boot:** Reached main menu in `31.735s` (`ModernFix`), `0` new crash reports; WaterMedia `3.0.4` + `watermedia_binaries 3.0.4` loaded all `5` modules (FFmpeg `9.0.3`), `FancyMenu 3.11.2`, `Drippy Loading Screen 3.2.1`, `Chloride 1.8.1`, and `over_stars_content 1.0` initialized cleanly.
- **Live Singleplayer World Join (`ooi_verify_test`):** Booted in `36.586s` (`ModernFix`), `EnVyOnMyMind` joined cleanly (`0` new crash reports), `EMI` baked `56,689` recipes (`9,154 ms` reload), `KubeJS` loaded `1/1` startup + `1/1` client + `9/9` server scripts (`0` errors, `0` failed recipes), `ProgressiveStages 3.2.0` aligned player team stages cleanly, and `FTB Quests 2101.1.41` loaded cleanly.

### Phase 1 Baseline (Prior WaterMedia 2.1.37 Stack)
- **Static Audit (`tools/audit_pack.py`):** `0` hard errors across `245` JARs (`243` top-level `modId`s, `352` total providers including Jar-in-Jar, `241` `.pw.toml` indices + `4` custom pack overrides).
- **Live Client Boot:** Reached main menu in `41.026s` (`ModernFix`), `0` new crash reports.
- **Live Singleplayer World Join (`ooi_verify_test`):** Booted in `47.266s` (`ModernFix`), `EnVyOnMyMind` joined cleanly (`0` new crash reports), `EMI` baked `56,689` recipes (`9,628 ms` reload), `KubeJS` loaded `1/1` startup + `1/1` client + `9/9` server scripts (`0` errors, `0` failed recipes), `ProgressiveStages 3.2.0` loaded `50` stage definitions, and `FTB Quests 2101.1.41` loaded `4` groups / `39` chapters / `758` quests / `4` reward tables.
- **Observed Upstream Non-Fatal Notes:**
  - `cataclysm_spellbooks` (`1.1.11`, unchanged from `v1a`) omits `cataclysm_spellbooks:technomancy_power` from its datapack `upgrade_orb_type` folder, causing upstream `ArcaneAnvilJeiRecipe` / `extra_mod_integrations_irons_spellbooks` warnings for that unfinished item set; does not block boot, EMI, or world play.
  - `DistantHorizons 3.4.1` background LOD generation logs non-fatal `CheckedThreadLocalRandom` warnings from `C2ME` when DH spawns bees asynchronously on `DH-World Gen Thread`.
