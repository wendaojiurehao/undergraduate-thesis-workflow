"""Check repository-relative links and built assets without network access."""
import re
import subprocess
from pathlib import Path
from urllib.parse import unquote, urlsplit

root = Path(__file__).resolve().parents[1]
try:
    listed = subprocess.check_output(
        ["git", "-c", f"safe.directory={root.as_posix()}", "ls-files", "-z", "*.md"],
        cwd=root, stderr=subprocess.DEVNULL,
    ).decode().split("\0")
except (OSError, subprocess.CalledProcessError):
    # Source archives have no .git directory; scan the extracted tree instead.
    skip = {".git", "dist", "site", "work", "node_modules", "__pycache__"}
    listed = sorted(
        p.relative_to(root).as_posix()
        for p in root.rglob("*.md")
        if not skip.intersection(p.relative_to(root).parts)
    )

files = [f for f in listed if f]
count = 0
for file in [*(root / f for f in files), root / "site/index.html"]:
    text = file.read_text(encoding="utf-8")
    for ref in re.findall(r'(?:\]\(|(?:href|src)=")([^\s")]+)', text):
        target = urlsplit(ref)
        if target.scheme or not target.path:
            continue
        resolved = (file.parent / unquote(target.path)).resolve()
        assert resolved.is_relative_to(root) and resolved.exists(), (file, ref)
        count += 1
print(f"Verified {count} repository and website links.")
