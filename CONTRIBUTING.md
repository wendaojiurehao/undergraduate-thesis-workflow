# 如何贡献

欢迎[推荐一种技能](https://github.com/wendaojiurehao/undergraduate-thesis-workflow/issues/new?template=skill.yml)、[报告问题](https://github.com/wendaojiurehao/undergraduate-thesis-workflow/issues)或提交拉取请求。可用中文或英文。不要上传真实论文、访谈、密钥和未公开数据。

## 收录标准

1. 技能定义能公开访问，链接固定至提交版本，写清项目作者、用途和适用的本科阶段。
2. 核对原始许可与独立文件限制，非商业条款明确标注。只链接第三方内容，不把第三方材料重新授权。
3. 给出用虚构材料就能复查的任务、预期产出、所需工具和是否联网或收费。说明同类技能之间的差别。
4. 不收录伪造实验、虚构引用、代交论文或规避学术审查的工具。

## 维护流程

运行 `python build_site.py --offline` 可在 `dist/` 生成与网站同源的 ZIP 和单文件 HTML。版本号取自 `web/app.js` 的版本标识。发布时将两个文件一起附到相同版本的 GitHub Release，更新首页下载链接和版本日志。浏览器测试会在加载本地文件前模拟断网。

- 修改技能时同步更新 `skills.html` 内的目录数据和 `docs/github-resources.md`。已有编号用于推荐规则，保留原编号。更新英文说明、数量校验和文档数字。
- 新角色采用只读配置，在 `web/guidance.js` 提供完整英文指令，补齐技能入口、网页角色名及说明、使用指南和测试。
- 使用 Node.js 22+ 和 Python 3.10+，依次运行 `python build_site.py`、`python tests/links.py`、`python tests/licenses.py`、`node tests/site.mjs`、`node tests/browser.mjs`。浏览器测试使用临时配置目录，Windows 默认使用 Edge，其他系统默认使用 Google Chrome，可用 `CHROME_PATH` 指定路径。用浏览器打开 `site/index.html`，检查中英文、窄屏、收藏和导出。构建目录无需提交。
- 拉取请求运行本地构建和测试，不发布。合并至 main 后发布。发布流程只读取上游的文件元数据与技能定义，不执行第三方代码。变动时，网站保留已核对的链接，另列新版本。若名称改变、链接失效或查询失败，先人工核对再改收录版本。
- 收录时将技能文件头的许可原文保存在 `declaredLicense`，未声明时省略。`license` 为展示标签，仓库和技能声明不同时另填 `repoLicense`。每周核查会标记声明及相关许可文件变化，人工确认后再更新固定版本。
- 合并前检查来源与许可，修改版本日志。按版本创建 GitHub Release，列出用户可见变化和迁移说明。

## English

Submit a public, versioned skill definition, license, use case, dependencies and a reproducible example with synthetic data. Do not submit personal material or credentials. Run `python build_site.py` and `node tests/site.mjs` before opening a pull request.
