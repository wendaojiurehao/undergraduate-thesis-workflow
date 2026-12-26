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
# The release job extracts notes with grep "## <version> ", so the heading needs a space and a summary.
assert re.search(rf"^## {re.escape(version)} \S", changelog, re.M), \
    "CHANGELOG heading must keep a space after the version, e.g. '## vX.Y.Z · summary'"

roadmap = (root / "ROADMAP.md").read_text(encoding="utf-8")
roadmap_version = re.search(r"^## (v\d+\.\d+\.\d+)", roadmap, re.M)
assert roadmap_version and roadmap_version[1] == version, "ROADMAP first version does not match releaseVersion"

skills_html = (root / "skills.html").read_text(encoding="utf-8")
catalog = json.loads(skills_html.split('id="catalog" type="application/json">')[1].split("</script>")[0])
templates = list((root / "templates").glob("*.md"))
roles = list((root / "skills" / "undergrad-thesis" / "references").glob("thesis-*.md"))
groups = list(dict.fromkeys(skill["group"] for skill in catalog))
counts = (len(catalog), len(roles), len(templates), len(groups))

assert f"{len(catalog)} 个技能" in readme, f"README should mention {len(catalog)} 个技能"
assert f"{len(templates)} 份模板" in readme, f"README should mention {len(templates)} 份模板"
assert f"{len(roles)} 个角色" in readme, f"README should mention {len(roles)} 个角色"

readme_en = (root / "README.en.md").read_text(encoding="utf-8")
assert f"The {len(catalog)} curated skills" in readme_en, f"README.en should mention {len(catalog)} curated skills"
assert f"{len(roles)} role prompts" in readme_en, f"README.en should mention {len(roles)} role prompts"
assert f"{len(templates)} thesis templates" in readme_en, f"README.en should mention {len(templates)} thesis templates"

guide = (root / "docs" / "github-resources.md").read_text(encoding="utf-8")
assert f"**{len(catalog)} 个技能，按 {len(groups)} 类任务选择。**" in guide, "docs/github-resources.md summary counts are stale"
agents_doc = (root / "docs" / "agents.md").read_text(encoding="utf-8")
assert f"{len(catalog)} 个 GitHub 技能" in agents_doc, "docs/agents.md skill count is stale"
assert f"{len(roles)} 个中文角色" in agents_doc, "docs/agents.md role count is stale"
tools_doc = (root / "docs" / "tools.md").read_text(encoding="utf-8")
assert f"{len(catalog)} 个技能" in tools_doc, "docs/tools.md skill count is stale"

workflow = (root / ".github" / "workflows" / "pages.yml").read_text(encoding="utf-8")
uses = re.findall(r"^\s*uses:\s*([^\s#]+)", workflow, re.M)
assert uses and all(re.fullmatch(r"[\w./-]+@[0-9a-f]{40}", action) for action in uses), \
    "Pin every GitHub Action in pages.yml to a full commit SHA"

print(f"Release metadata consistent: {version} across app, README, CHANGELOG and ROADMAP; "
      f"catalog {counts[0]} skills, {counts[1]} roles, {counts[2]} templates, {counts[3]} groups.")
