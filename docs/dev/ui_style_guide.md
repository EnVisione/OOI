# Origins of Indestructium — Unified Pixel-Art UI Style Guide

This document defines the canonical color palette, 9-slice sprite architecture, typography, and asset licensing across all Origins of Indestructium UI surfaces.

## 1. Master Color Palette

| Role | Hex | Usage |
|---|---|---|
| Weathered Iron Base | `#1E1D24` | Outer frames, modal backdrops, menu plates |
| Forged Slate Surface | `#2E2D36` | Inset cards, tree canvas grid, list rows |
| Iron Bevel Highlight | `#52505E` | Inner borders, separator rules |
| Deep Shadow | `#121117` | Frame drop shadows, recessed tracks |
| Steampunk Brass Trim | `#C49A45` | Active accents, banners, primary dividers |
| Burnished Gold Title | `#FFD479` | Headers, quest titles, claimable cues |
| Aged Parchment | `#EADCC2` | Light-page text on dark frames, parchment backgrounds |
| Dark Expedition Ink | `#2A1F14` | Primary ink inside travel-book / notebook spreads |
| Muted Sepia Ink | `#6E5A47` | Subtitles, metadata, locked captions |
| Indestructium Crystal | `#9B6BFF` | Endgame milestones, ring glow, arcane discoveries |
| Protonic Catalyst Cyan | `#47D7FF` | Tech Pioneering indicators, active focus selection |
| Completion Emerald | `#6EE07A` | Completed quests, unlocked stages, owned skill nodes |
| Warning / Sealed Crimson | `#D95B5B` | Locked items, Act II Ch 5–8 weathered alerts |

## 2. Cross-Mod Theme Mapping

- **ProgressiveQuests (`K`):** `overrides/kubejs/assets/progressivequests/ui/theme.json` — `travel_book` default & `ooi_iron_book` preset pairing Crusenho `01_TravelBook` leather-and-parchment spreads with `05_Metal_Theme` iron/brass buttons, `Anxel.ttf` (`progressivequests:codex`), `03_NoteBook` + `11_Papernote_Theme` for Investigation Codex pages, and `Berie's` confetti/banners.
- **ProgressiveSkills (`P`):** `overrides/kubejs/assets/progressiveskills/ui/progression.json` (`FORGED_SLATE`) — `04_Stone_Theme` + `05_Metal_Theme` workbench, `Pixel_RPG_UI_Pack` slots/bars, `TinyPixie2.ttf`, and OOI `#FFD479` / `#9B6BFF` / `#6EE07A` node/edge palette.
- **ProgressiveStages:** `overrides/kubejs/assets/progressivestages/ui/theme.json` — `05_Metal_Theme` + `04_Stone_Theme` frames, `04_TabletBook` stage graph, `gdp_icons.png` padlocks, `Berie's` `ui_frame`/`ui_boss_heart` unlock banners, and matching OOI palette.
- **Over Stars Content (`over_stars_content`):**
  - `NitroJournalScreen`: Crusenho `01_TravelBook` dual-page spread (`Anxel.ttf` headers, Ch 5–8 crimson weathering, `BOOK_PAGE_TURN` SFX).
  - `LoreScrollScreen`: `02_Paper_Theme` parchment frame + `01_TravelBook` header ribbon.
  - `VillageContractBoardScreen`: `03_Wood_Theme` oak notice board + `11_Papernote_Theme` pinned parchment contract slips + guild token purse.
  - `BossArenaHudOverlay`: `05_Metal_Theme` lite frame + `Berie's` `ui_boss_heart`.
- **FancyMenu 3.11.2 & Drippy Loading Screen 3.2.1:** `overrides/config/fancymenu/` & `overrides/config/drippyloadingscreen/` using `05_Metal_Theme` 9-slice buttons, `Crabby_Beach` parallax backdrops, and `ooi_indestructium` dark-iron theme.

## 3. Licensing & Attribution

Raw asset archives are stored privately outside Git in `_ui-assets/raw/`. Every extracted texture and font complies with its verified license and is attributed in `CREDITS.md` (pack root and individual mod `CREDITS.md` / `neoforge.mods.toml` `credits`).
