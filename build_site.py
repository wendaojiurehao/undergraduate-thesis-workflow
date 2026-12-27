"""Build a standalone static site. Optional update checks use public GitHub metadata."""
import argparse
import ast
import base64
import concurrent.futures
import datetime
import hashlib
import json
import os
import re
import shutil
import zipfile
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent
WEB_FILES = ("index.html", "style.css", "campus.svg", "content.js", "zip.js", "docx.js",
             "study.js", "workspace.js", "guidance.js", "word-content.js", "app.js")
CATALOG_FIELDS = ("id", "group", "title", "name", "desc", "repo", "url", "license", "titleEN", "noteEN")


def load_catalog():
    """Read skills.html and the English group labels from web/content.js."""
    text = (ROOT / "skills.html").read_text(encoding="utf8")
    skills = json.loads(text.split('id="catalog" type="application/json">')[1].split("</script>")[0])
    content = (ROOT / "web" / "content.js").read_text(encoding="utf8")
    match = re.search(r"const groupsEN=(\{[^}]*\})", content)
    if not match:
        raise ValueError("web/content.js must define groupsEN as a group-to-English map")
    return skills, ast.literal_eval(match[1])


def validate_catalog(skills, groups_en):
    """Reject malformed catalog entries and category drift before building the site."""
    if not isinstance(skills, list) or not skills:
        raise ValueError("Skill catalog must be a non-empty list")
    if not isinstance(groups_en, dict) or not groups_en:
        raise ValueError("groupsEN must map every catalog group to an English label")
    if not all(isinstance(k, str) and k.strip() and isinstance(v, str) and v.strip() for k, v in groups_en.items()):
        raise ValueError("groupsEN keys and labels must be non-empty strings")
    urls, ids, seen_groups = set(), set(), []
    for index, skill in enumerate(skills, 1):
        where = f"Skill entry #{index}"
        if not isinstance(skill, dict):
            raise ValueError(f"{where} must be an object")
        for key in CATALOG_FIELDS:
            value = skill.get(key)
            if not isinstance(value, str) or not value.strip():
                raise ValueError(f"{where} needs a non-empty string field: {key}")
        for key, value in skill.items():
            if isinstance(value, str) and "</script" in value.lower():
                raise ValueError(f"{where} field {key} must not contain </script")
        sid = skill["id"]
        if not re.fullmatch(r"\d{2,3}", sid) or sid != f"{int(sid):02d}":
            raise ValueError(f"{where} has an invalid id: {sid!r}")
        if sid in ids:
            raise ValueError(f"{where} duplicates id {sid}")
        ids.add(sid)
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", skill["name"]):
            raise ValueError(f"{where} has an invalid skill name: {skill['name']!r}")
        repo = skill["repo"]
        if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", repo):
            raise ValueError(f"{where} has an invalid repository: {repo!r}")
        url = skill["url"]
        if not re.fullmatch(r"https://github\.com/" + re.escape(repo) + r"/blob/[0-9a-f]{40}/[A-Za-z0-9_.\-/]+", url):
            raise ValueError(f"{where} URL must be a commit-pinned GitHub blob link under {repo}")
        if ".." in url or url.endswith("/"):
            raise ValueError(f"{where} has an unsafe or incomplete URL: {url!r}")
        if url in urls:
            raise ValueError(f"{where} duplicates URL {url}")
        urls.add(url)
        if skill["group"] not in groups_en:
            raise ValueError(f"{where} uses unknown group {skill['group']!r}; groupsEN lists {sorted(groups_en)}")
        if skill["group"] not in seen_groups:
            seen_groups.append(skill["group"])
        for key in ("declaredLicense", "repoLicense"):
            if key in skill and (not isinstance(skill[key], str) or not skill[key].strip()):
                raise ValueError(f"{where} field {key} must be a non-empty string when present")
        if "repoLicense" in skill and "declaredLicense" not in skill:
            raise ValueError(f"{where} needs declaredLicense to distinguish skill and repository licenses")
    if sorted(int(x) for x in ids) != list(range(1, len(skills) + 1)):
        raise ValueError("Skill ids must run from 01 to the catalog count without gaps")
    if set(seen_groups) != set(groups_en):
        raise ValueError("groupsEN in web/content.js must cover exactly the catalog groups: " + ", ".join(seen_groups))


