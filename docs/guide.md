# 使用教程与功能图解

[返回项目首页](../README.md) · [打开在线工作台](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/)

下面用虚构的「高校自习室预约系统的设计与实现」演示完整操作，覆盖技能推荐、团队配置、项目生成、进度与答辩、论文检查、备份恢复和版本历史。

## 网站使用教程

[打开 Thesis Desk](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/)，不用注册。下面用「高校自习室预约系统的设计与实现」演示一次操作。**只想拿模板**，可以直接去[项目生成器](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#project)单独下载，不用配置 AI 工具。

![工作台全景。左侧为功能导航，右侧依次为论文路线、进度与常用工具](../assets/screenshots/desktop/home.png)

**先用示例练习（在线版）**　在首页展开「第一次使用？三步入门，试用示例论文」，点「打开示例论文」。虚构的「自习室座位预约系统」已进入研究阶段，答辩日设在创建示例的 8 周后。

1. 点「查看任务」，勾选「设计两人同时预约同一座位的测试」。
2. 点「导师意见」，查看如何验证只有一人预约成功，试着编辑「修改内容与依据」。
3. 点「返回原论文」。示例会保留进度；没有返回入口时，可到「项目生成器」切换论文。

示例内容使用创建时的界面语言，切换语言不会重写已保存的文字。示例会随「备份全部论文」导出，恢复后作为普通副本管理。要重新练习，可在「项目生成器」确认当前选中示例，删除它，再从首页打开新示例。

**管理多篇论文**　进入[项目生成器](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#project)，在「我的论文」中切换、新建、重命名或删除论文。编辑题目会保留原有进度。新建论文默认不复制旧记录，可以分别勾选任务与进度、团队配置和技能收藏。

**v1.4.1 离线工作台**　[下载单文件 HTML](https://github.com/wendaojiurehao/undergraduate-thesis-workflow/releases/download/v1.4.1/Thesis-Desk-v1.4.1.html) 后用支持本地 JavaScript 的浏览器打开，或[下载 ZIP](https://github.com/wendaojiurehao/undergraduate-thesis-workflow/releases/download/v1.4.1/Thesis-Desk-v1.4.1.zip) 完整解压后打开 `index.html`。两种版本都包含新版手机界面。部分手机的文件预览器不运行脚本，请改用浏览器。浏览上游资料、安装第三方技能仍需联网。

**换设备或离线使用**　先看[新版功能图解第 10 节](#新版功能图解)，用 JSON 备份迁移论文记录。新版可导入 v1.1.x、v1.2.0 和 v1.3.0 的 JSON 备份（格式 2–4），新版导出格式 5，旧版无法读取新版备份。v1.2.0 表单把未填数字也记作 0，升级后这类数字按未填写处理。请核对院校要求，确认为零的项目请重新输入 0。

电脑上按 `Ctrl + K`（Mac 用 `⌘ + K`）搜索工具、技能或角色。手机竖屏时，点底部「工作台」「技能」「进度」「项目」快速切换，点「更多」查看全部工具。技能库可按「筛选」展开分类和来源。向下浏览长列表后，点左上角箭头返回顶部。较宽的屏幕仍使用侧栏或左上角菜单。**点击下方步骤展开操作说明和截图。**

<details>
<summary><strong>手机网页版 · 查看底部导航、技能筛选与任务清单</strong></summary>

<p align="center">
  <a href="https://wendaojiurehao.github.io/undergraduate-thesis-workflow/"><img src="../assets/screenshots/mobile/home.png" width="31%" alt="手机工作台和论文路线"></a>
  <a href="https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#skills"><img src="../assets/screenshots/mobile/skills.png" width="31%" alt="手机技能库搜索和筛选入口"></a>
  <a href="https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#plan"><img src="../assets/screenshots/mobile/plan.png" width="31%" alt="手机答辩日期和任务清单"></a>
</p>

在技能卡右上角点书签，再点「对比收藏」，即可导出清单或查看安装命令。点底部「更多」可进入团队生成器、提示词库和答辩准备。

</details>

<details>
<summary><strong>01　选择专业和阶段，查看技能推荐</strong></summary>

在「我的论文路线」中选择 **计算机 → 系统与作品设计 → 文献**，点击「查看我的推荐」。你也可以直接在[技能推荐页](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#recommend)调整这三个条件。

卡片上方的标签说明推荐理由。示例中，当前阶段是「文献」，可以先从检索和筛选开始，再精读论文、撰写综述。研究阶段按方法推荐技能。选择「金融经济 → 量化实证」后，可按需勾选「包含量化策略回测」。

![技能推荐页按专业、论文类型和阶段匹配，展示检索、精读和综述三项技能](../assets/screenshots/desktop/recommend.png)

</details>

<details>
<summary><strong>02　搜索、收藏和对比技能</strong></summary>

在[技能库](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#skills)搜索 `literature-review`，点击卡片右上角的书签图标，再点「对比收藏」。这两个同名技能用途不同。

- **还没开始检索**，选 K-Dense-AI 的「检索和筛选文献」，先确定检索式和纳入标准。
- **已经读完文章**，选 Norman-bury 的「撰写综述段落」，按主题比较发现和分歧。

![同名技能的搜索结果。两张卡片均已收藏，可对比用途、来源和许可](../assets/screenshots/desktop/skills.png)

点击「原文」查看技能定义。想保留链接，可以到[我的收藏](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#favorites)点「导出清单」。如需安装，准备 Node.js 22.20.0 或更高版本、Git 和网络，先核对上游项目的许可和依赖，再点「安装命令」。批量生成命令遇到同名技能时，请先选择一个来源。若出现许可变动提醒，请先核对上游原文和依赖的使用条件。两张卡片都能保留，命令由你在自己的设备上执行。

</details>

<details>
<summary><strong>03　选用提示词，或组建自己的 Agent 团队</strong></summary>

**直接复制提示词**　打开[提示词库](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#prompts)，当前阶段的任务会排在前面。点击「复制提示词」，把「【请粘贴脱敏节选】」替换成获准使用的材料，再发给自己的 AI 助手。只有题录时，先做检索计划，别把没读过的全文写进综述。

![文献阶段优先显示检索式设计和文献比较提示词，每张卡片下方都可复制](../assets/screenshots/desktop/prompts.png)

**配置项目角色**　回到[技能推荐](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#recommend)，点击「用推荐角色组队」。在[团队生成器](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#team)选择 Codex、Claude Code 或 OpenCode，选择独立的角色指令语言，点击角色增减成员。切换界面语言不会改写角色指令。绿色勾选表示已加入。更换专业、类型或阶段后，若推荐成员不同，导出前可对照差异，选择「保留当前团队」或「更新为推荐团队」。页面下方用上下箭头调整交接顺序。

![OpenCode 团队配置示例，已选择文献整理员、文献真实性核验员、引文核查员等角色](../assets/screenshots/desktop/team.png)

只要配置就点「下载团队配置 ZIP」。想连同模板一起下载，直接进入下一步。网站不调用模型，也不会自动运行这些角色。

</details>

<details>
<summary><strong>04　生成论文项目，找到第一份要填的文件</strong></summary>

打开[项目生成器](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#project)，按需填写暂定题目，确认专业、阶段、客户端和成员，点击「生成并下载 ZIP」。把 `thesis-project.zip` 解压到空目录，并保留隐藏文件夹。

![项目生成器中已填入自习室预约系统示例题目，下方可打包下载或单独下载模板](../assets/screenshots/desktop/project.png)

| 解压后打开 | 用途 |
| --- | --- |
| `README.md` 与 `PLAN.md` | 核对题目、研究路线和任务清单 |
| `01-Templates/文献矩阵.md` | 当前示例从这里开始，先记录一篇文章的方法、发现和原文页码 |
| `STUDY.md` | 倒排计划、院校要求、导师意见、检查与答辩复盘，含私人信息 |
| `SKILLS.md` | 查看推荐与收藏的技能链接 |
| `TEAM.md` | 查看已选角色的交接顺序。没有选择角色时不生成此文件 |

这里下载的是按你所选条件生成的私人项目。首页的「下载项目 ZIP」提供整个开源仓库。

**单独导出 Word 文档**　先提交正在编辑的表单、添加草稿任务，再到「项目生成器」核对当前论文题目。选择需要的文档，每次下载一个可编辑的 `.docx` 文件。

| 文件 | 导出内容 |
| --- | --- |
| `thesis-plan.docx` | 任务及完成情况、阶段日期与状态（含自动估算） |
| `thesis-proposal.docx` | 开题准备问题，供填写后转入学院正式模板 |
| `thesis-feedback.docx` | 已保存的导师意见、修改依据和处理情况 |
| `thesis-defense.docx` | 按当前演练时长分配时间的陈述提纲 |

文档在本机生成。导师意见可能含私人信息，分享前请逐项检查。修改下载的文件不会同步回工作台。换设备请另行导出 JSON 备份。已发布的 v1.4.1 离线包不含 Word 导出功能。

</details>

<details>
<summary><strong>05　跟踪进度，计时练习答辩</strong></summary>

在[进度管理](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#plan)勾选已经完成的任务，可以设置答辩日期、添加自定义任务，再点「导出计划」。示例里已完成选题和开题，工作台因此显示 20%。手机和电脑都能查看当前题目，导出的计划也包含题目。未添加的草稿按论文暂存在当前标签页，刷新后可继续输入，关闭标签页前请点「添加」或按回车。**切换写作阶段不会自动勾选任务。**

**读懂甘特图（在线版）**　填写答辩日期后，工作台自动倒排十个阶段。点「调整阶段日期」可填入学院公布的截止日，手动日期优先。暂时不知道答辩日也可以只填已知节点。

- 圆点是截止日，横条是从上一阶段截止日次日到本阶段截止日的估算区间。首个节点或前一阶段日期未知时只画圆点。同日截止不画横条，顺序颠倒时会提示核对。虚线标出计划范围内的今天。
- 「跳到任务」定位第一条未完成任务。勾选阶段后，该阶段不再计入逾期。甘特图只统计十个阶段，页面上方总进度还包含自定义任务。
- 有日期时，「导出计划」和项目 ZIP 的 `PLAN.md` 都会附上阶段计划与导出时的状态。横条不代表实际投入工时。

![进度管理示例，已完成前两项任务，底部可以添加自定义任务](../assets/screenshots/desktop/plan.png)

在[答辩准备](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#defense)选择陈述时长，先看各页建议用时，再点「开始」计时。点击「下一题」练习追问。点「下载提纲」可保存 `slides.md`，用于制作自己的幻灯片。

![答辩页面的五分钟计时器、模拟答辩问题和六部分 PPT 时间分配](../assets/screenshots/desktop/defense.png)

收藏和进度保存在当前浏览器。换设备或清除浏览器数据前，请先保存表单并导出全部论文 JSON 备份。计划和收藏清单是可读的 Markdown 文件，恢复时请使用 JSON。

</details>

## 新版功能图解

**第一次用 v1.4.1**　先到[论文检查](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#study)填写答辩日，看看本周要补哪些材料。手机上点底部「更多」→「论文检查」。下面用两篇虚构论文演示，点标题展开步骤。

<details>
<summary><strong>06　填入院校要求，倒排十个阶段的日期</strong></summary>

1. 在[论文检查](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#study)点「设置院校要求与日期」，按学院通知填写最低字数、最低文献数、格式和提交方式。当前字数、已有文献数、待核引文数都要自己填写，工作台不会读取原稿。
2. 滚到「节点日期」，填入答辩日。学校已公布的日期可以逐项指定，其余留空。点「保存」后，工作台从答辩前 16 周排到答辩后 1 周。
3. 例如答辩定在 **2027 年 6 月 10 日**，送审和归档留空，就会得到 **6 月 3 日送审、6 月 17 日归档** 的建议日期。学校另有通知时，点「编辑要求」改成实际日期。

<p align="center">
  <img src="../assets/screenshots/desktop/requirements.png" width="49%" alt="电脑端院校要求表单，最低字数 8000、当前 7200，指定开题和答辩日期">
  <img src="../assets/screenshots/mobile/study.png" width="41%" alt="手机端保存后显示字数、文献数量提醒和倒排日期">
</p>

**读懂提醒**　未填的当前数量显示「待统计」，填 0 才计算完整差额。阶段和导师意见按已逾期、今日到期、未来 7 天提醒。跨日自动更新，无需刷新。示例中还差 800 字、3 篇参考文献。补齐后要更新当前数字。每个阶段的 `1/2` 表示两项验收中已勾选一项。展开「03 · 文献」，确认有检索记录和文献矩阵后，再核对关键主张能否追溯到原文页码。验收与[进度管理](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#plan)里的任务完成状态分开记录。

![十个阶段的日期和验收状态，右侧显示待核材料、院校要求和导师意见](../assets/screenshots/desktop/study.png)

</details>

<details>
<summary><strong>07　记录导师意见，跟踪修改，撤销误删任务</strong></summary>

1. 在[论文检查](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#study)找到「导师意见」→「记录意见」。把“第二章要加强”拆成能核对的行动，例如补充需求分析的文献依据，并对比三种方案。
2. 填好章节、修改内容与依据、截止日期，点「保存」。到期后仍未完成的意见会出现在「论文提醒」中。
3. 修改后点这条意见下的「编辑」，补记页码和证据位置，勾选「已完成」再保存。

![导师意见表单，按第二章、三种方案和截止日期记录本次修改](../assets/screenshots/desktop/feedback.png)

**误删了任务怎么办？**　在[进度管理](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#plan)移除自定义任务时会先要求确认。确认后仍可点任务清单上方的「撤销移除」，恢复任务和原勾选状态。每篇论文只保留最近一次移除，请在刷新或关闭页面前撤销。

![手机端任务清单中的撤销移除按钮](../assets/screenshots/mobile/undo.png)

</details>

<details>
<summary><strong>08　从数据选择研究方法，核对团队与量化研究清单</strong></summary>

以[下一交易日方向预测](../examples/quant.md)为例。在[技能推荐](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#recommend)选「金融经济」和「研究」阶段，展开「研究方法助手」。手里有历史行情，选「问卷量表或观测数据」，读完建议后点「采用此论文类型」，页面会切换到「量化实证」。

![研究方法助手根据观测数据建议量化实证，提示先定义变量与样本](../assets/screenshots/desktop/method.png)

**核对角色**　如果出现「按当前路线核对团队」，先看新增和移出的成员。想让统计分析师和数据与图表复核员加入，就点「更新为推荐团队」。想沿用已定分工，点「保留当前团队」。处理完提示再到[团队生成器](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#team)下载配置。

![量化路线的团队差异，显示建议加入的角色、移出成员和交接顺序](../assets/screenshots/desktop/team-review.png)

**核对证据**　进入[论文检查](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#study)的「量化实证自查」，按需要打开「问卷量表」「预测建模」或「因果推断」，只勾选已有证据支持的适用项。例如要确认“预测变量在决策时已可得”，先对照原始数据发布时间和信号生成时间。若还要做交易回测，在推荐页勾选「包含量化策略回测」，再检查停牌、成交时点、佣金与滑点。

![量化研究自查的六项检查，示例已完成样本、可得时间和样本划分三项](../assets/screenshots/desktop/quant-review.png)

</details>

<details>
<summary><strong>09　给答辩演练打分，保存下一次要补的证据</strong></summary>

在[答辩准备](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#defense)选一道问题，计时回答后，到「答辩评分与复盘」点「记录本次演练」。可以改写问题，按 1–5 分自评，再写一条具体的改进动作。

例如，老师问“如何证明同一个座位不会被重复预约？”如果目前只能解释设计思路，可先记 **3/5**，下一步补上两人同时提交预约的测试记录。分数由自己填写，仅用于比较多次练习。

<p align="center">
  <img src="../assets/screenshots/mobile/reflection.png" width="45%" alt="手机端填写答辩问题、自评 3 分和下一步要补的测试记录">
  <img src="../assets/screenshots/mobile/review-log.png" width="43%" alt="保存后的答辩复盘记录，可编辑或删除">
</p>

保存后，在「答辩准备」和「论文检查」都能看到这条记录。下次练习点「记录本次演练」新增一条，保留前一次回答的评分。点「导出检查记录」可把复盘与导师意见一起保存为 Markdown。

</details>

<details>
<summary><strong>10　复制论文进度，备份全部论文，换设备恢复</strong></summary>

**完整复制为修改稿**　在「我的论文」点同名按钮，可保留专业、类型、偏好、手动日期、任务、团队、收藏、自查、意见和复盘。副本独立保存。未提交草稿和本地快照留在原论文中。

复制论文和从快照恢复时，工作台会在确认副本已写入后切换。若提示「修改稿未保存」，当前论文和原快照都还在。请先导出备份，确认文件已下载，再检查浏览器存储空间并重试。

**只沿用部分进度**　在[项目生成器](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#project)选中原论文，点「新建论文」。勾选「任务、阶段验收与答辩日期」会一起复制当前阶段、任务和完成状态。团队和收藏可以分别勾选。院校要求、导师意见和复盘需要在新论文中单独管理。

![新建修改稿时复制任务与团队，保留独立的技能收藏](../assets/screenshots/desktop/copy-options.png)

**换电脑或迁移到离线版**

1. 先把草稿任务点「添加」，保存正在填写的表单。要迁移单篇，先核对题目，再点「导出 JSON 备份」。要迁移所有论文，点「备份全部论文」。
2. 在目标浏览器打开工作台，进入「项目生成器」→「从 JSON 恢复」，选中备份。确认前逐篇核对题目、任务、角色和收藏数量。若有失效项，先看清将跳过哪些内容。
3. 确认后用「切换论文」逐篇检查。已有论文会保留，同名记录会加上「副本 1」等标记。下图演示在同一浏览器恢复两篇论文后的结果。

![我的论文面板，展示单篇备份、全部备份、从 JSON 恢复和重名副本](../assets/screenshots/desktop/backup-restore.png)

| 要做的事 | 使用的文件 |
| --- | --- |
| 恢复工作台里的记录 | `thesis-backup-*.json`（`thesis-backup-raw-*.json` 仅供排查，不能导入） |
| 阅读或打印检查与复盘记录 | `study-records.md`，或项目 ZIP 中的 `STUDY.md` |
| 带走模板、计划、技能清单与团队配置 | `thesis-project.zip` |

导出前，先把草稿中的任务添加到清单，保存正在编辑的表单。JSON 不包含 Word 原稿、数据集和附件，请另行备份。需要保留的历史快照请到「论文版本历史」逐个导出。文件名可能带论文题目，备份请私下保管。

</details>

<details>
<summary><strong>11　跨语言找角色，查看技能的版本与许可变化</strong></summary>

点顶部放大镜或按 `Ctrl + K`（Mac 用 `⌘ + K`）。即使界面切成英文，也能输入中文角色名。搜索「统计分析师」并点 `Statistician`，即可定位到[角色中心](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#roles)的对应卡片。

![在英文界面用中文搜索统计分析师，命中 Statistician](../assets/screenshots/desktop/role-search.png)

在网页版打开[更新与社区](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#community)，先看「技能核查汇总」，再到下方找对应编号的卡片。定义更新时可比较原文与新版本。路径、名称或许可变化时，先回到来源仓库核实。「未能核查」表示本次没有取得结果。离线版需要联网打开核查链接才能查看最新情况。

![技能核查汇总示例，分别列出定义更新、路径或名称变化、许可变化和未能核查的数量](../assets/screenshots/desktop/skill-updates.png)

</details>

<details>
<summary><strong>12　从 100 个技能中按工具和研究材料补充推荐</strong></summary>

新增 81–100 号技能覆盖多来源检索、问卷与访谈对照、法学案例、作品评审、软件测试、因果识别、量化回测和排版。可以先试[虚构材料练习](../docs/github-resources.md#新增技能练习)。

在[技能推荐](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#recommend)展开「按数据、方法与工具补充推荐」。例如量化实证论文可勾选「回归分析」查看 statsmodels，或勾选「机器学习与解释」比较预测基线和 SHAP。查看卡片上的推荐理由，点「重置偏好」可清空当前论文的附加条件。完整清单见[技能选用指南](../docs/github-resources.md)。

![推荐页按数据、方法与工具补充技能的选项](../assets/screenshots/desktop/preferences.png)

在[论文检查](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#study)核对本类型的材料。文献综述、量化实证、访谈与案例、系统与作品设计、实验研究、理论与文本分析分别记录勾选。混合方法论文可添加「基础统计」或专项清单。附加清单按论文类型记忆，切换类型不会把问卷选项带到另一类。策略回测仅在金融经济的量化实证路线按需开启。导出的 STUDY.md 只列当前适用的清单。

![系统与作品设计论文专用自查清单](../assets/screenshots/desktop/design-review.png)

</details>

<details>
<summary><strong>13　找回表单草稿，保存版本，检查备份是否完整</strong></summary>

**继续输入**　新建论文、院校要求、导师意见和答辩复盘会在当前标签页暂存输入。误刷新后，回到同一篇论文，重新打开同一表单。用「丢弃草稿」恢复初始值。关闭标签页前请提交。两页新增的记录会分别保存，编辑同一条遇到冲突时可保留另一页的修改，并把自己的内容另存为一条新记录。

**保留修改前的进度**　在[项目生成器](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/#project)展开「论文版本历史」，点「保存当前版本」并命名。切换阶段前也会自动记录。手动和自动各保留 5 个，满额时替换该组最早的未锁定版本。点「锁定」可防止轮换和误删。如果整组已锁定，先解锁一个再保存。展开「快照 → 当前论文」对比修改前后的任务、意见和自查等。点「导出此版本」可单独下载可恢复的 JSON，点「恢复为修改稿」会新建一篇论文。快照只记录工作台数据，不包含电脑里的论文正文。

![项目生成器的数据健康检查和论文版本历史](../assets/screenshots/desktop/history.png)

**核对导入结果**　「数据健康检查」显示本地用量估计、异常记录和上次发起备份的时间。请在下载目录确认文件。导入会先试写空间，再逐篇写入并回读。若有失败项，保留 JSON 原件，释放空间后在本页点「只重试失败项」。刷新页面会清空重试列表，完成下一次导入会替换这份列表。

</details>

<details>
<summary><strong>14　存储空间不足或记录异常时，怎样保住输入</strong></summary>

1. **保存失败**　不要刷新。院校要求与日期一起保存。意见、复盘或院校表单写入失败时会保留输入，可直接点「应急备份」，确认文件已下载后再释放空间并重试。应急 JSON 包含这次提交的内容。新建论文失败时会保留表单供重试。
2. **另一页删了记录**　查看「有草稿的原记录已删除」，展开后先复制文字，再另建记录。原论文被删除时，新建弹窗会保留已输入的题目并取消继承。
3. **备份遇到异常论文**　在「项目生成器 → 数据健康检查」中，先「导出原始记录」私下留存，再「导出可恢复内容」并导入新副本，逐项核对缺失内容。原始记录仅供排查，无法直接导入。备份全部论文遇到异常时，确认后只导出健康论文，文件名含 `partial`。部分备份不会更新全部备份时间。
4. **空间已满**　先核实已下载的备份。有其他正常论文且没有未落盘更改时，可以删除已备份的旧论文释放空间。不要清空站点数据。锁定快照仍会随所属论文删除，请先单独导出。

![写入失败时保留复盘表单并提供应急备份](../assets/screenshots/desktop/emergency.png)

</details>
