# 02 GameMode 接口与状态生命周期

> 适用：服务端插件作者、规则引擎作者、LLM 编排开发者。  
> 对应接口参考：`plugin-api-game.md`（宿主侧）与 `plugin-api-ui.md`（浏览器侧）。

## 1. 注册前提

在服务端插件的 `apply(ctx)` 中：

```js
if (ctx.tavern?.capabilities?.gameMode !== 1) return
```

然后调用：

```js
ctx.tavern.gameMode({
  name: 'world',            // 小写字母开头，1–64 位字母、数字、点、下划线、连字符
  title: '示例玩法',
  version: 1,               // 存档协议版本，正整数
  create,
  advance,
  project,
  // 可选：foreground, prepare, director, handoff
})
```

### 1.1 必须四处一致的标识

| 位置 | 应该写什么 |
| --- | --- |
| `plugins/<plugin-id>/package.json` 的 `name` | `<plugin-id>`，建议小写字母、数字、连字符 |
| `index.mjs` 的 `export const name` | `<plugin-id>` |
| `client.js` 的 `window.__ModuleLoader__.load({ id })` 与返回对象 `name` | `<plugin-id>` |
| `ctx.tavern.gameMode({ name })` 与 `ctx.tavernUi.registerGameModeView({ name })` | 同一个 `<mode-name>` |
| `dsh.json` 的 `plugins[].name` / `path` | `<plugin-id>` 与 `plugins/<plugin-id>/` |
| 人物卡自动开局声明（可选） | `data.extensions.dsh_tavern.gameMode = "<plugin-id>:<mode-name>"` |

宿主内部会把玩法键组成 `<plugin-id>:<mode-name>`。拼错时导入/注册会报错或页面找不到对应玩法界面。

## 2. 服务端回调

### 2.1 `create({ gameId, input, signal, agent })`

创建一局并返回初始状态：

```js
{
  state: { /* 可 JSON 序列化、由宿主保存的权威状态 */ },
  events: [ /* 可选的事件数组，随状态一起保存 */ ],
  turnEnd: true // 可省略；true/省略表示此步结束一轮
}
```

- `input` 来自大厅的 `start(input?)`；如果人物卡声明了自动开局，第一局可能是自动创建，`input` 为 `null`。服务端必须自己校验输入，不要假设前端已经验证完毕。
- `state` 必须是可 JSON 序列化的纯净数据；不要放函数、类实例、循环引用或非有限数字。
- `events` 为数组；具体字段由插件定义。它们和状态一起保存，适合记录本步发生了哪些可供 UI/调试使用的事件。
- `signal` 是 `AbortSignal`；长任务、模型调用、外部 I/O 应传入并检查 `signal.aborted`。
- `agent` 是宿主提供的内联模型调用入口，详见第 4 节。

### 2.2 `advance({ gameId, state, input, signal, agent })`

接收玩家/前端提交的结构化行动，返回新的状态与事件。返回值结构同 `create`。

- 不要直接修改传入的 `state`；把它当只读输入，返回新对象或干净副本。
- 不要只把关键状态留在模块级 `Map` 或闭包里：宿主按轮保存的是 **返回值中的状态**，回退、导出、重启、分叉依赖它。
- `input` 的 schema 完全由插件定义，但必须有服务端校验；遇到非法输入应抛出清晰错误或返回带拒绝记录的新状态，而不是默认放行。
- 如果发生模型调用/耗时任务，必须在 `signal` 取消时停止或放弃结果，不要把过期结果写回新状态。
- `turnEnd` 省略或为 `true`：这一步结束当前轮，宿主在轮末留下回退点。
- `turnEnd: false`：这一步不结束当前轮，适合多角色顺序发言、连续结算等场景；后续步骤覆盖本轮进度，不会额外留下轮间回退点。**不要用它规避回退或拿来做无限自动循环。**

### 2.3 `project({ state })`

返回给页面的**玩家可见 JSON**，浏览器侧通过 `render({ data })` 收到。

- 必须是快速、确定性的纯计算；不要在这里调用模型、写数据库、修改全局状态或依赖实时随机数。
- 只放允许玩家看见的内容。隐藏真相、其他角色的秘密、未揭示的剧情和私有诊断留在服务端 `state`。
- 页面会把 `data` 当成展示数据；不要把 `project` 当作存档写入点。
- 由于 `project` 只拿到 `state`，视角（代入/上帝、某个角色视角）必须体现在 `state` 中，才能在投影阶段正确裁剪信息；不能只在 CSS 里隐藏秘密。

### 2.4 其他可选回调

