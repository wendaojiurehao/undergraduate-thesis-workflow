# 本科论文 Agent 使用指南

[主页](../README.md) · [62 个 GitHub 技能与上游角色](github-resources.md) · [本地技能文件](../skills/undergrad-thesis/SKILL.md)

**Skill** 描述完成一类任务的方法。**Agent 角色**限定本轮该看什么、做什么和交付什么。这里提供一套本地技能和九个中文角色，可按需单独使用。第三方资源均为可选参考。

## 第一次使用，直接复制一张卡

点开下表中的角色名称，从卡片标题开始复制正文到对话框，再粘贴示例提问和获准使用的材料。无需安装客户端。使用前确认院系允许的辅助范围，按要求保留[使用记录](../templates/AI使用记录.md)。

| 角色卡 | 可以直接问 | 结果填到哪里 |
| --- | --- | --- |
| [选题顾问](../skills/undergrad-thesis/references/thesis-scope.md) | 只有两校预约说明，没有问卷。请比较“学生满意度”和“指引完整性”两个选题。 | [导师沟通](../templates/导师沟通.md) |
| [文献整理员](../skills/undergrad-thesis/references/thesis-literature.md) | 只有题目“高校图书馆座位预约信息完整性”。请设计两条检索式，列出筛选条件。 | [文献矩阵](../templates/文献矩阵.md) |
| [引文核查员](../skills/undergrad-thesis/references/thesis-citation.md) | 条款只说“逾期释放”。我的结论是“不允许重新预约”，请逐句核对。 | [证据台账](../templates/证据台账.md) |
| [方法审查员](../skills/undergrad-thesis/references/thesis-method.md) | 只在班群发放问卷，能否推断全校学生的预约体验？ | [研究协议](../templates/研究协议.md) |
| [数据与图表复核员](../skills/undergrad-thesis/references/thesis-data.md) | 模拟数据共 40 人，10 人未尝试，18 人觉得容易。分别计算两种分母下的比例。 | [证据台账](../templates/证据台账.md) |
| [章节编辑](../skills/undergrad-thesis/references/thesis-editor.md) | 对照我的结果段，指出摘要中哪些用词比实际证据更强。 | [章节写作](../templates/章节写作.md) |
| [模拟评阅人](../skills/undergrad-thesis/references/thesis-review.md) | 导师批注“外推过度”。请检查修改稿有没有把两校样本说成全国情况。 | [导师沟通](../templates/导师沟通.md) |
| [格式检查员](../skills/undergrad-thesis/references/thesis-format.md) | 我只有目录截图。请列出能检查的项目和需要 Word 源文件才能确认的项目。 | [交付清单](../templates/交付清单.md) |
| [答辩陪练](../skills/undergrad-thesis/references/thesis-defense.md) | 请根据我的研究摘要，从为什么选这两所学校开始，每轮只问一题。 | [答辩提纲](../templates/答辩提纲.md) |

## 练习一次从证据到答辩的交接

假设学生在[校园案例](../examples/campus.md)里写了“乙校禁止学生重新预约”，手头的规则只有“请在开始后 20 分钟内签到，逾期释放”。

1. **引文核查员**应标出“禁止”缺少依据。现有文字只说明逾期会释放座位。把原文位置和待查的帮助页记入台账。
2. **章节编辑**拿到原句与核查结果后，可建议改为“乙校这段说明未写明释放后能否重新预约”。学生回查原文后决定是否采用。
3. **答辩陪练**追问“如果在另一页找到了重新预约入口，你的结论需要改在哪里？”先自己回答，再继续下一轮。

用同一个助手分步检查属于自查。模拟评阅不等于导师意见。不要上传未授权全文、原始问卷、身份信息或保密材料。

## 在项目中启用

从仓库根目录运行 Python 3。下例以当前目录为目标，若论文项目在别处，把点号改为已存在的项目路径。**默认只预览**，选择自己的客户端运行一行即可。

```bash
python setup_agents.py codex --project .
python setup_agents.py claude --project . --role citation --role review
python setup_agents.py opencode --project . --role defense
```

检查终端列出的路径后，在所选命令末尾加 `--apply`。例如要在 OpenCode 中启用全部角色，执行 `python setup_agents.py opencode --project . --apply`。重新打开目标项目。

| 客户端 | 项目内写入位置 | 新对话示例 |
| --- | --- | --- |
| Codex | `.agents/skills/undergrad-thesis/` | `$undergrad-thesis 请用引文核查员检查以下句子和原文。` |
| Claude Code | `.claude/agents/` | `请使用 thesis-citation 核对下面这条引文。` |
| OpenCode | `.opencode/agents/` | `@thesis-defense 根据我的摘要，每次只问一题。` |

Claude Code 和 OpenCode 可重复指定 `--role`，省略时复制全部。可选值为 `scope`、`literature`、`citation`、`method`、`data`、`editor`、`review`、`format`、`defense`。Codex 用一个完整技能按任务读取角色。可以通过 `python setup_agents.py --help` 查看参数。

[配置脚本](../setup_agents.py)只复制本仓库的文本文件，不安装外部依赖或更改全局配置。相同内容会跳过，发现不同的同名文件会在写入前停止。停用时只移除此次新增的配置文件，保留已有配置。配置过程无需联网，实际对话是否向模型服务发送材料取决于所用客户端和模型。
