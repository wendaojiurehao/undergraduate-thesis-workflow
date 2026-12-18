"""Copy blank research templates to a new local directory."""

from pathlib import Path
from shutil import copyfile


def main():
    root = Path(__file__).resolve().parent
    target = root / "work"
    sources = sorted((root / "templates").glob("*.md"))
    if not sources:
        raise SystemExit("未找到模板，请检查 templates 目录。")
    try:
        target.mkdir()
    except FileExistsError:
        raise SystemExit("work 已存在，未改动任何文件。")
    for source in sources:
        copyfile(source, target / source.name)
    print(f"已复制 {len(sources)} 份模板，请从 work/进度.md 开始。")


if __name__ == "__main__":
    main()
