#!/usr/bin/env python3
"""Static dependency, integrity, index-parity, and config audit for Origins of Indestructium."""

from __future__ import annotations

import argparse
import hashlib
import io
import json
import pathlib
import re
import sys
import tomllib
import zipfile
from dataclasses import dataclass, field

DEFAULT_INSTANCE = pathlib.Path(
    "/home/envy/.local/share/PrismLauncher/instances/Origins of Indestructium-v1a"
)
DEFAULT_REPO = pathlib.Path("/home/envy/Projects/Origins-of-Indestructium")

MC_VERSION = "1.21.1"
NEOFORGE_VERSION = "21.1.264"
JAVA_VERSION = "21"

# Custom pack-owned override JARs that live in mods/ without a .pw.toml index entry.
OVERRIDE_JARS = {
    "over_stars_content-1.0.jar",
    "progressivequests-1.0.0.jar",
    "progressiveskills-1.0.0.jar",
    "quest_token_api-1.0.0.jar",
    "progressivestages-3.2.1.jar",
}

# CurseForge resourcepack and shaderpack projectIDs included directly in manifest.json.
CURSEFORGE_ASSET_PIDS = {
    431203, 453763, 602290, 627557, 678384, 759541, 882133,
    961754, 1093481, 1113130, 1237388, 1248172, 1312687, 1363585,
}

BUILTIN_PROVIDERS = {
    "minecraft": [MC_VERSION, "1.21"],
    "neoforge": [NEOFORGE_VERSION, "21.0.166"],
    "forge": [NEOFORGE_VERSION, "21.0.166"],
    "java": [JAVA_VERSION],
    "javafml": ["4.0"],
    "lowcodefml": ["4.0"],
}


@dataclass
class ModDep:
    owner: str
    target: str
    dep_type: str  # required, optional, incompatible, discouraged
    version_range: str
    side: str
    source_jar: str


@dataclass
class ModInfo:
    mod_id: str
    version: str
    display_name: str
    jar_name: str
    jij: bool = False
    deps: list[ModDep] = field(default_factory=list)


def sha1_file(path: pathlib.Path) -> str:
    digest = hashlib.sha1()
    with path.open("rb") as handle:
        while block := handle.read(1024 * 1024):
            digest.update(block)
    return digest.hexdigest()


def parse_version_tokens(ver: str) -> tuple[list[int | str], str]:
    """Normalize a Maven/Forge version string for comparable ordering."""
    cleaned = ver.strip()
    if not cleaned:
        return ([0], "")
    # Strip build metadata (+...)
    cleaned = cleaned.split("+", 1)[0]
    # Split qualifier (-beta, -snapshot, etc.)
    if "-" in cleaned:
        main_part, qual = cleaned.split("-", 1)
    else:
        main_part, qual = cleaned, ""
    parts: list[int | str] = []
    for seg in re.split(r"[._]", main_part):
        if seg.isdigit():
            parts.append(int(seg))
        elif seg:
            # Handle trailing letters like 1a or 2b
            m = re.match(r"^(\d+)([A-Za-z]+)$", seg)
            if m:
                parts.append(int(m.group(1)))
                parts.append(m.group(2).lower())
            else:
                parts.append(seg.lower())
    return (parts, qual.lower())


def compare_qualifiers(qa: str, qb: str) -> int:
    ta = [int(x) if x.isdigit() else x for x in re.split(r"[._-]", qa) if x]
    tb = [int(x) if x.isdigit() else x for x in re.split(r"[._-]", qb) if x]
    for i in range(max(len(ta), len(tb))):
        va = ta[i] if i < len(ta) else 0
        vb = tb[i] if i < len(tb) else 0
        if isinstance(va, int) and isinstance(vb, int):
            if va != vb:
                return -1 if va < vb else 1
        else:
            sa, sb = str(va), str(vb)
            if sa != sb:
                return -1 if sa < sb else 1
    return 0


