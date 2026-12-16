#!/usr/bin/env python3
"""Atomically validate and deploy mod JARs into modpack and launcher destinations."""

from __future__ import annotations

import argparse
import hashlib
import os
import pathlib
import shutil
import sys
import uuid
import zipfile

DEFAULT_REPO_MODS = pathlib.Path("/home/envy/Projects/Origins-of-Indestructium/overrides/mods")
DEFAULT_PRISM_MODS = pathlib.Path(
    "/home/envy/.local/share/PrismLauncher/instances/Origins of Indestructium-v1a/minecraft/mods"
)
CHUNK_SIZE = 1024 * 1024


def sha256_file(path: pathlib.Path) -> str:
    """Return the hex SHA-256 digest for a file."""
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        while True:
            block = handle.read(CHUNK_SIZE)
            if not block:
                break
            digest.update(block)
    return digest.hexdigest()


def validate_jar(path: pathlib.Path) -> str:
    """Validate that a JAR exists, is a valid non-empty zip archive, and return its SHA-256."""
    if not path.is_file():
        raise ValueError(f"source JAR does not exist or is not a file: {path}")
    if path.suffix.lower() != ".jar":
        raise ValueError(f"source file does not have a .jar extension: {path}")
    if path.stat().st_size == 0:
        raise ValueError(f"source JAR is empty: {path}")

    try:
        with zipfile.ZipFile(path, "r") as archive:
            if not archive.infolist():
                raise ValueError(f"source JAR contains no zip entries: {path}")
            bad_entry = archive.testzip()
            if bad_entry is not None:
                raise ValueError(f"corrupt zip entry '{bad_entry}' in JAR: {path}")
    except zipfile.BadZipFile as exc:
        raise ValueError(f"invalid zip/JAR file {path}: {exc}") from exc

    return sha256_file(path)


def atomic_sync_jar(src: pathlib.Path, src_sha256: str, dest_dir: pathlib.Path) -> pathlib.Path:
    """Copy a validated JAR into dest_dir via a hidden temp file and atomic rename."""
    dest_dir.mkdir(parents=True, exist_ok=True)
    dest_path = dest_dir / src.name
    tmp_path = dest_dir / f".{src.name}.{os.getpid()}.{uuid.uuid4().hex[:8]}.tmp"

    try:
        with src.open("rb") as in_handle, tmp_path.open("wb") as out_handle:
            shutil.copyfileobj(in_handle, out_handle, length=CHUNK_SIZE)
            out_handle.flush()
            os.fsync(out_handle.fileno())

        os.chmod(tmp_path, 0o644)
        tmp_sha256 = sha256_file(tmp_path)
        if tmp_sha256 != src_sha256:
            raise IOError(
                f"staged SHA-256 mismatch for {tmp_path}: expected {src_sha256}, got {tmp_sha256}"
            )

        os.replace(tmp_path, dest_path)
    finally:
        if tmp_path.exists():
            try:
                tmp_path.unlink()
            except OSError:
                pass

    inode = dest_path.stat().st_ino
    print(f"synced {src.name} -> {dest_path} (sha256={src_sha256[:12]}, inode={inode})")
    return dest_path


def resolve_destinations(args: argparse.Namespace) -> list[pathlib.Path]:
    """Build the ordered list of target mod directories."""
    if args.dest:
        dests = [pathlib.Path(entry) for entry in args.dest]
    else:
        dests = []
        if not args.prism_only:
            dests.append(DEFAULT_REPO_MODS)
        if not args.repo_only:
            dests.append(DEFAULT_PRISM_MODS)

    seen: set[pathlib.Path] = set()
    unique: list[pathlib.Path] = []
    for dest in dests:
        resolved = dest.expanduser().resolve()
        if resolved not in seen:
            seen.add(resolved)
            unique.append(dest.expanduser())
    return unique


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    """Parse CLI arguments."""
    parser = argparse.ArgumentParser(
        description="Validate mod JARs and deploy them atomically without truncating open inodes."
    )
    parser.add_argument("jars", nargs="+", help="One or more built .jar files to deploy.")
    parser.add_argument(
        "--dest",
        action="append",
        default=[],
        help="Destination mods directory (repeatable; overrides default destinations).",
    )
    scope = parser.add_mutually_exclusive_group()
    scope.add_argument(
        "--repo-only",
        action="store_true",
        help="Only deploy to Origins-of-Indestructium/overrides/mods when --dest is omitted.",
    )
    scope.add_argument(
        "--prism-only",
        action="store_true",
        help="Only deploy to PrismLauncher Origins of Indestructium-v1a/minecraft/mods when --dest is omitted.",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    """Validate all source JARs before syncing each to target directories."""
    args = parse_args(argv)
    destinations = resolve_destinations(args)
    if not destinations:
        print("error: no destination directories resolved", file=sys.stderr)
        return 1

    validated: list[tuple[pathlib.Path, str]] = []
    for raw_jar in args.jars:
        src = pathlib.Path(raw_jar).expanduser()
        try:
            digest = validate_jar(src)
        except ValueError as exc:
            print(f"error: {exc}", file=sys.stderr)
            return 1
        validated.append((src, digest))

    for src, digest in validated:
        for dest_dir in destinations:
            atomic_sync_jar(src, digest, dest_dir)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
