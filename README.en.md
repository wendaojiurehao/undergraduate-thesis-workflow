<p align="center">
  <a href="https://wendaojiurehao.github.io/undergraduate-thesis-workflow/"><img src="assets/cover.svg" width="100%" alt="Thesis Desk — an offline-first workspace for undergraduate theses, from topic selection to defense"></a>
</p>

<p align="center">
  <a href="https://wendaojiurehao.github.io/undergraduate-thesis-workflow/"><strong>Open the workspace ↗</strong></a>　·　<a href="README.md">中文说明</a>　·　<a href="CONTRIBUTING.md">Contributing</a>　·　<a href="LICENSE">MIT License</a>
</p>

# Thesis Desk

Thesis Desk is a static, offline-first workspace for Chinese undergraduate thesis projects. It helps students pick a topic, find and compare public AI skills, assign role prompts to coding agents, download thesis templates, track progress, rehearse a defense, and keep every record in their own browser. The interface supports Chinese and English; the standalone `skills.html` selector, original templates and handbooks are written in Chinese.

- **No account and no backend.** Records live in `localStorage`; the site never calls a model or sends data to a server.
- **Zero runtime dependencies.** The workspace is plain HTML, CSS and JavaScript, and runs from GitHub Pages or a single offline HTML file.
- **Reproducible catalog.** The 100 curated skills point to pinned GitHub commits with license metadata and weekly upstream checks.
- **Ready-to-use materials.** 19 role prompts for Codex, Claude Code and OpenCode; 11 thesis templates; 20 stage-based prompts; reverse scheduling, advisor feedback, defense timer and review checklists.

![Thesis Desk workspace overview](assets/screenshots/desktop/home.png)

## Quick start

Open the hosted workspace: <https://wendaojiurehao.github.io/undergraduate-thesis-workflow/>

Expand **New here?** and choose **Open sample thesis**. Try checking off a task for a fictional study room booking system, then choose **Return to my thesis**. The sample keeps its own progress and is included in full backups.

In the [Tracker](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#plan), enter a defense date or individual deadlines to see a ten-stage Gantt chart. Bars show estimated intervals between deadlines. Check off stages to update overdue counts. The Tracker exports the schedule as `plan.md`. The project ZIP includes it as `PLAN.md`.

In [Project kit](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#project), download an editable Word document (`.docx`) for the current thesis plan, proposal outline, supervisor feedback or defense outline. Files are generated locally. Save forms first, and keep feedback private. Use JSON for backup and recovery.

Or use it offline: download the latest release from [Releases](https://github.com/wendaojiurehao/undergraduate-thesis-workflow/releases/latest) and open `Thesis-Desk-vX.Y.Z.html` directly, or extract the ZIP and open `index.html`. Offline builds work without a network; opening third-party skill links still needs one.

Both offline packages support the Gantt chart and Word exports starting with v1.5.0. Before upgrading, save open forms, add draft tasks and export a JSON backup of all theses. Export any snapshots you want to keep separately. If your browser treats the new file as a separate workspace, import the backup and verify your records before removing the old copy.

To build from source you need **Python 3.10+** and **Node.js 22.20.0+**:

```bash
python build_site.py           # build site/ from web/ and skills.html
python scripts/check.py        # build + links, licenses, metadata, scripts and unit tests
python scripts/check.py --browser   # also run the full Edge/Chrome browser suite
python build_site.py --offline # also write the single-file HTML and ZIP into dist/
```

`npm run check` and `npm run check:browser` wrap the same commands. On Firefox and Safari there is an additional Selenium smoke pass; see [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## What is in the repository

| Path | Purpose |
| --- | --- |
| `web/` | Workspace source: UI, local state, review checklists, bilingual strings |
| `skills.html` | Standalone skill filter and the single source for skill metadata |
| `docs/` | Handbooks, [skill guide](docs/github-resources.md), [usage walkthrough](docs/guide.md) and project navigation in [docs/README.md](docs/README.md) |
| `templates/` | 11 blank thesis templates (Chinese) |
| `skills/undergrad-thesis/` | Local skill and 19 role prompts |
| `examples/` | Fictional practice cases (campus, software design, quantitative) |
| `tests/`, `scripts/` | Link, license, catalog, metadata, script, unit and browser checks |

## Privacy and data

All settings, progress, feedback and reflection records stay in the current browser, grouped by thesis project. Export a JSON backup before switching devices or clearing site data. Exported JSON and Markdown are plain text; do not commit real manuscripts, interview transcripts, personal data, paid datasets or credentials. See [SECURITY.md](SECURITY.md) for the full checklist.

## Contributing

Chinese and English contributions are welcome. Skill recommendations need a public, commit-pinned definition, a checked license and a reproducible use case with synthetic material. Run `python scripts/check.py` before opening a pull request. Release steps, catalog sync (`python scripts/sync_catalog.py`) and test details are in [CONTRIBUTING.md](CONTRIBUTING.md); planned work is in [ROADMAP.md](ROADMAP.md) and changes are in [CHANGELOG.md](CHANGELOG.md).

Most handbooks and the full walkthrough are currently Chinese-only. English summaries and translations of [docs/README.md](docs/README.md) are welcome.

## License

[MIT](LICENSE) for this repository's own code and documents. Third-party skills remain under their own licenses; the workspace links to them and lists the verified license and declaration for each entry.