| 回调 | 用途 | 备注 |
| --- | --- | --- |
| `foreground({ data })` | 把投影转换成原生聊天中可显示的非空文本，上限 2 MiB | 只使用 `data`；用 `presentation: 'page'` 的专属页面时可不写；不要把隐藏状态塞进 `data` 来“方便”生成 |
| `director: true` | 让宿主舞台导演根据节点新增台词自动安排舞台画面 | 只在需要借用宿主舞台、并希望画面跟随剧情时考虑；固定舞台/纯自绘 UI 通常不需要 |
| `prepare` | 宿主列出的可选高级回调 | 当前公开文档对 GameMode 下的 `prepare` 说明很少；没有明确需求时不使用，避免依赖未经验证的实现细节 |
| `handoff` | 跨插件首次启动交接：外部 Opening/Studio 插件把冻结起始包交给目标 GameMode | 仅在“起始包插件 → 目标卡 GameMode”这种跨插件交接场景才需要；当前项目是一体化插件时可先不实现 |

## 3. 页面与状态如何互动

### 3.1 数据流

```text
玩家在 Lobby 选择并点击开始
  → start(input) 发送 JSON
  → 宿主调用 create({ input })
  → 返回 { state, events }
  → 宿主保存并调用 project({ state })
  → GameView 收到 data 并渲染

玩家点击按钮/发送自由输入
  → 页面调用 advance(input)
  → 宿主串行调用 advance({ state, input, agent, signal })
  → 返回 { state, events }
  → 宿主保存、重新 project(state)
  → 页面收到新的 data 与 revision
```

### 3.2 关键原则

1. **服务端状态是唯一真相**：UI 可以保存草稿、当前页签、弹窗开关等纯展示状态；只要影响游戏事实，就必须进入服务端 `state`。
2. **页面不自行计算可改变世界的规则**：按钮可以即时反馈，但结果要经 `advance` 由服务端确认。不要出现 UI 扣了一次资源、服务端又扣一次。
3. **行动使用明确的 JSON 结构**：宿主不限定 `input` 的字段，由插件定义；建议使用可校验的 `kind` 字段区分消息、UI 动作、生成选项等。示例：

```js
// 来自客户端 client.js
advance({ kind: 'chat', text: '我先看看情况。' })
advance({ kind: 'ui-action', action: 'inspect', target: 'desk', text: '' })
advance({ kind: 'generate-choices' })
```

4. **玩家自由文本仍需结构化处理**：`advance({ kind: 'chat', text })` 只是入口形式；服务端仍要判断能否执行、是否需要模型解析、是否会失败，以及失败如何反馈。
5. **自动推进要自己设闸**：页面侧如果根据 `data` 自动触发下一步，必须遵守 `busy`、`paused`、`error`、`revision`，并避免组件重渲染或刷新后重复提交。宿主会拒绝过期 revision、按局互斥，但不应把防重逻辑全部推给宿主。

### 3.3 回退、停止与持久化

- 宿主为每局保存当前轮与之前 **30 轮** 的状态，超出后旧轮次会在推进时被裁掉；需要长期保留的分支应明确使用宿主存档/复制流程，而不是把无限历史塞进一个状态。
- 每轮完成时形成回退点；`turnEnd: false` 的中间步骤不另设回退点。
- 玩家停止、超时、插件卸载后，迟到结果不会提交；已提交的行动不会因为点击停止而撤销，重试可能再次调用模型并产生费用。
- 存档协议 `version` 与 `gameMode` 注册的 `version` 必须相等；不兼容的数据结构修改要提升版本并明确处理旧存档，不要让插件静默误读旧状态。
- 单个状态快照上限 **8 MiB**、每局存档上限 **64 MiB**，单次操作默认超时 **10 分钟**。把大块静态内容、资源文件放 `assets/` 或数据模块，不要每步复制进状态。
- 任何依赖宿主自动回退的游戏事实都应只存在返回的 `state` 里；外部文件、进程内缓存或网络副作用不会跟着回退恢复。

## 4. 在 GameMode 里调用模型

### 4.1 `agent` 的基本契约

`create` / `advance` 收到的 `agent` 是宿主提供的后台模型入口：

```js
const result = await agent({
  id: 'narrator',
  system: '系统前缀：角色、文风、输出约束',
  prompt: '动态上下文：当前状态、玩家行动、必须返回的格式',
})
const text = String(result?.text || '')
```

要点：

- **上下文由插件显式提供**。它不继承普通故事、世界书或普通会话工具；需要写入 prompt 的世界设定、角色资料和记忆，必须从 `state` 或插件自己的数据中取。
- 使用玩家在 Tavern 配置的后台模型；不要硬编码 provider、API 地址或密钥。
- 对模型输出做校验、解析和限额；如果模型输出结构不合法，返回可解释的错误/回退结果，不要把未验证的 JSON 直接写进权威状态。
- 长提示词、长状态优先做压缩摘要与分段；不要把整张世界书或整段历史每一步都重复塞进 prompt。

### 4.2 连续会话与 `acceptAgent`

