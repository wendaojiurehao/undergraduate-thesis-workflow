#!/usr/bin/env python3
"""Run every local check in the same order as CI. Add --browser for the full Edge/Chrome pass."""
import argparse
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def run(*command):
    print("+", " ".join(str(part) for part in command), flush=True)
    subprocess.run([str(part) for part in command], cwd=ROOT, check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--browser", action="store_true", help="Also run tests/browser.mjs (needs Edge or Chrome)")
    parser.add_argument("--offline", action="store_true", help="Also package the single-file HTML and ZIP")
    parser.add_argument("--no-build", action="store_true", help="Reuse the existing site/ build")
    args = parser.parse_args()
    python, node = sys.executable, shutil.which("node") or "node"
    if not args.no_build:
        run(python, "build_site.py", *(["--offline"] if args.offline else []))
    run(python, "tests/links.py")
    run(python, "tests/licenses.py")
    run(python, "scripts/sync_catalog.py", "--check")
    run(python, "tests/meta.py")
    run(python, "tests/scripts.py")
    for script in sorted((ROOT / "web").glob("*.js")):
        run(node, "--check", script)
    run(node, "tests/site.mjs")
    if args.browser:
        run(node, "tests/browser.mjs")
    print("All checks passed.")


if __name__ == "__main__":
    main()
