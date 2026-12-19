<p align="center">
  <a href="https://wendaojiurehao.github.io/undergraduate-thesis-workflow/"><img src="assets/cover.svg" width="100%" alt="Thesis Desk · 本科毕业论文工作台｜从选题到答辩，点击进入在线工作台"></a>
</p>

<p align="center">
  <a href="https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#skills"><img src="assets/cards/skills.svg" width="234" alt="技能库 · 筛选 62 个技能"></a>
  <a href="https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#team"><img src="assets/cards/team.svg" width="234" alt="团队生成器 · 搭配 19 个角色"></a>
  <a href="https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#project"><img src="assets/cards/project.svg" width="234" alt="项目生成器 · 打包 11 份模板"></a>
</p>

<p align="center">
  <a href="https://wendaojiurehao.github.io/undergraduate-thesis-workflow/"><strong>打开工作台 ↗</strong></a>　·　<a href="#网站使用教程">图解教程</a>　·　<a href="docs/workflow.md">十步指南</a>　·　<a href="templates/">模板下载</a>　·　<a href="examples/">教学案例</a>　·　<a href="https://github.com/wendaojiurehao/undergraduate-thesis-workflow/archive/refs/heads/main.zip">下载项目 ZIP ↓</a>
</p>

## 网站使用教程