def compare_versions(a: str, b: str) -> int:
    """Compare two version strings (-1, 0, +1) following Maven-style qualifier rules."""
    pa, qa = parse_version_tokens(a)
    pb, qb = parse_version_tokens(b)
    maxlen = max(len(pa), len(pb))
    for i in range(maxlen):
        va = pa[i] if i < len(pa) else 0
        vb = pb[i] if i < len(pb) else 0
        if isinstance(va, int) and isinstance(vb, int):
            if va != vb:
                return -1 if va < vb else 1
        else:
            sa, sb = str(va), str(vb)
            if sa != sb:
                return -1 if sa < sb else 1
    if qa == qb:
        return 0
    # No qualifier (release) > qualifier (alpha/beta/snapshot)
    if not qa and qb:
        return 1
    if qa and not qb:
        return -1
    return compare_qualifiers(qa, qb)


def version_in_single_range(version: str, spec: str) -> bool:
    spec = spec.strip()
    if not spec or spec == "*":
        return True
    if not (spec.startswith("[") or spec.startswith("(")):
        return True
    if not (spec.endswith("]") or spec.endswith(")")):
        return False

    inc_low = spec.startswith("[")
    inc_high = spec.endswith("]")
    inner = spec[1:-1].strip()
    if "," not in inner:
        # Exact match [1.0]
        return compare_versions(version, inner) == 0

    low_s, high_s = [x.strip() for x in inner.split(",", 1)]
    if low_s:
        cmp_low = compare_versions(version, low_s)
        if inc_low and cmp_low < 0:
            return False
        if not inc_low and cmp_low <= 0:
            return False
    if high_s:
        cmp_high = compare_versions(version, high_s)
        if inc_high and cmp_high > 0:
            return False
        if not inc_high and cmp_high >= 0:
            return False
    return True


def version_in_range(version: str, range_spec: str) -> bool:
    """Evaluate a Maven/NeoForge comma-separated union of version ranges."""
    spec = range_spec.strip()
    if not spec or spec == "*":
        return True
    # Split union ranges like "[1.0,2.0),[3.0,)" without splitting inside brackets
    parts: list[str] = []
    buf = ""
    depth = 0
    for ch in spec:
        if ch in "[(":
            depth += 1
        elif ch in "])":
            depth = max(0, depth - 1)
        if ch == "," and depth == 0:
            if buf.strip():
                parts.append(buf.strip())
            buf = ""
        else:
            buf += ch
    if buf.strip():
        parts.append(buf.strip())
    return any(version_in_single_range(version, part) for part in parts)


def resolve_jar_version(raw_ver: str, zf: zipfile.ZipFile) -> str:
    if raw_ver and "${file.jarVersion}" not in raw_ver:
        return raw_ver.strip()
    if "META-INF/MANIFEST.MF" in zf.namelist():
        mf = zf.read("META-INF/MANIFEST.MF").decode("utf-8", "ignore")
        for line in mf.splitlines():
            if line.lower().startswith("implementation-version:"):
                val = line.split(":", 1)[1].strip()
                if val:
                    return val
    return "0.0.0"


def parse_mods_toml(
    zf: zipfile.ZipFile, jar_name: str, is_jij: bool = False
) -> list[ModInfo]:
    """Parse META-INF/neoforge.mods.toml (or mods.toml) from a ZipFile."""
    toml_path = None
    is_neoforge_toml = False
    for cand in ("META-INF/neoforge.mods.toml", "META-INF/mods.toml"):
        if cand in zf.namelist():
            toml_path = cand
            is_neoforge_toml = cand.endswith("neoforge.mods.toml")
            break
    if not toml_path:
        return []

    raw = zf.read(toml_path).decode("utf-8", "ignore")
    data = tomllib.loads(raw)
    deps_map = data.get("dependencies", {})
    mods: list[ModInfo] = []
    for entry in data.get("mods", []):
        mid = str(entry.get("modId", "")).strip()
        if not mid:
            continue
        ver = resolve_jar_version(str(entry.get("version", "0.0.0")), zf)
        disp = str(entry.get("displayName", mid)).strip()
        mod_deps: list[ModDep] = []
        for dep in deps_map.get(mid, []):
            target = str(dep.get("modId", "")).strip()
            if not target:
                continue
            if "type" in dep:
                dep_type = str(dep["type"]).strip().lower()
            elif not is_neoforge_toml and "mandatory" in dep:
                dep_type = "required" if bool(dep["mandatory"]) else "optional"
            else:
                dep_type = "optional"
            vrange = str(dep.get("versionRange", "*")).strip()
            side = str(dep.get("side", "BOTH")).strip().upper()
            mod_deps.append(ModDep(mid, target, dep_type, vrange, side, jar_name))
        mods.append(ModInfo(mid, ver, disp, jar_name, jij=is_jij, deps=mod_deps))
    return mods


