# 主题锚点核验

主题：`plugin-runtime` · 插件接口与变量结算
适用版本：`3.7.0`
安装提交：`98203e5019c03c1979842134d690c01fd9fdee23`
生成方式：由 `记录.yml` 中的路径、符号或原文片段按当前证据根重新定位；行号不在手写记录中保存。

| 事实编号 | 证据来源 | 证据根 | 路径 | 符号 | 当前行号 | 片段哈希 | 状态 |
|---|---|---|---|---|---|---|---|
| plugin.manifest.api-version | 源码 | install | `tavern-plugin/lib/domain/plugin-manifest.js` | TAVERN_PLUGIN_API_VERSION | 1 | 75d24a47bfda | 命中 |
| plugin.manifest.api-version | 源码 | install | `tavern-plugin/lib/domain/plugin-manifest.js` | pluginManifestProblem | 6 | 3f5071bb9b6b | 命中 |
| plugin.capabilities.runtime | 源码 | install | `tavern-plugin/lib/plugin-api.js` | capabilities | 206 | 7bd7b5ac711e | 命中 |
| plugin.capabilities.runtime | 源码 | install | `tavern-plugin/lib/plugin-api.js` | createTavernPluginApi | 173 | 956b8d16c120 | 命中 |
| plugin.scope.card | 源码 | install | `tavern-plugin/lib/domain/card-plugins.js` | createCardPlugins | 45 | 4870e2165c95 | 命中 |
| plugin.scope.card | 源码 | install | `tavern-plugin/lib/plugin-api.js` | createTavernPluginApi | 173 | 956b8d16c120 | 命中 |
| plugin.data.scope-and-size | 源码 | install | `tavern-plugin/lib/domain/plugin-data-store.js` | MAX_PLUGIN_DATA | 6 | 73bdacce8d31 | 命中 |
| plugin.data.scope-and-size | 源码 | install | `tavern-plugin/lib/plugin-api.js` | saveTurnData | 1313 | ac3aee728393 | 命中 |
| plugin.game-mode.transaction | 源码 | install | `tavern-plugin/lib/domain/plugin-game-mode.js` | UNDO_TURNS | 26 | 77f14c864dbc | 命中 |
| plugin.game-mode.transaction | 源码 | install | `tavern-plugin/lib/domain/plugin-game-mode.js` | MAX_FRAMES | 26、68 | 77f14c864dbc、f216e224eeda | 命中 |
| plugin.game-mode.transaction | 源码 | install | `tavern-plugin/lib/domain/plugin-game-mode.js` | createPluginGameModes | 206 | 168e367a0868 | 命中 |
| plugin.task.limits | 源码 | install | `tavern-plugin/lib/domain/plugin-task-execution.js` | MAX_PLUGIN_TASK_TOOL_RESULT | 9 | 13c726015539 | 命中 |
| plugin.task.limits | 源码 | install | `tavern-plugin/lib/domain/plugin-task-execution.js` | MAX_TASK_TOOLS | 11 | 4059f862d25d | 命中 |
| plugin.task.limits | 源码 | install | `tavern-plugin/lib/domain/plugin-task-execution.js` | MAX_TOOL_CALLS_PER_TASK | 12 | 4642d5e13afa | 命中 |
| plugin.task.limits | 源码 | install | `tavern-plugin/lib/domain/plugin-task-execution.js` | SETTLEMENT_TASK_TIMEOUT_MS | 14 | 64f7c1602701 | 命中 |
| plugin.task.limits | 源码 | install | `tavern-plugin/lib/domain/plugin-task-execution.js` | createPluginTaskExecution | 45 | 4d1e888796a0 | 命中 |
| plugin.game-mode.handoff | 源码 | install | `tavern-plugin/lib/domain/plugin-game-mode.js` | normalizeHandoffConfig | 123 | d8291cc10e88 | 命中 |
| plugin.media.limits | 源码 | install | `tavern-plugin/lib/domain/plugin-media.js` | DEFAULT_MAX_ITEMS | 10 | 896ba92449b8 | 命中 |
| plugin.media.limits | 源码 | install | `tavern-plugin/lib/domain/plugin-media.js` | MAX_DATA_BYTES | 12 | 392c4c6add78 | 命中 |
| plugin.media.limits | 源码 | install | `tavern-plugin/lib/domain/plugin-media.js` | MAX_ISSUED_PER_TURN | 13 | ba5e8246506f | 命中 |
| plugin.media.limits | 源码 | install | `tavern-plugin/lib/domain/plugin-media.js` | createPluginMedia | 167 | 4354bbc04729 | 命中 |
| plugin.callback.default-timeout | 源码 | install | `tavern-plugin/lib/domain/plugin-callback.js` | bounded | 2 | e1090bc2a5b3 | 命中 |
| plugin.callback.default-timeout | 源码 | install | `tavern-plugin/lib/plugin-api.js` | PLUGIN_TIMEOUT_MS | 60、153、2213、3158、3189 | 00078228cd56、fd12b4ddd5e5、baaf4317cc9e、f18746d5dfd6、0edb72cc983f | 命中 |
| plugin.programmatic.mvu-and-worldbook | 源码 | install | `tavern-plugin/lib/plugin-api.js` | registerMvuController | 971、1002、1006、1017、1023 | 2aa10b866f19、6373ff57fb12、a325b76b1695、26ab090031e7、a78e0ea1ee4d | 命中 |
| plugin.programmatic.mvu-and-worldbook | 源码 | install | `tavern-plugin/lib/plugin-api.js` | registerWorldbookGate | 2439 | 498b1268dbbd | 命中 |
| plugin.programmatic.actions-and-sections | 源码 | install | `tavern-plugin/lib/plugin-api.js` | registerPlayerAction | 911 | e20a44db707c | 命中 |
| plugin.programmatic.actions-and-sections | 源码 | install | `tavern-plugin/lib/plugin-api.js` | turnSection | 2329 | 13a45e8a64f3 | 命中 |
| plugin.programmatic.actions-and-sections | 源码 | install | `tavern-plugin/lib/plugin-api.js` | candidateSection | 2339 | 42867da3c46a | 命中 |
| plugin.programmatic.actions-and-sections | 源码 | install | `tavern-plugin/lib/plugin-api.js` | settlementSection | 2338 | 4d98b5ca0f71 | 命中 |
| plugin.programmatic.actions-and-sections | 源码 | install | `tavern-plugin/lib/plugin-api.js` | onTurnSettled | 1086 | d09bcc3bb76f | 命中 |
| plugin.mcp.card-workbench | 源码 | install | `bin/card-workbench-cli.mjs` | initCardWorkspace | 150 | 5be817f919bf | 命中 |
| plugin.mcp.card-workbench | 源码 | install | `bin/card-workbench-cli.mjs` | resolveMcpInvocation | 126 | 24333ed1fd83 | 命中 |
| plugin.mcp.card-workbench | 源码 | install | `bin/card-workbench-cli.mjs` | runCardMcp | 244 | 0b76d00c4f12 | 命中 |
| plugin.mcp.card-workbench | 源码 | install | `tavern-plugin/lib/card-mcp.js` | createCardWorkbenchRuntime | 186 | ad6f029ef5c0 | 命中 |
| plugin.mcp.card-workbench | 源码 | install | `tavern-plugin/lib/card-mcp.js` | createMcpHandler | 499 | 56e8023fd5f3 | 命中 |
| plugin.skill.card-workbench-vs-play | 源码 | install | `tavern-plugin/lib/tools/skills.js` | tavern_read_skill | 54、84、93 | 1f38c4271428、dd36c9446449、c13579f47a5b | 命中 |
| plugin.skill.card-workbench-vs-play | 源码 | install | `tavern-plugin/lib/tools/skills.js` | tavern_save_skill | 112 | 4943403cfd1e | 命中 |
| plugin.skill.card-workbench-vs-play | 源码 | install | `tavern-plugin/lib/tools/skills.js` | tavern_use_skill | 72 | b6d958e0df86 | 命中 |
| plugin.skill.card-workbench-vs-play | 源码 | install | `tavern-plugin/lib/tools/skills.js` | tavern_read_skill_reference | 54、84 | 1f38c4271428、dd36c9446449 | 命中 |
| plugin.ui.api-version | 源码 | upstream | `tavern-plugin/src/client/features/plugin-extensions.js` | — | 512 | 116c429c1c38 | 命中 |
| plugin.ui.panel-stage | 源码 | upstream | `tavern-plugin/src/client/features/plugin-extensions.js` | — | 659 | 2b2e8f20825a | 命中 |
| plugin.ui.panel-stage | 源码 | upstream | `tavern-plugin/src/client/features/plugin-extensions.js` | — | 654 | 9024066716df | 命中 |
| plugin.ui.retired-stage-view | 源码 | upstream | `tavern-plugin/src/client/features/plugin-extensions.js` | registerStageView | 1046 | 1325dbd9ed95 | 命中 |
| plugin.ui.card-list-compat | 源码 | upstream | `tavern-plugin/src/client/features/plugin-extensions.js` | registerCardListView | 1277 | 7d034bd5c950 | 命中 |
| plugin.ui.card-list-compat | 源码 | upstream | `tavern-plugin/src/client/features/plugin-extensions.js` | — | 1276 | 8066ab57c3e3 | 命中 |
| plugin.ui.card-list-compat | 安装内插件接口参考 | install | `presets/tavern/skills/tavern-plugin/references/plugin-api-ui.md` | registerCardListView | 635 | 33c843d8f58a | 命中 |
| plugin.ui.reference-coverage | 安装内插件接口参考 | install | `presets/tavern/skills/tavern-plugin/references/plugin-api-ui.md` | registerGameModeView | 28、78 | 45bb3b11affe、21bc42ebe02f | 命中 |
