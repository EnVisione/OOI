# Origins of Indestructium — Beginner Guide

Welcome to **Origins of Indestructium** (Minecraft `1.21.1`, NeoForge `21.1.264`), the successor modpack to Over Stars. This guide walks you through installing and launching the modpack in Prism Launcher step by step.

## 1. Installing in Prism Launcher

1. Open **Prism Launcher**.
2. Click **Add Instance** -> **Import** and select the exported modpack archive (or check out `beta/neoforge-1.21.1/1.0.0` and sync `manifest.json` + `overrides/`).
3. Wait for Prism Launcher to finish downloading all indexed mods (`231` CurseForge mods + `14` CurseForge resourcepacks/shaderpacks in `manifest.json`, plus `emiffect-neoforge-2.1.6+mc1.21.1.jar` from Modrinth), and ensure the `5` custom pack JARs (`over_stars_content-1.0.jar`, `progressivequests-1.0.0.jar`, `progressiveskills-1.0.0.jar`, `quest_token_api-1.0.0.jar`, `progressivestages-3.2.1.jar` — gitignored from source, bundled in pack release archives) are present in `minecraft/mods/`.

## 2. Setting Up Java & Memory (RAM)

1. Right-click the **Origins of Indestructium** instance and click **Edit**.
2. Under **Version**, confirm **Minecraft `1.21.1`** and **NeoForge `21.1.264`** are selected.
3. Open **Settings** -> **Java** and select **Java `21`** (tested with Microsoft OpenJDK `21.0.7`).
4. Open **Settings** -> **Memory** and set:
   - **Minimum memory allocation:** `1024 MiB`
   - **Maximum memory allocation:** `7136 MiB` minimum (`10240 MiB` recommended if you enable shaders such as `ComplementaryReimagined_r5.10.1.zip` + Euphoria Patches).
5. Click **Close** and press **Launch**.

## 3. Do Not Blindly Auto-Update Pinned Mods

Several mods in this pack are intentionally pinned to specific `1.21.1` NeoForge builds so custom video cutscenes, UI layouts, Curios slots, Sodium rendering, and Sable physics work together without crashes. See [`docs/general/README.md`](../general/README.md) before manually updating any mod inside Prism Launcher.

## 4. Starting Progression

- Press `K` to open **ProgressiveQuests** (`39` campaign chapters + Investigation Codex), `O` for **ProgressiveStages**, `I` for the **Progression Guide**, `P` for **ProgressiveSkills**, `Left Alt` for the ability wheel, `R` to cast the selected ability, `[` / `]` to cycle abilities, `` ` `` for the command palette, and `B` for Epic Fight skills.
- Tech, magic, and combat progression are gated by **ProgressiveStages** (`config/progressivestages/stages/`), **ProgressiveSkills** (`config/progressiveskills/`), **Quest Token API** (`config/quest_token_api/`), and **KubeJS** scripts (`kubejs/server_scripts/`).
