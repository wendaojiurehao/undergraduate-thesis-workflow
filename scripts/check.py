#!/usr/bin/env python3
"""Run every local check in the same order as CI. Add --browser for the full Edge/Chrome pass."""
import argparse
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MIN_PYTHON = (3, 10)
MIN_NODE = (22, 20, 0)


def run(*command):
    print("+", " ".join(str(part) for part in command), flush=True)
    subprocess.run([str(part) for part in command], cwd=ROOT, check=True)


def check_versions(node):
    if not __debug__:
        sys.exit("Checks require Python assertions. Remove -O/-OO and unset PYTHONOPTIMIZE.")
    if sys.version_info < MIN_PYTHON:
        sys.exit("Python %d.%d+ is required; found %s." % (*MIN_PYTHON, sys.version.split()[0]))
    try:
        raw = subprocess.check_output([node, "--version"], text=True, stderr=subprocess.STDOUT).strip()
    except (OSError, subprocess.CalledProcessError) as exc:
        sys.exit("Node.js %s+ is required; cannot run %r (%s)." % (".".join(map(str, MIN_NODE)), node, exc))
    match = re.search(r"v?(\d+)\.(\d+)\.(\d+)", raw)
    if not match or tuple(map(int, match.groups())) < MIN_NODE:
        sys.exit("Node.js %s+ is required; found %s. Install a newer Node.js or adjust PATH."
                 % (".".join(map(str, MIN_NODE)), raw or "unknown"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--browser", action="store_true", help="Also run tests/browser.mjs (needs Edge or Chrome)")
    parser.add_argument("--offline", action="store_true", help="Verify offline HTML and ZIP (build unless --no-build)")
    parser.add_argument("--no-build", action="store_true", help="Reuse the existing site/ build")
    args = parser.parse_args()
    python, node = sys.executable, shutil.which("node") or "node"
    check_versions(node)
    if not args.no_build:
        run(python, "build_site.py", *(["--offline"] if args.offline else []))
    run(python, "tests/build.py")
    run(python, "tests/links.py")
    run(python, "tests/licenses.py")
    run(python, "tests/catalog.py")
    run(python, "scripts/sync_catalog.py", "--check")
    run(python, "tests/meta.py")
    run(python, "tests/scripts.py")
    run(python, "tests/automation.py")
    for script in sorted((ROOT / "web").glob("*.js")):
        run(node, "--check", script)
    run(node, "tests/site.mjs", python)
    run(python, "tests/word_export.py", "--self-test")
    if args.offline:
        run(python, "tests/offline.py", *(["--browser"] if args.browser else []))
    elif args.browser:
        run(node, "tests/browser.mjs")
    print("All checks passed.")


if __name__ == "__main__":
    main()