def inspect_zip_recursive(
    zf: zipfile.ZipFile,
    label: str,
    is_jij: bool,
    jij_mods: list[ModInfo],
    errors: list[str],
    depth: int = 0,
) -> list[ModInfo]:
    """Parse top-level or nested Jar-in-Jar metadata recursively."""
    mods = parse_mods_toml(zf, label, is_jij=is_jij)
    if is_jij and not mods and "fabric.mod.json" in zf.namelist():
        try:
            fm = json.loads(zf.read("fabric.mod.json").decode("utf-8", "ignore"))
            fmid = fm.get("id")
            fver = fm.get("version", "0.0.0")
            if fmid:
                mods.append(
                    ModInfo(
                        str(fmid),
                        str(fver),
                        str(fm.get("name", fmid)),
                        label,
                        jij=True,
                    )
                )
        except Exception:
            pass
    if is_jij:
        jij_mods.extend(mods)

    if depth >= 4:
        return mods

    nested_paths: list[str] = []
    if "META-INF/jarjar/metadata.json" in zf.namelist():
        try:
            meta = json.loads(zf.read("META-INF/jarjar/metadata.json").decode("utf-8", "ignore"))
            for j_entry in meta.get("jars", []):
                p = j_entry.get("path")
                if p and p in zf.namelist() and p not in nested_paths:
                    nested_paths.append(p)
        except Exception as exc:
            errors.append(f"failed parsing jarjar metadata in {label}: {exc}")

    for n in zf.namelist():
        if (n.startswith("META-INF/jars/") or n.startswith("META-INF/jarjar/")) and n.endswith(".jar"):
            if n not in nested_paths:
                nested_paths.append(n)

    for inner_path in nested_paths:
        try:
            inner_bytes = zf.read(inner_path)
            with zipfile.ZipFile(io.BytesIO(inner_bytes), "r") as izf:
                inspect_zip_recursive(
                    izf, f"{label}!/{inner_path}", True, jij_mods, errors, depth + 1
                )
        except Exception as exc:
            errors.append(f"failed reading JiJ {label}!/{inner_path}: {exc}")

    return mods


def inspect_jar(jar_path: pathlib.Path) -> tuple[list[ModInfo], list[ModInfo], list[str]]:
    """Return (top_mods, jij_mods, errors) for one JAR."""
    errors: list[str] = []
    top_mods: list[ModInfo] = []
    jij_mods: list[ModInfo] = []

    try:
        with zipfile.ZipFile(jar_path, "r") as zf:
            bad = zf.testzip()
            if bad is not None:
                errors.append(f"corrupt zip entry '{bad}' in {jar_path.name}")
                return top_mods, jij_mods, errors
            top_mods = inspect_zip_recursive(zf, jar_path.name, False, jij_mods, errors, 0)
    except Exception as exc:
        errors.append(f"failed opening JAR {jar_path.name}: {exc}")

    return top_mods, jij_mods, errors


def check_configs(config_dir: pathlib.Path) -> list[str]:
    errors: list[str] = []
    if not config_dir.exists():
        return errors
    for path in sorted(config_dir.rglob("*")):
        if not path.is_file():
            continue
        if path.suffix.lower() == ".json":
            try:
                json.loads(path.read_text(encoding="utf-8"))
            except Exception as exc:
                errors.append(f"invalid JSON {path.relative_to(config_dir)}: {exc}")
        elif path.suffix.lower() == ".toml":
            try:
                tomllib.loads(path.read_text(encoding="utf-8"))
            except Exception as exc:
                errors.append(f"invalid TOML {path.relative_to(config_dir)}: {exc}")
    return errors


