# AIStudio 网页端 GitHub 同步说明

状态：当前有效。同步流程为页面说法，核实来源是 Google AI Studio 官方同步学习页、开发者文档和版本控制论坛回复；内部工作区保留核对证据。这不是 DSH Tavern 源码机制。

## 两份文件状态

AIStudio 网页工程与 GitHub 仓库分开保存。网页端改动不会自动进入 GitHub，GitHub 上的新提交也不会自动进入网页工程。

| 状态 | 含义 | 处理方式 |
|---|---|---|
| `In Sync` | 网页工程与 GitHub 内容一致 | 可以开始修改 |
| `AI Studio Changes Ready` | 网页端有改动待推送 | 核对提交概要后由用户在界面 Push |
| `Remote Changes Ready` | GitHub 有新改动待拉取 | 先由用户在界面 Pull，再继续修改 |
| `Both Changed` | 两边都有改动 | 进入差异视图，按文件选择保留或同步更新 |

用户截图中的 “Changes in GitHub are ready to be pulled” 属于远端改动待拉取。此时不能直接基于旧网页文件继续开发，更不能把旧网页文件 Push 回 GitHub 覆盖远端。

## 开始工作前

1. 确认当前连接的仓库和分支。网页端通常连接默认分支 `main`。
2. 查看 GitHub 页签的同步状态。存在远端待拉取或双方都改动时，先由用户执行 `Pull Changes`。
3. 出现冲突或保留选项时，按文件核对差异：
   - GitHub 上是 Codex、内容 Agent 或用户刚推送的预期改动，选择 GitHub 版本；
   - 只存在于网页、尚未推送且仍需保留的改动，选择 AI Studio 版本；
   - 同一文件两边都有需要保留的内容时，先选一版作为基础，再补回另一版中必需的内容，复查后才能 Push。
4. 需要分支开发或 PR 审查时，在本地、Codex 或其他 Agent 中完成分支和 PR，合并进主分支后再回 AIStudio Pull。

## Push 前提交概要

Push 和冲突选择由用户在 AIStudio 界面完成。AIStudio 在 Push 前给出以下提交概要供核对：

```text
建议提交标题：
feat(plugin): 接入状态栏与变量回执

改动：
- 

验证：
- 

未验证：
- {{本次仍未执行的 DSH Tavern 导入、浏览器交互、真实模型、媒体或付费生成检查；没有则写“本次无”}}
```

官方页面说明 Gemini 会分析网页端待提交的文件差异并生成 Conventional Commit 提交说明。请用户核对这份说明；界面允许编辑时改成准确概要，不能确认差异或同步状态时明确说明不确定。

## 禁止事项

- 不要求网页端执行 `git status`、`git diff`、建分支、开 PR 或 force push。
- 不把“网页里已经改好”写成“GitHub 已经同步”。
- 遇到 `Force push to <repo-name>` 或强制推送提示时停下来等用户确认。
- 公共参考资料仓库不是网页项目的同步仓库；具体 AIRP 项目代码、私人设定和交付稿只进入本次 AIRP 项目仓库。