def github(path):
    headers = {"User-Agent": "undergraduate-thesis-workflow"}
    if os.getenv("GH_TOKEN"):
        headers["Authorization"] = "Bearer " + os.environ["GH_TOKEN"]
    with urlopen(Request("https://api.github.com/repos/" + path, headers=headers), timeout=18) as res:
        return json.load(res)


def snapshot(pair):
    repo, rev = pair
    try:
        head = github(repo + "/commits/HEAD")["sha"]

        def tree(ref):
            obj = github(repo + "/git/trees/" + ref + "?recursive=1")
            if obj["truncated"]:
                raise ValueError("Incomplete tree")
            return {x["path"]: x["sha"] for x in obj["tree"] if x["type"] == "blob"}

        original = tree(rev)
        return head, original, original if head == rev else tree(head)
    except Exception as exc:
        print(repo, "source unavailable", type(exc).__name__)
        return None


def skill_metadata(text):
    """Read scalar fields only from the SKILL.md front matter."""
    lines = text.lstrip("\ufeff\n\r ").splitlines()
    if not lines or lines[0].strip() != "---":
        raise ValueError("Missing front matter")
    fields = {}
    for line in lines[1:]:
        if line.strip() == "---":
            return fields
        key, sep, value = line.partition(":")
        if sep and key in ("name", "license"):
            fields[key] = value.strip().strip("\"'")
    raise ValueError("Incomplete front matter")


def license_files(tree, path):
    # Repository root, skill directory and any intermediate package license.
    parents = set(Path(path).parents)
    return {k: sha for k, sha in tree.items()
            if re.search(r"(?:^|/)(?:licen[cs]e|copying|notice)(?:[._-].*)?$", k, re.I)
            and Path(k).parent in parents}


def compare_definition(skill, header, original, latest, path, head):
    changes = []
    if skill.get("declaredLicense") != header.get("license"):
        changes.append("declaration")
    if license_files(original, path) != license_files(latest, path):
        changes.append("files")
    status = "same" if original[path] == latest[path] else "update"
    if header.get("name") != skill["name"]:
        status = "changed"
    result = {"status": status, "licenseStatus": "review" if changes else "same"}
    if changes:
        result["licenseChanges"] = changes
    if changes or status == "update":
        result["latest"] = f"https://github.com/{skill['repo']}/blob/{head}/{path}"
    return result


def check(skill):
    repo = skill["repo"]
    rev, path = skill["url"].split("/blob/")[1].split("/", 1)
    snap = snapshots[repo, rev]
    if not snap:
        return {"status": "unknown", "licenseStatus": "unknown"}
    head, original, latest = snap
    if path not in original or path not in latest:
        return {"status": "missing", "licenseStatus": "unknown"}
    try:
        file = github(repo + "/contents/" + quote(path) + "?ref=" + head)
        header = skill_metadata(base64.b64decode(file["content"]).decode("utf8"))
        return compare_definition(skill, header, original, latest, path, head)
    except Exception:
        return {"status": "unknown", "licenseStatus": "unknown"}


snapshots = {}


