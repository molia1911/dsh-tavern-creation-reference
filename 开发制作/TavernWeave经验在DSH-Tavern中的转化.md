# TavernWeave 经验在 DSH Tavern 中的转化

对应基座：DSH Tavern `3.7.0` · 安装提交 `97e5b0779c79a8bf1b671c59746889b8968e04f0`（`tavernApi` 8，`tavernUi.apiVersion` 14）。

参考来源：[TavernWeave 3.3.2 教程与源码学习](/示例与截图/参考案例/tavernweave/README.md)。TavernWeave 原始材料采用 PolyForm Noncommercial License 1.0.0；本文是面向 DSH Tavern 的独立改写与映射，不复制其脚本或教程正文。精确接口以本仓库对应主题 `记录.yml`、当前安装包内 `presets/tavern/skills/` 参考和实际运行时能力为准。

## 先分清三种“运行位置”

1. **SillyTavern + 酒馆助手（TavernWeave 的原生目标）**：卡内正则、Helper 脚本 iframe、MVU、EJS、STScript 等共同工作。TavernWeave 的 `sillytavern-*` 技能、DB 指南和调试示例都以这套环境为前提。
2. **DeepSeek Harness（TW 的 DSH 插件目标）**：TW 的 `TavernWeave X DSH` 插件包把 24 个工程 Skill、Host Front Door 和神之手面板装进 DSH Agent 客户端，帮助外部编码 Agent 写卡；它不在酒馆游玩会话里替卡执行剧情结算。
3. **DSH Tavern（我们的基座）**：最终加载 `.dshcard`、运行官方 MVU、随卡插件和原生舞台。它虽然提供 Tavern Helper 兼容层和 ST 正则兼容，但也有原生的后台 MVU 结算、程序控制器、世界书闸门、`dsh.rules` 规则工具、卡页面和右侧栏接口。

转化原则：**吸收 TW 的工程方法和质量门禁，不照搬它的 ST 文件格式、API 名称或 DSH Agent 预设当成卡内运行时。**

## 一、前后端到底各自做什么

TW 教程的核心是把三类事情分开：

- **数据与状态（持久层）**：真正需要跨轮记住的状态，如时间、地点、金钱、库存、关系、任务进度、已解锁模块。它的唯一真源必须在持久数据里，不能只是页面 DOM 上显示的字。
- **后端逻辑（判断与计算）**：剧情语义、人物动机、是否答应或欺骗属于模型软判断；数值增减、限额、冷却、阶段联动、重复结算拦截属于程序确定计算。
- **前端与交互（表现层）**：状态栏、开局页、手机、背包、弹窗、内联卡片、按钮与表单。它读取后端状态并呈现，玩家操作通过明确的行动或接口回到后端，再重新读取真实状态刷新页面。

一句话记忆：**正则/模板只负责把字变成固定样子；程序负责判断、写入和保存；模型负责剧情语义。**

### 1. 展示型界面与操作型界面

| 类型 | 例子 | 开发重点 | 常见假完成 |
|---|---|---|---|
| 展示型 | 时间地点、状态栏、任务列表、关系档案 | 读取正确楼层或分支的数据；监听更新；处理空值、长文本、加载中、过期和异常状态；保留当前标签页与滚动位置 | 首次打开显示对了，后续变量变化不刷新；只改了 DOM 文字 |
| 操作型 | 购物、送礼、背包使用、开局设定提交、切换模式 | 点击入口、条件校验、防连点与幂等、真实写入、写后复读、刷新界面、失败反馈与回滚保护 | 点了按钮只改页面文字；连点扣五次钱；切聊天后写入另一个局 |

### 2. “购买按钮”的标准闭环

TW 用购买按钮说明操作型界面的完整链路。转换到 DSH Tavern 时，推荐这样做：

