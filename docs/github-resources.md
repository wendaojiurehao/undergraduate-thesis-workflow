# GitHub 论文技能与 Agent 来源

[返回使用指南](agents.md) · [查看本地技能](../skills/undergrad-thesis/SKILL.md)

以下链接固定到核对过的 Git 提交。点击名称可以阅读原始定义。上游工具可能依赖模型、脚本、数据库或付费服务，本项目只提供索引和自主编写的中文辅导配置。运行本地配置工具不会下载这些项目。

## 15 个可选技能

| 任务 | 对应 GitHub 文件 | 本科生可以怎么用 |
| --- | --- | --- |
| 开题 | [brainstorming-research](https://github.com/Norman-bury/research-writing-skill/blob/6f7959554b4614d879d79cb4ece9ed04a7c8a88c/skills/brainstorming-research/SKILL.md) | 比较两个题目的研究范围与章节安排 |
| 人文社科 | [writing-humanities](https://github.com/Norman-bury/research-writing-skill/blob/6f7959554b4614d879d79cb4ece9ed04a7c8a88c/skills/writing-humanities/SKILL.md) | 用反例检查文本论证 |
| 章节写作 | [writing-chapters](https://github.com/Norman-bury/research-writing-skill/blob/6f7959554b4614d879d79cb4ece9ed04a7c8a88c/skills/writing-chapters/SKILL.md) | 以一节为单位检查提纲和段落任务 |
| 多章统筹 | [paper-orchestration](https://github.com/Norman-bury/research-writing-skill/blob/6f7959554b4614d879d79cb4ece9ed04a7c8a88c/skills/paper-orchestration/SKILL.md) | 整理跨章节的修改顺序与依赖 |
| 综述 | [literature-review](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/literature-review/SKILL.md) | 规划检索、筛选和研究比较 |
| 引文 | [citation-management](https://github.com/K-Dense-AI/scientific-agent-skills/blob/157fc7be3a4b6784821be0b58fa19d69b26990e0/skills/citation-management/SKILL.md) | 核对题录字段与导出格式，另读原文确认论断 |
| 实验 | [academic-experiments](https://github.com/joshua-zyy/academic-paper-writer/blob/6fceefd7fd9e62db530499dad4c7ca732e0c60c1/skills/academic-experiments/SKILL.md) | 区分新运行结果、已有记录和未验证计划 |
| 量化研究 | [data-leakage](https://github.com/ml4t/skills/blob/649077d417345d1cb4ce22f32c8e45b96eec131b/concepts/data-leakage/SKILL.md) | 检查训练和测试数据之间的信息泄漏 |
| 图表 | [academic-figure](https://github.com/joshua-zyy/academic-paper-writer/blob/6fceefd7fd9e62db530499dad4c7ca732e0c60c1/skills/academic-figure/SKILL.md) | 核对数据、轴、单位和图注 |
| 中文修订 | [academic-writing-skills-zh-cn](https://github.com/WenyuChiou/academic-writing-skills/blob/4ef6aea5486633ff0883f6116700d4df5ff0865a/skills/academic-writing-skills-zh-cn/SKILL.md) | 逐句比对摘要、正文与证据的表述范围 |
| 模拟审阅 | [paper-review-zh-cn](https://github.com/WenyuChiou/academic-writing-skills/blob/4ef6aea5486633ff0883f6116700d4df5ff0865a/skills/paper-review-zh-cn/SKILL.md) | 按严重程度排列中文稿件的修改意见 |
| 计算机论文 | [academic-reviser](https://github.com/joshua-zyy/academic-paper-writer/blob/6fceefd7fd9e62db530499dad4c7ca732e0c60c1/skills/academic-reviser/SKILL.md) | 依次复核证据、论证和语言 |
| Word 导出 | [md-to-word](https://github.com/ls-open/md-to-word/blob/1ee29d59520c09749589eebcd51f8ff5a8174109/skills/md-to-word/SKILL.md) | 在副本上测试 Markdown、公式与引文转换 |
| 格式检查 | [thesis-docx](https://github.com/the-shy123456/thesis-docx/blob/df5ad2e8c5e786ecf4fcfd8023b6ed4f789a38dc/SKILL.md) | 对照学校要求复查 Word 样式及分节 |
| 答辩选读 | [academic-defense-beamer](https://github.com/bahayonghang/academic-writing-skills/blob/3f908f9866b9d086909494c3acdb46fd61a66054/academic-writing-skills/academic-defense-beamer/SKILL.md) | 上游面向已有 XeLaTeX 硕博项目，本科生可参考讲稿结构 |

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

如需使用上游原版，先打开对应仓库核对 README、依赖、许可证和脚本权限，再按该版本的安装说明操作。不要把单独一个依赖其他文件的 SKILL.md 当成完整软件包。先用公开样本检查联网、写文件和引用行为，再决定是否用于自己的论文。
