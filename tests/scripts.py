"""Exercise init.py and setup_agents.py against temporary directories."""
import importlib.util
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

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
    try:
        init.main()
    except SystemExit:
        pass
    else:
        raise AssertionError("init.py must stop when work/ already exists")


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

print("init.py and setup_agents.py behavior passed.")