1. **入口**：插件侧栏按钮、卡页面按钮、`registerPlayerAction` 结构化行动，或 `dsh.rules` 动作。
2. **校验**：商品是否存在、余额是否足够、阶段是否允许。校验放在程序或规则引擎里，不靠提示词祈祷。
3. **防重复**：按钮在 Promise 完成前禁用；提交时带 `gameId`、`turn`、`textVersion` 或行动 `requestId`；控制器与规则工具只消费一次行动并清理临时提议字段。
4. **执行与写入**：程序计算扣款、入库和联动，写入官方 MVU 或插件按轮/按局数据。不要用 DOM 修改冒充保存。
5. **写后复读与刷新**：界面重新读取服务端投影、当前楼层 MVU `stat_data` 或插件按轮数据；同时原生 MVU 面板与插件侧栏读到一致值。
6. **反馈与失败处理**：成功显示简短结果；余额不足、条件不满足、版本过期、部分写入失败都给可读错误，不静默吞掉。

在 DSH Tavern 里，如果一次操作会同时影响多个字段，优先让模型只表达意图（或玩家在界面明确选择动作），由程序集中结算，避免模型输出十条路径互相覆盖。

## 二、TW 概念到 DSH Tavern 的映射

| TW / SillyTavern 概念 | DSH Tavern 3.7.0 对应实现 | 转化时怎么选 |
|---|---|---|
| 纯文字卡（blue 常驻 / green 关键词） | 普通人物卡 + 世界书 `constant` / 关键词条目，`scan_depth` 默认 2 | 单场景、轻量玩法优先，不为简单状态硬加插件 |
| MVU 变量与 `<initvar>` | DSH Tavern 内置官方 MVU，开场 `<initvar>`、`<mvu-status/>`、`[mvu_update]` 世界书条目 | 标准 MVU 卡用 `tavern_apply_mvu` 装配；每个开场自带对应初值 |
| Zod Schema | DSH Tavern 从初值与 `$meta`（`limits`、`strictSet`、`extensible` 等）生成变量 schema，并由 `mvu-write-gate` 检查类型、数值范围、单轮最大变化 `maxStep` 和路径归属 | DSH Tavern 原生不依赖卡作者写 Zod 代码；数值范围写 `$meta.limits`，不要用脚本重复造一套 Zod 校验 |
| “模型提交事件 + 计算脚本结算” | 两条原生路线：**路线 A** `data.extensions["dsh.rules"]` + `tavern_check` 工具；**路线 B** 随卡插件 `registerMvuController`（`modulate` / `tick` / `derived`） | 只需价目、消耗、掷骰、阶段和少量联动时选路线 A（零插件）；需要时间推进、复杂库存、多模块联动或自定义界面操作时选路线 B |
| Helper 计算脚本 / 状态栏脚本 | 兼容卡可用卡内 Helper / 正则 HTML；程序型卡用随卡插件宿主端 `index.mjs` + 浏览器端 `client.js` | 新程序型卡优先用随卡插件和官方控制器，减少依赖 Helper 兼容层和远程 CDN |
| `<UpdateVariable>` 隐藏正则 | DSH Tavern 官方后台 MVU 结算，不把更新块交给玩家正文隐藏 | 不需要在正文里让模型写 `<UpdateVariable>` 再靠正则藏掉；用控制器 `hideCodeUpdatesFromForeground` / `foregroundHidden` 控制可见性 |
| 正则替换生成按钮外壳 + 脚本绑定点击 | 原生选项/正则美化、卡内 HTML + Helper，或插件 `registerTextMarker` / `registerMessageAction` / `registerMediaRenderer` / 卡页面 `DshCardPage` | 只改外观用正则；按钮要做事时用插件公开接口或卡页面，并明确点击后是“发消息”还是“改状态” |
| 酒馆助手变量注入（运行时提示词） | 插件 `promptSection`（稳定规则）、`turnSection`（每轮状态与摘要）、`settlementSection` / `settlementTool`（后台结算专用） | 动态状态放 `turnSection` 以免打坏提示缓存；软任务或状态要求可用 `registerWorldbookGate` 按 `foreground` / `settlement` 分开开关 |
| 世界书模块安装/升级/卸载 | `.dshcard` 内嵌 `character_book`、随卡插件、卡库 `tavern_lorebook` / `tavern_json` | 随卡模块随卡包走；脚本改世界书必须带版本与归属标识，按本卡绑定和聊天副本边界处理，不按相似标题删除用户条目 |
| `gameMode` 全屏玩法 | DSH Tavern 原生 `gameMode`（`UNDO_TURNS = 30`、`MAX_FRAMES = 31`）或普通剧情 + 右侧栏/卡页面 | TW 倾向“非必要不造重型前端”；程序型卡默认先走普通剧情 + 右侧栏 + 卡页面，确需全屏持续交互再上 `gameMode` |
| TW 前端沙盒 | 项目测试目录中的本地浏览器预览 + 最小宿主桥接适配层 | 可借鉴规范搭建项目级沙盒，但不是 DSH Tavern 自带功能；沙盒通过不算实机验收 |
| TW Probe + 本机接收器（OCE / Mock Receiver） | DSH Tavern 原生“轨迹”标签、任务管理、MVU 变量查看、调试记录（`debug-card` 的 `tavern_read_play_chat`）、插件 `console` 与临时检查点 | DSH Tavern 已记录模型、工具、变量和结算轨迹，多数问题不需要另建 HTTP 接收器；查页面内部事件时再做临时只读检查点，验完删除 |

