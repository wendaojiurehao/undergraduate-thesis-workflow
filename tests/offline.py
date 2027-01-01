"""Verify the current offline release against site/; optionally exercise both downloads."""
import argparse
import base64
import hashlib
import re
import subprocess
import tempfile
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def verify(root):
    site, dist = root / "site", root / "dist"
    version = re.search(r"const releaseVersion='(v\d+\.\d+\.\d+)'", (site / "app.js").read_text("utf8"))[1]
    html, archive = (dist / f"Thesis-Desk-{version}.{ext}" for ext in ("html", "zip"))
    expected = [f"{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.name}" for p in (html, archive)]
    if (dist / "SHA256SUMS.txt").read_text("ascii").splitlines() != expected:
        raise ValueError("Offline checksums do not match the current HTML and ZIP")

    index = (site / "index.html").read_text("utf8")
    scripts = re.findall(r'<script\b[^>]*\bsrc="([^"]+)"', index)
    assets = {"index.html", "style.css", "campus.svg", *scripts}
    with zipfile.ZipFile(archive) as package:
        if sorted(package.namelist()) != sorted(assets | {"LICENSE", "CHANGELOG.md"}):
            raise ValueError("Unexpected, missing or duplicate offline ZIP entries")
        for name in package.namelist():
            source = (site if name in assets else root) / name
            if package.read(name) != source.read_text("utf8").encode("utf8"):
                raise ValueError(f"Stale offline ZIP entry: {name}")

    page = html.read_text("utf8")
    license_text = (root / "LICENSE").read_text("utf8")
    if f"<!--\n{license_text}\n-->" not in page:
        raise ValueError("Missing or stale standalone license")
    blocks = re.findall(r"<script>(.*?)</script>", page, re.S)
    if not scripts or blocks != [(site / name).read_text("utf8") for name in scripts]:
        raise ValueError("Standalone scripts differ from site/ or load out of order")
    styles = re.findall(r"<style>(.*?)</style>", page, re.S)
    art = base64.b64encode((site / "campus.svg").read_text("utf8").encode("utf8")).decode()
    css = (site / "style.css").read_text("utf8").replace("url(campus.svg)", f"url(data:image/svg+xml;base64,{art})")
    if styles != [css]:
        raise ValueError("Missing standalone CSS or artwork")
    policy = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]+)">', page)
    if not policy:
        raise ValueError("Missing standalone CSP")
    directives = [item.strip() for item in policy[1].split(";")]
    for directive, contents in (("script-src", blocks), ("style-src", styles)):
        hashes = [base64.b64encode(hashlib.sha256(s.encode("utf8")).digest()).decode() for s in contents]
        if directive + " " + " ".join(f"'sha256-{h}'" for h in hashes) not in directives:
            raise ValueError(f"Standalone CSP mismatch: {directive}")
    print(f"Verified offline HTML, ZIP and checksums for {version}.", flush=True)
    return html, archive


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--browser", action="store_true")
    args = parser.parse_args()
    html, archive = verify(ROOT)
    if args.browser:
        with tempfile.TemporaryDirectory() as folder:
            with zipfile.ZipFile(archive) as package:
                package.extractall(folder)
            for page in (html, Path(folder).resolve() / "index.html"):
                subprocess.run(["node", "tests/browser.mjs", page.as_uri()], cwd=ROOT, check=True)
