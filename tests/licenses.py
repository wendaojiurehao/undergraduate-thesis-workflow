"""Exercise license comparisons with local fixtures. No network or external code."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from build_site import compare_definition, skill_metadata

skill = {"name": "sample", "repo": "org/project", "declaredLicense": "MIT"}
path = "skills/sample/SKILL.md"
original = {"LICENSE": "root", path: "content", "skills/sample/LICENSE.txt": "terms"}
header = skill_metadata("---\r\nname: sample\r\nlicense: 'MIT'\r\n---\r\nlicense: other")
assert header == {"name": "sample", "license": "MIT"}


def check(latest, fields=header):
    return compare_definition(skill, fields, original, latest, path, "latest")


assert check(original) == {"status": "same", "licenseStatus": "same"}
assert check({**original, "skills/other/LICENSE": "other"})["licenseStatus"] == "same"
for file in ("LICENSE", "skills/sample/LICENSE.txt", "skills/NOTICE"):
    result = check({**original, file: "updated"})
    assert result["licenseStatus"] == "review" and result["licenseChanges"] == ["files"]
assert check({path: "content"})["licenseChanges"] == ["files"]
changed = check({**original, path: "updated"}, {"name": "sample", "license": "BSD-3-Clause"})
assert changed["status"] == "update" and changed["licenseChanges"] == ["declaration"]
assert check(original, {"name": "sample"})["licenseStatus"] == "review"
print("License metadata, changes, removal and file scope passed.")