### 1. 变量权属在 DSH Tavern 里怎样落地

TW 强调“同一个变量只留一个主笔”。在 DSH Tavern 3.7.0 对应三种权属：

- **仅程序管理**：`classification` 标为 `code`（或在 `adapt-dsht` 说明中对应 `codeOnly`），以及所有 `derived` 目标路径。普通后台模型看不到或不能误写。
- **共同管理**：模型或工具提议变化，程序在 `modulate` / 写入门中限幅、归一化、消费临时提议；增减量字段可用 `deltaOnly` 限制只接受 `delta`，禁止 `replace` 写绝对值。
- **仅模型/剧情管理**：常规 MVU 路径，按 `[mvu_update]` 规则由后台结算更新。

宿主每次保存前都会经过 `mvu-write-gate`：

- `prepare` 对提交值做限额夹取和 `delta` 换算；
- `check` 检查路径权属、`$meta.limits` 类型/范围/整数/步长，以及规则约束；
- 非后台结算的整体写入若不合法会抛 `DSH_MVU_WRITE_REJECTED`，不会写进存档。

这比在提示词里写“请保证金钱不为负”可靠得多。提示词负责解释规则，代码和写入闸门负责保证边界。

### 2. 程序控制的三个纯函数入口

使用 `ctx.tavern.registerMvuController` 时，按当前安装参考的分工写：

1. `modulate`：在写入前清洗和调整模型/工具建议的操作，返回 `{ operations, ... }`。只做同步、可重复的计算。
2. `tick`：从上一轮前态和本轮输入（如 `ctx.playerAction`、经过分钟）计算本轮推进，处理跨日、工资、冷却、库存和阶段晋升。**铁律：基于 `ctx.baseline` 重算，不在已推进状态上重复累加。** 结算重试时使用 `seededRandom`，不要直接用 `Date.now()` 或写外部磁盘。
3. `derived`：声明依赖 `deps` 和纯函数 `compute`，宿主按拓扑序计算并自动归入程序管理。普通 `derived` 不在面板保存时重算；确需保存面板后同步派生值时，按参考开启 `onPanelEdit: true` 并保证输入和目标都是简单标量。

`[mvu_code]` 世界书条目只是给人看的程序说明，不会执行代码，也不会送给模型。真正执行逻辑的是控制器代码；这一点不要和标题标记混淆。

### 3. 正则与固定模板的取舍

