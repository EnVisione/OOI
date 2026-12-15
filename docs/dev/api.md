# Origins of Indestructium — Developer API & Pack Tooling

## Custom Pack Mods (`overrides/mods/`)

The following `4` custom pack JARs live directly in `minecraft/mods/` outside CurseForge indexing (`OVERRIDE_JARS` in `tools/audit_pack.py`):

| Mod ID | JAR | Version | Purpose & Integrations |
|---|---|---|---|
| `over_stars_content` | `over_stars_content-1.0.jar` | `1.0` | Pack items/blocks (`IndestructiumBlock`, `IndestructiumArmorItem`, `IndestructiumPaxelItem`, `TheOneRingItemRenderer`), `OoiCommands`, `LoreCutsceneItem` / `OBECutsceneSequence` / `WaterMediaCutsceneClient` / `CutsceneVideoScreen` (depends on `geckolib [4.7.4,)` and client-side `watermedia [3.0.4,)`). |
| `progressivestages` (index-managed `3.2.0`) | `progressivestages-3.2.0.jar` | `3.2.0` | Data-driven progression engine (`config/ProgressiveStages/stages/*.toml`, `50` loaded stage definitions). Integrates with `FTB Teams`, `FTB Library` (`ProgressiveStagesStageProvider` replacing `KubeJSStageProvider`), `FTB Quests`, `Curios`, `KubeJS` (`ProgressiveStagesKubeJSPlugin` + `player.stages`), `Lootr`, and `Create`. |
| `progressivequests` | `progressivequests-1.0.0.jar` | `1.0.0` | Data-driven NeoForge quest platform with `ProgressiveQuestsKubeJSPlugin` and claim registry integration. |
| `progressiveskills` | `progressiveskills-1.0-SNAPSHOT.jar` | `1.0-SNAPSHOT` | Player skill/stat engine (`v4` attachment schema with carrier archive resource generation). |
| `quest_token_api` | `quest_token_api-1.0-SNAPSHOT.jar` | `1.0-SNAPSHOT` | Exact structure assignments, quest navigation, lifecycle tracking, and safe structure resets (`QuestProfileRegistry`, e.g., `quest_token_api:malkuth`). |

## KubeJS Scripts (`overrides/kubejs/`)

- **Startup (`startup_scripts/`):** `theoneringcurios.js` (`1/1` loaded cleanly).
- **Client (`client_scripts/`):** `main.js` (`1/1` loaded cleanly).
- **Server (`server_scripts/`):** `altar.js`, `campaignrecipes.js`, `createrecipes.js`, `firstjoinconditions.js`, `ierecipes.js`, `knightrecipes.js`, `magerecipes.js`, `theonering.js`, `zoranthringdrop.js` (`9/9` loaded cleanly: `424` added, `462` removed, `10` modified, `0` failed recipes).
- **Data (`data/curios/`):** `curiosslot.js`.

## Pack Maintenance Tooling (`tools/`)

### `tools/audit_pack.py`

Runs static verification against the Prism Launcher instance:
```bash
python3 tools/audit_pack.py
```
Checks:
- ZIP integrity (`testzip()`) for all `.jar` files in `minecraft/mods/`.
- Recursive Jar-in-Jar inspection (`META-INF/jarjar/` and `META-INF/jars/`).
- Zero duplicate top-level `modId`s.
- All `required`, `optional` (when present), and `incompatible` dependency declarations evaluated against `NeoForge 21.1.264` and `VersionSupportMatrix` (`1.21.1` / `1.21`, `21.1.264` / `21.0.166`).
- 100% filename and SHA-1 parity with `mods/.index/*.pw.toml` and `manifest.json`.
- `.json` / `.toml` syntax across `minecraft/config/`.

### `tools/update_mods.py`

Safely checks and applies `1.21.1` NeoForge updates across all indexed `.pw.toml` mods:
```bash
python3 tools/update_mods.py                # Dry-run
python3 tools/update_mods.py --apply        # Atomic deploy + index/manifest update
```
Enforces `PINNED_CF_PROJECTS`, rejects non-`1.21.1` / non-`NeoForge` / `modId`-renamed JARs, validates `testzip()` before atomic `os.replace`, and updates `.pw.toml` + `flame/manifest.json`.

### `tools/sync_mod_jar.py`

Validates and atomically deploys custom `.jar` builds into `overrides/mods/` and Prism Launcher `minecraft/mods/`:
```bash
python3 tools/sync_mod_jar.py /path/to/mod.jar --prism-only
```
