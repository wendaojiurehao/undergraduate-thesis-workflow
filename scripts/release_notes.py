"""Extract the changelog section for one exact release tag."""
import argparse
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def release_notes(changelog, version):
    if not re.fullmatch(r"v[0-9]+\.[0-9]+\.[0-9]+", version):
        raise ValueError(f"Invalid release tag: {version}")
    sections = re.split(r"(?m)(?=^##[ \t]+)", changelog)
    tag = re.compile(r"^##[ \t]+" + re.escape(version) + r"(?=\s|$)")
    matches = [section for section in sections if tag.match(section)]
    if len(matches) != 1:
        raise ValueError(f"Expected one section for {version}, found {len(matches)}")
    heading, _, body = matches[0].partition("\n")
    if not tag.sub("", heading).strip() or not body.strip():
        raise ValueError(f"Missing release summary or body for {version}")
    return matches[0].rstrip() + "\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("version")
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    try:
        notes = release_notes((ROOT / "CHANGELOG.md").read_text("utf8"), args.version)
    except ValueError as exc:
        parser.error(str(exc))
    args.output.write_text(notes, encoding="utf8", newline="\n")
