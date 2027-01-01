# 如何贡献

欢迎[推荐一种技能](https://github.com/wendaojiurehao/undergraduate-thesis-workflow/issues/new?template=skill.yml)、[报告问题](https://github.com/wendaojiurehao/undergraduate-thesis-workflow/issues)或提交拉取请求。可用中文或英文。参与即表示同意[行为准则](CODE_OF_CONDUCT.md)。不要上传真实论文、访谈、密钥和未公开数据。

## 收录标准

1. 技能定义能公开访问，链接固定至提交版本，写清项目作者、用途和适用的本科阶段。
2. 核对原始许可与独立文件限制，非商业条款明确标注。只链接第三方内容，不把第三方材料重新授权。
3. 给出用虚构材料就能复查的任务、预期产出、所需工具和是否联网或收费。说明同类技能之间的差别。
4. 不收录伪造实验、虚构引用、代交论文或规避学术审查的工具。

## 维护流程

运行 `python build_site.py --offline` 可在 `dist/` 生成与网站同源的 ZIP 和单文件 HTML。版本号取自 `web/app.js` 的版本标识。同时生成 SHA256SUMS.txt。发布前更新 `docs/guide.md` 中的版本下载链接和版本日志。浏览器测试会在加载本地文件前模拟断网。

- 修改技能时更新 `skills.html` 内的目录数据（含 `titleEN`、`noteEN`），再运行 `python scripts/sync_catalog.py` 生成 `docs/github-resources.md` 的目录表。已有编号用于推荐规则，保留原编号。更新英文说明、数量校验和文档数字。
- 新角色采用只读配置，在 `web/guidance.js` 提供完整英文指令，补齐技能入口、网页角色名及说明、使用指南和测试。
- 修改 `templates/开题提纲.md` 时，同步核对 `web/word-content.js` 中八个问题的英文译文与顺序。Word 导出读取模板中的中文原文。用虚构题目验证四份 `.docx` 能打开、编辑和另存，请勿提交测试文档。
- 使用 Node.js 22.20.0+ 和 Python 3.10+，运行 `python scripts/check.py`（或 `npm run check`）即可执行构建、链接、许可与技能目录校验、版本元数据和脚本测试。完整浏览器测试用 `python scripts/check.py --browser`（或 `npm run check:browser`），也可单独运行 `node tests/browser.mjs`。浏览器测试使用临时配置目录，Windows 默认使用 Edge，其他系统默认使用 Google Chrome，可用 `CHROME_PATH` 指定路径。用浏览器打开 `site/index.html`，检查中英文、窄屏、收藏和导出。构建目录无需提交。
- 拉取请求运行本地构建和测试，不发布。合并至 main 后发布。发布流程只读取上游的文件元数据与技能定义，不执行第三方代码。变动时，网站保留已核对的链接，另列新版本。若名称改变、链接失效或查询失败，先人工核对再改收录版本。
- 收录时将技能文件头的许可原文保存在 `declaredLicense`，未声明时省略。`license` 为展示标签，仓库和技能声明不同时另填 `repoLicense`。每周核查会标记声明及相关许可文件变化，人工确认后再更新固定版本。
- 合并前检查来源与许可，修改版本日志。按版本创建 GitHub Release，列出用户可见变化和迁移说明。

## 自动维护

仓库包含一个默认不启用的自动维护工作流：配置仓库 Secret `OPENCODE_API_KEY` 后，每天巡检并尝试修复一个具体问题，通过完整检查和独立只读审查后创建 PR；不超过 4 个文件、150 行差异的补丁在跨平台必需检查全部通过后自动 squash 合并，其余保留待审。配置、模型选择和权限边界见[自动维护说明](.automation/README.md)。

## 发布与复测

`npm test` 会重新构建并执行与 `python scripts/check.py` 相同的检查，包括逐项比对项目 ZIP 内的文件名和内容。CI 已构建网站，使用 `--no-build` 保留上游核查结果。复用构建时仍会比对网页资源、模板、角色和技能目录。若提示 `Stale`，请去掉 `--no-build` 重新构建；需要最新上游信息时先运行 `python build_site.py --refresh`。

运行 `python scripts/check.py --offline --browser` 可构建离线包，核对校验和、ZIP 内容和单文件的脚本顺序及内容安全策略，再分别打开单文件和解压后的首页进行断网测试。加 `--no-build` 可复查现有的 `site/` 和 `dist/`。只需文件校验时可省略 `--browser`。

发布前把「未发布」中的相应条目移到 `## vX.Y.Z · 版本摘要` 下，每个版本只保留一个标题。运行 `python scripts/release_notes.py v1.4.0 dist/notes.md` 可在构建离线包后预览指定版本说明，请替换为实际版本号。只有 `main` 的工作流能更新 Pages，标签发布不会覆盖线上站点。

将版本写入 `web/app.js`、`CHANGELOG.md`、`ROADMAP.md` 和 `docs/guide.md` 的下载链接，先运行 `python tests/meta.py` 确认一致。合并到 `main` 后推送版本标签（如 `git tag v1.4.0 && git push origin v1.4.0`）：工作流会核对标签提交已在 `main` 上、检查版本并测试离线包，然后创建 Release。普通提交只更新 Pages。发布失败时请查看 Actions 日志，保留已有版本和标签。

在下载目录用 Linux 的 `sha256sum -c SHA256SUMS.txt` 或 macOS 的 `shasum -a 256 -c SHA256SUMS.txt` 核对两个文件。Windows 可运行 `Get-FileHash -Algorithm SHA256 Thesis-Desk-*` 并与清单逐项比较。

跨浏览器测试使用独立的本地 HTTP 端口。构建后在虚拟环境安装 `tests/requirements.txt` 中固定的 Selenium，运行 `python tests/cross_browser.py firefox`。macOS 开启 Safari 远程自动化后可运行 `python tests/cross_browser.py safari`。真机操作见[手机测试](docs/mobile-testing.md)。反馈可使用[问题报告](https://github.com/wendaojiurehao/undergraduate-thesis-workflow/issues/new?template=bug.yml)和[功能建议](https://github.com/wendaojiurehao/undergraduate-thesis-workflow/issues/new?template=feature.yml)。安全问题请按[安全说明](SECURITY.md)私下报告。

## English

Submit a public, versioned skill definition, license, use case, dependencies and a reproducible example with synthetic data. Do not submit personal material or credentials. Run `python scripts/check.py` (or `npm run check`) before opening a pull request; add `--browser` for the full Chromium pass. The Pages workflow uses Node.js 22.20.0 and Python 3.10 for the main checks, and Python 3.12 for Firefox and Safari compatibility tests. It pins each GitHub Action to a commit SHA.
