# 外部 Agent 使用卡片工作台 MCP 与 Skill

状态：当前有效。对应 DSH Tavern `3.7.0`，安装提交 `7222d2fc847bbd7e7891634400736b3a27ab2b0f`。

这份文件供 Codex、AGY、Gemini 等外部 Agent 在被要求读取、修改、校验或打包人物卡时使用。它不改变 AIRP 三方分工：只负责世界、人物、剧情和文风正文的内容 Agent 仍按 [内容 Agent 创作交接](/协作与模板/内容Agent创作交接.md) 工作；只有用户明确把改卡、变量或卡包任务交给外部 Agent 时，才使用这里的卡片工作台工具。

给 Codex 发送技术修改任务时，可直接使用 [Codex 卡片工作台 MCP 通用开场模板](/协作与模板/Codex卡片工作台通用开场模板.md)；纯内容创作用 [Codex 内容创作通用开场模板](/协作与模板/Codex通用开场模板.md)，两者不要混用。

## MCP 提供什么

MCP 是外部 Agent 调用 DSH Tavern 卡片工具的标准接口。`dsh-tavern card mcp` 通过标准输入输出连接外部 Agent，直接读取本地人物卡、世界书和预设，不需要先启动酒馆网页服务。

当前安装的独立 MCP 可列出 17 个 `tavern_*` 工具。它们覆盖人物卡读写、世界书与预设、MVU、用户 Skill 和卡包校验，但不能代替 DSH Tavern 浏览器、真实模型或媒体验收。

这里说的是 DSH Tavern 的卡片工作台 MCP，不是查询 GitHub Issue、PR 或仓库的 GitHub MCP。两套接口的用途和配置不能混用。

## 在专用目录中初始化

先确认当前命令支持 `card`：

```bash
dsh-tavern card --help
```

如果要修改默认卡片库，可以直接在专用人物卡目录初始化：

```bash
dsh-tavern card workspace init "<人物卡目录>"
```

如果只是试验或隔离测试，给 `--data-dir` 指定单独的数据目录：

```bash
dsh-tavern card workspace init "<人物卡目录>" --data-dir "<隔离数据目录>"
```

不传 `--data-dir` 时，MCP 使用默认 DSH Tavern 数据目录；在默认目录改卡，会直接改动本机酒馆可见的卡片库。做格式试验、迁移或自动修改前，优先使用独立数据目录。

初始化后，在目标目录重新打开外部 Agent 会话，再用该客户端的 MCP 工具列表确认 `dsh-card-workbench`。安装路径变化或配置需要重建时，使用 `--force` 刷新项目级配置。

### 初始化写入的项目级配置

| 路径 | 作用 |
|---|---|
| `.agents/plugins/dsh-card-workbench/plugin.json` | AGY 项目级插件声明 |
| `.agents/plugins/dsh-card-workbench/mcp_config.json` | AGY 的本地 MCP 启动命令 |
| `.agents/skills` 或 `.agents/skills.json` | 指向或登记 DSH Tavern 安装内的 `presets/tavern/skills`；可建软链接时创建链接，否则写清单 |
| `.codex/config.toml` | 追加或更新 `[mcp_servers.dsh-card-workbench]`，不覆盖其他配置 |

这些配置只作用于目标目录；切换到其他项目时，该目录的 MCP 与 Skill 配置不随会话加载。初始化不会把卡片工具装进 AIStudio；AIStudio 仍通过网页工程、GitHub 同步和最终 `.dshcard` 文件协作。

手动接入其他支持本地标准输入输出 MCP 的客户端时，启动命令是：

```bash
dsh-tavern card mcp [--data-dir <数据目录>] [--card <cards/人物卡文件>]
```

## 当前 17 个工具

