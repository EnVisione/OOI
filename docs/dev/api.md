# Origins of Indestructium — Developer API & Pack Tooling

## Custom Pack Mods (`overrides/mods/`)

The following `5` custom pack JARs live directly in `minecraft/mods/` outside CurseForge indexing (`OVERRIDE_JARS` in `tools/audit_pack.py`):

| Mod ID | JAR | Version | Purpose & Integrations |
|---|---|---|---|
| `over_stars_content` | `over_stars_content-1.0.jar` | `1.0` | Pack items/blocks (`IndestructiumBlock`, `VillageContractBoardBlock`, `IndestructiumArmorItem`, `IndestructiumPaxelItem`, `TheOneRingItem` tier `0..3` + `TheOneRingItemRenderer`, `NitroJournalItem`, `LoreScrollItem`), `OoiCommands` (`/ooi effect toggle`, `/ooi journal open|unlock <1..9>`, `/ooi ring tier <0..3>`), `OoiNetwork`, `LoreCutsceneItem` / `OBECutsceneSequence` / `WaterMediaCutsceneClient` / `CutsceneVideoScreen` (depends on `geckolib [4.7.4,)` and client-side `watermedia [3.0.4,)`). |
| `progressivestages` | `progressivestages-3.2.1.jar` | `3.2.1` | Data-driven progression engine (`config/progressivestages/stages/*.toml`, `51` loaded stage definitions) + 9-slice pixel-art `StageUiTheme`. Integrates with `FTB Teams`, `FTB Library`, `Curios`, `KubeJS` (`ProgressiveStagesKubeJSPlugin` + `player.stages`), `Lootr`, and `Create` (`FTB Quests` is retired/absent from OOI). |
| `progressivequests` | `progressivequests-1.0.0.jar` | `1.0.0` | Data-driven NeoForge quest platform with `ProgressiveQuestsKubeJSPlugin` and claim registry integration. |
| `progressiveskills` | `progressiveskills-1.0.0.jar` | `1.0.0` | Player skill/stat engine (`v4` attachment schema with carrier archive resource generation). |
| `quest_token_api` | `quest_token_api-1.0.0.jar` | `1.0.0` | Exact structure assignments, `/qtapi` commands (`/qtapi quest start|complete|cancel|status|release_failed`), quest navigation, lifecycle tracking, and safe structure resets (`QuestProfileRegistry`, e.g., `quest_token_api:malkuth`). |

## KubeJS Scripts (`overrides/kubejs/`)

- **Startup (`startup_scripts/`):** `theoneringcurios.js` (`1/1` loaded cleanly).
- **Client (`client_scripts/`):** `main.js` (`1/1` loaded cleanly).
- **Server (`server_scripts/`):** `altar.js`, `campaign_events.js`, `campaignrecipes.js`, `createrecipes.js`, `firstjoinconditions.js`, `ierecipes.js`, `knightrecipes.js`, `loot_overrides.js`, `magerecipes.js`, `ooibalance.js`, `theonering.js`, `zoranthringdrop.js`.
- **Data (`data/`):** `armageddon_mod/loot_table/grant_book_on_first_join.json`, `cataclysm_spellbooks/irons_spellbooks/upgrade_orb_type/technomancy_power.json`, `over_stars_content/neoforge/biome_modifier/ice_spikes_ore_boost.json`.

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
