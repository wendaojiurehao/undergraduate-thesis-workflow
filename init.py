"""Copy blank research templates to a new local directory."""

from pathlib import Path
from shutil import copyfileobj
import sys


def main():
    root = Path(__file__).resolve().parent
    target = root / "work"
    sources = sorted((root / "templates").glob("*.md"))
    if not sources:
        raise SystemExit("未找到模板，请检查 templates 目录。")
    if not all(source.is_file() for source in sources):
        raise SystemExit("templates 中存在不是文件的 .md 条目，未改动任何文件。")
    try:
        target.mkdir()
    except FileExistsError:
        raise SystemExit("work 已存在，未改动任何文件。")
    except OSError as exc:
        raise SystemExit(f"无法创建 work 目录，未改动任何文件：{exc}") from exc
    created = []

    def rollback():
        for path in created:
            try:
                path.unlink()
            except OSError as exc:
                print(f"未能清理 {path}：{exc}", file=sys.stderr)
        try:
            target.rmdir()
        except OSError as exc:
            print(f"未能清理 {target}：{exc}", file=sys.stderr)

    try:
        for source in sources:
            dest = target / source.name
            with source.open("rb") as src, dest.open("xb") as out:
                created.append(dest)
                copyfileobj(src, out)
    except OSError as exc:
        rollback()
        raise SystemExit(f"复制模板失败，已尝试撤销本次写入：{exc}") from exc
    except BaseException:
        rollback()
        raise
    print(f"已复制 {len(sources)} 份模板，请从 work/进度.md 开始。")


if __name__ == "__main__":
    main()
