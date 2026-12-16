# Origins of Indestructium — Verification & QA Playbook

## 1. Static Parity Gate (`audit_pack.py`)
```bash
python3 tools/audit_pack.py
```
Verifies:
- `237` active mod JARs (`0` disabled), `232` `.pw.toml` indices + `5` local override JARs (`over_stars_content-1.0.jar`, `progressivequests-1.0.0.jar`, `progressiveskills-1.0.0.jar`, `progressivestages-3.2.1.jar`, `quest_token_api-1.0.0.jar`).
- `manifest.json` `"javaVersion": 21` and loader `neoforge-21.1.264`.
- `0` invalid JSON/TOML configs, `0` stray config artifacts, `0` `.js` scripts in `kubejs/data/`, `0` `theme.json` missing/mismatched PNG dimensions, `0` missing/duplicate ProgressiveQuests Codex locale keys, `0` empty `task/structure` tasks, and `1..9` Nitro's Journal unlocks wired cleanly.

## 2. Dedicated Server Smoke Verification
- Stage a server directory with `side = 'client'` mods omitted per `pack-meta/mods-index/*.pw.toml`.
- Verify clean startup to `Done (...s)! For help, type "help"` with:
  - `KubeJS Startup`: `1/1` scripts, `0` errors
  - `KubeJS Server`: `12/12` scripts, `0` errors, `0` failed recipes (`createrecipes.js` mechanical crafting + `zoranthringdrop.js` LootJS)
  - `ProgressiveStages`: `51` OOI stages loaded cleanly
  - `ProgressiveSkills`: `ooi:progression` pack loaded cleanly with `install_starter_pack = false`
  - `ProgressiveQuests`: `progressivequests:default` generation (`39` FTB-imported chapters + `Investigation Codex`) loaded with `0` compiler/runtime errors and `Jade` dedicated-server dist safety.

## 3. Isolated Client & UI Verification (`hyprctrl`)
Run under `Origins of Indestructium-v1a` Prism/hyprctrl lock:
- Verify main menu (`FancyMenu 3.11.2` `ooi_indestructium` theme), loading screen (`Drippy 3.2.1` OOI textures), and world join (`127.0.0.1:25566`).
- Capture & visually inspect screenshots at native GUI scales:
  1. Title screen / Pause menu (`05_Metal_Theme` buttons, `ooi_backdrop.png`)
  2. `ProgressiveQuests` Quest Book (`K`) + `Investigation Codex` (`RichDocument` pages)
  3. `ProgressiveSkills` Skill Workbench (`P`) (`Shared`, `Knight`, `Mage` trees, Curios scaling)
  4. `ProgressiveStages` Stage Tree + Inventory button (`04_Stone_Theme`, `05_Metal_Theme`, `04_TabletBook`, `gdp_icons.png`)
  5. `Over Stars Content`: `Nitro's Journal` (`01_TravelBook` dual-page spread), `Lore Scroll`, and `Village Contract Board` (`03_Wood_Theme` + `11_Papernote_Theme`).
