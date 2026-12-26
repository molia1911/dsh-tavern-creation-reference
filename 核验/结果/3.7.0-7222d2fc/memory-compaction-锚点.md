# 主题锚点核验

主题：`memory-compaction` · 记忆与上下文压缩
适用版本：`3.7.0`
安装提交：`7222d2fc847bbd7e7891634400736b3a27ab2b0f`
生成方式：由 `记录.yml` 中的路径、符号或原文片段按当前证据根重新定位；行号不在手写记录中保存。

| 事实编号 | 证据来源 | 证据根 | 路径 | 符号 | 当前行号 | 片段哈希 | 状态 |
|---|---|---|---|---|---|---|---|
| memory.chat.original-retained | 源码 | install | `tavern-plugin/lib/domain/chat-compaction.js` | compactChatHistory | 384 | d5d906903811 | 命中 |
| memory.chat.original-retained | 源码 | install | `tavern-plugin/lib/domain/chat-request-projection.js` | projectChatHistoryMessages | 359 | 7ed083c6382a | 命中 |
| memory.story.defaults | 源码 | install | `tavern-plugin/lib/domain/story-compaction.js` | RETAINED_STORY_ROUNDS | 77 | e3c574e00be5 | 命中 |
| memory.story.defaults | 源码 | install | `tavern-plugin/lib/domain/story-compaction.js` | RETAINED_ROUNDS_WINDOW_SHARE | 79 | a538efd79434 | 命中 |
| memory.story.defaults | 源码 | install | `tavern-plugin/lib/domain/story-compaction.js` | storyVolumePlan | 211 | e66de696ff4d | 命中 |
| memory.native.not-story-foreground | 源码 | install | `tavern-plugin/lib/host/compaction.js` | installTavernCompaction | 20 | 6d2f39a28f4c | 命中 |
| memory.native.not-story-foreground | 源码 | install | `tavern-plugin/lib/host/compaction.js` | — | 313 | 37e8bf76fcdf | 命中 |
| memory.history-recall.tool | 源码 | install | `tavern-plugin/lib/domain/history-recall.js` | HISTORY_RECALL_TOOL | 134 | 941c4cb51d5f | 命中 |
| memory.history-recall.tool | 源码 | install | `tavern-plugin/lib/domain/history-recall.js` | createHistoryRecall | 202 | d72dc12e6113 | 命中 |
| memory.book.rules | 源码 | install | `tavern-plugin/packages/dsh-tavern-memory-book/lib/book.mjs` | mergeEntries | 136 | c5cd0a729421 | 命中 |
| memory.book.rules | 源码 | install | `tavern-plugin/packages/dsh-tavern-memory-book/lib/book.mjs` | recallEntries | 203 | 15f52c8cf74a | 命中 |
| memory.book.rules | 源码 | install | `tavern-plugin/packages/dsh-tavern-memory-book/lib/book.mjs` | MAX_ENTRIES | 19 | 3980e1c77ba7 | 命中 |
| memory.card-mode.only | 源码 | install | `tavern-plugin/packages/dsh-tavern-card-memory/index.js` | createCardMemory | 31 | d997e22b78d9 | 命中 |