[打开 Thesis Desk](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/)，不用注册。下面用「高校自习室预约系统的设计与实现」演示一次操作。**只想拿模板**，可以直接去[项目生成器](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#project)单独下载，不用配置 AI 工具。

![工作台全景。左侧为功能导航，右侧依次为论文路线、进度与常用工具](assets/screenshots/desktop/home.png)

**管理多篇论文**　进入[项目生成器](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#project)，在「我的论文」中切换、新建、重命名或删除论文。编辑题目会保留原有进度。新建论文默认不复制旧记录，可以分别勾选任务与进度、团队配置和技能收藏。

**v1.2.0 离线工作台**　[下载单文件 HTML](https://github.com/wendaojiurehao/undergraduate-thesis-workflow/releases/download/v1.2.0/Thesis-Desk-v1.2.0.html) 后用支持本地 JavaScript 的浏览器打开，或[下载 ZIP](https://github.com/wendaojiurehao/undergraduate-thesis-workflow/releases/download/v1.2.0/Thesis-Desk-v1.2.0.zip) 完整解压后打开 `index.html`。两种版本都包含新版手机界面。部分手机的文件预览器不运行脚本，请改用浏览器。浏览上游资料、安装第三方技能仍需联网。

**换设备或离线使用**　在项目生成器中点「备份全部论文」，或对当前论文点「导出 JSON 备份」，在另一台设备点「从 JSON 恢复」并确认。恢复会新增副本。若旧备份中有失效角色或收藏，先核对提示中的跳过清单，再确认恢复。备份含题目、任务、日期、设置、团队和收藏，请私下保管。实际论文文件需另行备份。旧版如在切换后显示空白，请勿覆盖原备份。在原浏览器、原站点打开新版并核对各篇论文。新版接受 v1.1.x 的 JSON，旧版无法导入新版备份。[下载完整离线工作台 ↓](https://github.com/wendaojiurehao/undergraduate-thesis-workflow/releases/latest)

电脑上按 `Ctrl + K`（Mac 用 `⌘ + K`）搜索工具、技能或角色。手机竖屏时，点底部「工作台」「技能」「进度」「项目」快速切换，点「更多」查看全部工具。技能库可按「筛选」展开分类和来源。向下浏览长列表后，点左上角箭头返回顶部。较宽的屏幕仍使用侧栏或左上角菜单。**点击下方步骤展开操作说明和截图。**

<details>
<summary><strong>手机网页版 · 查看底部导航、技能筛选与任务清单</strong></summary>

<p align="center">
  <a href="https://wendaojiurehao.github.io/undergraduate-thesis-workflow/"><img src="assets/screenshots/mobile/home.png" width="31%" alt="手机工作台和论文路线"></a>
  <a href="https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#skills"><img src="assets/screenshots/mobile/skills.png" width="31%" alt="手机技能库搜索和筛选入口"></a>
  <a href="https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#plan"><img src="assets/screenshots/mobile/plan.png" width="31%" alt="手机答辩日期和任务清单"></a>
</p>

在技能卡右上角点书签，再点「对比收藏」，即可导出清单或查看安装命令。点底部「更多」可进入团队生成器、提示词库和答辩准备。

</details>

<details>
<summary><strong>01　选择专业和阶段，查看技能推荐</strong></summary>

在「我的论文路线」中选择 **计算机 → 系统与作品设计 → 文献**，点击「查看我的推荐」。你也可以直接在[技能推荐页](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#recommend)调整这三个条件。

卡片上方的标签说明推荐理由。示例中，当前阶段是「文献」，可以先从检索和筛选开始，再精读论文、撰写综述。研究阶段按方法推荐技能。选择「金融经济 → 量化实证」后，可按需勾选「包含量化策略回测」。

![技能推荐页按专业、论文类型和阶段匹配，展示检索、精读和综述三项技能](assets/screenshots/desktop/recommend.png)

</details>

<details>
<summary><strong>02　搜索、收藏和对比技能</strong></summary>

在[技能库](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#skills)搜索 `literature-review`，点击卡片右上角的书签图标，再点「对比收藏」。这两个同名技能用途不同。

- **还没开始检索**，选 K-Dense-AI 的「检索和筛选文献」，先确定检索式和纳入标准。
- **已经读完文章**，选 Norman-bury 的「撰写综述段落」，按主题比较发现和分歧。

![同名技能的搜索结果。两张卡片均已收藏，可对比用途、来源和许可](assets/screenshots/desktop/skills.png)

点击「原文」查看技能定义。想保留链接，可以到[我的收藏](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#favorites)点「导出清单」。如需安装，准备 Node.js 22.20.0 或更高版本、Git 和网络，先核对上游项目的许可和依赖，再点「安装命令」。批量生成命令遇到同名技能时，请先选择一个来源。若出现许可变动提醒，请先核对上游原文和依赖的使用条件。两张卡片都能保留，命令由你在自己的设备上执行。

</details>

<details>
<summary><strong>03　选用提示词，或组建自己的 Agent 团队</strong></summary>

**直接复制提示词**　打开[提示词库](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#prompts)，当前阶段的任务会排在前面。点击「复制提示词」，把「【请粘贴脱敏节选】」替换成获准使用的材料，再发给自己的 AI 助手。只有题录时，先做检索计划，别把没读过的全文写进综述。

![文献阶段优先显示检索式设计和文献比较提示词，每张卡片下方都可复制](assets/screenshots/desktop/prompts.png)

**配置项目角色**　回到[技能推荐](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#recommend)，点击「用推荐角色组队」。在[团队生成器](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#team)选择 Codex、Claude Code 或 OpenCode，选择独立的角色指令语言，点击角色增减成员。切换界面语言不会改写角色指令。绿色勾选表示已加入。更换专业、类型或阶段后，若推荐成员不同，导出前可对照差异，选择「保留当前团队」或「更新为推荐团队」。页面下方用上下箭头调整交接顺序。

![OpenCode 团队配置示例，已选择文献整理员、文献真实性核验员、引文核查员等角色](assets/screenshots/desktop/team.png)

只要配置就点「下载团队配置 ZIP」。想连同模板一起下载，直接进入下一步。网站不调用模型，也不会自动运行这些角色。

</details>

<details>
<summary><strong>04　生成论文项目，找到第一份要填的文件</strong></summary>

打开[项目生成器](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#project)，按需填写暂定题目，确认专业、阶段、客户端和成员，点击「生成并下载 ZIP」。把 `thesis-project.zip` 解压到空目录，并保留隐藏文件夹。

![项目生成器中已填入自习室预约系统示例题目，下方可打包下载或单独下载模板](assets/screenshots/desktop/project.png)

| 解压后打开 | 用途 |
| --- | --- |
| `README.md` 与 `PLAN.md` | 核对题目、研究路线和任务清单 |
| `01-Templates/文献矩阵.md` | 当前示例从这里开始，先记录一篇文章的方法、发现和原文页码 |
| `STUDY.md` | 倒排计划、院校要求、导师意见、检查与答辩复盘，含私人信息 |
| `SKILLS.md` | 查看推荐与收藏的技能链接 |
| `TEAM.md` | 查看已选角色的交接顺序。没有选择角色时不生成此文件 |

这里下载的是按你所选条件生成的私人项目。首页的「下载项目 ZIP」提供整个开源仓库。

</details>

<details>
<summary><strong>05　跟踪进度，计时练习答辩</strong></summary>

在[进度管理](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#plan)勾选已经完成的任务，可以设置答辩日期、添加自定义任务，再点「导出计划」。示例里已完成选题和开题，工作台因此显示 20%。手机和电脑都能查看当前题目，导出的计划也包含题目。未添加的草稿按论文暂存在当前标签页，刷新后可继续输入，关闭标签页前请点「添加」或按回车。**切换写作阶段不会自动勾选任务。**

![进度管理示例，已完成前两项任务，底部可以添加自定义任务](assets/screenshots/desktop/plan.png)

在[答辩准备](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#defense)选择陈述时长，先看各页建议用时，再点「开始」计时。点击「下一题」练习追问。点「下载提纲」可保存 `slides.md`，用于制作自己的幻灯片。

![答辩页面的五分钟计时器、模拟答辩问题和六部分 PPT 时间分配](assets/screenshots/desktop/defense.png)

收藏和进度保存在当前浏览器。换设备或清除浏览器数据前，请先保存表单并导出全部论文 JSON 备份。计划和收藏清单是可读的 Markdown 文件，恢复时请使用 JSON。

</details>

<details>
<summary><strong>06　倒排日期、检查材料、跟踪导师意见与复盘</strong></summary>

1. 到[技能推荐](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#recommend)展开「研究方法助手」，按手头材料查看建议，确认后应用论文类型。首次导出前可保留默认角色或采用推荐团队。
2. 打开[论文检查](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#study)，填写答辩日期。工作台从答辩前 16 周排到答辩后 1 周。学校另有截止日时，填写对应节点即可覆盖估算。
3. 填写最低字数、参考文献数量、格式与提交要求。当前字数、已有文献和待核引文需要自己录入。展开各阶段，按材料与证据勾选验收项。量化研究另有样本、泄漏、验证与费用检查。
4. 记录导师意见、位置、修改依据、期限和完成情况。答辩演练后，给自己打 1–5 分并记下改进方向。用「导出检查记录」保存 Markdown，完整项目 ZIP 中也有 `STUDY.md`。

![倒排计划、验收、字数提醒和导师意见示例](assets/screenshots/desktop/study.png)

<img src="assets/screenshots/mobile/study.png" width="300" alt="手机端论文检查与风险提醒">

删除自定义任务前有确认提示。本次打开页面期间，可撤销该论文最近一次任务移除。新建时勾选「任务、阶段验收与答辩日期」会复制阶段、任务、完成状态、阶段验收和答辩日。院校要求、导师意见和复盘仍单独管理。

</details>

## 我的论文路线

**第一次写本科毕业论文？** 在[工作台](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#recommend)选好专业、论文类型和当前阶段，就能看到适合你的技能、推荐理由和下一步任务。第一次见导师前，先把学院的截止日期填进[毕业论文时间表](templates/进度.md)，再准备两个备选题目。

[记录进度](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#plan)　·　[查找学术资源](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#resources)　·　[查看常见误区](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#cases)　·　[计时练习答辩](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#defense)

| 阶段 | 先解决一个问题 | 可以直接填 |
| :--- | :--- | :--- |
| **01 选题** | [怎么把大方向缩成一个能完成的题目？](examples/campus.md) | [导师沟通单](templates/导师沟通.md) |
| **02 开题** | [手头的材料适合回答什么问题？](docs/methods.md) | [开题提纲](templates/开题提纲.md) |
| **03 文献** | [怎样把逐篇摘录写成综述？](docs/literature.md) | [文献矩阵](templates/文献矩阵.md) · [证据台账](templates/证据台账.md) |
| **04 研究** | [问卷、访谈、文本分析怎么选？](docs/methods.md) | [研究协议](templates/研究协议.md) |
| **05 中期** | [进度落后了，怎么调整计划？](templates/中期检查.md) | [中期检查表](templates/中期检查.md) |
| **06 初稿** | [怎样从一张表写到结果、讨论和摘要？](docs/writing.md) | [章节写作单](templates/章节写作.md) |
| **07 修改** | [怎样分三轮检查结构、证据和表达？](docs/writing.md) | [导师意见记录](templates/导师沟通.md) |
| **08 送审** | [目录、页码、查重和匿名要求怎么查？](docs/submission.md) | [交付清单](templates/交付清单.md) |
| **09 答辩** | [五分钟陈述怎么分配时间？](templates/答辩提纲.md) | [答辩提纲](templates/答辩提纲.md) |
| **10 归档** | [答辩后如何整理终稿和提交回执？](docs/submission.md) | [归档清单](templates/交付清单.md) |

模板可以直接复制到 Word 或 WPS。学校的时间安排、表格和提交要求以本届院系通知为准。

## 写作工具箱

| 想完成的任务 | 在线使用 | 在仓库里阅读 |
| :--- | :--- | :--- |
| 找到合适的论文技能 | [筛选、收藏和对比](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#skills) | [62 个技能与原始出处](docs/github-resources.md) |
| 给助手分配具体任务 | [角色中心](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#roles) · [组建团队](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#team) | [19 张角色卡与配置说明](docs/agents.md) |
| 练习提问与修改 | [20 个分阶段提示词](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#prompts) | [协作指南](docs/collaboration.md) · [AI 使用记录](templates/AI使用记录.md) |
| 生成私人论文目录 | [打包模板、计划和角色](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#project) | [本科论文 Skill](skills/undergrad-thesis/SKILL.md) · [可选工具](docs/tools.md) |

**试试引文核查员**　将下面的问题和[角色提示词](skills/undergrad-thesis/references/thesis-citation.md)一起发给你使用的 AI 助手。

> 原文只写了“逾期释放座位”。这能支持“逾期后禁止重新预约”吗？请指出还缺哪些证据，以及需要核对的条款。

<details>
<summary><strong>按任务查找技能和角色</strong></summary>

[选题开题](docs/github-resources.md#选题与开题) · [检索引用](docs/github-resources.md#检索与引用) · [专业方法](docs/github-resources.md#专业与方法) · [数据统计](docs/github-resources.md#数据与统计) · [量化预测](docs/github-resources.md#量化与预测)

[章节修订](docs/github-resources.md#章节与修订) · [图表插图](docs/github-resources.md#图表与插图) · [审阅核查](docs/github-resources.md#审阅与核查) · [排版交付](docs/github-resources.md#排版与交付) · [答辩展示](docs/github-resources.md#答辩与展示)

| 现在要做什么 | 选择一个角色 |
| --- | --- |
| 定题和准备开题 | [选题顾问](skills/undergrad-thesis/references/thesis-scope.md) · [文献整理员](skills/undergrad-thesis/references/thesis-literature.md) · [方法审查员](skills/undergrad-thesis/references/thesis-method.md) |
| 从材料写到初稿 | [引文核查员](skills/undergrad-thesis/references/thesis-citation.md) · [数据与图表复核员](skills/undergrad-thesis/references/thesis-data.md) · [章节编辑](skills/undergrad-thesis/references/thesis-editor.md) |
| 修改、送审和答辩 | [模拟评阅人](skills/undergrad-thesis/references/thesis-review.md) · [格式检查员](skills/undergrad-thesis/references/thesis-format.md) · [答辩陪练](skills/undergrad-thesis/references/thesis-defense.md) |

可以复制角色卡到对话里，也可以为 Codex、Claude Code 或 OpenCode [生成项目配置](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#team)。安装第三方技能前，请检查原始项目的许可、依赖和文件访问范围。

</details>

## 跟着案例练习

| 案例 | 从一个问题开始 |
| :--- | :--- |
| **校园管理** · [图书馆预约说明](examples/campus.md) | 预约规则写得更详细，就能说明学生更满意吗？练习[比较材料](docs/literature.md)，再[写结果与摘要](docs/writing.md)。 |
| **计算机毕业设计** · [自习室预约系统](examples/system.md) | 两个人同时预约同一个座位，怎样证明只有一人成功？从需求出发，设计测试用例和答辩演示。 |
| **金融与数据科学** · [股票方向预测](examples/quant.md) | 预测更准就一定能赚钱吗？从手算平衡准确率开始，检查数据时间、测试集和交易成本。 |

案例中的模拟材料和演算数字仅供练习，不能作为真实研究结果提交。

## 本地使用与隐私

<details>
<summary><strong>下载离线工具和论文模板</strong></summary>

- **只用模板**　[下载项目 ZIP](https://github.com/wendaojiurehao/undergraduate-thesis-workflow/archive/refs/heads/main.zip) 并解压，在项目根目录运行 `python init.py`。脚本把 11 份模板复制到 `work/`，已有同名目录时会停止。可以先填写 `work/进度.md`。
- **离线选技能**　双击 `skills.html`。它与在线版的收藏分开保存，打开上游链接时需要联网。
- **使用完整工作台**　从 [Releases](https://github.com/wendaojiurehao/undergraduate-thesis-workflow/releases/latest) 下载 Thesis-Desk 压缩包，解压后打开其中的 `index.html`。也可从源码目录运行 `python build_site.py`，打开 `site/index.html`。界面支持中英文，原始模板和部分资料保留中文。加上 `--refresh` 可查询上游技能定义的版本变化。

</details>

<details>
<summary><strong>收藏、论文和 AI 使用记录保存在哪里？</strong></summary>

工作台在当前浏览器按论文保存设置、进度和收藏。同一站点的多个标签页可以同步同一论文的更改，各标签页会分别记住论文，刷新后仍回到本页的选择。新开页面默认使用最近切换的论文。首次访问新版会读取当前浏览器的旧记录。升级前请关闭旧版标签页。浏览器无痕窗口、清理站点数据或移动离线目录可能导致记录不可用，请定期导出 JSON。网站只生成配置和安装命令，不直接运行 AI。按学院规定使用辅助工具并保留记录。

[私人项目 ZIP](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#project) 请解压到空目录并保留隐藏文件。生成的项目默认忽略私人文件，本仓库默认忽略 `work/`。Git 忽略规则无法保护已提交的内容。请勿公开论文原稿、原始访谈、个人信息、未授权全文、付费数据或凭据。

</details>

---

<p align="center">
  <a href="https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#community">上游更新</a>　·　<a href="docs/README.md">项目文件导航</a>　·　<a href="CONTRIBUTING.md">贡献指南</a>　·　<a href="SECURITY.md">安全与隐私</a>　·　<a href="ROADMAP.md">路线图</a>　·　<a href="https://github.com/wendaojiurehao/undergraduate-thesis-workflow/issues">问题反馈</a>　·　<a href="CHANGELOG.md">版本记录</a>　·　<a href="LICENSE">MIT 许可</a>
</p>
