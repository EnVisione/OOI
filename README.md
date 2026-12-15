# Origins of Indestructium

Minecraft `1.21.1` NeoForge (`21.1.264`) successor modpack to Over Stars.

## Repository Structure

- `main`: Clean landing branch containing repository overview and setup instructions.
- `beta/neoforge-1.21.1/1.0.0`: Active `1.0.0` development branch (manifest, pack metadata, overrides, changelog, tooling, and tiered documentation).
- `neoforge-1.21.1/<version>`: Production release branches (created upon release promotion).

## Setup (Prism Launcher)

1. Check out the target development or release branch (`beta/neoforge-1.21.1/1.0.0` for `1.0.0` development).
2. Review [CHANGELOG.md](CHANGELOG.md) and the tiered documentation under `docs/`:
   - `docs/beginner/` — Step-by-step setup and play guide.
   - `docs/general/` — Pack overview, mod ecosystems, and configuration.
   - `docs/dev/` — Internal architecture, pack invariants, and tooling (`docs/dev/api.md` for custom pack mods and scripts).
   - `docs/testing/` — Static audit and live Prism Launcher verification procedures.
   - `docs/operations/` — Packaging, distribution, and instance sync hygiene.
3. Recommended JVM memory allocation: `7136` MB minimum (`10240` MB with shaders) for clients on Java `21`.
