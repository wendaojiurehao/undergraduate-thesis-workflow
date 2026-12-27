# 自动维护系统

本项目通过 GitHub Actions 运行只读巡检和受限修复。机器人只在测试与独立审查通过后创建拉取请求；**不会自动合并、打标签或发布版本**。

## 启用

在仓库 `Settings → Secrets and variables → Actions` 添加 Repository secret：

- `OPENCODE_API_KEY`：OpenCode Console 或 Go 的 API Key，只授予模型请求权限。请使用服务账号密钥或单独创建的密钥。

模型默认是 `opencode-go/deepseek-v4.1-flash`。若使用按量付费的 Console，新建 Repository variable `AUTOMATION_MODEL`，设为 `opencode/gpt-6-luna` 或[模型列表](https://opencode.ai/docs/console/models/)中的其他工具调用模型。未配置密钥时工作流会跳过模型调用，不产生费用。

GitHub Models 已于 2026 年 7 月停用，本项目不依赖它。密钥只传给调用模型的步骤，不传给测试步骤；创建分支和 PR 的 GitHub 令牌不传给模型步骤。

## 运行方式

| 触发 | 行为 |
| --- | --- |
| 每天 `09:23 UTC` | 先运行现有检查。失败则生成修复任务；通过则只读审计，仅在有具体缺陷时尝试修复 |
| Actions 页面手动运行 `auto` | 同上 |
| 手动运行 `audit` | 只读巡检，不改文件，报告写入运行摘要 |
| 手动运行 `fix` 并填写任务 | 修复一条已说明的任务，仍需通过检查与审查 |
| 手动运行 `fix` 并填写 Issue 编号 | 只处理已开放且带有 `automation` 标签的 Issue |
| Issue 添加 `automation` 标签 | 将该 Issue 作为任务。Issue 内容视为不可信输入 |
| 存在未关闭的 `automation/*` PR | 跳过本次自动运行，避免任务叠加 |

## 安全边界

- `.opencode/agents/automation-maintainer.md` 禁止模型使用终端、联网、询问用户或编辑流程文件。
- `.automation/config.json` 限制可改路径、8 个文件、500 行差异、200 KiB 单文件，并拒绝常见凭据格式。`.opencode/*`、`.github/*`、自动化脚本与核心测试不可由模型修改。
- 每次尝试都从干净的主分支开始。补丁必须通过完整检查（含浏览器离线测试）和只读审查 `APPROVE`；最多尝试 2 次。失败时恢复工作区并报告失败。
- 密钥、令牌和 `.automation-run/` 不进入提交。报告只保留在 Actions 摘要与短期工作区中。
- Actions 的机器权限可以写仓库，因此信任边界仍是 GitHub Actions 与已审核的主分支代码。不要通过 `workflow_dispatch` 运行未合并到主分支的流程修改。

## 本地检查与模拟

运行 `python tests/automation.py` 测试路径限制、凭据拦截、重试与发布逻辑；正常检查也已包含它。可用 `python scripts/automation.py ...` 查看各子命令。自动任务使用临时目录作为报告目录。

## 暂停与排障

- 暂停：在 Actions 页面禁用 **Automatic maintenance** 工作流；已排队的任务可在该工作流中取消。
- 移除 `OPENCODE_API_KEY` secret 可立即停止模型调用。
- 模型返回格式错误、超过限制或检查失败都会阻止创建 PR，详见 Actions 摘要。默认不自动创建 Issue 或评论，避免失败时产生噪声。
- 花费由模型服务提供方的预算、Go 套餐额度、单次超时和尝试上限共同约束；本系统没有独立的美元计费账本。

本系统属于前两阶段：只读巡检与带门禁的自动修复。自动发布或合并需要另行评审权限模型。
