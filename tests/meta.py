"""Check release version and catalog counts across the app and documentation."""
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / "scripts"))
from release_notes import release_notes

app = (root / "web" / "app.js").read_text(encoding="utf-8")
release = re.search(r"const releaseVersion='(v\d+\.\d+\.\d+)'", app)
assert release, "releaseVersion missing from web/app.js"
version = release[1]

readme = (root / "README.md").read_text(encoding="utf-8")
guide_formats = set()
for path in [root / "README.md", root / "README.en.md", *sorted((root / "docs").glob("*.md"))]:
    text = path.read_text(encoding="utf-8")
    for link in re.findall(r'releases/download/[^/\s)"]+/Thesis-Desk-[^\s)"]+', text):
        ext = link.rsplit(".", 1)[-1]
        assert ext in {"html", "zip"} and link == f"releases/download/{version}/Thesis-Desk-{version}.{ext}", \
            f"Unexpected offline download in {path.name}: {link}"
        if path.name == "guide.md":
            guide_formats.add(ext)
assert guide_formats == {"html", "zip"}, "docs/guide.md must link both HTML and ZIP downloads"

changelog = (root / "CHANGELOG.md").read_text(encoding="utf-8")
latest = re.search(r"^## (v\d+\.\d+\.\d+)", changelog, re.M)
assert latest and latest[1] == version, "CHANGELOG first version does not match releaseVersion"
release_notes(changelog, version)
sample = "## 未发布\n\nNext\n## v1.2.30 · Later\nLater\n## v1.2.3 · Test\n### Details\nFix\n## v1.2.2 · Old\nOld"
assert release_notes(sample, "v1.2.3") == "## v1.2.3 · Test\n### Details\nFix\n"
for invalid in [sample + "\n" + sample, "## v1.2.3 · Empty\n", "## v1.2.30 · Other\nOther",
                sample + "\n## v1.2.3\nDuplicate", sample + "\n##  v1.2.3\tDuplicate\nMore"]:
    try:
        release_notes(invalid, "v1.2.3")
    except ValueError:
        continue
    raise AssertionError("Missing, empty or duplicate release notes must stop publishing")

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
uses = re.findall(r"^[ \t]*(?:-[ \t]+)?uses:[ \t]*([^\s#]+)", workflow, re.M)
assert len(uses) == workflow.count("uses:"), "Unrecognized action syntax in pages.yml"
assert uses and all(re.fullmatch(r"[\w./-]+@[0-9a-f]{40}", action) for action in uses), \
    "Pin every GitHub Action in pages.yml to a full commit SHA"

print(f"Checked {len(uses)} pinned actions. Release metadata consistent: {version} across app, README, CHANGELOG and ROADMAP; "
      f"catalog {counts[0]} skills, {counts[1]} roles, {counts[2]} templates, {counts[3]} groups.")
