#!/usr/bin/env python3
"""Safely update Origins of Indestructium mods to latest compatible 1.21.1 NeoForge releases."""

from __future__ import annotations

import argparse
import concurrent.futures
import hashlib
import io
import json
import os
import pathlib
import re
import sys
import tempfile
import tomllib
import urllib.error
import urllib.parse
import urllib.request
import uuid
import zipfile
from dataclasses import dataclass

DEFAULT_INSTANCE = pathlib.Path(
    "/home/envy/.local/share/PrismLauncher/instances/Origins of Indestructium-v1a"
)
DEFAULT_REPO = pathlib.Path("/home/envy/Projects/Origins-of-Indestructium")
USER_AGENT = "OriginsOfIndestructium-Updater/1.0"

MC_VERSION = "1.21.1"
NEOFORGE_VERSION = "21.1.264"

# CurseForge project-id -> pinned target (file_id, reason).
# If file_id differs from currently installed file-id, updater will install that exact pinned file.
PINNED_CF_PROJECTS: dict[int, tuple[int, str]] = {
    869524: (
        7281929,
        "Pinned at WaterMedia 2.1.37: watervision requires [2.1.30, 2.2) and over_stars_content requires watervision.",
    ),
    1167473: (
        7043267,
        "Pinned at WaterVision 0.1.0-alpha: latest NeoForge 1.21.1 release (requires WaterMedia 2.1.x).",
    ),
    1395870: (
        7543999,
        "Pinned at WaterMedia YouTube Plugin 2.1.2: requires WaterMedia [2.1.37, 2.2).",
    ),
    367706: (
        8089432,
        "Pinned at FancyMenu 3.9.1: newest 1.21.1 NeoForge build without optional watermedia >= 3.0.0.19 constraint.",
    ),
    511770: (
        8032784,
        "Pinned at Drippy Loading Screen 3.1.2: 3.1.5+ requires FancyMenu >= 3.9.9 (FancyMenu pinned at 3.9.1).",
    ),
    931925: (
        8462029,
        "Pinned at Chloride 1.8.1: Chloride 2.0.x declares reeses_sodium_options, distraction_free_recipes, and toastcontrol incompatible.",
    ),
    309927: (
        6529130,
        "Pinned at Curios API 9.5.1+1.21.1: 9.6.x requires NeoForge >= 21.1.265 (pack locked on 21.1.264).",
    ),
    394468: (
        8756580,
        "Pinned at Sodium 0.8.13+mc1.21.1: 0.8.14+ declares Veil <= 4.3.2/4.5.2 incompatible, conflicting with Sable 2.0.6.",
    ),
    511319: (
        9739754,
        "Pinned at Reese's Sodium Options 2.2.6: newest release targeting Sodium 0.8.13 (2.2.7+ requires Sodium 0.8.14/0.8.15).",
    ),
    1217518: (
        8908301,
        "Pinned at Create Better FPS 1.1.5: 1.1.6 requires Sodium >= 0.8.14-beta.1 (Sodium pinned at 0.8.13).",
    ),
}


@dataclass
class IndexEntry:
    toml_path: pathlib.Path
    data: dict
    filename: str
    name: str
    sha1: str
    cf_project_id: int | None
    cf_file_id: int | None
    mr_mod_id: str | None
    mr_version_id: str | None
    release_type: str


def sha1_bytes(raw: bytes) -> str:
    return hashlib.sha1(raw).hexdigest()


def sha1_file(path: pathlib.Path) -> str:
    h = hashlib.sha1()
    with path.open("rb") as f:
        while chunk := f.read(1024 * 1024):
            h.update(chunk)
    return h.hexdigest()