TW 说“正则负责改字，脚本负责动手”，在 DSH Tavern 同样适用，但还有更干净的原生方式：

- 只需要隐藏、清理或把固定格式换成静态卡片 → 人物卡正则（注意 `replaceString` 中 `$1`、`$&`、`$$` 的特殊含义，以及正则顺序不能破坏 MVU 解析）。
- 需要把正文中固定标签变成徽章或交互组件 → 随卡插件 `registerTextMarker`，或直接用 `registerMediaRenderer` / 卡页面渲染，不让模型输出整段 HTML。
- 状态面板数据已在 MVU `stat_data` 中 → 插件侧栏、卡页面或状态正则直接读变量并订阅更新，不让模型再抄一遍状态文本。

## 三、前端设计与生命周期规则在 DSH Tavern 的位置

### 1. 先选承载面，再决定界面

| TW 承载面 | DSH Tavern 推荐位置 | 不要做的事 |
|---|---|---|
| 状态栏 / HUD（频繁扫读） | 原生 MVU 面板，或插件 `registerStatusSection`（右侧“酒馆状态”），或舞台卡页面 | 为重画相同字段再造一套独立状态；另存一份好感度或余额 |
| 开局设定页 | 普通卡优先用 `alternate_greetings` 或内置 `openingSetup`；舞台卡用 `opening:true` 页面 + `DshCardPage.opening()` / `startGame(choice)` | 在预览阶段就写入正式变量；把一大段 HTML 塞进模型上下文；重复提交开局 |
| 消息内嵌展示（信、物品卡、简报） | 卡内正则 HTML、插件 `registerMediaRenderer` 或 `registerTextMarker` | 把整页应用逻辑塞进每条气泡；随滚动重复注册全局监听器 |
| 控制中心（背包、日程、设置） | 插件 `registerPanel`（右侧栏独立页）或卡页面 `pages`（菜单/快捷键/顶栏图标入口） | 只为几个开关新建全屏 `gameMode`；用浮层遮住宿主发送按钮或右侧栏开关 |
| 全屏舞台 | 内置舞台 + `extensions.dsh_tavern.pages` 与 `DshCardPage` | 用已停用的 `registerStageView` 替换舞台播放器 |

### 2. 四类状态必须分开

沿用 TW 的四类状态划分，映射到 DSH Tavern：

- **持久业务状态**：官方 MVU `stat_data`、插件 `saveTurnData`（按轮，随回退/分叉走）或 `saveGameData`（按局，不随回退走）。选哪一种取决于回退后应不应该跟着还原。
- **草稿状态**：开局表单未提交输入、未确认操作参数。留在当前组件或临时草稿中，确认后才提交。
- **界面状态**：当前标签页、展开折叠、滚动位置、弹窗开关。默认只留内存或页面小存储，不要写进 MVU 每轮占用 token。
- **派生展示**：由 `derived` 或前端纯格式化函数算出的进度条宽度、时段名称、可读摘要。不要另存一份容易和源数据不一致的字符串。

### 3. 生命周期与防重复

TW 的“重载五次，监听器别长成五个”在 DSH Tavern 对应：

- 浏览器插件入口通过 `window.__ModuleLoader__.load({ id, factory })` 注册，`id` 等于 `package.json` 的 `name`；`apply(ctx)` 中注册的内容通过宿主 `ctx.effect` 自动回收，插件停用或热重载时会撤销。
- 自己创建的定时器、DOM、观察器和非托管事件监听，必须在卸载或组件 `useEffect` 清理函数中释放。
- 卡页面里的脚本每次打开可能重新挂载：用单一清理入口、防重复绑定标记和 `onData` / `Mvu.events.VARIABLE_UPDATE_ENDED` 返回的取消函数。
- 异步调用（`callHost`、`DshCardPage.*`、Helper 调用）返回 Promise：先禁用按钮，结束后在 `finally` 中恢复；玩家关闭页面后未完成的 Promise 不能作为清理收尾的唯一依据。
- 关键验收路径：首次进入新局、发送一轮并等后台结算、刷新、切换会话再切回、编辑或重生成一轮、回退再撤销回退、分叉、停用/重新启用卡内插件。

