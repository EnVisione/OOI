# Origins of Indestructium — Operations & Packaging

## Branch & Release Workflow

1. Active development for a release happens on `beta/neoforge-1.21.1/<version>` (currently `beta/neoforge-1.21.1/1.0.0`).
2. Keep `main` minimal (`README.md`, `.gitignore`).
3. Keep binary `.jar` and `.zip` archives out of Git; track `manifest.json`, `pack-meta/`, `overrides/config/`, `overrides/kubejs/`, `tools/`, `CHANGELOG.md`, and `docs/`.
4. Promote verified `beta/neoforge-1.21.1/<version>` changes into `neoforge-1.21.1/<version>` via PR, tag the release, and delete temporary `beta/` and `work/` branches afterward.

## Syncing Prism Launcher Changes Back to the Repository

After running `tools/update_mods.py --apply` and verifying with `tools/audit_pack.py` and live boot/world tests:

1. Sync `flame/manifest.json` -> `manifest.json`.
2. Sync `mmc-pack.json`, `instance.cfg`, and `minecraft/mods/.index/*.pw.toml` -> `pack-meta/` (removing stale `.pw.toml` files).
3. Regenerate `pack-meta/modlist.md`.
4. Sync `minecraft/config/` (excluding `*.bak` / `*.bak.*` / `reliable_remover/removal_example.json.disabled`) and `minecraft/kubejs/` back to `overrides/` ONLY when Prism contains intentional updates, and run `python3 tools/audit_pack.py` afterward to ensure no repo fixes were reverted.
5. Update `CHANGELOG.md` and relevant `docs/` sections before committing.

## Safe JAR Deployment Rules

- Always deploy new or updated JARs atomically via `tools/sync_mod_jar.py` or `tools/update_mods.py` (`testzip()` validation -> hidden `.tmp` file in target directory -> `fsync` -> `os.replace`).
- Never overwrite live `mods/*.jar` files in-place with bare `cp` or `shutil.copy2`.
