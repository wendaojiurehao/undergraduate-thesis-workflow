"""Build a standalone static site. Optional update checks use public GitHub metadata."""
import argparse
import base64
import concurrent.futures
import datetime
import json
import os
import re
import shutil
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent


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


def check(skill):
    repo = skill["repo"]
    rev, path = skill["url"].split("/blob/")[1].split("/", 1)
    snap = snapshots[repo, rev]
    if not snap:
        return {"status": "unknown"}
    head, original, latest = snap
    if path not in original or path not in latest:
        return {"status": "missing"}
    if original[path] == latest[path]:
        return {"status": "same"}
    try:
        file = github(repo + "/contents/" + quote(path) + "?ref=" + head)
        text = base64.b64decode(file["content"]).decode("utf8")
        names = [line[5:].strip().strip(chr(34) + chr(39)) for line in text.splitlines() if line.startswith("name:")]
        if not names or names[0] != skill["name"]:
            return {"status": "changed"}
        return {"status": "update", "latest": skill["url"].replace("/blob/" + rev + "/", "/blob/" + head + "/")}
    except Exception:
        return {"status": "unknown"}


snapshots = {}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--refresh", action="store_true")
    args = parser.parse_args()
    text = (ROOT / "skills.html").read_text(encoding="utf8")
    skills = json.loads(text.split('id="catalog" type="application/json">')[1].split("</script>")[0])
    assert sorted(int(s["id"]) for s in skills) == list(range(1, len(skills)+1))
    assert len(set(s["url"] for s in skills)) == len(skills) == 62
    assert all(re.fullmatch(r"https://github.com/[\w.-]+/[\w.-]+/blob/[a-f0-9]{40}/[\w./-]+", s["url"]) for s in skills)
    read = lambda p: p.read_text(encoding="utf8")
    roles = {p.stem[7:]: read(p) for p in sorted((ROOT / "skills/undergrad-thesis/references").glob("thesis-*.md"))}
    templates = {p.name: read(p) for p in sorted((ROOT / "templates").glob("*.md"))}
    assert len(roles) == 19 and len(templates) == 11
    date = ""
    if args.refresh:
        with concurrent.futures.ThreadPoolExecutor(3) as pool:
            pairs = sorted({(s["repo"], s["url"].split("/blob/")[1].split("/")[0]) for s in skills})
            snapshots.update(zip(pairs, pool.map(snapshot, pairs)))
            for row, update in zip(skills, pool.map(check, skills)):
                row.update(update)
                print(row["id"], row["name"], row["status"])
        date = datetime.datetime.now(datetime.timezone.utc).date().isoformat()
    output = ROOT / "site"
    output.mkdir(exist_ok=True)
    for file in ("index.html", "style.css", "app.js", "content.js", "workspace.js", "guidance.js", "zip.js", "campus.svg"):
        shutil.copyfile(ROOT / "web" / file, output / file)
    payload = dict(skills=skills, roles=roles, templates=templates, checked=date)
    (output / "data.js").write_text("const DB = " + json.dumps(payload, ensure_ascii=False) + ";\n", encoding="utf8")


if __name__ == "__main__":
    main()