### 4. 视觉与安全底线

- 颜色优先用宿主主题变量（`--dsh-theme-bg` / `-surface` / `-text` / `-muted` / `-accent` / `-border`）或 `DshCardPage.data().theme`，不要硬编码只适合深色背景的字色。
- 窄屏约 `390px` 下检查单列、换行、内部滚动和 `min-width: 0`；避免只用 `100vh`，浮层不被祖先 `overflow` / `transform` 裁切。
- 语义化 `button`、`input`、`label`；可用键盘聚焦、Esc 关闭并返回焦点；`aria-busy` / `aria-live` 用于忙碌和结果反馈。
- 模型和用户文本默认不可信：用文本节点或 React 文本子节点，不把模型输出直接塞 `innerHTML`。
- 页面文字保持干净：不用无意义的英文小标题（如 `OVERVIEW`、`SYSTEM ONLINE`）、装饰性假编号或重复说明凑版面。

## 四、沙盒、真实宿主与调试的分工

TW 最值得借鉴的是“证据分层”，直接吸收到我们现有的验收体系即可，不必照搬它的 HTTP 接收器：

### 1. 三层验证环境

1. **本地纯函数与构建检查（AIStudio 负责）**
   - 对控制器 `modulate`、`tick`、`derived`、规则表达式和界面字段映射写 `node --test` 单元测试。
   - 用合成边界值测试：0、负数、超大数、空数组、缺少字段、跨日、连点、旧 `textVersion`、重试同一输入。
   - 打包成 `.dshcard` 后核对 ZIP 内容、`card.json`、`dsh.json`、插件清单、图标和引用路径。
2. **可选的项目级前端沙盒（AIStudio 负责，非必需）**
   - 必须在项目自己的测试目录里导入**真实维护源码**（组件 JS/TSX/HTML 和 CSS），记录源码路径和版本；不能用仿制假面板冒充真实组件。
   - 保留组件实际需要的窗口层级和接口位置（例如卡页面 iframe 内的 `DshCardPage` 或 Helper 对象），缺哪个接口就让测试显式报告“未接入”，不要每个窗口都塞一个永远成功的空函数。
   - 把调试状态放在隔离测试存储里，提供 `readState()` / `commitState(context, expectedRevision, nextState)` 形式的带版本写入检查；业务测试数据注入先展示差异再确认，纯 UI 参数（字号、间距、配色变量）可以用滑条即时调并保留基线。
   - 从界面 DOM 读回实际观察值，与期望值分开列，不把注入值直接复制成“观察结果”。
3. **DSH Tavern 隔离实例实机验收（最终基座，不能由沙盒替代）**
   - 把同一份正式构建出的 `.dshcard` 导入隔离 DSH Tavern（不带测试用临时补丁、不带外部调试脚本）。
   - 按 [DSH-Tavern 验收清单](/协作与模板/DSH-Tavern验收清单.md) 在宽屏和约 `390px` 窄屏走完整流程。
   - 人工体验确认（审美、手感、是否好玩）单独由用户给出，Agent 的自动测试不能代写 `driverAccepted`。

### 2. 在 DSH Tavern 里怎样查“最早断点”

TW 的 Probe 思路是找“最早缺失或重复的检查点”。在 DSH Tavern 优先用现成证据：

