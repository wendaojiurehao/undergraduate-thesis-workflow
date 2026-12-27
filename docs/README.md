# 项目文件导航

[项目首页](../README.md) · [English](../README.en.md) · [使用教程](guide.md) · [在线工作台](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/) · [下载完整离线版](https://github.com/wendaojiurehao/undergraduate-thesis-workflow/releases/latest)

## 开始一篇论文

| 我想做什么 | 从这里开始 |
| --- | --- |
| 安排进度 | 读[十步流程](workflow.md)，复制[进度表](../templates/进度.md)并填上学校的截止日期 |
| 选题和开题 | [研究方法](methods.md) · [导师沟通单](../templates/导师沟通.md) · [开题提纲](../templates/开题提纲.md) · [研究协议](../templates/研究协议.md) |
| 整理文献 | [检索与综述](literature.md) · [文献矩阵](../templates/文献矩阵.md) · [证据台账](../templates/证据台账.md) |
| 检查进度、写初稿 | [中期检查](../templates/中期检查.md) · [写作指南](writing.md) · [章节写作单](../templates/章节写作.md) |
| 修改、送审和答辩 | [协作与反馈](collaboration.md) · [送审与归档](submission.md) · [交付清单](../templates/交付清单.md) · [答辩提纲](../templates/答辩提纲.md) |
| 选择辅助工具 | [工具说明](tools.md) · [技能来源](github-resources.md) · [角色配置](agents.md) · [AI 使用记录](../templates/AI使用记录.md) |

三个练习案例分别覆盖[校园管理](../examples/campus.md)、[系统设计](../examples/system.md)和[量化研究](../examples/quant.md)。案例数据仅供练习。

[论文检查](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#study)可以倒排进度、记录导师意见和复盘。导出记录便于阅读，迁移时请用项目生成器导出的 JSON。

## 本地文件放在哪里

在项目根目录运行 `python init.py`，将 [11 份空白模板](../templates/)复制到 `work/`。在副本里填写内容，保留原始模板。已有 `work/` 时脚本会停止。

| 路径 | 用途 |
| --- | --- |
| `work/` | 本地论文材料和备份。Git 默认忽略此目录，重要资料请另行备份 |
| [skills.html](../skills.html) | 下载源码后用浏览器打开，单独筛选技能 |
| `site/index.html` | 运行 `python build_site.py` 后打开完整工作台 |
| `dist/` | 运行 `python build_site.py --offline` 后生成单文件 HTML 和 ZIP。ZIP 解压后打开其中的 `index.html` |

重复构建会覆盖 `dist/` 下的同名文件。需要保留本地修改版时请先另存；往期正式版本可从 [Releases](https://github.com/wendaojiurehao/undergraduate-thesis-workflow/releases) 下载。

浏览器可能按文件路径保存数据。移动离线版前，先添加未保存的任务，再逐篇导出 JSON。若移动后找不到记录，可将旧文件复制回原路径，在原浏览器中打开并导出备份。

## 维护项目

| 要修改的内容 | 源文件 |
| --- | --- |
| 论文指南、案例、空白模板 | [docs/](./) · [examples/](../examples/) · [templates/](../templates/) · [使用教程](guide.md) |
| 论文技能与角色 | [技能入口](../skills/undergrad-thesis/SKILL.md) · [角色定义](../skills/undergrad-thesis/references/) · [配置脚本](../setup_agents.py) |
| 工作台 | [web/](../web/) 中的页面、样式、插画和脚本。技能目录数据来自根目录的 [skills.html](../skills.html)，改动后运行 `python scripts/sync_catalog.py` 更新[技能指南](github-resources.md) |
| 项目首页 | [封面](../assets/cover.svg) · [入口卡片](../assets/cards/) · [电脑截图](../assets/screenshots/desktop/) · [手机截图](../assets/screenshots/mobile/) |
| 自动维护与发布 | [自动维护说明](../.automation/README.md) · [工作流](../.github/workflows/) · [贡献指南](../CONTRIBUTING.md)。自动维护只对符合低风险门槛且跨平台检查全部通过的自动化 PR 自动合并，其余保留人工处理。可在 `.automation/config.json` 中将 `auto_merge.enabled` 设为 `false` 关闭自动合并。自动合并后会派发主分支部署以更新线上站点。 |
| 构建、检查与发布 | [构建脚本](../build_site.py) · [一键检查](../scripts/check.py) · [测试](../tests/) · [Pages 工作流](../.github/workflows/pages.yml) · [贡献指南](../CONTRIBUTING.md) |

另见[安全说明](../SECURITY.md)、[路线图](../ROADMAP.md)及[真机测试清单](mobile-testing.md)。

修改源文件后重新构建。`site/` 和 `dist/` 由本地构建生成，直接改动其中的文件会在下次构建时被覆盖。
