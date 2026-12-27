"""Exercise the guarded maintenance orchestrator in disposable git repositories."""
import contextlib
import json
import os
import subprocess
import sys
import tempfile
import textwrap
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import automation as auto

FAKE_OPENCODE = r'''
import json, os, sys
from pathlib import Path
args = sys.argv[1:]
agent = args[args.index("--agent") + 1]
control = json.loads(Path(os.environ["FAKE_CONTROL"]).read_text("utf8"))

def nth(kind, default):
    seq = control.get(kind) or [default]
    counter = Path(control["dir"]) / ("count-" + kind)
    index = int(counter.read_text()) if counter.exists() else 0
    counter.write_text(str(index + 1))
    return seq[min(index, len(seq) - 1)]

def write(name, text):
    path = Path(name)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf8")

if agent == "automation-auditor":
    print(nth("audit", "NO_FINDINGS"))
elif agent == "automation-maintainer":
    action = nth("maintain", "fixed")
    if action == "fixed":
        write("web/app.js", "fixed\n")
    elif action == "broken":
        write("web/app.js", "broken\n")
    elif action == "protected":
        write(".github/workflows/x.yml", "tampered\n")
    elif action == "secret":
        write("web/app.js", "token = 'ghp_" + "A" * 36 + "'\n")
    print("模型完成修改：" + action)
elif agent == "automation-reviewer":
    print(nth("review", "APPROVE"))
else:
    print("unknown agent")
'''


def run(cmd, cwd):
    cp = subprocess.run(cmd, cwd=cwd, text=True, capture_output=True, encoding="utf8")
    if cp.returncode:
        raise AssertionError(cp.stdout + cp.stderr)
    return cp


def make_repo(base, initial="old\n", strict=False):
    repo = base / "repo"
    repo.mkdir()
    probe = ("from pathlib import Path\nassert Path('web/app.js').read_text('utf8') == 'fixed\\n'\n"
             if strict else
             "from pathlib import Path\nassert Path('web/app.js').read_text('utf8') in {'old\\n', 'fixed\\n'}\n")
    files = {
        ".gitignore": ".automation-run/\n",
        "web/app.js": initial,
        "tests/probe.py": probe,
        ".github/workflows/x.yml": "name: original\n",
        "README.md": "fixture\n",
    }
    for name, content in files.items():
        path = repo / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf8")
    run(["git", "init", "-q", "-b", "main"], repo)
    run(["git", "config", "user.email", "test@example.invalid"], repo)
    run(["git", "config", "user.name", "Fixture"], repo)
    run(["git", "config", "core.autocrlf", "false"], repo)
    run(["git", "add", "."], repo)
    run(["git", "commit", "-q", "-m", "fixture"], repo)
    config = json.loads((ROOT / ".automation" / "config.json").read_text("utf8"))
    config.update(verify_command=[sys.executable, "tests/probe.py"], max_attempts=2, max_diff_lines=50)
    return repo, config


@contextlib.contextmanager
def fake_control(directory, **values):
    control_dir = Path(tempfile.mkdtemp(prefix="control-", dir=directory))
    script = control_dir / "fake_opencode.py"
    script.write_text(FAKE_OPENCODE, encoding="utf8")
    control = control_dir / "control.json"
    control.write_text(json.dumps({"dir": str(control_dir), **values}), encoding="utf8")
    old = os.environ.get("FAKE_CONTROL")
    os.environ["FAKE_CONTROL"] = str(control)
    try:
        yield [sys.executable, str(script)]
    finally:
        if old is None:
            os.environ.pop("FAKE_CONTROL", None)
        else:
            os.environ["FAKE_CONTROL"] = old


def output_dir(base, name):
    path = base / name
    path.mkdir(exist_ok=True)
    return path


