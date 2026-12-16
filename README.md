# AIStudio + DSH-Tavern 联动参考

> 面向 Google AI Studio 与项目工程侧的 **DSH Tavern 宿主接入说明**。  
> 本仓库是非官方参考资料，不包含 AIRP 的世界观正文，也不是可直接安装的插件或人物卡。  
> 以 `flizzywine/dsh-tavern` 公开文档与源码为准；上游更新后请重新核对接口。

## 这个仓库解决什么

当 Google AI Studio 要为一张程序主导型卡包开发前端和 GameMode 引擎时，需要先弄清楚三件事：

1. **宿主是什么**：DSH Tavern 已经提供哪些能力，哪些事情不需要重写。
2. **AI Studio 要做什么**：交付的是一个随人物卡打包的插件，包含服务端引擎（`index.mjs`）、浏览器界面（`client.js`）和 `.dshcard` 卡包。
3. **前端运行在哪里**：浏览器代码运行在 Tavern/DSH 页面内，使用宿主提供的 React、`tavernUi` 接口和页面容器，而不是独立的网站或 iframe。

本仓库把这三点整理成可以直接交给工程侧阅读的参考手册，并标出了公开接口、样例边界和必须验证的事项。

## 先读哪几篇

| 顺序 | 文档 | 适合谁 |
| --- | --- | --- |
| 1 | [AI Studio 任务书与项目映射](docs/05-AIStudio任务书与项目映射.md) | 负责整体方案、产品设计和分工的 AI Studio 成员 |
| 2 | [宿主、运行环境与分工](docs/01-宿主与运行环境.md) | 第一次接触 DSH Tavern 的开发者 |
| 3 | [GameMode 接口与状态生命周期](docs/02-GameMode接口与状态生命周期.md) | 服务端引擎、规则和 LLM 编排开发者 |
| 4 | [前端环境与界面接入](docs/03-前端环境与界面接入.md) | UI/交互开发者 |
| 5 | [卡片打包、安装与开发调试](docs/04-卡片打包与开发调试.md) | 工程整合、发布和测试负责人 |
| 6 | [上游源码与文档索引](docs/06-上游源码与文档索引.md) | 需要核对原文或继续追踪版本的人 |
| 7 | [模拟现实、信息流与剧情委托接入](docs/07-模拟现实与剧情驱动接入.md) | 负责程序模拟、朋友圈/传闻、委托、剧情编排的引擎与模型编排开发者 |
| 8 | [下一步行动候选项与防打转](docs/08-下一步行动候选项与防打转.md) | 负责对话选项、行动建议、场景节奏和防停滞的引擎与模型编排开发者 |

## 一分钟结论

- **宿主**：DSH Tavern（基于 DSH 的 Agent 酒馆）负责人物卡、对话/回合、模型配置、插件加载、存档、回退、停止和页面壳。
- **交付物**：一份包含内嵌插件的 `.dshcard` 卡包；插件分为服务端 `index.mjs` 与浏览器 `client.js`（可含本地模块和 `assets/`）。
- **服务端引擎**：通过 `ctx.tavern.gameMode({ name, title, version, create, advance, project, ... })` 注册，自己维护权威状态，页面只收到 `project()` 的投影。
- **前端**：通过 `ctx.tavernUi.registerGameModeView({ name, presentation, lobby, render, stage? })` 注册。复杂自定义沙盘优先用 `presentation: 'page'`；需要借用 Tavern 视觉小说舞台时再用 `presentation: 'stage'`。
- **交互链路**：`start(input)` → 服务端 `create({ input })`；页面 `advance(input)` → 服务端 `advance({ input })` → 保存新状态 → `project(state)` 更新页面。页面不直接改权威状态。
- **运行环境**：浏览器代码运行在 DSH 页面内，固定使用 `window.__ModuleLoader__.load(...)` 和 `require('react')`；没有 npm 安装步骤，不保证任意第三方 `require` 可用。
- **模型**：使用玩家在 Tavern 中配置的模型；GameMode 的 `agent()` 不会自动继承普通故事、世界书或工具，必须由引擎显式传入上下文。

## 目录

```text
.
├─ README.md
├─ .gitignore
└─ docs/
   ├─ 01-宿主与运行环境.md
   ├─ 02-GameMode接口与状态生命周期.md
   ├─ 03-前端环境与界面接入.md
   ├─ 04-卡片打包与开发调试.md
   ├─ 05-AIStudio任务书与项目映射.md
   ├─ 06-上游源码与文档索引.md
   ├─ 07-模拟现实与剧情驱动接入.md
   └─ 08-下一步行动候选项与防打转.md
```

## 基准信息

本参考核对日期：**2026-12-16**（America/Los_Angeles）。

| 项目 | 本次核对值 |
| --- | --- |
| `dsh-tavern` 主线提交 | `468e643fb0c1f28a8cebc6e047bbdc30722a23f5`（2026-12-16） |
| `dsh-profile-tavern` 包版本 | `3.7.0` |
| 宿主接口 `ctx.tavern.apiVersion` | `8` |
| 浏览器接口 `ctx.tavernUi.apiVersion` | `13` |
| 早期程序引擎样例 | `flizzywine/dshcard-linwei` 主线，提交 `6ca3420479b2c44f8c89c21be2455f1d9d546ca2`（2026-12-15） |

接口版本只向后兼容、按能力增量扩展；开始开发前仍应检查 `ctx.tavern.capabilities` 与 `plugin-api*.md` 的最新内容。

## 三条原始链接

- 宿主官网与源码：[flizzywine/dsh-tavern](https://github.com/flizzywine/dsh-tavern)
- 早期程序式引擎卡样例：[flizzywine/dshcard-linwei](https://github.com/flizzywine/dshcard-linwei)
- 插件接口总览：[presets/tavern/skills/tavern-plugin/references/plugin-api.md](https://github.com/flizzywine/dsh-tavern/blob/main/presets/tavern/skills/tavern-plugin/references/plugin-api.md)

## 不是本仓库负责的内容

- 不修改、不 fork DSH Tavern 本体，也不依赖 Tavern 内部源码路径。
- 不重新设计人物卡、世界书、剧本库和宿主 UI 壳；这些由宿主提供。
- 不决定 AI Studio 的具体界面视觉和产品文案。
- 不包含任何模型 API Key、玩家密钥、个人数据或未公开的 AIRP 设定。
