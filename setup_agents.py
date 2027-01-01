"""Copy the bundled thesis skill or selected read-only roles into one project."""

import argparse
from pathlib import Path

SOURCE = Path(__file__).resolve().parent / "skills" / "undergrad-thesis"
ROLES = {p.stem[7:]: p for p in sorted((SOURCE / "references").glob("thesis-*.md"))}


def blocked_parent(root, dest):
    parent = dest.parent
    while parent != root:
        if parent.is_symlink() or (parent.exists() and not parent.is_dir()):
            return True
        parent = parent.parent
    return False


def plan(client, roles):
    if client == "codex":
        for src in [SOURCE / "SKILL.md", *ROLES.values()]:
            yield Path(".agents/skills/undergrad-thesis") / src.relative_to(SOURCE), src.read_bytes()
        return
    for role in dict.fromkeys(roles or ROLES):
        src = ROLES[role]
        data = src.read_bytes()
        if client == "opencode":
            text = data.decode("utf-8").replace("\r\n", "\n")
            _, header, body = text.split("---\n", 2)
            description = next(line for line in header.splitlines() if line.startswith("description:"))
            data = (
                f"---\n{description}\nmode: subagent\npermission:\n"
                '  "*": deny\n  read: allow\n---\n' + body
            ).encode("utf-8")
        yield Path(f".{client}/agents") / src.name, data


def main():
    parser = argparse.ArgumentParser(description="只在指定项目内复制本仓库的论文辅导配置，不下载依赖。")
    parser.add_argument("client", choices=["codex", "claude", "opencode"])
    parser.add_argument("--project", required=True, type=Path, help="已存在的目标项目目录")
    parser.add_argument("--role", action="append", choices=sorted(ROLES), help="可重复指定，默认全部")
    parser.add_argument("--apply", action="store_true", help="写入文件，省略则只预览")
    args = parser.parse_args()
    root = args.project.resolve()
    if not root.is_dir() or not ROLES or (args.client == "codex" and not (SOURCE / "SKILL.md").is_file()):
        parser.error("请检查目标目录及本仓库的角色或技能文件。")
    if args.client == "codex" and args.role:
        parser.error("Codex 使用完整技能包，请省略 --role。")
    pending = {}
    for relative, data in plan(args.client, args.role):
        dest = root / relative
        if dest.resolve() != dest or dest.is_symlink() or blocked_parent(root, dest):
            parser.error(f"跳过链接、重定向或非目录父路径，未写入：{dest}")
        if dest.exists():
            if not dest.is_file():
                parser.error(f"目标已存在且不是文件，未写入：{dest}")
            try:
                existing = dest.read_bytes()
            except OSError as exc:
                parser.error(f"无法读取已有目标，未写入：{dest} ({exc})")
            if existing != data:
                parser.error(f"目标已存在且不同，未写入：{dest}")
            print("已有相同文件", dest)
        else:
            pending[dest] = data
            print("准备新增", dest)
    if not args.apply:
        print("仅预览。确认后加 --apply 写入。")
        return
    written = []
    created_dirs = []
    try:
        for dest, data in pending.items():
            parent = root
            for part in dest.parent.relative_to(root).parts:
                parent /= part
                if parent.is_symlink() or parent.resolve() != parent:
                    raise OSError(f"父路径已重定向：{parent}")
                if not parent.is_dir():
                    parent.mkdir()
                    created_dirs.append(parent)
            with dest.open("xb") as stream:
                written.append(dest)
                stream.write(data)
    except (OSError, KeyboardInterrupt) as exc:
        leftovers = []
        for path in reversed(written):
            try:
                path.unlink(missing_ok=True)
            except OSError:
                leftovers.append(str(path))
        for folder in reversed(created_dirs):
            try:
                folder.rmdir()  # Never remove files created by another process.
            except FileNotFoundError:
                pass
            except OSError:
                leftovers.append(str(folder))
        if leftovers:
            parser.error(f"写入失败 ({exc})，未能清理：{', '.join(leftovers)}")
        if isinstance(exc, KeyboardInterrupt):
            raise
        parser.error(f"写入失败，已撤销本次新增：{dest} ({exc})")
    print(f"新增 {len(pending)} 个文件。")


if __name__ == "__main__":
    main()