| 现象 | 优先查的宿主证据 |
|---|---|
| 改了代码，界面没变 | 构建产物哈希/文件内容；卡内插件是否更新并重新加载；卡页面是否重新打开（改页面入口/快捷键需刷新游玩页） |
| 点一次按钮扣了两次 | 按钮 busy 锁、调用栈/业务函数次数、是否重复绑定监听器；任务管理或轨迹里的调用次数 |
| 正文有了，变量没变 | 官方 MVU 是否启用、后台结算是否调用 `mvu_submit_update`、是否报错或被 `mvu-write-gate` 拒绝；轨迹中的工具回执和楼层 `variables` |
| 变量已变，侧栏没刷新 | 前端是否订阅 `watchTurnState` 或 `Mvu.events.VARIABLE_UPDATE_ENDED`；读取的是当前楼层/当前分支还是缓存旧值 |
| 切聊天或回退后异常 | `textVersion` 与 `gameId` 是否过期（`TAVERN_PLUGIN_STALE_VERSION`）；按轮数据 vs 按局数据的回退差异 |
| 规则明明写了，模型没触发 | 世界书 `stage`（foreground/settlement）、关键词 `scan_depth`、门控返回的 `ref`、通道预算；用轨迹核对实际进入请求的条目 |

只有在宿主现成轨迹看不到的内部状态（如闭包内临时变量或某个前端回调是否进入）才加**临时** `console.info` 或只读标记检查点。调试结束后删除，再用干净构建跑一次回归。不要记录完整聊天、Cookie、API Key 或整套私密变量。

## 五、转化后的程序型卡开发操作流程

把 TW 的 `tavern-card-builder` → `embedded-ui` → `card-pipeline` → `runtime-debug` 流程，改造为适合我们三方协作的六步：

### 第 1 步：定界与一页方案（AIStudio 主导，内容 Agent 提供素材边界）

先不写文件，输出一页方案：

- 目标体验与运行方式（普通文字、标准 MVU、程序型卡加侧栏、舞台卡、卡页面或全屏 `gameMode`）。
- 四个维度分开判断：活动范围（单地点/多区域）、人物召回（常驻/关键词轮换）、核心重心（人物互动/规则机制/混合）、跨轮持久状态（纯文字上下文/MVU）。
- 技术选型按最小够用原则：能用标准字段和世界书解决的不加 MVU；能用标准 MVU 的不加插件；能用 `dsh.rules` 声明式动作的不写控制器插件；确需多模块推进、时钟库存或自定义界面操作才写随卡插件。
- 明确 `First Playable`（首版闭环）：玩家能找到入口 → 完成一次核心操作 → 看到真实状态变化 → 经历一次失败并看懂原因 → 刷新后状态仍对。其他想法进后续清单，不在首版边做边膨胀。

### 第 2 步：状态、规则与世界书结构表（AIStudio 出结构，内容 Agent 填正文）

AIStudio 输出三张表，冻结后再写代码：

1. **变量权属表**：路径、初值（哪个开场的 `<initvar>`）、类型、`$meta.limits`（min/max/integer/maxStep/meter）、写入者（模型 / 程序 / 共同）、前台可见性、是否随回退还原。
2. **操作与事件闭环表**：触发入口（玩家文字 / 按钮 / `tavern_check` / 卡页面动作）、前置条件、程序计算规则、幂等键（`requestId` / `turn` / `textVersion`）、结果写入位置、失败提示、对应显示组件。
3. **内容填写位置表 + 界面落点表**：告诉内容 Agent 每段设定填到哪里；告诉前端每块界面放在宿主哪个区域、宽屏和窄屏怎么排、入口和退出在哪里。

世界书按 TW 的“条目单一主题 + 正文与配置成对核对 + 原生触发优先”做，并结合 DSH 特有规则：

- 常规世界书关键词召回注意 `scan_depth`（默认 2）和 `prefix`/`tail` 通道；不要把 `scan_depth` 和注入深度混为一谈。
- 后台变量规则只放 `[mvu_update]`，并按阶段用 `registerWorldbookGate` 在 `settlement` 精确开关，避免平时塞给模型无关规则。
- 前台场景限制用普通条目在 `foreground` 门控；同一概念不要前台、后台各写一份长期不同步的正文。
- 程序权属说明放 `[mvu_code]` 供作者维护，不指望模型读它。

