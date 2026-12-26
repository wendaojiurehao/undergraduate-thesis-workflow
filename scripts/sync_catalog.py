#!/usr/bin/env python3
"""Regenerate the catalog tables and group TOC in docs/github-resources.md from skills.html.

skills.html is the single source for skill metadata. Generated blocks sit between
marker comments in the Markdown guide; run with --check in CI.
"""
import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKILLS = ROOT / "skills.html"
GUIDE = ROOT / "docs" / "github-resources.md"
START = "<!-- catalog:start -->"
END = "<!-- catalog:end -->"
TOC_START = "<!-- toc:start -->"
TOC_END = "<!-- toc:end -->"


def load_catalog():
    text = SKILLS.read_text(encoding="utf8")
    return json.loads(text.split('id="catalog" type="application/json">')[1].split("</script>")[0])


def groups(catalog):
    return list(dict.fromkeys(skill["group"] for skill in catalog))


def render_toc(catalog):
    entries = [f"[{group} {sum(skill['group'] == group for skill in catalog)}](#{group})" for group in groups(catalog)]
    lines = [" · ".join(entries[i:i + 5]) for i in range(0, len(entries), 5)]
    return TOC_START + "\n" + "\n\n".join(lines) + "\n" + TOC_END


def render(catalog):
    lines = []
    for group in groups(catalog):
        rows = [skill for skill in catalog if skill["group"] == group]
        lines += [f"## {group}", "", "| 任务 | 技能与来源 | 什么时候选 |", "| --- | --- | --- |"]
        for skill in rows:
            owner = skill["repo"].split("/")[0]
            mark = " †" if "非商业" in skill.get("license", "") else ""
            lines.append(
                f"| {skill['id']} {skill['title']} | [{skill['name']}]({skill['url']}) · {owner}{mark} | {skill['desc']} |"
            )
        lines.append("")
    return START + "\n" + "\n".join(lines).rstrip() + "\n" + END


def replace_block(text, start_marker, end_marker, generated, label):
    if start_marker not in text or end_marker not in text:
        sys.exit(f"Missing {start_marker} / {end_marker} markers in docs/github-resources.md")
    start = text.index(start_marker)
    end = text.index(end_marker, start) + len(end_marker)
    return text[:start] + generated + text[end:], text[start:end] == generated, label


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Fail if the guide is out of date instead of writing it")
    args = parser.parse_args()
    catalog = load_catalog()
    guide = GUIDE.read_text(encoding="utf8")
    stale = []
    for start, end, generated, label in (
        (TOC_START, TOC_END, render_toc(catalog), "TOC"),
        (START, END, render(catalog), "catalog"),
    ):
        guide, current, label = replace_block(guide, start, end, generated, label)
        if not current:
            stale.append(label)
    if args.check:
        if stale:
            sys.exit(f"docs/github-resources.md is stale ({', '.join(stale)}). Run: python scripts/sync_catalog.py")
        print("Skill catalog guide matches skills.html.")
        return
    if stale:
        GUIDE.write_text(guide, encoding="utf8", newline="\n")
        print(f"Updated docs/github-resources.md ({', '.join(stale)}) from skills.html.")
    else:
        print("Skill catalog guide already up to date.")


if __name__ == "__main__":
    main()
