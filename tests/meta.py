"""Check release version and catalog counts across the app and documentation."""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
app = (root / "web" / "app.js").read_text(encoding="utf-8")
release = re.search(r"const releaseVersion='(v\d+\.\d+\.\d+)'", app)
assert release, "releaseVersion missing from web/app.js"
version = release[1]

readme = (root / "README.md").read_text(encoding="utf-8")
downloads = []
for path in [root / "README.md", *sorted((root / "docs").glob("*.md"))]:
    text = path.read_text(encoding="utf-8")
    downloads += re.findall(r"releases/download/(v\d+\.\d+\.\d+)/Thesis-Desk-(v\d+\.\d+\.\d+)\.(?:html|zip)", text)
assert downloads, "README has no offline download links"
wrong = [(tag, file) for tag, file in downloads if tag != version or file != version]
assert not wrong, f"README/docs download links point to {wrong}, expected {version}"
assert len(downloads) >= 2, "Expected offline download links in README/docs"

changelog = (root / "CHANGELOG.md").read_text(encoding="utf-8")
latest = re.search(r"^## (v\d+\.\d+\.\d+)", changelog, re.M)
assert latest and latest[1] == version, "CHANGELOG first version does not match releaseVersion"

roadmap = (root / "ROADMAP.md").read_text(encoding="utf-8")
roadmap_version = re.search(r"^## (v\d+\.\d+\.\d+)", roadmap, re.M)
assert roadmap_version and roadmap_version[1] == version, "ROADMAP first version does not match releaseVersion"

skills_html = (root / "skills.html").read_text(encoding="utf-8")
catalog = json.loads(skills_html.split('id="catalog" type="application/json">')[1].split("</script>")[0])
templates = list((root / "templates").glob("*.md"))
roles = list((root / "skills" / "undergrad-thesis" / "references").glob("thesis-*.md"))
assert f"{len(catalog)} 个技能" in readme, f"README should mention {len(catalog)} 个技能"
assert f"{len(templates)} 份模板" in readme, f"README should mention {len(templates)} 份模板"
assert f"{len(roles)} 个角色" in readme, f"README should mention {len(roles)} 个角色"

print(f"Release metadata consistent: {version} across app, README, CHANGELOG and ROADMAP; catalog {len(catalog)} skills, {len(roles)} roles, {len(templates)} templates.")