### 第 3 步：后端与控制器实现（AIStudio）

- 随卡插件入口 `index.mjs` 保持极简，只负责检查 `tavernApi` / `capabilities` 并装配控制器、上下文钩子和界面处理函数；逻辑拆到 `controller.mjs`、`context.mjs` 和领域模块。
- 所有状态推进写成可独立测试的纯函数：输入基线状态和本轮行动，输出 `set` / `operations` / 信号，不直接写文件、不调系统时钟、不做外部网络请求。
- 优先使用官方 MVU 事务写入；需要插件自身记录时使用 `saveTurnData`（随剧情线回退）或 `readGameData` / `saveGameData`（跨分支整局记录），不要两套混着写同一业务事实。
- 运行时提示注入分清楚：`turnSection` 给正文模型当前需要的摘要，`settlementSection` + `settlementTool` 只给后台结算模型，检查玩家关闭后台结算时是否还需要用 `onTurnSettled` 保底执行。

### 第 4 步：前端实现与本地沙盒（AIStudio）

- 按选定的承载面实现：右侧 `registerStatusSection`、独立 `registerPanel`、内联 `registerMediaRenderer` / `registerTextMarker` 或舞台卡页面。
- 数据渲染从真实状态读取并订阅更新；按钮请求通过 `callHost`、Helper 或 `DshCardPage` 调用程序入口，不在前端改 DOM 假装扣款。
- 本地沙盒可选：直接加载第 3、4 步的真实源码和合成测试数据，调好界面参数后写回维护源码，移除临时覆盖再复测。

### 第 5 步：构建、打包与静态核验（AIStudio）

- 运行单元测试（正常、边界、失败、重复提交、重试基线、回退重算）。
- 校验插件 `package.json`（`name`、`version`、`exports`、`dsh.client`）、`dsh.json` 插件路径与 `requires.tavernApi`、图标路径与包内文件一致。
- 输出 `.dshcard`，记录 SHA-256 或版本标识，作为交给宿主验收的唯一制品。

### 第 6 步：隔离 DSH Tavern 验收与问题回退（宿主环境 + 三方按归属修复）

- 在隔离 DSH Tavern 新局导入该制品，检查插件启用、控制器、原生 MVU 与插件界面是否出现、控制台/轨迹有无因果错误。
- 逐项跑：正常核心循环、失败与拒绝分支、快速连点、刷新、重进、切聊天、编辑/重生成、回退与撤销、分叉、宽屏与窄屏。
- 若发现“正文完成但变量没更新”或“变量已更新但侧栏没变”，按轨迹拆层定位，先找最早断点，不让 Agent 直接重写整个模块。
- 问题归属：
  - 世界、人物、剧情、文风、Skill 条目正文问题 → 退回内容 Agent。
  - 卡包清单、插件、控制器、变量规则、门控、界面、测试、打包问题 → 退回 AIStudio。
  - 宿主公开接口缺失或行为与当前源码不符 → 记录为宿主问题与最小复现，不用内容或私有 DOM 补丁掩盖。

## 六、三方分工如何吸收 TW 而不打乱现有角色

我们现有的三方定位保持不变：

- **DSH Tavern**：运行与验收基座，提供原生 MVU、`dsh.rules`、插件 API、卡页面、舞台、轨迹和调试记录。吸收 TW 的地方是**验收矩阵和证据分层**，不是引入 TW 的 ST 插件包。
- **AIStudio**：技术制作方，相当于 TW 中 `tavern-card-builder`、`sillytavern-embedded-ui`、`card-pipeline` 的技术职责在 DSH 上的实现者。额外增加两项硬要求：① 操作型界面前必须先交“操作闭环表”；② 本地沙盒（如采用）必须装载真实源码并与宿主实机结果分开报告。
- **Codex / Gemini 内容 Agent**：继续只负责世界、人物、剧情、文风和世界书正文，按 AIStudio 的内容填写位置表交付。TW 的 A0（我要什么 / 哪些不能动 / 怎样算完成）很适合给内容 Agent 用作防漂移检查：每次创作前先确认本次目标、不可改写的既有设定、以及怎样算内容合格。