def http_get_json(url: str, timeout: int = 20) -> dict | list:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def http_post_json(url: str, payload: dict, timeout: int = 25) -> dict | list:
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=body,
        headers={
            "User-Agent": USER_AGENT,
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def http_download(url: str, timeout: int = 45) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def cf_cdn_urls(file_id: int, filename: str) -> list[str]:
    hi = file_id // 1000
    lo = file_id % 1000
    encoded = urllib.parse.quote(filename)
    return [
        f"https://mediafilez.forgecdn.net/files/{hi}/{lo}/{encoded}",
        f"https://edge.forgecdn.net/files/{hi}/{lo}/{encoded}",
    ]


def _parse_version_tokens(ver: str) -> tuple[list[int | str], str]:
    cleaned = ver.strip().split("+", 1)[0]
    if not cleaned:
        return ([0], "")
    main_part, qual = cleaned.split("-", 1) if "-" in cleaned else (cleaned, "")
    parts: list[int | str] = []
    for seg in re.split(r"[._]", main_part):
        if seg.isdigit():
            parts.append(int(seg))
        elif seg:
            m = re.match(r"^(\d+)([A-Za-z]+)$", seg)
            if m:
                parts.append(int(m.group(1)))
                parts.append(m.group(2).lower())
            else:
                parts.append(seg.lower())
    return (parts, qual.lower())


def _cmp_ver(a: str, b: str) -> int:
    pa, qa = _parse_version_tokens(a)
    pb, qb = _parse_version_tokens(b)
    for i in range(max(len(pa), len(pb))):
        va = pa[i] if i < len(pa) else 0
        vb = pb[i] if i < len(pb) else 0
        if isinstance(va, int) and isinstance(vb, int):
            if va != vb:
                return -1 if va < vb else 1
        else:
            if str(va) != str(vb):
                return -1 if str(va) < str(vb) else 1
    if qa == qb:
        return 0
    if not qa and qb:
        return 1
    if qa and not qb:
        return -1
    return -1 if qa < qb else 1


def _mc_in_range(range_spec: str) -> bool:
    spec = range_spec.strip()
    if not spec or spec == "*":
        return True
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
    for p in parts:
        p = p.strip()
        if not (p.startswith("[") or p.startswith("(")):
            return True
        inc_l, inc_h = p.startswith("["), p.endswith("]")
        inner = p[1:-1].strip()
        if "," not in inner:
            if any(_cmp_ver(v, inner) == 0 for v in (MC_VERSION, "1.21")):
                return True
            continue
        low_s, high_s = [x.strip() for x in inner.split(",", 1)]
        for v in (MC_VERSION, "1.21"):
            ok = True
            if low_s:
                c = _cmp_ver(v, low_s)
                if (inc_l and c < 0) or (not inc_l and c <= 0):
                    ok = False
            if high_s and ok:
                c = _cmp_ver(v, high_s)
                if (inc_h and c > 0) or (not inc_h and c >= 0):
                    ok = False
            if ok:
                return True
    return False


def _extract_ids_from_zip(zf: zipfile.ZipFile, depth: int = 0) -> tuple[set[str], list[str], bool]:
    ids: set[str] = set()
    issues: list[str] = []
    found_toml = False
    for cand in ("META-INF/neoforge.mods.toml", "META-INF/mods.toml"):
        if cand in zf.namelist():
            found_toml = True
            raw = zf.read(cand).decode("utf-8", "ignore")
            data = tomllib.loads(raw)
            for m in data.get("mods", []):
                mid = str(m.get("modId", "")).strip()
                if mid:
                    ids.add(mid)
            for mid in ids:
                for dep in data.get("dependencies", {}).get(mid, []):
                    if dep.get("modId") == "minecraft":
                        vr = str(dep.get("versionRange", ""))
                        if not _mc_in_range(vr):
                            issues.append(f"minecraft range {vr}")
            break
    if not found_toml and depth < 2 and "META-INF/jarjar/metadata.json" in zf.namelist():
        found_toml = True
        for n in zf.namelist():
            if n.startswith("META-INF/jarjar/") and n.endswith(".jar"):
                with zipfile.ZipFile(io.BytesIO(zf.read(n)), "r") as izf:
                    sub_ids, sub_issues, _ = _extract_ids_from_zip(izf, depth + 1)
                    ids.update(sub_ids)
                    issues.extend(sub_issues)
    return ids, issues, found_toml


def extract_top_mod_ids(jar_bytes: bytes) -> tuple[set[str], list[str]]:
    """Validate zip bytes and extract top-level (or JarJar wrapper) modIds + mc compatibility."""
    with zipfile.ZipFile(io.BytesIO(jar_bytes), "r") as zf:
        bad = zf.testzip()
        if bad is not None:
            raise ValueError(f"corrupt zip entry '{bad}'")
        ids, issues, found_toml = _extract_ids_from_zip(zf)
        if not found_toml:
            issues.append("missing neoforge.mods.toml/mods.toml")
        return ids, issues


def is_junk_jar_name(name: str) -> bool:
    low = name.lower()
    return any(
        bad in low
        for bad in ("-sources.jar", "-javadoc.jar", "-dev.jar", "-dev-shadow.jar", "-api.jar")
    )


def pick_cf_candidate(
    files: list[dict], current_file_id: int | None, current_rel_type: str, current_filename: str
) -> dict | None:
    """Pick the newest compatible 1.21.1 NeoForge file from cfwidget file list."""
    compat: list[dict] = []
    for f in files:
        vers = set(f.get("versions", []))
        name = str(f.get("name", ""))
        if not name.endswith(".jar") or is_junk_jar_name(name):
            continue
        if MC_VERSION not in vers:
            continue
        if "NeoForge" not in vers:
            continue
        # Avoid Fabric-labelled jars if filename explicitly says fabric and not neoforge
        low = name.lower()
        if "fabric" in low and "neoforge" not in low and "nf" not in low and "merged" not in low:
            continue
        if "forge" in low and "neoforge" not in low and "nf" not in low:
            # Skip pure Forge 1.21.1 jar if file explicitly tags Forge-only naming
            if re.search(r"[-_+]forge[-_+.]", low):
                continue
        compat.append(f)

    if not compat:
        return None

    # Prefer same release-type floor: if currently Release, prefer Release unless none is newer.
    # Actually only upgrade to Release if Release exists; allow Beta/Alpha if already Beta/Alpha.
    releases = [f for f in compat if str(f.get("type", "")).lower() == "release"]
    allow_prerelease = current_rel_type.lower() in ("beta", "alpha")

    if allow_prerelease:
        pool = compat
    else:
        pool = releases if releases else compat

    # Sort by uploaded_at descending, then id descending
    pool.sort(key=lambda f: (str(f.get("uploaded_at", "")), int(f.get("id", 0))), reverse=True)
    best = pool[0]
    if current_file_id and int(best["id"]) == current_file_id:
        return None
    # Check upload timestamp / id ordering against current file if present
    cur = next((f for f in files if int(f.get("id", 0)) == (current_file_id or -1)), None)
    if cur:
        cur_key = (str(cur.get("uploaded_at", "")), int(cur.get("id", 0)))
        best_key = (str(best.get("uploaded_at", "")), int(best.get("id", 0)))
        if best_key <= cur_key:
            return None
    return best


def toml_quote(val: str) -> str:
    if "'" not in val and "\\" not in val:
        return f"'{val}'"
    escaped = val.replace("\\", "\\\\").replace('"', '\\"')
    return f'"{escaped}"'


def write_pw_toml(
    path: pathlib.Path,
    filename: str,
    name: str,
    side: str,
    version_number: str,
    release_type: str,
    sha1: str,
    source: str,
    cf_project_id: int | None = None,
    cf_file_id: int | None = None,
    mr_mod_id: str | None = None,
    mr_version_id: str | None = None,
    url: str = "",
) -> None:
    lines = [
        f"filename = {toml_quote(filename)}",
        f"name = {toml_quote(name)}",
        f"side = {toml_quote(side)}",
        "x-prismlauncher-loaders = [ 'neoforge' ]",
        "x-prismlauncher-lock-update = true",
        "x-prismlauncher-mc-versions = [ '1.21.1' ]",
        f"x-prismlauncher-release-type = {toml_quote(release_type.capitalize())}",
        f"x-prismlauncher-version-number = {toml_quote(version_number)}",
        "",
        "[download]",
        f"hash = {toml_quote(sha1)}",
        "hash-format = 'sha1'",
    ]
    if source == "curseforge" and cf_project_id and cf_file_id:
        lines.extend(
            [
                "mode = 'metadata:curseforge'",
                "url = ''",
                "",
                "[update.curseforge]",
                f"file-id = {cf_file_id}",
                f"project-id = {cf_project_id}",
            ]
        )
    elif source == "modrinth" and mr_mod_id and mr_version_id:
        lines.extend(
            [
                f"url = {toml_quote(url)}",
                "",
                "[update.modrinth]",
                f"mod-id = {toml_quote(mr_mod_id)}",
                f"version = {toml_quote(mr_version_id)}",
            ]
        )
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def atomic_deploy_bytes(raw: bytes, dest_dir: pathlib.Path, filename: str) -> pathlib.Path:
    dest_path = dest_dir / filename
    tmp_path = dest_dir / f".{filename}.{os.getpid()}.{uuid.uuid4().hex[:8]}.tmp"
    try:
        with tmp_path.open("wb") as f:
            f.write(raw)
            f.flush()
            os.fsync(f.fileno())
        os.chmod(tmp_path, 0o644)
        os.replace(tmp_path, dest_path)
    finally:
        if tmp_path.exists():
            try:
                tmp_path.unlink()
            except OSError:
                pass
    return dest_path


def load_indices(index_dir: pathlib.Path) -> list[IndexEntry]:
    entries: list[IndexEntry] = []
    for p in sorted(index_dir.glob("*.pw.toml")):
        d = tomllib.loads(p.read_text(encoding="utf-8"))
        u = d.get("update", {})
        cf = u.get("curseforge", {})
        mr = u.get("modrinth", {})
        entries.append(
            IndexEntry(
                toml_path=p,
                data=d,
                filename=str(d.get("filename", "")),
                name=str(d.get("name", p.stem)),
                sha1=str(d.get("download", {}).get("hash", "")),
                cf_project_id=int(cf["project-id"]) if "project-id" in cf else None,
                cf_file_id=int(cf["file-id"]) if "file-id" in cf else None,
                mr_mod_id=str(mr["mod-id"]) if "mod-id" in mr else None,
                mr_version_id=str(mr["version"]) if "version" in mr else None,
                release_type=str(d.get("x-prismlauncher-release-type", "Release")),
            )
        )
    return entries


def query_cfwidget(pid: int) -> tuple[int, dict | None, str | None]:
    try:
        data = http_get_json(f"https://api.cfwidget.com/{pid}", timeout=20)
        assert isinstance(data, dict)
        return pid, data, None
    except Exception as exc:
        return pid, None, str(exc)


def query_modrinth_updates(hashes: list[str]) -> dict[str, dict]:
    """Batch query Modrinth for latest 1.21.1 NeoForge versions by SHA-1."""
    results: dict[str, dict] = {}
    for i in range(0, len(hashes), 100):
        chunk = hashes[i : i + 100]
        try:
            resp = http_post_json(
                "https://api.modrinth.com/v2/version_files/update",
                {
                    "hashes": chunk,
                    "algorithm": "sha1",
                    "loaders": ["neoforge"],
                    "game_versions": [MC_VERSION],
                },
                timeout=25,
            )
            if isinstance(resp, dict):
                results.update(resp)
        except Exception as exc:
            print(f"WARN: Modrinth batch query failed: {exc}", file=sys.stderr)
    return results


def main() -> int:
    parser = argparse.ArgumentParser(description="Update Origins of Indestructium mods safely.")
    parser.add_argument("--instance", type=pathlib.Path, default=DEFAULT_INSTANCE)
    parser.add_argument("--repo", type=pathlib.Path, default=DEFAULT_REPO)
    parser.add_argument("--apply", action="store_true", help="Apply updates (default is dry-run).")
    parser.add_argument(
        "--report",
        type=pathlib.Path,
        default=None,
        help="Optional path to write JSON update report.",
    )
    args = parser.parse_args()

    mods_dir = args.instance / "minecraft/mods"
    index_dir = mods_dir / ".index"
    manifest_path = args.instance / "flame/manifest.json"

    entries = load_indices(index_dir)
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    manifest_by_pid = {int(f["projectID"]): f for f in manifest.get("files", [])}

    cf_pids = sorted({e.cf_project_id for e in entries if e.cf_project_id})
    print(f"Loaded {len(entries)} indexed mods ({len(cf_pids)} CurseForge).")
    print("Querying CFWidget metadata...")

    cf_data: dict[int, dict] = {}
    cf_errors: dict[int, str] = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as pool:
        for pid, data, err in pool.map(query_cfwidget, cf_pids):
            if data is not None:
                cf_data[pid] = data
            else:
                cf_errors[pid] = err or "unknown error"

    print(f"CFWidget succeeded for {len(cf_data)}/{len(cf_pids)} projects (errors: {len(cf_errors)}).")

    all_hashes = [e.sha1 for e in entries if e.sha1]
    mr_updates = query_modrinth_updates(all_hashes)
    print(f"Modrinth matched {len(mr_updates)}/{len(all_hashes)} SHA-1 hashes.")

    updated: list[dict] = []
    pinned_kept: list[dict] = []
    skipped: list[dict] = []
    up_to_date = 0

    for entry in entries:
        cur_jar = mods_dir / entry.filename
        if not cur_jar.exists():
            skipped.append({"name": entry.name, "reason": f"missing current jar {entry.filename}"})
            continue

        cur_mod_ids, _ = extract_top_mod_ids(cur_jar.read_bytes())

        # Handle explicit pins (including downgrades like FancyMenu 3.9.14 -> 3.9.1)
        if entry.cf_project_id and entry.cf_project_id in PINNED_CF_PROJECTS:
            pin_fid, reason = PINNED_CF_PROJECTS[entry.cf_project_id]
            if entry.cf_file_id == pin_fid:
                pinned_kept.append({"name": entry.name, "filename": entry.filename, "reason": reason})
                continue
            # Need to switch to exact pinned file_id
            cf_proj = cf_data.get(entry.cf_project_id, {})
            pin_file = next((f for f in cf_proj.get("files", []) if int(f.get("id", 0)) == pin_fid), None)
            if not pin_file:
                skipped.append({"name": entry.name, "reason": f"pinned file {pin_fid} not found in CFWidget"})
                continue
            cand_source = "curseforge"
            cand_fid = int(pin_file["id"])
            cand_name = str(pin_file["name"])
            cand_ver = str(pin_file.get("display", cand_name))
            cand_rel = str(pin_file.get("type", "release"))
            cand_date = str(pin_file.get("uploaded_at", ""))[:10]
            cand_urls = cf_cdn_urls(cand_fid, cand_name)
            pin_note = reason
        else:
            pin_note = ""
            cand_source = None
            cand_fid = None
            cand_name = ""
            cand_ver = ""
            cand_rel = ""
            cand_date = ""
            cand_urls = []
            mr_mod_id = None
            mr_ver_id = None

            if entry.cf_project_id and entry.cf_project_id in cf_data:
                cf_proj = cf_data[entry.cf_project_id]
                best = pick_cf_candidate(
                    cf_proj.get("files", []),
                    entry.cf_file_id,
                    entry.release_type,
                    entry.filename,
                )
                if best:
                    cand_source = "curseforge"
                    cand_fid = int(best["id"])
                    cand_name = str(best["name"])
                    cand_ver = str(best.get("display", cand_name))
                    cand_rel = str(best.get("type", "release"))
                    cand_date = str(best.get("uploaded_at", ""))[:10]
                    cand_urls = cf_cdn_urls(cand_fid, cand_name)

            # Fallback to Modrinth if no CF update found (or CF errored) and Modrinth has newer SHA-1 match
            if not cand_source and entry.sha1 in mr_updates:
                mv = mr_updates[entry.sha1]
                primary_file = next((f for f in mv.get("files", []) if f.get("primary")), None) or (
                    mv.get("files", [None])[0]
                )
                if primary_file and primary_file.get("hashes", {}).get("sha1") != entry.sha1:
                    # Only take Modrinth release if current is Release, or any if current is beta/alpha
                    vtype = str(mv.get("version_type", "release")).lower()
                    if vtype == "release" or entry.release_type.lower() in ("beta", "alpha"):
                        cand_source = "modrinth"
                        mr_mod_id = str(mv.get("project_id"))
                        mr_ver_id = str(mv.get("id"))
                        cand_name = str(primary_file["filename"])
                        cand_ver = str(mv.get("version_number", cand_name))
                        cand_rel = vtype
                        cand_date = str(mv.get("date_published", ""))[:10]
                        cand_urls = [str(primary_file["url"])]

            if not cand_source:
                up_to_date += 1
                continue

        # Download & validate candidate
        raw_bytes: bytes | None = None
        used_url = ""
        last_err = ""
        for u in cand_urls:
            try:
                raw_bytes = http_download(u)
                used_url = u
                break
            except Exception as exc:
                last_err = str(exc)

        # If CF CDN returned 403/404, try Modrinth fallback if SHA-1 matched
        if raw_bytes is None and cand_source == "curseforge" and entry.sha1 in mr_updates:
            mv = mr_updates[entry.sha1]
            primary_file = next((f for f in mv.get("files", []) if f.get("primary")), None) or (
                mv.get("files", [None])[0]
            )
            if primary_file and primary_file.get("hashes", {}).get("sha1") != entry.sha1:
                try:
                    raw_bytes = http_download(str(primary_file["url"]))
                    cand_source = "modrinth"
                    mr_mod_id = str(mv.get("project_id"))
                    mr_ver_id = str(mv.get("id"))
                    cand_name = str(primary_file["filename"])
                    cand_ver = str(mv.get("version_number", cand_name))
                    cand_rel = str(mv.get("version_type", "release")).lower()
                    cand_date = str(mv.get("date_published", ""))[:10]
                    used_url = str(primary_file["url"])
                except Exception as exc:
                    last_err = f"CF ({last_err}) + MR ({exc})"

        if raw_bytes is None:
            skipped.append(
                {
                    "name": entry.name,
                    "old": entry.filename,
                    "candidate": cand_name,
                    "reason": f"download failed: {last_err}",
                }
            )
            continue

        try:
            new_mod_ids, issues = extract_top_mod_ids(raw_bytes)
        except Exception as exc:
            skipped.append(
                {
                    "name": entry.name,
                    "old": entry.filename,
                    "candidate": cand_name,
                    "reason": f"invalid jar: {exc}",
                }
            )
            continue

        if issues:
            skipped.append(
                {
                    "name": entry.name,
                    "old": entry.filename,
                    "candidate": cand_name,
                    "reason": f"compatibility guard: {', '.join(issues)}",
                }
            )
            continue

        if cur_mod_ids and new_mod_ids != cur_mod_ids:
            skipped.append(
                {
                    "name": entry.name,
                    "old": entry.filename,
                    "candidate": cand_name,
                    "reason": f"modId changed {sorted(cur_mod_ids)} -> {sorted(new_mod_ids)}",
                }
            )
            continue

        new_sha1 = sha1_bytes(raw_bytes)
        rec = {
            "name": entry.name,
            "old_filename": entry.filename,
            "new_filename": cand_name,
            "source": cand_source,
            "release_type": cand_rel.capitalize(),
            "uploaded_at": cand_date,
            "version": cand_ver,
            "sha1": new_sha1,
            "cf_project_id": entry.cf_project_id,
            "cf_file_id": cand_fid,
            "pin_note": pin_note,
        }
        updated.append(rec)

        if args.apply:
            atomic_deploy_bytes(raw_bytes, mods_dir, cand_name)
            if cand_name != entry.filename and cur_jar.exists():
                cur_jar.unlink()

            side = str(entry.data.get("side", "both"))
            if cand_source == "curseforge":
                write_pw_toml(
                    entry.toml_path,
                    filename=cand_name,
                    name=entry.name,
                    side=side,
                    version_number=cand_ver,
                    release_type=cand_rel,
                    sha1=new_sha1,
                    source="curseforge",
                    cf_project_id=entry.cf_project_id,
                    cf_file_id=cand_fid,
                )
                if entry.cf_project_id in manifest_by_pid and cand_fid:
                    manifest_by_pid[entry.cf_project_id]["fileID"] = cand_fid
            else:
                write_pw_toml(
                    entry.toml_path,
                    filename=cand_name,
                    name=entry.name,
                    side=side,
                    version_number=cand_ver,
                    release_type=cand_rel,
                    sha1=new_sha1,
                    source="modrinth",
                    mr_mod_id=mr_mod_id,
                    mr_version_id=mr_ver_id,
                    url=used_url,
                )
                # Remove CF file entry if migrated to Modrinth? Keep manifest entry untouched or note it.

    if args.apply:
        manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

    print(f"\nSummary ({'APPLIED' if args.apply else 'DRY-RUN'}):")
    print(f"  Updated/Switched: {len(updated)}")
    print(f"  Already up-to-date: {up_to_date}")
    print(f"  Pinned: {len(pinned_kept)}")
    print(f"  Skipped/Errors: {len(skipped)}")

    for u in updated:
        note = f" [PIN: {u['pin_note']}]" if u["pin_note"] else ""
        print(
            f"  UPDATE: {u['name']}: {u['old_filename']} -> {u['new_filename']} "
            f"({u['source']}, {u['release_type']}, {u['uploaded_at']}){note}"
        )
    for s in skipped:
        print(f"  SKIP:   {s['name']}: {s.get('old', '')} -> {s.get('candidate', '')} | {s['reason']}")

    if args.report:
        args.report.write_text(
            json.dumps(
                {
                    "applied": args.apply,
                    "updated": updated,
                    "pinned": pinned_kept,
                    "skipped": skipped,
                    "up_to_date": up_to_date,
                    "cf_errors": cf_errors,
                },
                indent=2,
            )
            + "\n",
            encoding="utf-8",
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