def package_offline(site, files):
    """Package only public assets. Compute CSP hashes for the standalone HTML."""
    version = re.search(r"const releaseVersion='(v\d+\.\d+\.\d+)'", (site / "app.js").read_text("utf8"))[1]
    dist = ROOT / "dist"
    dist.mkdir(exist_ok=True)
    name = f"Thesis-Desk-{version}"
    html = (site / "index.html").read_text("utf8")
    art = base64.b64encode((site / "campus.svg").read_text("utf8").encode("utf8")).decode("ascii")
    css = (site / "style.css").read_text("utf8").replace("url(campus.svg)", f"url(data:image/svg+xml;base64,{art})")
    html = html.replace('<link rel="stylesheet" href="style.css">', f"<style>{css}</style>")
    tag = r'<script defer src="([\w.-]+\.js)"></script>'
    scripts = [(site / file).read_text("utf8") for file in re.findall(tag, html)]
    if not scripts or any("</script" in script.lower() for script in scripts):
        raise ValueError("Check inline script boundaries before packaging")

    def source_hash(content):
        digest = hashlib.sha256(content.encode("utf8")).digest()
        return "'sha256-" + base64.b64encode(digest).decode("ascii") + "'"

    # Inline scripts run immediately. Place them after the DOM in their original order.
    html = re.sub(tag, "", html)
    html = html.replace("style-src 'self'", "style-src " + source_hash(css))
    html = html.replace("script-src 'self'", "script-src " + " ".join(map(source_hash, scripts)))
    inline = "\n".join(f"<script>{script}</script>" for script in scripts)
    license_text = (ROOT / "LICENSE").read_text("utf8")
    html = html.replace("</body>", f"<!--\n{license_text}\n-->\n{inline}\n</body>")
    with zipfile.ZipFile(dist / f"{name}.zip", "w", zipfile.ZIP_DEFLATED) as archive:
        for file in (*files, "LICENSE", "CHANGELOG.md"):
            source = (site if file in files else ROOT) / file
            info = zipfile.ZipInfo(file)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, source.read_text("utf8").encode("utf8"), zipfile.ZIP_DEFLATED)
    (dist / f"{name}.html").write_bytes(html.encode("utf8"))
    checksums = []
    for suffix in ("html", "zip"):
        file = dist / f"{name}.{suffix}"
        checksums.append(f"{hashlib.sha256(file.read_bytes()).hexdigest()}  {file.name}\n")
    (dist / "SHA256SUMS.txt").write_bytes("".join(checksums).encode("ascii"))


def data_script(payload):
    # Markdown may contain literal HTML examples. Keep them out of the HTML parser
    # when the standalone build inlines this script, preserving their JS values.
    encoded = json.dumps(payload, ensure_ascii=False).replace("<", r"\u003c")
    return "const DB = " + encoded + ";\n"


def load_sources():
    skills, groups_en = load_catalog()
    validate_catalog(skills, groups_en)
    if len(skills) != 100:
        raise ValueError(f"Expected 100 skills, found {len(skills)}")
    read = lambda p: p.read_text(encoding="utf8")
    roles = {p.stem[7:]: read(p) for p in sorted((ROOT / "skills/undergrad-thesis/references").glob("thesis-*.md"))}
    templates = {p.name: read(p) for p in sorted((ROOT / "templates").glob("*.md"))}
    if len(roles) != 19 or len(templates) != 11:
        raise ValueError(f"Expected 19 roles and 11 templates, found {len(roles)} and {len(templates)}")
    return skills, roles, templates


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--refresh", action="store_true")
    parser.add_argument("--offline", action="store_true", help="Also create ZIP and standalone HTML in dist/")
    args = parser.parse_args()
    skills, roles, templates = load_sources()
    date = ""
    if args.refresh:
        with concurrent.futures.ThreadPoolExecutor(3) as pool:
            pairs = sorted({(s["repo"], s["url"].split("/blob/")[1].split("/")[0]) for s in skills})
            snapshots.update(zip(pairs, pool.map(snapshot, pairs)))
            for row, update in zip(skills, pool.map(check, skills)):
                row.update(update)
                print(row["id"], row["name"], row["status"], "license:", row["licenseStatus"])
                if row["licenseStatus"] == "review":
                    print(f"::warning::Skill {row['id']} license review required ({','.join(row['licenseChanges'])})")
        date = datetime.datetime.now(datetime.timezone.utc).date().isoformat()
        if os.getenv("GITHUB_STEP_SUMMARY"):
            with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf8") as report:
                print(f"## 技能核查 · {date} UTC · {len(skills)} 项", file=report)
                print("| 技能 | 定义 | 许可 |\n| --- | --- | --- |", file=report)
                for row in skills:
                    if row["status"] != "same" or row["licenseStatus"] != "same":
                        print(f"| [{row['id']} {row['title']}]({row.get('latest', row['url'])}) | {row['status']} | {row['licenseStatus']} |", file=report)
    output = ROOT / "site"
    output.mkdir(exist_ok=True)
    for file in WEB_FILES:
        shutil.copyfile(ROOT / "web" / file, output / file)
    payload = dict(skills=skills, roles=roles, templates=templates, checked=date)
    (output / "data.js").write_text(data_script(payload), encoding="utf8")
    if args.offline:
        package_offline(output, (*WEB_FILES, "data.js"))


if __name__ == "__main__":
    main()