不要把 TW 的 24 个 Skill 或 Host Front Door 整体塞进我们三方的系统提示词里：那里面大量是 ST API、EJS、酒馆助手正则和 TW 人格口令规则，与 DSH Tavern 原生路线混在一起会误导 AIStudio 去写 `<UpdateVariable>` 或 Helper 脚本。

## 七、可直接复用的提示模板

### 1. 给 AIStudio：程序型卡或插件前端任务

```text
你负责在 DSH Tavern 中制作或修改一张程序型卡/插件界面。宿主是 DSH Tavern 3.7.0（tavernApi 8，tavernUi.apiVersion 以当前资料为准），不是 SillyTavern，也不是 DeepSeek Harness 的 Agent 预设。

先完整阅读我随消息提供的《AIStudio 开发交接》《TavernWeave经验在DSH-Tavern中的转化》《宿主页面格局与AIS前端边界》《程序型人物卡》《插件界面与前端》以及目标界面参考图，不要只按关键词检索或读文件开头。

工作要求：
1. 先交一页定界方案：运行方式、最小技术层级（标准字段 / 标准 MVU / dsh.rules / 随卡控制器插件）、首版闭环（入口→操作→真实状态变化→失败反馈→刷新复验）和不在首版做的功能。
2. 写代码前交三张表：
   - 变量权属表（路径、初值、limits、写入者、前台可见性、回退行为）；
   - 操作闭环表（入口、前置条件、计算规则、防重复键、写入位置、写后复读与刷新、失败提示）；
   - 界面落点表与内容填写位置表。
3. 后端规则：模型只判断剧情语义或提交意图，程序负责计算和写入；同一变量只设一个主写入者。控制器逻辑基于上一轮前态重算，不写外部副作用，不在前端 DOM 上伪造扣款或库存变化。
4. 前端规则：优先复用宿主导航、聊天、输入、原生 MVU、侧栏和舞台外壳；只使用公开接口。显示型界面必须订阅状态更新；操作型界面按钮在请求完成前禁用，失败给出可读原因。模型文本不直接作为 HTML 执行，窄屏约 390px 可用，配色跟随宿主主题。
5. 本地沙盒（如需要）只能加载维护中的真实组件源码，测试状态与宿主存档分开；沙盒通过不能写成宿主实机通过。
6. 交付完整可构建工程与 .dshcard（含 card.json、dsh.json、plugins/ 和图标）、本地 node --test 测试与构建结果、内容 Agent 待填空位，以及需要在隔离 DSH Tavern 验收的用例清单。不要把未运行项写成已验证。
```

### 2. 给内容 Agent（Codex / Gemini）：按位置创作与防越界

```text
你是 AIRP 卡的内容创作方，不负责写插件、页面、变量代码、正则脚本或卡包清单。最终运行和验收基座是 DSH Tavern。

开始前先按 A0 三格核对并写进交付开头：
1. 我要什么：本次要产出哪些设定/条目正文/开场/语料（按 AIStudio 的位置编号逐条列出）；
2. 哪些不能动：既有世界观、人物关系、年龄与身份、已确认剧情事实，以及 AIStudio 指定的字段名、变量路径和 [skill]/[skill-ref:] 标签格式；
3. 怎样算完成：每条正文满足用途与长度要求，知识边界清楚（谁知道、谁不知道），规则例外和触发条件写在同一条目内，不自行增加程序变量或世界书配置字段。

只输出按位置编号排列的内容文本和必要的“建议关键词 / 目录描述 / 待确认项”。若发现玩法规则在程序上不明确，列出问题交回 AIStudio，不要自行编写 EJS、JavaScript 或 <UpdateVariable> 标签。
```
