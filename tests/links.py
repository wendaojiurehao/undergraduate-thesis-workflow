"""Check repository-relative links and built assets without network access."""
import re
import subprocess
from pathlib import Path
from urllib.parse import unquote, urlsplit

root = Path(__file__).resolve().parents[1]
files = subprocess.check_output(
    ["git", "-c", f"safe.directory={root.as_posix()}", "ls-files", "-z", "*.md"], cwd=root
).decode().split("\0")
count = 0
for file in [*(root / f for f in files if f), root / "site/index.html"]:
    text = file.read_text(encoding="utf-8")
    for ref in re.findall(r'(?:\]\(|(?:href|src)=")([^\s")]+)', text):
        target = urlsplit(ref)
        if target.scheme or not target.path:
            continue
        resolved = (file.parent / unquote(target.path)).resolve()
        assert resolved.is_relative_to(root) and resolved.exists(), (file, ref)
        count += 1
print(f"Verified {count} repository and website links.")
