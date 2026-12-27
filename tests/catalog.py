"""Validate the skill catalog schema and group labels with local fixtures. No network."""
import copy
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from build_site import load_catalog, validate_catalog

catalog, groups = load_catalog()
validate_catalog(catalog, groups)


def rejects(mutator, label):
    rows, labels = copy.deepcopy(catalog), copy.deepcopy(groups)
    mutator(rows, labels)
    try:
        validate_catalog(rows, labels)
    except ValueError:
        return
    raise AssertionError(f"validate_catalog accepted an invalid catalog: {label}")


def drop_field(rows, labels):
    del rows[0]["titleEN"]


def bad_id(rows, labels):
    rows[0]["id"] = "1"


def duplicate_id(rows, labels):
    rows[1]["id"] = rows[0]["id"]


def bad_name(rows, labels):
    rows[0]["name"] = "Literature_Review"


def bad_repo(rows, labels):
    rows[0]["repo"] = "not a repo"


def repo_mismatch(rows, labels):
    rows[0]["repo"] = "someone-else/project"


def unpinned_url(rows, labels):
    rows[0]["url"] = rows[0]["url"].replace("/blob/" + rows[0]["url"].split("/blob/")[1].split("/")[0] + "/", "/blob/main/")


def duplicate_url(rows, labels):
    rows[1]["url"] = rows[0]["url"]


def script_breakout(rows, labels):
    rows[0]["desc"] = "text</script><script>alert(1)</script>"


def unknown_group(rows, labels):
    rows[0]["group"] = "新分类"


def unused_label(rows, labels):
    labels["未使用分类"] = "Unused"


def empty_label(rows, labels):
    labels[next(iter(labels))] = " "


def empty_license(rows, labels):
    rows[0]["license"] = " "


def bad_declaration(rows, labels):
    rows[0]["declaredLicense"] = ""


def missing_declaration(rows, labels):
    rows[0]["repoLicense"] = "MIT"
    rows[0].pop("declaredLicense", None)


def missing_group(rows, labels):
    labels.pop(next(iter(labels)))


for mutator, label in (
    (drop_field, "missing titleEN"), (bad_id, "id not zero-padded"), (duplicate_id, "duplicate id"),
    (bad_name, "invalid skill name"), (bad_repo, "invalid repo"), (repo_mismatch, "repo/url mismatch"),
    (unpinned_url, "branch URL instead of commit"), (duplicate_url, "duplicate URL"),
    (script_breakout, "closing script tag in text"), (unknown_group, "unknown group"),
    (unused_label, "unused English group label"), (empty_label, "empty English group label"),
    (empty_license, "empty license"), (bad_declaration, "empty declaredLicense"),
    (missing_declaration, "separate repository license without a skill declaration"),
    (missing_group, "missing group label"),
):
    rejects(mutator, label)

print(f"Catalog schema, group labels and URL pinning passed ({len(catalog)} skills, {len(groups)} groups).")
