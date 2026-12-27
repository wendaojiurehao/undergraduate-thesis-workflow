"""Check the prepared site's static inputs without repeating GitHub refresh requests."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from build_site import WEB_FILES, data_script, load_sources


def verify(site, web, sources):
    for name in WEB_FILES:
        if (site / name).read_bytes() != (web / name).read_bytes():
            raise ValueError(f"Stale site/{name}; rebuild with python build_site.py")
    script = (site / "data.js").read_text("utf8").strip()
    if not script.startswith("const DB = ") or not script.endswith(";"):
        raise ValueError("Unexpected site/data.js format")
    data = json.loads(script.removeprefix("const DB = ")[:-1])
    skills, roles, templates = sources
    # A --refresh build adds only these per-skill fields; keep the pinned source intact.
    if data["checked"]:
        for row in data["skills"]:
            for field in ("status", "licenseStatus", "licenseChanges", "latest"):
                row.pop(field, None)
    for key, expected in (("skills", skills), ("roles", roles), ("templates", templates)):
        if data[key] != expected:
            raise ValueError(f"Stale {key} in site/data.js; rebuild with python build_site.py")


if __name__ == "__main__":
    sample = {"template": "`<script>示例</script>`\n<!-- <SCRIPT>"}
    encoded = data_script(sample)
    assert "<" not in encoded and json.loads(encoded.removeprefix("const DB = ").rstrip(";\n")) == sample
    verify(ROOT / "site", ROOT / "web", load_sources())
    print("Site assets, catalog, roles and templates match their sources.")
