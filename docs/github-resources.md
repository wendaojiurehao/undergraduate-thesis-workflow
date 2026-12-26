# 论文技能选用指南

[返回首页](../README.md) · [使用中文角色](agents.md) · [查看本地技能](../skills/undergrad-thesis/SKILL.md) · [下载项目 ZIP](https://github.com/wendaojiurehao/undergraduate-thesis-workflow/archive/refs/heads/main.zip)

**100 个技能，按 10 类任务选择。** [打开在线选择器](https://wendaojiurehao.github.io/undergraduate-thesis-workflow/)，按关键词、分类和来源筛选，收藏后可以比较并导出清单。无需登录。也可以解压项目 ZIP，双击根目录的 `skills.html` 离线筛选。打开上游链接需要联网。

<!-- toc:start -->
[选题与开题 7](#选题与开题) · [检索与引用 13](#检索与引用) · [专业与方法 17](#专业与方法) · [数据与统计 15](#数据与统计) · [量化与预测 7](#量化与预测)

[章节与修订 6](#章节与修订) · [图表与插图 10](#图表与插图) · [审阅与核查 8](#审阅与核查) · [排版与交付 12](#排版与交付) · [答辩与展示 5](#答辩与展示)
<!-- toc:end -->

## 第一项技能怎么选

| 手头的材料 | 建议先看 | 下一步 |
| --- | --- | --- |
| 只有方向，准备见导师 | 01 比较开题方向 | 带着两个问题填[选题表](../templates/导师沟通.md) |
| 需要从数据库找论文 | 07 检索和筛选文献 | 用 09 精读入选文献。想把已有笔记写成综述时选同名的 08 |
| 有匿名访谈或问卷 | 18 归纳访谈主题，或 23 选择统计方法 | 区分开放题和量表题，核对样本与分析单位 |
| 已有 Word 初稿 | 51 学位论文格式 | 需要动态参考文献时再看 52 |
| 答辩时间有限 | 60 组织答辩报告 | 用 59 修改学校 PPT 模板，再找[答辩陪练](../skills/undergrad-thesis/references/thesis-defense.md) |

编号仅用于查找。点击技能名查看固定版本的原文件，再到对应项目阅读安装说明、依赖和许可。带 † 的上游采用非商业许可。第三方服务可能收费或上传材料，先用公开样例试用。本地 `setup_agents.py` 只复制自己的角色或技能，不安装本表中的上游项目。

<!-- catalog:start -->
## 选题与开题

| 任务 | 技能与来源 | 什么时候选 |
| --- | --- | --- |
| 01 比较开题方向 | [brainstorming-research](https://github.com/Norman-bury/research-writing-skill/blob/6f7959554b4614d879d79cb4ece9ed04a7c8a88c/skills/brainstorming-research/SKILL.md) · Norman-bury | 从题目、学科和可用材料中筛出能做完的选题 |
| 02 寻找研究切口 | [scientific-brainstorming](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/scientific-brainstorming/SKILL.md) · K-Dense-AI | 已有大方向，想从不同假设出发提出可验证的问题 |
| 03 形成研究假设 | [hypothesis-generation](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/hypothesis-generation/SKILL.md) · K-Dense-AI | 区分因果与关联，为同一现象列出竞争性解释 |
| 04 规划实验结果 | [experiment-results-planning](https://github.com/Norman-bury/research-writing-skill/blob/6f7959554b4614d879d79cb4ece9ed04a7c8a88c/skills/experiment-results-planning/SKILL.md) · Norman-bury | 实验前先列指标、比较基线和空白结果表，模拟值只用于规划 |
| 05 统筹多章修改 | [paper-orchestration](https://github.com/Norman-bury/research-writing-skill/blob/6f7959554b4614d879d79cb4ece9ed04a7c8a88c/skills/paper-orchestration/SKILL.md) · Norman-bury | 导师意见涉及多章时，安排先改哪章、再核对哪些章节 |
| 06 管理论文版本 | [thesis-workspace-init](https://github.com/carrot-wangqian/chinese-thesis-writing-skills/blob/0647bcb4f8d5d761d5a18942feba843f2413fc52/skills/thesis-workspace-init/SKILL.md) · carrot-wangqian | 建立分章工作区，保留每次修改前的副本 |
| 90 编写需求与验收条件 | [write-spec](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/product-management/skills/write-spec/SKILL.md) · anthropics | 从使用情境整理范围、非目标和可验证的验收条件 |

## 检索与引用

| 任务 | 技能与来源 | 什么时候选 |
| --- | --- | --- |
| 07 检索和筛选文献 | [literature-review](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/literature-review/SKILL.md) · K-Dense-AI | 设计检索式与纳入标准，记录筛选过程和数据库范围 |
| 08 撰写综述段落 | [literature-review](https://github.com/Norman-bury/research-writing-skill/blob/6f7959554b4614d879d79cb4ece9ed04a7c8a88c/skills/literature-review/SKILL.md) · Norman-bury | 已经读完文章，按主题比较共同点、分歧与研究空白 |
| 09 精读一篇论文 | [paper-reading](https://github.com/BH2-4/paper-craft-pipeline/blob/1fdd6927806943993f25892de62b4d9643ea523d/skills/paper-reading/SKILL.md) · BH2-4 | 把论文整理成精读笔记、方法对比或复现备忘 |
| 10 核实题录 | [citation-management](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/citation-management/SKILL.md) · K-Dense-AI | 查作者、年份、DOI 与引文格式，仍需读原文确认论断 |
| 11 核查论断依据 | [academic-citation](https://github.com/joshua-zyy/academic-paper-writer/blob/6fceefd7fd9e62db530499dad4c7ca732e0c60c1/skills/academic-citation/SKILL.md) · joshua-zyy | 计算机论文逐条对照正文与引用，区分已核、待核 |
| 12 查本地文献库 | [bib-search-citation](https://github.com/bahayonghang/academic-writing-skills/blob/3f908f9866b9d086909494c3acdb46fd61a66054/academic-writing-skills/bib-search-citation/SKILL.md) · bahayonghang † | 从 Zotero 导出的 BibTeX 文件中检索并核对引用键 |
| 13 整理实证证据 | [thesis-evidence-workflow](https://github.com/carrot-wangqian/chinese-thesis-writing-skills/blob/0647bcb4f8d5d761d5a18942feba843f2413fc52/skills/thesis-evidence-workflow/SKILL.md) · carrot-wangqian | 把原始数据表、分析、图表和正文判断对应起来 |
| 63 整理 Zotero 文献库 | [pyzotero](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/pyzotero/SKILL.md) · K-Dense-AI | 用 Pyzotero 查询条目和标签，写入前先备份文献库 |
| 64 追踪论文与预印本 | [paper-lookup](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/paper-lookup/SKILL.md) · K-Dense-AI | 跨库核查预印本、正式发表版本和开放获取信息，保留检索来源 |
| 65 从扫描件定位原文 | [liteparse](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/liteparse/SKILL.md) · K-Dense-AI | 用 LiteParse 做 OCR 并保留页内位置，逐页核对识别结果 |
| 81 拆分跨库检索式 | [search-strategy](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/enterprise-search/skills/search-strategy/SKILL.md) · anthropics | 把长问题拆成概念与同义词，在已授权来源分别检索，记录遗漏 |
| 82 盘点可检索来源 | [source-management](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/enterprise-search/skills/source-management/SKILL.md) · anthropics | 列出已连接的 MCP 资料源、可用范围与缺口，未授权的库不接入 |
| 83 合并多源证据 | [knowledge-synthesis](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/enterprise-search/skills/knowledge-synthesis/SKILL.md) · anthropics | 对比已取得的检索结果，去重并保留冲突说法与出处 |

## 专业与方法

| 任务 | 技能与来源 | 什么时候选 |
| --- | --- | --- |
| 14 人文社科写作 | [writing-humanities](https://github.com/Norman-bury/research-writing-skill/blob/6f7959554b4614d879d79cb4ece9ed04a7c8a88c/skills/writing-humanities/SKILL.md) · Norman-bury | 按学科习惯检查文本论证、材料解释和反例 |
| 15 法学论文 | [writing-law](https://github.com/Norman-bury/research-writing-skill/blob/6f7959554b4614d879d79cb4ece9ed04a7c8a88c/skills/writing-law/SKILL.md) · Norman-bury | 梳理法律论证和引注，另查法条现行版本及裁判原文 |
| 16 医学论文报告 | [writing-medical](https://github.com/Norman-bury/research-writing-skill/blob/6f7959554b4614d879d79cb4ece9ed04a7c8a88c/skills/writing-medical/SKILL.md) · Norman-bury | 检查医学研究报告结构和披露项目，禁止上传可识别患者信息 |
| 17 问卷与访谈设计 | [user-research](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/design/skills/user-research/SKILL.md) · anthropics | 设计用户研究提纲、问卷或可用性测试，先确认审批和知情同意 |
| 18 归纳访谈主题 | [research-synthesis](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/design/skills/research-synthesis/SKILL.md) · anthropics | 从匿名访谈和问卷反馈中归纳主题，保留反例和原话位置 |
| 19 计算机实验记录 | [academic-experiments](https://github.com/joshua-zyy/academic-paper-writer/blob/6fceefd7fd9e62db530499dad4c7ca732e0c60c1/skills/academic-experiments/SKILL.md) · joshua-zyy | 区分已运行、已有结果与拟开展的实验，追踪证据来源 |
| 20 评价研究设计 | [scientific-critical-thinking](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/scientific-critical-thinking/SKILL.md) · K-Dense-AI | 检查抽样偏差、混杂因素和结论外推范围 |
| 66 安排对照与随机分组 | [experimental-design](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/experimental-design/SKILL.md) · K-Dense-AI | 采集前比较对照、随机化和区组设计，写明分组依据 |
| 67 核对单位与测量误差 | [uncertainty-and-units](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/uncertainty-and-units/SKILL.md) · K-Dense-AI | 检查量纲和单位换算，记录测量不确定度如何传到最终结果 |
| 68 追踪数据版本 | [datalad](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/datalad/SKILL.md) · K-Dense-AI | 用 DataLad 记录分析输入、处理命令与结果版本，先确认数据权限 |
| 77 模拟排队与资源分配 | [simpy](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/simpy/SKILL.md) · K-Dense-AI | 用 SimPy 建立离散事件模型，记录到达规则、预热期和独立重复 |
| 78 比较多目标方案 | [pymoo](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/pymoo/SKILL.md) · K-Dense-AI | 用 pymoo 说明目标与约束，展示帕累托方案及其取舍 |
| 84 对照访谈和问卷 | [synthesize-research](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/product-management/skills/synthesize-research/SKILL.md) · anthropics | 把脱敏访谈与问卷按主题对照，列出一致点、分歧与待核样本 |
| 85 梳理合规问题 | [compliance-check](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/legal/skills/compliance-check/SKILL.md) · anthropics | 从虚构案例列出待查的适用规则，另到官方数据库核验法域和效力 |
| 86 比较法律风险 | [legal-risk-assessment](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/legal/skills/legal-risk-assessment/SKILL.md) · anthropics | 按可能性与影响对比案例风险，标明事实假设，另查法条和裁判原文 |
| 91 设计系统测试方案 | [testing-strategy](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/engineering/skills/testing-strategy/SKILL.md) · anthropics | 按需求风险规划测试层次、边界用例及未测内容，区分计划与结果 |
| 93 检查因果识别 | [ml4t-causal-identification](https://github.com/ml4t/skills/blob/649077d417345d1cb4ce22f32c8e45b96eec131b/concepts/causal-identification/SKILL.md) · ml4t | 用因果图核对混杂因素、控制变量和反驳检验，明确识别假设 |

## 数据与统计

| 任务 | 技能与来源 | 什么时候选 |
| --- | --- | --- |
| 21 初看数据 | [exploratory-data-analysis](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/exploratory-data-analysis/SKILL.md) · K-Dense-AI | 用脱敏 CSV、TSV 或 JSON 检查字段、分布和缺失情况 |
| 22 复核分析 | [validate-data](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/data/skills/validate-data/SKILL.md) · anthropics | 结果发布前核对统计口径、准确性与潜在偏差 |
| 23 选择统计方法 | [statistical-analysis](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/statistical-analysis/SKILL.md) · K-Dense-AI | 按研究设计选择检验，检查假设、效应量和不确定性 |
| 24 估算样本量 | [statistical-power](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/statistical-power/SKILL.md) · K-Dense-AI | 研究开始前比较效应量、显著性水平和统计功效 |
| 25 编写 SQL | [sql-queries](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/data/skills/sql-queries/SKILL.md) · anthropics | 理清表连接、分组和去重规则，再用样例核对人数 |
| 26 Excel 表格 | [xlsx](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/xlsx/SKILL.md) · anthropics | 检查 xlsx 工作簿的公式、数据清洗和汇总结果 |
| 27 地理空间分析 | [geopandas](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/geopandas/SKILL.md) · K-Dense-AI | 用 GeoPandas 核对地图坐标系、空间连接和区域统计 |
| 69 整理大型表格 | [polars](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/polars/SKILL.md) · K-Dense-AI | 用 Polars 分批筛选、连接和汇总表格，复核合并前后行数 |
| 70 回归模型诊断 | [statsmodels](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/statsmodels/SKILL.md) · K-Dense-AI | 用 statsmodels 复核回归系数、残差、区间及模型假设 |
| 71 建立预测基线 | [scikit-learn](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/scikit-learn/SKILL.md) · K-Dense-AI | 用 scikit-learn 建立预处理管道和基线，保留独立测试集 |
| 72 解释模型预测 | [shap](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/shap/SKILL.md) · K-Dense-AI | 用 SHAP 比较局部和整体特征贡献，避免将贡献解读为因果效应 |
| 73 分析关系网络 | [networkx](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/networkx/SKILL.md) · K-Dense-AI | 用 NetworkX 定义节点和边，比较中心性与群体结构 |
| 74 检查贝叶斯模型 | [pymc](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/pymc/SKILL.md) · K-Dense-AI | 用 PyMC 记录先验、采样诊断和后验预测检验 |
| 75 复核数值计算 | [matlab](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/matlab/SKILL.md) · K-Dense-AI | 用 MATLAB 或 GNU Octave 检查矩阵运算、数值误差与图表，另核软件许可 |
| 76 核对符号推导 | [sympy](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/sympy/SKILL.md) · K-Dense-AI | 用 SymPy 检查代数等式、导数和假设条件，保留关键推导步骤 |

## 量化与预测

| 任务 | 技能与来源 | 什么时候选 |
| --- | --- | --- |
| 28 防止数据泄漏 | [ml4t-data-leakage](https://github.com/ml4t/skills/blob/649077d417345d1cb4ce22f32c8e45b96eec131b/concepts/data-leakage/SKILL.md) · ml4t | 检查训练与测试集切分、特征与标准化过程 |
| 29 排查前视偏差 | [ml4t-lookahead-bias](https://github.com/ml4t/skills/blob/649077d417345d1cb4ce22f32c8e45b96eec131b/concepts/lookahead-bias/SKILL.md) · ml4t | 核对公告发布日期与做预测时实际能看到的信息 |
| 30 检查幸存者偏差 | [ml4t-survivorship-bias](https://github.com/ml4t/skills/blob/649077d417345d1cb4ce22f32c8e45b96eec131b/concepts/survivorship-bias/SKILL.md) · ml4t | 历史选股时保留退市和已调出样本 |
| 31 滚动验证 | [ml4t-walk-forward-cv](https://github.com/ml4t/skills/blob/649077d417345d1cb4ce22f32c8e45b96eec131b/validation/walk-forward-cv/SKILL.md) · ml4t | 时间序列按先后划分训练和验证窗口 |
| 32 评估交易成本 | [ml4t-transaction-costs](https://github.com/ml4t/skills/blob/649077d417345d1cb4ce22f32c8e45b96eec131b/concepts/transaction-costs/SKILL.md) · ml4t | 比较价差、滑点和市场冲击对回测结果的影响 |
| 94 回溯数据可用时点 | [ml4t-point-in-time](https://github.com/ml4t/skills/blob/649077d417345d1cb4ce22f32c8e45b96eec131b/concepts/point-in-time/SKILL.md) · ml4t | 逐条区分观测日、首次公布日和修订日，避免把修订值当作历史已知值 |
| 95 诊断回测过拟合 | [ml4t-backtest-overfitting](https://github.com/ml4t/skills/blob/649077d417345d1cb4ce22f32c8e45b96eec131b/concepts/backtest-overfitting/SKILL.md) · ml4t | 记录尝试过的策略和参数组合，检查多重比较与样本外表现 |

## 章节与修订

| 任务 | 技能与来源 | 什么时候选 |
| --- | --- | --- |
| 33 整理章节 | [writing-chapters](https://github.com/Norman-bury/research-writing-skill/blob/6f7959554b4614d879d79cb4ece9ed04a7c8a88c/skills/writing-chapters/SKILL.md) · Norman-bury | 确定大纲后逐节梳理本章要回答的问题 |
| 34 证据驱动写作 | [evidence-driven-writing](https://github.com/Norman-bury/research-writing-skill/blob/6f7959554b4614d879d79cb4ece9ed04a7c8a88c/skills/evidence-driven-writing/SKILL.md) · Norman-bury | 依据原文规划引言和相关工作，找出缺少引文的判断 |
| 35 中文段落修订 | [academic-writing-skills-zh-cn](https://github.com/WenyuChiou/academic-writing-skills/blob/4ef6aea5486633ff0883f6116700d4df5ff0865a/skills/academic-writing-skills-zh-cn/SKILL.md) · WenyuChiou | 对照摘要与正文，统一术语、证据和结论范围 |
| 36 科学论文写作 | [scientific-writing](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/scientific-writing/SKILL.md) · K-Dense-AI | 整理科研报告结构、证据来源和报告要求 |
| 37 技术论文润色 | [academic-polishing](https://github.com/joshua-zyy/academic-paper-writer/blob/6fceefd7fd9e62db530499dad4c7ca732e0c60c1/skills/academic-polishing/SKILL.md) · joshua-zyy | 修改计算机论文方法段，检查术语与结论强度 |
| 38 处理行内意见 | [thesis-bracket-revise](https://github.com/carrot-wangqian/chinese-thesis-writing-skills/blob/0647bcb4f8d5d761d5a18942feba843f2413fc52/skills/thesis-bracket-revise/SKILL.md) · carrot-wangqian | 按 Markdown 内的【批注】逐条修改，Word 原生批注另行处理 |

## 图表与插图

| 任务 | 技能与来源 | 什么时候选 |
| --- | --- | --- |
| 39 实验结果图 | [academic-figure](https://github.com/joshua-zyy/academic-paper-writer/blob/6fceefd7fd9e62db530499dad4c7ca732e0c60c1/skills/academic-figure/SKILL.md) · joshua-zyy | 从计算机实验数据规划可编辑图形，核对图注与数据 |
| 40 检查图形可读性 | [scientific-visualization](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/scientific-visualization/SKILL.md) · K-Dense-AI | 复核多图布局、轴标、配色和色觉友好性 |
| 41 精调图形 | [matplotlib](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/matplotlib/SKILL.md) · K-Dense-AI | 用 Python Matplotlib 调整刻度、字体、图例和导出尺寸 |
| 42 统计图 | [seaborn](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/seaborn/SKILL.md) · K-Dense-AI | 用 Python Seaborn 对比分类分布、组间关系和趋势 |
| 43 流程图与时间线 | [markdown-mermaid-writing](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/markdown-mermaid-writing/SKILL.md) · K-Dense-AI | 用 Mermaid 绘制研究路线、系统流程或甘特图 |
| 44 科学示意图 | [scientific-schematics](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/scientific-schematics/SKILL.md) · K-Dense-AI | 用外部图像模型生成概念草图，可能收费，需逐项核实内容 |
| 80 设计答辩信息图 | [infographics](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/infographics/SKILL.md) · K-Dense-AI | 将已核对的比较结果整理成图解，外部生成服务可能收费，勿上传私密材料 |
| 96 制作交互结果看板 | [build-dashboard](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/data/skills/build-dashboard/SKILL.md) · anthropics | 把脱敏汇总表做成 HTML 图表和筛选器，分享前核对嵌入数据 |
| 97 规划概念与架构图 | [figures-diagram](https://github.com/Norman-bury/research-writing-skill/blob/6f7959554b4614d879d79cb4ece9ed04a7c8a88c/skills/figures-diagram/SKILL.md) · Norman-bury | 用中文列明节点、箭头含义和层级，生成绘图提示词后逐项核实 |
| 100 生成可复算的 Python 图 | [figures-python](https://github.com/Norman-bury/research-writing-skill/blob/6f7959554b4614d879d79cb4ece9ed04a7c8a88c/skills/figures-python/SKILL.md) · Norman-bury | 准备数据清单和脚本，复核轴标、单位、配色与导出文件 |

## 审阅与核查

| 任务 | 技能与来源 | 什么时候选 |
| --- | --- | --- |
| 45 中文模拟评阅 | [paper-review-zh-cn](https://github.com/WenyuChiou/academic-writing-skills/blob/4ef6aea5486633ff0883f6116700d4df5ff0865a/skills/paper-review-zh-cn/SKILL.md) · WenyuChiou | 按严重程度整理修改意见，复查导师指出的问题 |
| 46 计算机论文自查 | [academic-reviser](https://github.com/joshua-zyy/academic-paper-writer/blob/6fceefd7fd9e62db530499dad4c7ca732e0c60c1/skills/academic-reviser/SKILL.md) · joshua-zyy | 按证据、论证和表达三方面审查技术初稿 |
| 47 检查送审稿 | [paper-audit](https://github.com/bahayonghang/academic-writing-skills/blob/3f908f9866b9d086909494c3acdb46fd61a66054/academic-writing-skills/paper-audit/SKILL.md) · bahayonghang † | 审查已有 LaTeX、Typst 或 PDF 的论证及提交准备情况 |
| 48 同行评议练习 | [peer-review](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/peer-review/SKILL.md) · K-Dense-AI | 针对有权审阅的科研稿件整理证据与建设性建议 |
| 49 交付前验证 | [verification](https://github.com/Norman-bury/research-writing-skill/blob/6f7959554b4614d879d79cb4ece9ed04a7c8a88c/skills/verification/SKILL.md) · Norman-bury | 在声称章节完成或引文已核实前检查验证记录与命令 |
| 87 评审设计作品 | [design-critique](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/design/skills/design-critique/SKILL.md) · anthropics | 从信息层级、可用性与一致性评价原型，列出证据和修改优先级 |
| 88 检查无障碍设计 | [accessibility-review](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/design/skills/accessibility-review/SKILL.md) · anthropics | 对照 WCAG 2.1 AA 检查对比度、键盘操作与替代文本，人工复测 |
| 92 复测本地网页作品 | [webapp-testing](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/webapp-testing/SKILL.md) · anthropics | 用 Playwright 对本人本地项目复测操作流程，记录截图和实际结果 |

## 排版与交付

| 任务 | 技能与来源 | 什么时候选 |
| --- | --- | --- |
| 50 Markdown 转 Word | [md-to-word](https://github.com/ls-open/md-to-word/blob/1ee29d59520c09749589eebcd51f8ff5a8174109/skills/md-to-word/SKILL.md) · ls-open | 把 Markdown 导出为 docx，检查原生公式与参考文献 |
| 51 学位论文格式 | [thesis-docx](https://github.com/the-shy123456/thesis-docx/blob/df5ad2e8c5e786ecf4fcfd8023b6ed4f789a38dc/SKILL.md) · the-shy123456 | 有学校 Word 模板时，对照目录、分节和样式排查格式 |
| 52 Word 动态引用 | [thesis-docx-zotero-publish](https://github.com/carrot-wangqian/chinese-thesis-writing-skills/blob/0647bcb4f8d5d761d5a18942feba843f2413fc52/skills/thesis-docx-zotero-publish/SKILL.md) · carrot-wangqian | 用 Zotero 活引文生成或返修可更新的 Word 文稿 |
| 53 中文 LaTeX | [latex-thesis-zh](https://github.com/bahayonghang/academic-writing-skills/blob/3f908f9866b9d086909494c3acdb46fd61a66054/academic-writing-skills/latex-thesis-zh/SKILL.md) · bahayonghang † | 面向已有硕博工程，检查编译、GB/T 7714 和公式断行 |
| 54 Typst 排版 | [typst-paper](https://github.com/bahayonghang/academic-writing-skills/blob/3f908f9866b9d086909494c3acdb46fd61a66054/academic-writing-skills/typst-paper/SKILL.md) · bahayonghang † | 排查中英文 .typ 稿件的编译、引文和版式 |
| 55 ThuThesis 模板 | [thuthesis-authoring](https://github.com/peta-webster/thuthesis-authoring/blob/efed7fe6f29e0a3676d43753ebd65f3d88373687/SKILL.md) · peta-webster | 仅适合采用清华大学 ThuThesis 模板的项目，先确认要求 |
| 56 编辑 Word | [docx](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/docx/SKILL.md) · anthropics | 读取、编辑已有 docx 或 dotx 模板，先在副本试用 |
| 57 处理 PDF | [pdf](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/pdf/SKILL.md) · anthropics | 提取可读文本或表格，人工复查跨页内容和识别误差 |
| 79 文档转 Markdown | [markitdown](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/markitdown/SKILL.md) · K-Dense-AI | 用 MarkItDown 整理获准使用的本地文档，回查公式、表格与页码 |
| 89 整理作品交付规格 | [design-handoff](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/design/skills/design-handoff/SKILL.md) · anthropics | 把原型拆成组件、状态和交互说明，记录实现偏差 |
| 98 按学院模板检查 Word | [thesis-format](https://github.com/BH2-4/paper-craft-pipeline/blob/1fdd6927806943993f25892de62b4d9643ea523d/skills/thesis-format/SKILL.md) · BH2-4 | 对照学校 DOCX 模板逐类检查样式，保留原稿，只在副本试改 |
| 99 调整 LaTeX 图表位置 | [academic-latex-layout](https://github.com/joshua-zyy/academic-paper-writer/blob/6fceefd7fd9e62db530499dad4c7ca732e0c60c1/skills/academic-latex-layout/SKILL.md) · joshua-zyy | 排查浮动体、跨页和留白，逐页核对编译后的 PDF |

## 答辩与展示

| 任务 | 技能与来源 | 什么时候选 |
| --- | --- | --- |
| 58 Beamer 答辩 | [academic-defense-beamer](https://github.com/bahayonghang/academic-writing-skills/blob/3f908f9866b9d086909494c3acdb46fd61a66054/academic-writing-skills/academic-defense-beamer/SKILL.md) · bahayonghang † | 上游适配已有 XeLaTeX 硕博项目，本科可参考答辩结构 |
| 59 编辑 PowerPoint | [pptx](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/pptx/SKILL.md) · anthropics | 修改已有 PPTX 或学校演示模板，复核字体和布局 |
| 60 组织答辩报告 | [scientific-slides](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/scientific-slides/SKILL.md) · K-Dense-AI | 按时间规划科研口头报告的叙述、图表和演示页 |
| 61 LaTeX 海报 | [latex-posters](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/latex-posters/SKILL.md) · K-Dense-AI | 用 beamerposter 等模板制作学术展示海报 |
| 62 PowerPoint 海报 | [pptx-posters](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/pptx-posters/SKILL.md) · K-Dense-AI | 从已确认的材料制作可编辑的单页 PPTX 科研海报 |
<!-- catalog:end -->

## 新增技能练习

81–100 号均于 2026 年 12 月 20 日核对固定版本及相关许可。下面的材料均可自行虚构。浏览本站的技能卡、清单和提示词可离线进行。获取上游文件与安装通常要联网，运行时依赖自行配置的 AI 客户端，模型、数据接口和外部服务可能收费。不要上传未获授权的论文、访谈或账号凭据。

| 编号与阶段 | 试用材料和目标 | 工具与边界 |
| --- | --- | --- |
| 81–83 文献 | 用“自习室预约与爽约”拟 3 个关键词组合，列可查库，再合并两组有重复的题录，输出去重表与分歧 | 跨库检索需要已授权的联网连接器。只有题录时标明未读全文 |
| 84 研究 | 比较 3 条匿名访谈节选与一张虚构满意度表，列共同主题、反例和证据来源 | 可手动提供材料，不能从小样本推断比例 |
| 85–86 研究 | 假设校园应用计划收集位置，列待查规则和风险优先级 | 自行到主管机关官网查法条和生效日，结果不构成法律意见 |
| 87–89 研究至归档 | 给一张预约原型图，输出层级评语、无障碍待测项和组件交付清单 | 可用自制图片与本地浏览器，键盘操作需要实际复测 |
| 90–92 开题至研究 | 对“同一时段只能预约一次”写验收条件、测试计划和实测记录 | 用自己的本地示例页面，92 需 Python、Playwright 和浏览器。未执行的测试标为待测 |
| 93 研究 | 画出出勤、先修基础与成绩之间的假设关系，解释控制变量 | 可用虚构因果图，模型无法替代识别假设 |
| 94–95 量化研究 | 给带修订日期的样例指标与 5 组参数，核对可用时点和重复试验次数 | 依据本地记录复核，不能编造收益或测试结果 |
| 96–97、100 初稿与答辩 | 用按周汇总的虚构预约次数制作 HTML 看板、架构图提示词和可复算折线图 | 本地浏览器、Python 绘图库，额外调用绘图服务可能收费。核查内嵌数据 |
| 98–99 送审 | 对比两个自制 Word 文件的标题样式，或检查一页 LaTeX 的浮动表格 | 98 需 DOCX 处理环境及上游配套工具，99 需 TeX 编译环境。先复制原稿 |

## 上游角色与本地分工

| GitHub 角色文件 | 本项目的角色 | 使用范围 |
| --- | --- | --- |
| [paper-advisor](https://github.com/BH2-4/paper-craft-pipeline/blob/1fdd6927806943993f25892de62b4d9643ea523d/agents/paper-advisor.md) | [选题顾问](../skills/undergrad-thesis/references/thesis-scope.md) | 比较题目可行性，保留真实导师的决定权 |
| [paper-literature-agent](https://github.com/BH2-4/paper-craft-pipeline/blob/1fdd6927806943993f25892de62b4d9643ea523d/agents/paper-literature-agent.md) | [文献整理员](../skills/undergrad-thesis/references/thesis-literature.md) | 给出检索方案和文献矩阵 |
| [citation_agent](https://github.com/joshua-zyy/academic-paper-writer/blob/6fceefd7fd9e62db530499dad4c7ca732e0c60c1/skills/academic-citation/agents/citation_agent.md) | [引文核查员](../skills/undergrad-thesis/references/thesis-citation.md) | 比对原文与正文判断 |
| [methodology_reviewer_agent](https://github.com/bahayonghang/academic-writing-skills/blob/3f908f9866b9d086909494c3acdb46fd61a66054/academic-writing-skills/paper-audit/agents/methodology_reviewer_agent.md) | [方法审查员](../skills/undergrad-thesis/references/thesis-method.md) | 检查方法能支持什么结论 |
| [paper-data-auditor](https://github.com/BH2-4/paper-craft-pipeline/blob/1fdd6927806943993f25892de62b4d9643ea523d/agents/paper-data-auditor.md) · [figure_agent](https://github.com/joshua-zyy/academic-paper-writer/blob/6fceefd7fd9e62db530499dad4c7ca732e0c60c1/skills/academic-figure/agents/figure_agent.md) | [数据与图表复核员](../skills/undergrad-thesis/references/thesis-data.md) | 复核数字与样本口径 |
| [章节写作指导](https://github.com/Norman-bury/research-writing-skill/blob/6f7959554b4614d879d79cb4ece9ed04a7c8a88c/skills/writing-chapters/SKILL.md) | [章节编辑](../skills/undergrad-thesis/references/thesis-editor.md) | 检查段落作用和图文衔接 |
| [paper-content-reviewer](https://github.com/BH2-4/paper-craft-pipeline/blob/1fdd6927806943993f25892de62b4d9643ea523d/agents/paper-content-reviewer.md) | [模拟评阅人](../skills/undergrad-thesis/references/thesis-review.md) | 检查论证和导师意见落实情况 |
| [paper-formatter](https://github.com/BH2-4/paper-craft-pipeline/blob/1fdd6927806943993f25892de62b4d9643ea523d/agents/paper-formatter.md) | [格式检查员](../skills/undergrad-thesis/references/thesis-format.md) | 根据现有样页列出问题 |
| [qa-committee-agent](https://github.com/bahayonghang/academic-writing-skills/blob/3f908f9866b9d086909494c3acdb46fd61a66054/academic-writing-skills/academic-defense-beamer/agents/qa-committee-agent.md) | [答辩陪练](../skills/undergrad-thesis/references/thesis-defense.md) | 只依据当前材料逐题追问 |

## 来源与许可

### 技能文件的单独声明

下列技能来自同一个 MIT 仓库。网站、安装命令和技能清单分别标明技能文件声明与仓库许可。具体授权范围请参照对应版本原文，使用依赖库时也需查看库本身的许可。

| 编号 | 技能 | 固定版本 SKILL.md 中的声明 |
| --- | --- | --- |
| 41 | Matplotlib | [Matplotlib 许可目录](https://github.com/matplotlib/matplotlib/tree/main/LICENSE) |
| 42 | Seaborn | BSD-3-Clause |
| 43 | Markdown Mermaid Writing | Apache-2.0 |
| 65、74、78 | LiteParse、PyMC、pymoo | Apache-2.0 |
| 69 | Polars | [Polars 许可文件](https://github.com/pola-rs/polars/blob/main/LICENSE) |
| 70、71、73 | statsmodels、scikit-learn、NetworkX | BSD-3-Clause |
| 76 | SymPy | [SymPy 许可文件](https://github.com/sympy/sympy/blob/master/LICENSE) |

新增 63–80 号技能于 2026 年 12 月 20 日核对。80 号未单列技能许可，展示仓库许可。检索接口、生成服务、MATLAB 等可能另需账号、费用或授权。请先用公开材料试验。

每周检查比对 SKILL.md 的许可字段，以及该文件所在目录到仓库根目录的 LICENSE、LICENCE、COPYING、NOTICE 等文件。变化提示用于提醒人工核对。依赖、链接指向的外部许可正文和法律适用范围仍需分开确认。

### 仓库许可

核对日期为 2026 年 12 月 19 日。下表记录上游仓库级许可，单独文件及其依赖仍以原作者声明为准。尤其留意非商业条款。本项目的 MIT 许可仅覆盖本项目有权授权的内容。

| 上游仓库 | 核对版本 | 许可 |
| --- | --- | --- |
| [Norman-bury/research-writing-skill](https://github.com/Norman-bury/research-writing-skill) | [`6f795955`](https://github.com/Norman-bury/research-writing-skill/tree/6f7959554b4614d879d79cb4ece9ed04a7c8a88c) | MIT |
| [BH2-4/paper-craft-pipeline](https://github.com/BH2-4/paper-craft-pipeline) | [`1fdd6927`](https://github.com/BH2-4/paper-craft-pipeline/tree/1fdd6927806943993f25892de62b4d9643ea523d) | Apache-2.0 |
| [WenyuChiou/academic-writing-skills](https://github.com/WenyuChiou/academic-writing-skills) | [`4ef6aea5`](https://github.com/WenyuChiou/academic-writing-skills/tree/4ef6aea5486633ff0883f6116700d4df5ff0865a) | MIT |
| [bahayonghang/academic-writing-skills](https://github.com/bahayonghang/academic-writing-skills) | [`3f908f98`](https://github.com/bahayonghang/academic-writing-skills/tree/3f908f9866b9d086909494c3acdb46fd61a66054) | [PolyForm Noncommercial 1.0.0](https://github.com/bahayonghang/academic-writing-skills/blob/3f908f9866b9d086909494c3acdb46fd61a66054/LICENSE) |
| [K-Dense-AI/scientific-agent-skills](https://github.com/K-Dense-AI/scientific-agent-skills) | [`157fc7be`](https://github.com/K-Dense-AI/scientific-agent-skills/tree/157fc7be3a4b6784821be0b58fa19d69b26990e0) | MIT |
| [ls-open/md-to-word](https://github.com/ls-open/md-to-word) | [`1ee29d59`](https://github.com/ls-open/md-to-word/tree/1ee29d59520c09749589eebcd51f8ff5a8174109) | MIT |
| [the-shy123456/thesis-docx](https://github.com/the-shy123456/thesis-docx) | [`df5ad2e8`](https://github.com/the-shy123456/thesis-docx/tree/df5ad2e8c5e786ecf4fcfd8023b6ed4f789a38dc) | MIT |
| [ml4t/skills](https://github.com/ml4t/skills) | [`649077d4`](https://github.com/ml4t/skills/tree/649077d417345d1cb4ce22f32c8e45b96eec131b) | Apache-2.0 |
| [joshua-zyy/academic-paper-writer](https://github.com/joshua-zyy/academic-paper-writer) | [`6fceefd7`](https://github.com/joshua-zyy/academic-paper-writer/tree/6fceefd7fd9e62db530499dad4c7ca732e0c60c1) | MIT |
| [anthropics/skills](https://github.com/anthropics/skills) | [`c82f95bc`](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0) | [docx](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/docx/LICENSE.txt) · [pdf](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/pdf/LICENSE.txt) · [pptx](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/pptx/LICENSE.txt) · [xlsx](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/xlsx/LICENSE.txt) · [webapp-testing](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/webapp-testing/LICENSE.txt) 均为 Apache-2.0 |
| [anthropics/knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins) | [`cda82fc8`](https://github.com/anthropics/knowledge-work-plugins/tree/cda82fc853026cda5cfac488ea6d931cf5c89859) | Apache-2.0 |
| [carrot-wangqian/chinese-thesis-writing-skills](https://github.com/carrot-wangqian/chinese-thesis-writing-skills) | [`0647bcb4`](https://github.com/carrot-wangqian/chinese-thesis-writing-skills/tree/0647bcb4f8d5d761d5a18942feba843f2413fc52) | MIT |
| [peta-webster/thuthesis-authoring](https://github.com/peta-webster/thuthesis-authoring) | [`efed7fe6`](https://github.com/peta-webster/thuthesis-authoring/tree/efed7fe6f29e0a3676d43753ebd65f3d88373687) | MIT |

如需使用上游原版，先打开对应仓库核对 README、依赖、许可证和脚本权限，再按该版本的安装说明操作。不要把单独一个依赖其他文件的 SKILL.md 当成完整软件包。先用公开样本检查联网、写文件和引用行为，再决定是否用于自己的论文。
