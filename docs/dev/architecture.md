# Origins of Indestructium — Pack Architecture & Data Flow

## 1. Custom Mod & Scripting Stack

Origins of Indestructium (`1.0.0`, Minecraft `1.21.1`, NeoForge `21.1.264`, Java `21`) combines five custom-maintained mods with KubeJS `2101.7.2-build.381` scripts and CurseForge/Modrinth content mods:

| Layer | Mod / Location | Responsibility |
|---|---|---|
| Progression Gates | `ProgressiveStages 3.2.1` | Stage definitions (`overrides/config/progressivestages/stages/*.toml`), item/recipe/dimension locks, temporary anti-cheese challenge locks, 9-slice Stage Tree UI |
| Skill Trees & Curios | `ProgressiveSkills 1.0.0` | Shared/Knight/Mage trees (`ooi:shared_survival`, `ooi:knight_vanguard`, `ooi:mage_conclave`), Curios slot scaling, Epic Fight & Iron's Spellbooks scaling, one-shot boss receipts |
| Quests & Codex | `ProgressiveQuests 1.0.0` | Immutable `GenerationStore` (`overrides/config/progressivequests/packs/`), 39 imported campaign/tech chapters + `Investigation Codex` (`RichDocument` conditional pages), native EMI + QTA/PSK adapters |
| Boss Arena & Contracts | `Quest Token API 1.0.0` | Active contract/boss locator (`malkuth.json`, boss profiles), anti-flee perimeter resets, structure search/reset lifecycle |
| Campaign Items & UI | `Over Stars Content 1.0` | `The One Ring` tier evolution, `Nitro's Journal`, `Lore Scrolls`, `Village Contract Board`, `Indestructium` gear/fluid, `WaterMedia 3.0.4` cutscene player, `BossArenaHudOverlay` |
| Glue & Recipes | `overrides/kubejs/` | Campaign events (`campaign_events.js`), loot tables (`loot_overrides.js`, `zoranthringdrop.js`), Altar/Create/IE/Tech Pioneering recipes, class balance (`ooibalance.js`) |

## 2. Progression State & Invariants

1. **Non-Hardlocked Specialization (`identity_chosen`):** Players trial both melee and magic during the Village Raid (`knight` / `mage` stages), while `ooibalance.js` applies soft cross-class encumbrance penalties rather than hard item bans.
2. **Altar & Midpoint Reversal (`burning_coliseum_attempted`):** Visiting Ignis's Burning Coliseum Altar fires prior to slaying Ignis, advances Nitro's Journal Ch. 8, rewrites the Investigation Codex entry, and signals Telperion's Grove.
3. **Acyclic Endgame Crafting:**
   - **Five Foundries Half -> `over_stars_content:mithril_cataclysmite`:** Fuses `cataclysm:ancient_metal_ingot` into `over_stars_content:charged_mithril`, then smelts `charged_mithril` in an Immersive Engineering Arc Furnace with its `4` additive slots (`witherite_ingot`, `ignitium_ingot`, `essence_of_the_storm`, `cursium_ingot`).
   - **Void & Lightning Half -> `over_stars_content:activated_obsidianite`:** Smelted in an Immersive Engineering Arc Furnace from `voidscape:voidic_crystal`, `voidscape:astral_crystal`, `voidscape:titanite_shard`, `bosses_of_mass_destruction:obsidian_heart`, `fdbosses:lightning_core` (Chesed), and `2x minecraft:dragon_breath` (`void_unlocked` -> `chesed`).
   - **Final Fusion -> `over_stars_content:indestructium_ingot`:** Smelted in an Immersive Engineering Arc Furnace from `mithril_cataclysmite` + `activated_obsidianite` + `protonic_catalyst` + `atomic_synthesiser`.
4. **Anti-Cheese Challenge Locks:** Challenges 1 and 3 enforce `[[temporary_locks]]` inside `challenge1.toml` / `challenge3.toml` (blocking raw wheat / granite / diorite / tuff pickup during active automation trials) without blocking unrelated recipes.

## 3. UI Skinning & Resource Precedence

Client resource overrides live in `overrides/kubejs/assets/` (which KubeJS mounts at the top of the client resource pack stack):
- `progressivequests/ui/theme.json` + `textures/gui/themes/ooi/*`
- `progressiveskills/ui/progression.json`
- `progressivestages/ui/theme.json`
- Note: Journal, Scroll, Contract Board, Boss HUD textures, and `font/anxel.ttf` are bundled inside `over_stars_content-1.0.jar` rather than duplicated in `overrides/kubejs/assets/`.
- `overrides/config/fancymenu/` (`customization/{title_screen,pause_screen,drippy_loading_overlay}.txt`, `ui_themes/ooi_indestructium.json`, `options.txt`) & `overrides/config/drippyloadingscreen/options.txt`.