如果宿主声明 `ctx.tavern.capabilities?.gameModeAgentConversation === 1`，`agent` 支持 `conversation` 方式复用连续会话（同一 `id` 用于同一角色，不能并发行动；固定 `system` 前缀、动态上下文放 `prompt`；可按 `chapter` 分阶段）。使用连续会话时：

- 只有在你校验并实际采用模型返回后，才在 `create` / `advance` 调用 `acceptAgent(result)`；
- 不要复制或改写结果对象再传给它；
- 当宿主不提供该能力时，退回一次性的 `agent`（或自行维护上下文摘要），不要在没有能力探测的情况下假定它存在。

### 4.3 常驻成员与后台任务

如果需要一个有独立系统提示词、工具和长期会话的专门角色（例如“世界推演员”“选项顾问”），可以使用：

- `ctx.tavern.member({ name, title, system, tools })` 注册常驻成员；
- 在 `create` / `advance` 中调用 `agent({ member, ... })`，或在线程之外用 `ctx.tavern.runTask({ member, ... })` 运行后台任务。

要区分“模型会话”和“游戏状态”：能携带历史的成员会话应显式使用 `runTask({ member, history: 'conversation', ... })`，它会随当前玩法节点保存、回退和恢复；一次性 `agent({ member })` 每次重建上下文，不能假定它记住了上一轮。无论采用哪种方式，已经提交的玩法事实仍只以返回的 `state` 为准，重要结果必须经过校验后写入 `state`。`dshcard-linwei` 的教学样例用 `member` + `runTask` 和异步上下文收集结果，规模较大的模型编排应先做架构评审，不要把样例脚手架当成唯一范式。

### 4.4 模型不可用或调用失败

- 没有配置模型、网络错误、模型拒绝、超时或输出格式错误都可能发生。`advance` 应返回可恢复的错误，或抛出宿主能展示给玩家的错误；不要让状态停留在半提交状态。
- 如果本轮不该扣时间/钱，先在本地完成模型调用与校验，再把状态变化一次提交；若必须先结算，再调用模型，需在状态里记录可安全重试的阶段。
- `signal` 触发后停止后续写入，避免旧的模型结果在玩家已经回退或停局后污染当前状态。

## 5. 最小服务端骨架

> 以下是接口连接示意，不是完整游戏实现。真正的输入校验、错误信息、状态版本和提示词由项目定义。

```js
export const name = 'my-world-game'
export const inject = ['tavern']

export function apply(ctx) {
  const tavern = ctx.tavern
  if (tavern?.capabilities?.gameMode !== 1) return

  tavern.gameMode({
    name: 'world',
    title: '我的沙盘',
    version: 1,

    async create({ input }) {
      const state = {
        day: 1,
        viewMode: input?.viewMode === 'god' ? 'god' : 'immersive',
        history: ['新的一局开始'],
      }
      return { state, events: [{ type: 'game-created' }] }
    },

    async advance({ state, input, signal, agent }) {
      if (!input || typeof input !== 'object') {
        throw new Error('行动格式无效')
      }

      if (input.kind === 'chat') {
        const text = String(input.text || '').trim().slice(0, 2000)
        if (!text) throw new Error('内容不能为空')

        const result = await agent({
          id: 'narrator',
          system: '只返回一段不超过 200 字的叙事，不输出状态表。',
          prompt: `当前位置：示例区。玩家说：${text}`,
        })
        signal.throwIfAborted()

        const narration = String(result?.text || '').trim()
        if (!narration) throw new Error('模型没有返回内容')

        return {
          state: {
            ...state,
            day: state.day + 1,
            history: [...state.history, `玩家：${text}`, narration].slice(-40),
          },
          events: [{ type: 'chat', day: state.day + 1 }],
        }
      }

      return { state, events: [{ type: 'noop' }] }
    },

    project({ state }) {
      return {
        day: state.day,
        viewMode: state.viewMode,
        history: state.history,
      }
    },
  })
}
```

**在示例基础上继续做时，至少要补：**

- 所有 `input` 的服务端 schema 校验与白名单；
- 世界状态、知识边界、时间、行动判定的明确模型；
- 将模型正文与机器可读状态分离，拒绝不合法的模型输出；
- 存档版本迁移策略、错误重试、取消与测试。

## 6. 与页面配套时必须核对

- 服务端 `gameMode.name` 与浏览器 `registerGameModeView.name` 一致；
- 页面只使用 `project` 返回的数据，不试图读取服务端闭包；
- 点击动作后以 `advance` 的结果为准，不先改 UI 再等确认；
- `lobby` 发给 `create` 的输入是纯 JSON，且服务端也重新校验；
- `create` 在 `input === null` 时也能工作（自动开局场景）；
- 页面刷新/重新进入后可从宿主保存的状态恢复；
- 任何视图/角色视角都已在 `project` 层完成信息裁剪，而不是靠 CSS 隐藏。