| 用途 | 工具 |
|---|---|
| 资源定位 | `tavern_list_resources` |
| 人物卡读取、复制与校验 | `tavern_read_card`、`tavern_copy_card`、`tavern_validate_card` |
| 人物卡字段与文字修改 | `tavern_update_card`、`tavern_replace_card_text` |
| 封面 | `tavern_set_card_cover` |
| MVU 与迁移审计 | `tavern_mvu_overview`、`tavern_apply_mvu`、`tavern_audit_card` |
| 世界书与预设 | `tavern_lorebook`、`tavern_preset` |
| 卡包检查与打包 | `tavern_pack_dshcard` |
| 记忆与用户 Skill | `tavern_memory`、`tavern_read_skill`、`tavern_read_skill_reference`、`tavern_save_skill` |

工具会按本次调用的目标读取或保存对应文件。修改人物卡前先调用 `tavern_read_card` 或搜索定位字段；用户没有明确要求修改时，只读和讨论不应产生写入。

## 两种 Skill 不要混淆

这里的 Skill 有两层，含义不同：

1. **外部 Agent 或卡片工作台使用的 Skill**：安装内的 `presets/tavern/skills/*/SKILL.md` 和用户 Skill 目录，告诉 Agent 怎样建卡、适配 MVU、制作舞台、排查问题等。`dsh-tavern card workspace init` 会登记安装内的 Skill；`tavern_read_skill` 与 `tavern_save_skill` 用于读取或编辑卡片工作台中的用户 Skill。
2. **游戏内世界书 `[skill]` 条目**：AIRP 卡中标题写为 `[skill] 名称` 或 `[skill-ref:父级]` 的世界书条目，由宿主在前台对局中整理成目录，模型用 `tavern_use_skill` 按需读取正文。它是游戏内容，不是 `presets/tavern/skills` 下的操作说明。

因此，不能用 `tavern_save_skill` 创建游戏内世界书 Skill；应通过世界书工具或人物卡内容维护这些条目。反过来，`tavern_use_skill` 是游玩中的模型工具，不属于独立卡片工作台 MCP 的 17 个工具。

## 与宿主页面和 AIS 前端边界的关系

卡片工作台 MCP 能写入人物卡、世界书、预设、MVU 和卡包，但它不打开宿主页面，也不提供最终浏览器布局。受影响的界面由谁制作、宿主已经提供哪些控件，见 [宿主页面格局与 AIS 前端边界](/协作与模板/宿主页面格局与AIS前端边界.md)。

- 修改普通文字卡、MVU 卡和世界书结构后，还要导入 DSH Tavern，检查实际正文、变量结算和右侧状态。
- 修改程序型卡的随卡插件或侧栏后，还要验证插件加载、后台结算以及插件注册的界面。`registerStatusSection` 等界面接口不由这 17 个卡片工具直接执行。
- 修改 `dsh.json`、舞台素材或页面资源后，要检查舞台模式、素材解析、媒体播放和窄屏布局。
- 独立卡片工作台 MCP 没有 `tavern_read_play_chat` 等宿主调试工具，也没有浏览器、状态回退或真实模型运行结果。外部 Agent 不能仅凭工具返回“保存成功”就声称页面已通过实机验证。

卡包、变量、插件和页面进入 DSH Tavern 后，按 [DSH-Tavern验收清单](/协作与模板/DSH-Tavern验收清单.md) 分别记录静态、导入、变量、世界书、界面、媒体和模型结果。

## 推荐工作顺序

1. 建专用人物卡目录；试验时同时指定隔离数据目录，并重新打开外部 Agent 会话。
2. 用 `tavern_list_resources` 确认当前卡库和默认人物卡，再按需读取或搜索目标字段。
3. 只提交用户明确要求的最小修改；需要修改程序型卡时，保留原卡或使用隔离目录。
4. 用 `tavern_validate_card` 检查格式；含随卡插件时再检查并打包 `.dshcard`。
5. 把生成物导入隔离 DSH Tavern，按四类卡的实际流程验证。浏览器、媒体和真实模型没有运行时，保持未实机确认。
6. 汇报时分开写文件改动、校验结果、浏览器结果、变量结果和未确认项。

完整工作区初始化由当前安装的 `bin/card-workbench-cli.mjs` 实现；17 个工具由 `tavern-plugin/lib/card-mcp.js` 组装；用户 Skill 与游戏内 Skill 的区别由 `tavern-plugin/lib/tools/skills.js` 和世界书 Skill 主题记录确认。