with tempfile.TemporaryDirectory() as tmp:
    base = Path(tmp)
    repo, config = make_repo(base)

    # Patch guard: protected files, unknown paths, credentials, binary and line limits.
    (repo / "README.md").write_text("changed\n", encoding="utf8")
    meta = auto.validate_changes(repo, config)
    assert meta["files"] == ["README.md"] and meta["added"] == 1 and "changed" in meta["diff"]
    auto.reset_worktree(repo)
    (repo / "web" / "new.js").write_text("one\ntwo\n", encoding="utf8")
    meta = auto.validate_changes(repo, config)
    assert meta["files"] == ["web/new.js"] and meta["added"] == 2
    (repo / "web" / "new.js").unlink()
    for name, content, expected in (
        (".github/workflows/x.yml", "tampered\n", "受保护"),
        ("unknown.txt", "hello\n", "允许修改范围"),
        ("web/app.js", "x = '" + "ghp_" + "A" * 36 + "'\n", "凭据"),
        ("web/app.js", "\0binary", "二进制"),
    ):
        path = repo / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(content.encode("utf8"))
        try:
            auto.validate_changes(repo, config)
        except auto.AutomationError as exc:
            assert expected in str(exc), (name, str(exc))
        else:
            raise AssertionError("guard accepted " + name)
        auto.reset_worktree(repo)

    # Dirty local worktrees are refused so a local run never discards uncommitted work.
    (repo / "README.md").write_text("keep my uncommitted edit\n", encoding="utf8")
    with fake_control(base, audit=["NO_FINDINGS"]) as cmd:
        out = output_dir(base, "run-dirty")
        assert auto.do_audit(repo, config, "test/model", cmd, out) == 1
        result = json.loads((out / "result.json").read_text("utf8"))
        assert result["status"] == "failed" and "未提交" in result["error"]
        assert (repo / "README.md").read_text("utf8") == "keep my uncommitted edit\n"
        assert not (out / "audit.md").exists()
    auto.reset_worktree(repo)

    # Read-only audit with no findings makes no changes and needs no model fix.
    with fake_control(base, audit=["NO_FINDINGS"], maintain=["fixed"], review=["APPROVE"]) as cmd:
        out = output_dir(base, "run-audit")
        assert auto.do_auto(repo, config, "test/model", cmd, out) == 0
        result = json.loads((out / "result.json").read_text("utf8"))
        assert result["status"] == "no_findings" and result["attempts"] == 0
        assert auto.changed_files(repo) == []

    # A finding is fixed, passes checks and review, and is published as a PR branch.
    with fake_control(base, audit=["FINDING\nFix the wording", "FINDING\nFix the wording"],
                      maintain=["fixed"], review=["APPROVE"]) as cmd:
        out = output_dir(base, "run-ready")
        assert auto.do_fix(repo, config, "Fix the fixture", "Fixture repair", "test/model", cmd, out, issue=42) == 0
        result = json.loads((out / "result.json").read_text("utf8"))
        assert result["status"] == "ready" and result["attempts"] == 1 and result["issue"] == 42
        assert result["review"] == "APPROVE"
        assert result["files"] == ["web/app.js"] and (repo / "web" / "app.js").read_text("utf8") == "fixed\n"
        remote = base / "remote.git"
        run(["git", "init", "-q", "--bare", str(remote)], base)
        run(["git", "remote", "add", "origin", str(remote)], repo)
        gh = base / "fake_gh.py"
        gh.write_text(
            "import json, sys\nfrom pathlib import Path\n"
            "args=sys.argv[1:]\n"
            "if args[:2]==['pr','create']:\n"
            " body=Path(args[args.index('--body-file')+1]).read_text('utf8')\n"
            " assert 'Refs #42' in body and 'Fix the fixture' not in body\n"
            " print('https://github.com/example/repo/pull/7')\n"
            "elif args[:2]==['workflow','run']:\n"
            " assert args==['workflow','run','pages.yml','--ref','automation/run-1'], args\n"
            " path=Path(__file__).with_name('dispatch-args.json')\n"
            " path.write_text(json.dumps(args), encoding='utf8')\n"
            " print('dispatched')\n"
            "else:\n"
            " raise SystemExit('unexpected gh call: '+repr(args))\n", encoding="utf8")
        assert auto.publish(repo, config, out / "result.json", "run-1", gh_command=[sys.executable, str(gh)]) == 0
        result = json.loads((out / "result.json").read_text("utf8"))
        assert result["branch"] == "automation/run-1" and result["pr_url"].endswith("/pull/7")
        assert result["pr_number"] == 7 and result["head_sha"] == run(["git", "rev-parse", "HEAD"], repo).stdout.strip()
        assert auto.dispatch_checks(repo, config, out / "result.json", gh_command=[sys.executable, str(gh)]) == 0
        result = json.loads((out / "result.json").read_text("utf8"))
        assert result["dispatch_status"] == "dispatched"
        assert json.loads((base / "dispatch-args.json").read_text("utf8")) == [
            "workflow", "run", "pages.yml", "--ref", "automation/run-1"]
        branches = run(["git", "branch", "--list", "automation/run-1"], repo).stdout
        assert "automation/run-1" in branches
        assert run(["git", "ls-remote", "--heads", str(remote), "automation/run-1"], repo).stdout
        report_file = base / "report.md"
        auto.report(out / "result.json", report_file)
        assert "ready" in report_file.read_text("utf8") and "/pull/7" in report_file.read_text("utf8")

        # Auto-merge policy: wait for required checks, then squash-merge the exact commit.
        ready = result

        def merge_case(name, mutate=None, policy=None, view_mutate=None, views=None, merge_fail=False,
                       deploy_fail=False, expected_code=0):
            folder = output_dir(base, name)
            data = json.loads(json.dumps(ready))
            if mutate:
                mutate(data)
            path = folder / "result.json"
            path.write_text(json.dumps(data), encoding="utf8")
            cfg = json.loads(json.dumps(config))
            if policy is not None:
                cfg["auto_merge"].update(policy)
            if views is None:
                view = {"state": "OPEN", "headRefOid": data.get("head_sha"), "headRefName": data.get("branch"),
                        "baseRefName": "main", "isDraft": False, "mergeable": "MERGEABLE",
                        "mergeStateStatus": "CLEAN", "statusCheckRollup": [
                            {"name": n, "status": "COMPLETED", "conclusion": "SUCCESS"}
                            for n in cfg["auto_merge"]["required_checks"]]}
                if view_mutate:
                    view_mutate(view)
                views = [view]
            control_dir = Path(tempfile.mkdtemp(prefix="merge-", dir=base))
            script = control_dir / "fake_gh_merge.py"
            script.write_text(
                "import json, os, sys\nfrom pathlib import Path\n"
                "control=json.loads(Path(os.environ['MERGE_CONTROL']).read_text('utf8'))\n"
                "args=sys.argv[1:]; root=Path(control['dir'])\n"
                "if args[:2]==['pr','view']:\n"
                " counter=root/'view-count'; i=int(counter.read_text()) if counter.exists() else 0\n"
                " counter.write_text(str(i+1)); views=control['views']\n"
                " print(json.dumps(views[min(i,len(views)-1)]))\n"
                "elif args[:1]==['api']:\n"
                " assert args[1].startswith('repos/example/repo/commits/') and args[1].endswith('/check-runs?per_page=100'), args\n"
                " counter=root/'view-count'; i=max(0,int(counter.read_text())-1) if counter.exists() else 0\n"
                " view=control['views'][min(i,len(control['views'])-1)]\n"
                " runs=[{'id': j+1, 'name': x['name'], 'status': x.get('status'), 'conclusion': x.get('conclusion')}\n"
                "       for j, x in enumerate(view.get('statusCheckRollup', []))]\n"
                " print(json.dumps({'check_runs': runs}))\n"
                "elif args[:2]==['pr','merge']:\n"
                " (root/'merge-args.json').write_text(json.dumps(args), encoding='utf8')\n"
                " if control.get('merge_fail'):\n"
                "  print('branch protection rejected merge', file=sys.stderr); sys.exit(1)\n"
                " print('merged')\n"
                "elif args[:2]==['workflow','run']:\n"
                " (root/'deploy-args.json').write_text(json.dumps(args), encoding='utf8')\n"
                " if control.get('deploy_fail'):\n"
                "  print('deploy dispatch failed', file=sys.stderr); sys.exit(1)\n"
                " print('dispatched')\n"
                "else:\n"
                " print('unexpected gh call', args, file=sys.stderr); sys.exit(2)\n", encoding="utf8")
            control = control_dir / "control.json"
            control.write_text(json.dumps({"dir": str(control_dir), "views": views, "merge_fail": merge_fail,
                                           "deploy_fail": deploy_fail}), encoding="utf8")
            old = os.environ.get("MERGE_CONTROL")
            os.environ["MERGE_CONTROL"] = str(control)
            sleeps = []
            try:
                code = auto.merge_if_safe(repo, cfg, path, gh_command=[sys.executable, str(script)],
                                          sleep=sleeps.append, monotonic=lambda: 0.0, repo_slug="example/repo")
            finally:
                if old is None:
                    os.environ.pop("MERGE_CONTROL", None)
                else:
                    os.environ["MERGE_CONTROL"] = old
            assert code == expected_code, (name, code, expected_code)
            return json.loads(path.read_text("utf8")), control_dir, sleeps

        merged, control_dir, sleeps = merge_case("merge-ok")
        assert merged["merge_status"] == "merged" and sleeps == []
        assert merged["deploy_dispatch"] == "dispatched"
        merge_args = json.loads((control_dir / "merge-args.json").read_text("utf8"))
        assert merge_args == ["pr", "merge", "7", "--squash", "--delete-branch",
                              "--match-head-commit", ready["head_sha"]]
        assert json.loads((control_dir / "deploy-args.json").read_text("utf8")) == [
            "workflow", "run", "pages.yml", "--ref", "main"]

        merged, control_dir, _ = merge_case("merge-unstable", view_mutate=lambda v: v.update(mergeStateStatus="UNSTABLE"))
        assert merged["merge_status"] == "merged" and (control_dir / "merge-args.json").exists()

        # Pending checks are polled until they pass.
        pending = {"state": "OPEN", "headRefOid": ready["head_sha"], "headRefName": ready["branch"],
                   "baseRefName": "main", "isDraft": False, "mergeable": "MERGEABLE",
                   "mergeStateStatus": "BLOCKED", "statusCheckRollup": [
                       {"name": n, "status": "IN_PROGRESS" if n == "browser" else "COMPLETED",
                        "conclusion": "" if n == "browser" else "SUCCESS"}
                       for n in config["auto_merge"]["required_checks"]]}
        passed = json.loads(json.dumps(pending))
        passed["mergeStateStatus"] = "CLEAN"
        for item in passed["statusCheckRollup"]:
            item.update(status="COMPLETED", conclusion="SUCCESS")
        merged, control_dir, sleeps = merge_case("merge-poll", views=[pending, passed])
        assert merged["merge_status"] == "merged" and len(sleeps) == 1
        assert (control_dir / "merge-args.json").exists()

        # Policy refusals never call gh pr merge.
        for name, kwargs, expected in (
            ("merge-disabled", {"policy": {"enabled": False}}, "skipped"),
            ("merge-large", {"mutate": lambda r: r.update(added=500)}, "skipped"),
            ("merge-no-review", {"mutate": lambda r: r.pop("review", None)}, "skipped"),
            ("merge-head", {"view_mutate": lambda v: v.update(headRefOid="different")}, "skipped"),
            ("merge-draft", {"view_mutate": lambda v: v.update(isDraft=True)}, "skipped"),
            ("merge-failed-check", {"view_mutate": lambda v: v["statusCheckRollup"][0].update(conclusion="FAILURE")},
             "blocked"),
            ("merge-protected", {"view_mutate": lambda v: v.update(mergeStateStatus="BLOCKED")}, "blocked"),
        ):
            checked, control_dir, _ = merge_case(name, **kwargs)
            assert checked["merge_status"] == expected, (name, checked.get("merge_reason"))
            assert not (control_dir / "merge-args.json").exists(), name
        failed, control_dir, _ = merge_case("merge-error", merge_fail=True)
        assert failed["merge_status"] == "failed" and "合并命令失败" in failed["merge_reason"]
        assert not (control_dir / "deploy-args.json").exists()
        deploy_failed, control_dir, _ = merge_case("merge-deploy-error", deploy_fail=True, expected_code=1)
        assert deploy_failed["merge_status"] == "merged" and deploy_failed["deploy_dispatch"] == "failed"
        assert "deploy dispatch failed" in deploy_failed["deploy_reason"]

    # A second publish attempt on a no-findings result does nothing.
    assert auto.publish(repo, config, output_dir(base, "run-audit") / "result.json", "run-2",
                        gh_command=[sys.executable, str(base / "fake_gh.py")]) == 0
    assert auto.dispatch_checks(repo, config, output_dir(base, "run-audit") / "result.json",
                                gh_command=[sys.executable, str(base / "fake_gh.py")]) == 0

    # Failed tests trigger a clean retry; the second patch passes.
    run(["git", "checkout", "-q", "main"], repo)
    auto.reset_worktree(repo)
    with fake_control(base, audit=["FINDING\nRetry", "FINDING\nRetry"],
                      maintain=["broken", "fixed"], review=["APPROVE"]) as cmd:
        out = output_dir(base, "run-retry")
        assert auto.do_fix(repo, config, "Retry fixture", "Retry repair", "test/model", cmd, out) == 0
        result = json.loads((out / "result.json").read_text("utf8"))
        assert result["status"] == "ready" and result["attempts"] == 2
        assert (out / "attempt-1-feedback.md").exists() and (out / "attempt-2-checks.txt").exists()
        assert (repo / "web" / "app.js").read_text("utf8") == "fixed\n"

    # Reviewer feedback also causes a retry; exhausted attempts leave a clean tree.
    auto.reset_worktree(repo)
    with fake_control(base, maintain=["fixed"], review=["REQUEST_CHANGES\nNeeds a smaller patch", "APPROVE"]) as cmd:
        out = output_dir(base, "run-review")
        assert auto.do_fix(repo, config, "Review fixture", "Review repair", "test/model", cmd, out) == 0
        result = json.loads((out / "result.json").read_text("utf8"))
        assert result["status"] == "ready" and result["attempts"] == 2
    auto.reset_worktree(repo)
    with fake_control(base, maintain=["protected", "protected"], review=["APPROVE"]) as cmd:
        out = output_dir(base, "run-protected")
        assert auto.do_fix(repo, config, "Protected edit", "Should fail", "test/model", cmd, out) == 1
        result = json.loads((out / "result.json").read_text("utf8"))
        assert result["status"] == "failed" and result["attempts"] == 2
        assert "受保护" in result["error"] and auto.changed_files(repo) == []
    with fake_control(base, maintain=["fixed"], review=["REQUEST_CHANGES\nNo"]) as cmd:
        out = output_dir(base, "run-fail")
        assert auto.do_fix(repo, config, "Fail", "Should fail", "test/model", cmd, out) == 1
        result = json.loads((out / "result.json").read_text("utf8"))
        assert result["status"] == "failed" and auto.changed_files(repo) == []
        skip = output_dir(base, "empty")
        report = base / "empty-report.md"
        auto.report(skip / "result.json", report, "未配置密钥")
        assert "未配置密钥" in report.read_text("utf8")

    # Read-only audit report mode.
    with fake_control(base, audit=["FINDING\nCandidate defect\nDetails"]) as cmd:
        out = output_dir(base, "run-audit-finding")
        assert auto.do_audit(repo, config, "test/model", cmd, out) == 0
        result = json.loads((out / "result.json").read_text("utf8"))
        assert result["status"] == "audit_finding" and "Candidate defect" in result["summary"]
        assert auto.changed_files(repo) == []
    with fake_control(base, audit=["unexpected format"]) as cmd:
        out = output_dir(base, "run-audit-bad")
        assert auto.do_audit(repo, config, "test/model", cmd, out) == 1
        assert json.loads((out / "result.json").read_text("utf8"))["status"] == "failed"

    # Baseline red main skips audit and asks the maintainer to fix the failing checks.
    red_base = base / "red"
    red_base.mkdir()
    red_repo, red_config = make_repo(red_base, initial="broken\n", strict=True)
    with fake_control(base, audit=["NO_FINDINGS"], maintain=["fixed"], review=["APPROVE"]) as cmd:
        out = output_dir(base, "run-baseline-red")
        assert auto.do_auto(red_repo, red_config, "test/model", cmd, out) == 0
        result = json.loads((out / "result.json").read_text("utf8"))
        assert result["status"] == "ready" and result["mode"] == "auto"
        assert (out / "baseline-checks.txt").exists() and not (out / "audit.md").exists()

    # Issue intake requires open state and the configured label; body is bounded.
    issue = base / "issue.json"
    issue.write_text(json.dumps({"number": 5, "title": "  Issue title  ", "body": "x" * 20000, "state": "OPEN",
                                 "labels": [{"name": "automation"}]}), encoding="utf8")
    prepared = output_dir(base, "run-issue")
    auto.prepare_issue(issue, prepared, "automation")
    task = (prepared / "task.md").read_text("utf8")
    assert "#5" in task and "x" * 11900 in task and "已截断" in task
    assert (prepared / "title.txt").read_text("utf8") == "Issue title"
    for patch in ({"state": "CLOSED"}, {"labels": [{"name": "question"}]}, {"body": ""}):
        data = json.loads(issue.read_text("utf8"))
        data.update(patch)
        issue.write_text(json.dumps(data), encoding="utf8")
        try:
            auto.prepare_issue(issue, prepared, "automation")
        except auto.AutomationError:
            pass
        else:
            raise AssertionError("invalid issue accepted: %r" % patch)

print("Automation guards, audit, retry, review, reporting and PR publishing passed.")