def check_repo_integrity(repo_dir: pathlib.Path, prism_index_dir: pathlib.Path, mods_dir: pathlib.Path) -> list[str]:
    import struct
    from collections import Counter

    errors: list[str] = []
    overrides = repo_dir / "overrides"
    uuid_re = re.compile(r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}", re.I)

    # 1. Stray backup / migrated / owner / UUID / native / orphaned files in overrides/config and kubejs
    cfg_dir = overrides / "config"
    disallowed_exact = {
        "sodium-fingerprint.json",
        "user_variables.db",
        "packs.pql",
        "deployment.pqj",
    }
    if cfg_dir.exists():
        for path in sorted(cfg_dir.rglob("*")):
            if not path.is_file():
                continue
            name = path.name
            rel_s = path.relative_to(cfg_dir).as_posix()
            if (
                name.endswith((".bak", ".migrated", ".owner", ".dll", ".so"))
                or ".bak." in name
                or uuid_re.search(name)
                or name in disallowed_exact
                or rel_s == "ars_nouveau"
                or rel_s.startswith("ars_nouveau/")
                or rel_s.startswith("ars_nouveau-")
                or rel_s == "progressivestages/stages/triggers.toml"
            ):
                errors.append(f"stray config artifact in repo overrides: {path.relative_to(repo_dir)}")

    kube_data = overrides / "kubejs/data"
    if kube_data.exists():
        for js_file in sorted(kube_data.rglob("*.js")):
            errors.append(f"invalid .js script inside kubejs/data: {js_file.relative_to(repo_dir)}")
    for ksub in ("kubejs/data", "kubejs/assets"):
        kd = overrides / ksub
        if kd.exists():
            for jf in sorted(kd.rglob("*.json")):
                try:
                    json.loads(jf.read_text(encoding="utf-8"))
                except Exception as exc:
                    errors.append(f"invalid KubeJS JSON {jf.relative_to(repo_dir)}: {exc}")

    # 2. pack-meta/mods-index <-> Prism .index <-> repo manifest.json parity
    repo_index_dir = repo_dir / "pack-meta/mods-index"
    repo_pws = {p.name: p for p in sorted(repo_index_dir.glob("*.pw.toml"))} if repo_index_dir.exists() else {}
    if prism_index_dir is not None and prism_index_dir.exists():
        prism_pws = {p.name: p for p in sorted(prism_index_dir.glob("*.pw.toml"))}
        for extra in sorted(set(repo_pws) - set(prism_pws)):
            errors.append(f"pack-meta/mods-index has extra .pw.toml absent from Prism .index: {extra}")
        for missing in sorted(set(prism_pws) - set(repo_pws)):
            errors.append(f"Prism .index has .pw.toml missing from pack-meta/mods-index: {missing}")
        for shared in sorted(set(repo_pws) & set(prism_pws)):
            if repo_pws[shared].read_bytes() != prism_pws[shared].read_bytes():
                errors.append(f".pw.toml content drift between pack-meta/mods-index and Prism .index: {shared}")

    repo_manifest_path = repo_dir / "manifest.json"
    if repo_manifest_path.exists():
        rm = json.loads(repo_manifest_path.read_text(encoding="utf-8"))
        if rm.get("minecraft", {}).get("javaVersion") != 21:
            errors.append(f"repo manifest.json javaVersion != 21 ({rm.get('minecraft', {}).get('javaVersion')})")
        rm_files: dict[int, int] = {}
        for f in rm.get("files", []):
            pid = int(f["projectID"])
            if pid in rm_files:
                errors.append(f"duplicate projectID {pid} in repo manifest.json")
            rm_files[pid] = int(f["fileID"])
        pw_cf: dict[int, tuple[str, int]] = {}
        for name, p in repo_pws.items():
            d = tomllib.loads(p.read_text(encoding="utf-8"))
            cf = d.get("update", {}).get("curseforge", {})
            if "project-id" in cf and "file-id" in cf:
                pw_cf[int(cf["project-id"])] = (name, int(cf["file-id"]))
        for pid in sorted(set(rm_files) - set(pw_cf) - CURSEFORGE_ASSET_PIDS):
            errors.append(f"repo manifest.json has stale projectID {pid} absent from pack-meta/mods-index")
        for pid in sorted(set(pw_cf) - set(rm_files)):
            errors.append(f"pack-meta/mods-index {pw_cf[pid][0]} ({pid}) missing from repo manifest.json")
        for pid in sorted(set(rm_files) & set(pw_cf)):
            if rm_files[pid] != pw_cf[pid][1]:
                errors.append(f"repo manifest.json fileID mismatch for {pw_cf[pid][0]} ({pid}): {rm_files[pid]} vs {pw_cf[pid][1]}")

    # Validate repo overrides/mods/*.jar integrity and parity with Prism mods_dir
    ov_mods_dir = overrides / "mods"
    if ov_mods_dir.exists():
        for jar in sorted(ov_mods_dir.glob("*.jar")):
            _, _, jar_errs = inspect_jar(jar)
            errors.extend(f"repo overrides/mods {e}" for e in jar_errs)
            if mods_dir is not None and mods_dir.exists():
                pjar = mods_dir / jar.name
                if not pjar.exists():
                    errors.append(f"repo override JAR missing from Prism mods/: {jar.name}")
                elif sha1_file(jar) != sha1_file(pjar):
                    errors.append(f"override JAR drift between repo and Prism: {jar.name}")

    # 3. PQ theme.json PNG dimension verification against PQ JAR + overrides
    theme_path = overrides / "kubejs/assets/progressivequests/ui/theme.json"
    pq_jar = overrides / "mods/progressivequests-1.0.0.jar"
    if not pq_jar.exists() and mods_dir is not None:
        pq_jar = mods_dir / "progressivequests-1.0.0.jar"
    if theme_path.exists() and pq_jar.exists():
        png_dims: dict[str, tuple[int, int]] = {}
        with zipfile.ZipFile(pq_jar) as z:
            for n in z.namelist():
                if n.endswith(".png") and n.startswith("assets/progressivequests/"):
                    data = z.read(n)
                    if data[:8] == b"\x89PNG\r\n\x1a\n":
                        png_dims[n] = struct.unpack(">II", data[16:24])
        ov_pq = overrides / "kubejs/assets/progressivequests"
        for p in ov_pq.rglob("*.png"):
            data = p.read_bytes()
            if data[:8] == b"\x89PNG\r\n\x1a\n":
                png_dims["assets/progressivequests/" + str(p.relative_to(ov_pq))] = struct.unpack(">II", data[16:24])

        def check_theme_node(obj: object, ctx: str) -> None:
            if isinstance(obj, dict):
                tex = obj.get("texture")
                if isinstance(tex, str) and tex.startswith("progressivequests:"):
                    rel = "assets/progressivequests/" + tex.split(":", 1)[1]
                    actual = png_dims.get(rel)
                    tw, th = obj.get("width"), obj.get("height")
                    if actual is None:
                        errors.append(f"theme.json missing texture at {ctx} ({tex})")
                    elif tw is not None and th is not None and (tw != actual[0] or th != actual[1]):
                        errors.append(f"theme.json PNG size mismatch at {ctx} ({tex}): theme=({tw},{th}) actual={actual}")
                for k, v in obj.items():
                    check_theme_node(v, f"{ctx}.{k}" if ctx else k)
            elif isinstance(obj, list):
                for idx, v in enumerate(obj):
                    check_theme_node(v, f"{ctx}[{idx}]")

        check_theme_node(json.loads(theme_path.read_text(encoding="utf-8")), "")

    # 4. Active PQ generation locale & codex/structure integrity
    active_pqa = overrides / "config/progressivequests/packs/active.pqa"
    if active_pqa.exists():
        pqa = json.loads(active_pqa.read_text(encoding="utf-8"))
        digest = pqa.get("payload", {}).get("contentDigest", "")
        gen_dirs = list((overrides / "config/progressivequests/packs").glob(f"*/generations/{digest}"))
        if not gen_dirs:
            errors.append(f"active.pqa generation directory missing: {digest}")
        else:
            gd = gen_dirs[0]
            en_path = gd / "locales/en_us.json"
            en_us = json.loads(en_path.read_text(encoding="utf-8")) if en_path.exists() else {}
            codex_keys: list[str] = []
            for jf in sorted((gd / "definitions").glob("*.json")):
                obj = json.loads(jf.read_text(encoding="utf-8"))
                for item in obj.get("objects", []):
                    if item.get("type") == "progressivequests:task/structure":
                        if not item.get("properties", {}).get("structure"):
                            errors.append(f"empty task/structure in {jf.name}: {item.get('id')}")
                def walk_keys(x: object) -> None:
                    if isinstance(x, dict):
                        if "key" in x and isinstance(x["key"], str) and x["key"].startswith("progressivequests:"):
                            k = x["key"]
                            if k not in en_us:
                                errors.append(f"missing PQ locale key in {jf.name}: {k}")
                            if jf.name == "00012_investigation_codex.json":
                                codex_keys.append(k)
                        for v in x.values():
                            walk_keys(v)
                    elif isinstance(x, list):
                        for v in x:
                            walk_keys(v)
                walk_keys(obj)
            dups = [k for k, cnt in Counter(codex_keys).items() if cnt > 1]
            for dk in sorted(dups):
                errors.append(f"duplicate locale key in 00012_investigation_codex.json: {dk}")

    # 5. Nitro's Journal unlock 1..9 coverage across KubeJS server_scripts
    srv_dir = overrides / "kubejs/server_scripts"
    if srv_dir.exists():
        all_js = "\n".join(p.read_text(encoding="utf-8", errors="replace") for p in sorted(srv_dir.glob("*.js")))
        # Support either literal `ooi journal unlock N` or helper array `[1, 2]` + unlock call
        found_chapters = set(int(m) for m in re.findall(r"ooi journal unlock (\d+)", all_js))
        for m in re.finditer(r"unlockJournalChapters\([^)]*\[([0-9,\s]+)\]", all_js):
            for num in re.findall(r"\d+", m.group(1)):
                found_chapters.add(int(num))
        missing_ch = [ch for ch in range(1, 10) if ch not in found_chapters]
        if missing_ch:
            errors.append(f"missing Nitro's Journal chapter unlocks in KubeJS server_scripts: {missing_ch}")

    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description="Static audit for Origins of Indestructium.")
    parser.add_argument("--instance", type=pathlib.Path, default=DEFAULT_INSTANCE)
    parser.add_argument("--repo", type=pathlib.Path, default=DEFAULT_REPO)
    parser.add_argument("--skip-configs", action="store_true")
    parser.add_argument("--repo-only", action="store_true")
    args = parser.parse_args()

    use_instance = (not args.repo_only) and args.instance.exists()
    mods_dir = args.instance / "minecraft/mods"
    index_dir = mods_dir / ".index"
    manifest_path = args.instance / "flame/manifest.json"
    config_dir = args.instance / "minecraft/config"

    jars = sorted(mods_dir.glob("*.jar")) if use_instance else []
    disabled = sorted(mods_dir.glob("*.jar.disabled")) if use_instance else []

    hard_errors: list[str] = []
    warnings: list[str] = []

    top_by_id: dict[str, list[ModInfo]] = {}
    all_providers: dict[str, list[ModInfo]] = {}
    all_mods: list[ModInfo] = []

    for jar in jars:
        top_mods, jij_mods, jar_errs = inspect_jar(jar)
        hard_errors.extend(jar_errs)
        for m in top_mods:
            top_by_id.setdefault(m.mod_id, []).append(m)
            all_providers.setdefault(m.mod_id, []).append(m)
            all_mods.append(m)
        for m in jij_mods:
            all_providers.setdefault(m.mod_id, []).append(m)
            all_mods.append(m)

    # 1. Duplicate top-level modIds
    for mid, items in sorted(top_by_id.items()):
        if len(items) > 1:
            names = ", ".join(f"{i.jar_name} ({i.version})" for i in items)
            hard_errors.append(f"duplicate top-level modId '{mid}': {names}")

    # 2. Dependency resolution (required, optional when present, incompatible)
    for mod in all_mods:
        for dep in mod.deps:
            if dep.target in BUILTIN_PROVIDERS:
                pvers = BUILTIN_PROVIDERS[dep.target]
                if not any(version_in_range(pv, dep.version_range) for pv in pvers):
                    if dep.dep_type == "required":
                        hard_errors.append(
                            f"builtin mismatch: {mod.mod_id} ({mod.jar_name}) requires {dep.target} {dep.version_range}, got {pvers[0]}"
                        )
                    elif dep.dep_type == "optional":
                        hard_errors.append(
                            f"optional builtin mismatch: {mod.mod_id} ({mod.jar_name}) supports {dep.target} {dep.version_range}, got {pvers[0]}"
                        )
                continue

            providers = all_providers.get(dep.target, [])
            if dep.dep_type == "required":
                if not providers:
                    hard_errors.append(
                        f"missing required dependency: {mod.mod_id} ({mod.jar_name}) requires {dep.target} {dep.version_range}"
                    )
                elif not any(version_in_range(p.version, dep.version_range) for p in providers):
                    got = ", ".join(f"{p.version} ({p.jar_name})" for p in providers)
                    hard_errors.append(
                        f"required version mismatch: {mod.mod_id} ({mod.jar_name}) requires {dep.target} {dep.version_range}, got {got}"
                    )
            elif dep.dep_type == "optional" and providers:
                if not any(version_in_range(p.version, dep.version_range) for p in providers):
                    got = ", ".join(f"{p.version} ({p.jar_name})" for p in providers)
                    hard_errors.append(
                        f"optional version mismatch: {mod.mod_id} ({mod.jar_name}) declares optional {dep.target} {dep.version_range}, got {got}"
                    )
            elif dep.dep_type == "incompatible" and providers:
                for p in providers:
                    if version_in_range(p.version, dep.version_range):
                        hard_errors.append(
                            f"incompatible mod present: {mod.mod_id} ({mod.jar_name}) conflicts with {dep.target} {p.version} ({p.jar_name}) [{dep.version_range}]"
                        )

    # 3. .index parity
    indexed_by_filename: dict[str, tuple[pathlib.Path, dict]] = {}
    indexed_cf_pids: set[int] = set()
    if index_dir.exists():
        for p in sorted(index_dir.glob("*.pw.toml")):
            d = tomllib.loads(p.read_text(encoding="utf-8"))
            fn = d.get("filename", "")
            indexed_by_filename[fn] = (p, d)
            cf = d.get("update", {}).get("curseforge", {})
            if "project-id" in cf:
                indexed_cf_pids.add(int(cf["project-id"]))
            jar_path = mods_dir / fn
            if not jar_path.exists():
                hard_errors.append(f"index entry {p.name} points to missing JAR: {fn}")
            else:
                expected_hash = d.get("download", {}).get("hash")
                hfmt = d.get("download", {}).get("hash-format", "sha1")
                if expected_hash and hfmt == "sha1":
                    actual = sha1_file(jar_path)
                    if actual != expected_hash:
                        hard_errors.append(
                            f"SHA-1 mismatch for {fn} ({p.name}): index={expected_hash}, disk={actual}"
                        )

    for jar in jars:
        if jar.name not in indexed_by_filename and jar.name not in OVERRIDE_JARS:
            hard_errors.append(f"unindexed non-override JAR in mods/: {jar.name}")

    # 4. Manifest parity (mods section)
    if manifest_path.exists():
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        m_files = {int(f["projectID"]): int(f["fileID"]) for f in manifest.get("files", [])}
        for fn, (p, d) in indexed_by_filename.items():
            cf = d.get("update", {}).get("curseforge", {})
            if "project-id" in cf and "file-id" in cf:
                pid = int(cf["project-id"])
                fid = int(cf["file-id"])
                if pid not in m_files:
                    warnings.append(f"indexed CF mod {fn} ({pid}) not in manifest.json")
                elif m_files[pid] != fid:
                    hard_errors.append(
                        f"manifest fileID mismatch for {fn} (CF {pid}): manifest={m_files[pid]}, index={fid}"
                    )

    # 5. Config syntax & repo integrity
    if not args.skip_configs:
        if use_instance:
            cfg_errs = check_configs(config_dir)
            for ce in cfg_errs:
                warnings.append(ce)
        repo_cfg_errs = check_configs(args.repo / "overrides/config")
        for rce in repo_cfg_errs:
            hard_errors.append(f"repo overrides/config {rce}")

    hard_errors.extend(check_repo_integrity(args.repo, index_dir if use_instance else None, mods_dir if use_instance else None))

    print(f"Scanned {len(jars)} JARs ({len(disabled)} disabled), {len(top_by_id)} top-level modIds, {len(all_providers)} total providers (incl. JiJ)")
    print(f"Indexed .pw.toml files: {len(indexed_by_filename)} | Override JARs: {len(OVERRIDE_JARS)}")

    if warnings:
        print(f"\nWarnings ({len(warnings)}):")
        for w in warnings[:40]:
            print(f"  WARN: {w}")
        if len(warnings) > 40:
            print(f"  ... and {len(warnings) - 40} more warnings")

    if hard_errors:
        print(f"\nErrors ({len(hard_errors)}):")
        for e in hard_errors:
            print(f"  ERROR: {e}")
        return 1

    print("\nAUDIT PASSED: 0 hard errors.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
