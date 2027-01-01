"""Exercise init.py and setup_agents.py against temporary directories."""
import importlib.util
import io
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]


def load(name):
    spec = importlib.util.spec_from_file_location(name, ROOT / f"{name}.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


# init.py copies the blank templates once and refuses to overwrite work/.
with tempfile.TemporaryDirectory() as tmp:
    fake = Path(tmp)
    shutil.copytree(ROOT / "templates", fake / "templates")
    init = load("init")
    init.__file__ = str(fake / "init.py")
    init.main()
    copied = sorted(p.name for p in (fake / "work").glob("*.md"))
    assert copied == sorted(p.name for p in (ROOT / "templates").glob("*.md"))
    assert len(copied) == 11
    for p in (ROOT / "templates").glob("*.md"):
        assert (fake / "work" / p.name).read_bytes() == p.read_bytes()
    sentinel = fake / "work" / "进度.md"
    sentinel.write_text("keep my edits\n", encoding="utf-8")
    try:
        init.main()
    except SystemExit:
        pass
    else:
        raise AssertionError("init.py must stop when work/ already exists")
    assert sentinel.read_text(encoding="utf-8") == "keep my edits\n"

# A failed copy must roll back the files and work/ it created.
with tempfile.TemporaryDirectory() as tmp:
    fake = Path(tmp)
    shutil.copytree(ROOT / "templates", fake / "templates")
    init = load("init")
    init.__file__ = str(fake / "init.py")
    real_copy = init.copyfileobj
    calls = []

    def failing_copy(source, target):
        calls.append(source.name)
        if len(calls) == 2:
            raise OSError("simulated copy failure")
        real_copy(source, target)

    init.copyfileobj = failing_copy
    try:
        init.main()
    except SystemExit as exc:
        assert "撤销" in str(exc)
    else:
        raise AssertionError("init.py must stop when copying a template fails")
    assert len(calls) == 2 and not (fake / "work").exists()

# Invalid template entries and an existing work file are rejected before writing.
with tempfile.TemporaryDirectory() as tmp:
    fake = Path(tmp)
    shutil.copytree(ROOT / "templates", fake / "templates")
    (fake / "templates" / "zz-not-a-file.md").mkdir()
    init = load("init")
    init.__file__ = str(fake / "init.py")
    try:
        init.main()
    except SystemExit as exc:
        assert "不是文件" in str(exc)
    else:
        raise AssertionError("init.py must reject non-file template entries")
    assert not (fake / "work").exists()

with tempfile.TemporaryDirectory() as tmp:
    fake = Path(tmp)
    shutil.copytree(ROOT / "templates", fake / "templates")
    (fake / "work").write_text("existing file\n", encoding="utf-8")
    init = load("init")
    init.__file__ = str(fake / "init.py")
    try:
        init.main()
    except SystemExit:
        pass
    else:
        raise AssertionError("init.py must stop when work is an existing file")
    assert (fake / "work").read_text(encoding="utf-8") == "existing file\n"


def run_agents(*args, cwd=None):
    # Windows pipes default to the ANSI code page on Python < 3.15; force UTF-8 for Chinese output.
    env = {**os.environ, "PYTHONUTF8": "1", "PYTHONIOENCODING": "utf-8"}
    return subprocess.run(
        [sys.executable, str(ROOT / "setup_agents.py"), *args],
        cwd=cwd, capture_output=True, text=True, encoding="utf-8", env=env,
    )


with tempfile.TemporaryDirectory() as tmp:
    project = Path(tmp) / "paper"
    project.mkdir()

    preview = run_agents("claude", "--project", str(project))
    assert preview.returncode == 0 and not (project / ".claude").exists()

    applied = run_agents("claude", "--project", str(project), "--apply")
    assert applied.returncode == 0
    assert len(list((project / ".claude" / "agents").glob("thesis-*.md"))) == 19

    again = run_agents("claude", "--project", str(project), "--apply")
    assert again.returncode == 0 and "新增 0 个文件" in again.stdout

    subset = run_agents("claude", "--project", str(project), "--role", "citation", "--apply")
    assert subset.returncode == 0  # the existing identical file is accepted

    fresh = Path(tmp) / "subset"
    fresh.mkdir()
    subset = run_agents("claude", "--project", str(fresh), "--role", "citation", "--role", "data", "--apply")
    assert subset.returncode == 0
    assert sorted(p.name for p in (fresh / ".claude" / "agents").glob("thesis-*.md")) == [
        "thesis-citation.md", "thesis-data.md",
    ]
    edited = fresh / ".claude" / "agents" / "thesis-citation.md"
    edited.write_text("custom edits\n", encoding="utf-8")
    conflict = run_agents("claude", "--project", str(fresh), "--role", "citation", "--apply")
    assert conflict.returncode != 0 and edited.read_text(encoding="utf-8") == "custom edits\n"

    codex = Path(tmp) / "codex"
    codex.mkdir()
    result = run_agents("codex", "--project", str(codex), "--apply")
    assert result.returncode == 0
    assert (codex / ".agents" / "skills" / "undergrad-thesis" / "SKILL.md").is_file()
    assert len(list((codex / ".agents" / "skills" / "undergrad-thesis" / "references").glob("thesis-*.md"))) == 19
    assert run_agents("codex", "--project", str(codex), "--role", "lead").returncode != 0

    opencode = Path(tmp) / "opencode"
    opencode.mkdir()
    result = run_agents("opencode", "--project", str(opencode), "--role", "method", "--apply")
    assert result.returncode == 0
    text = (opencode / ".opencode" / "agents" / "thesis-method.md").read_text(encoding="utf-8")
    assert "mode: subagent" in text and '"*": deny' in text

    bad = run_agents("claude", "--project", str(Path(tmp) / "missing"))
    assert bad.returncode != 0

    # A file where a destination directory is needed is rejected before any write.
    blocked = Path(tmp) / "blocked"
    blocked.mkdir()
    (blocked / ".claude").write_text("keep\n", encoding="utf-8")
    preview = run_agents("claude", "--project", str(blocked), "--role", "citation")
    assert preview.returncode != 0 and "Traceback" not in preview.stderr
    attempt = run_agents("claude", "--project", str(blocked), "--role", "citation", "--apply")
    assert attempt.returncode != 0 and "Traceback" not in attempt.stderr
    assert (blocked / ".claude").read_text(encoding="utf-8") == "keep\n"

    # A conflict in one role must stop before writing other requested roles.
    conflict_project = Path(tmp) / "conflict-project"
    (conflict_project / ".claude" / "agents").mkdir(parents=True)
    custom = conflict_project / ".claude" / "agents" / "thesis-citation.md"
    custom.write_text("custom\n", encoding="utf-8")
    conflict = run_agents(
        "claude", "--project", str(conflict_project),
        "--role", "citation", "--role", "data", "--apply",
    )
    assert conflict.returncode != 0
    assert custom.read_text(encoding="utf-8") == "custom\n"
    assert not (conflict_project / ".claude" / "agents" / "thesis-data.md").exists()

    # Repeated --role values are planned once.
    duplicate = Path(tmp) / "duplicate"
    duplicate.mkdir()
    result = run_agents(
        "claude", "--project", str(duplicate),
        "--role", "citation", "--role", "citation", "--apply",
    )
    assert result.returncode == 0
    assert result.stdout.count("准备新增") == 1
    assert len(list((duplicate / ".claude" / "agents").glob("thesis-*.md"))) == 1

for client in ("claude", "codex", "opencode"):
    with tempfile.TemporaryDirectory() as tmp:
        agents = load("setup_agents")
        root = Path(tmp)
        if client == "opencode":
            (root / ".opencode").mkdir()
        before = set(root.rglob("*"))
        original_open = Path.open

        def failed_write(path, mode="r", *args, **kwargs):
            if mode == "xb" and path.name == "thesis-data.md":
                raise OSError("disk full")
            return original_open(path, mode, *args, **kwargs)

        args = ["setup_agents.py", client, "--project", tmp, "--apply"]
        with patch.object(sys, "argv", args), patch.object(Path, "open", failed_write), \
                patch.object(sys, "stderr", io.StringIO()), patch.object(sys, "stdout", io.StringIO()):
            try:
                agents.main()
            except SystemExit as exc:
                assert exc.code == 2 and "disk full" in sys.stderr.getvalue()
            else:
                raise AssertionError("Expected a failed installation")
        assert set(root.rglob("*")) == before

# Simulate a file appearing after preview but before the second exclusive write.
with tempfile.TemporaryDirectory() as tmp:
    agents = load("setup_agents")
    folder = Path(tmp) / ".claude" / "agents"
    original_open = Path.open

    def competing_open(path, mode="r", *args, **kwargs):
        if mode == "xb" and path.name == "thesis-data.md":
            assert (folder / "thesis-citation.md").is_file()
            path.write_bytes(b"keep")
        return original_open(path, mode, *args, **kwargs)

    args = ["setup_agents.py", "claude", "--project", tmp, "--role", "citation", "--role", "data", "--apply"]
    with patch.object(sys, "argv", args), patch.object(Path, "open", competing_open), \
            patch.object(sys, "stderr", io.StringIO()), patch.object(sys, "stdout", io.StringIO()):
        try:
            agents.main()
        except SystemExit as exc:
            assert exc.code == 2 and "未能清理" in sys.stderr.getvalue()
        else:
            raise AssertionError("setup_agents.py must stop if the second write fails")
    assert not (folder / "thesis-citation.md").exists()
    assert (folder / "thesis-data.md").read_bytes() == b"keep"

print("init.py and setup_agents.py behavior passed.")
