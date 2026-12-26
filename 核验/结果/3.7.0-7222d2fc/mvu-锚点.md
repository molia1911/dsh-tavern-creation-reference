# 主题锚点核验

主题：`mvu` · MVU 变量系统
适用版本：`3.7.0`
安装提交：`7222d2fc847bbd7e7891634400736b3a27ab2b0f`
生成方式：由 `记录.yml` 中的路径、符号或原文片段按当前证据根重新定位；行号不在手写记录中保存。

| 事实编号 | 证据来源 | 证据根 | 路径 | 符号 | 当前行号 | 片段哈希 | 状态 |
|---|---|---|---|---|---|---|---|
| mvu.limits.fields | 源码 | install | `tavern-plugin/lib/domain/mvu-limits.js` | normalizeRule | 30 | 63e576a572b8 | 命中 |
| mvu.limits.fields | 源码 | install | `tavern-plugin/lib/domain/mvu-limits.js` | clampToLimit | 229 | 305af7424dc8 | 命中 |
| mvu.limits.initial-and-change | 源码 | install | `tavern-plugin/lib/domain/mvu-limits.js` | initialMvuLimitViolations | 98 | 2c15e45ff3c6 | 命中 |
| mvu.limits.initial-and-change | 源码 | install | `tavern-plugin/lib/domain/mvu-write-gate.js` | createMvuWriteGate | 124 | 1e1a076a1def | 命中 |
| mvu.classification.ownership | 源码 | install | `tavern-plugin/lib/domain/mvu-classification.js` | resolveMvuClassification | 359 | 1fb7891e4982 | 命中 |
| mvu.classification.ownership | 源码 | install | `tavern-plugin/lib/domain/mvu-classification.js` | matchMvuClassification | 454 | 5ae08c2cb215 | 命中 |
| mvu.classification.ownership | 源码 | install | `tavern-plugin/lib/domain/mvu-classification.js` | pruneVariablesForSettlement | 575 | d7a54beca304 | 命中 |
| mvu.classification.ownership | 源码 | install | `tavern-plugin/lib/domain/mvu-classification.js` | pruneSchemaForSettlement | 624 | efc8a6254635 | 命中 |
| mvu.classification.ownership | 源码 | install | `tavern-plugin/lib/domain/mvu-classification.js` | filterLimitsForSettlement | 690 | 5ba2ce17c15b | 命中 |
| mvu.write-gate.sources-and-owner | 源码 | install | `tavern-plugin/lib/domain/mvu-write-gate.js` | OWNER_REFUSED | 15 | 0715318e131e | 命中 |
| mvu.write-gate.sources-and-owner | 源码 | install | `tavern-plugin/lib/domain/mvu-write-gate.js` | createMvuWriteGate | 124 | 1e1a076a1def | 命中 |
| mvu.write-gate.operation-contracts | 源码 | install | `tavern-plugin/lib/domain/mvu-write-gate.js` | checkOperationContracts | 134 | 8e0201369e67 | 命中 |
| mvu.write-gate.host-all-or-nothing | 源码 | install | `tavern-plugin/lib/domain/mvu-write-gate.js` | admitMvuWrite | 311 | 17268238d5c0 | 命中 |
| mvu.settlement.segmented | 源码 | install | `tavern-plugin/lib/domain/mvu-background-settlement.js` | segmentedRejection | 215 | 3e00c54cd551 | 命中 |
| mvu.settlement.segmented | 源码 | install | `tavern-plugin/lib/domain/mvu-background-settlement.js` | applySubmission | 1156 | cd2ef104a292 | 命中 |
| mvu.settlement.delivery | 源码 | install | `tavern-plugin/lib/domain/mvu-settlement-engine.js` | createMvuSettlementEngine | 26 | b3a45cf396a0 | 命中 |
| mvu.effect.version-guard | 源码 | install | `tavern-plugin/lib/domain/mvu-settlement-effect.js` | createMvuSettlementEffect | 51 | a7151993b5bc | 命中 |
| mvu.effect.version-guard | 源码 | install | `tavern-plugin/lib/domain/mvu-settlement-effect.js` | applyMvuSettlementEffect | 79 | e097d6690630 | 命中 |
| mvu.visibility.modes-and-reveal | 源码 | install | `tavern-plugin/lib/domain/mvu-visibility.js` | normalizeSingleMvuVisibilityRule | 72 | c03044a2d681 | 命中 |
| mvu.visibility.modes-and-reveal | 源码 | install | `tavern-plugin/lib/domain/mvu-visibility.js` | isMvuPathRevealed | 171 | 229159ed42a3 | 命中 |
| mvu.visibility.modes-and-reveal | 源码 | install | `tavern-plugin/lib/domain/mvu-visibility.js` | maskMvuReceipt | 611 | f4ade4199d78 | 命中 |
| mvu.visibility.modes-and-reveal | 源码 | install | `tavern-plugin/lib/domain/mvu-visibility.js` | restoreHiddenMvuStatData | 633 | 810ebb2af112 | 命中 |
| mvu.card.check | 源码 | install | `tavern-plugin/lib/domain/mvu-card-check.js` | checkMvuCard | 42 | c30a0cec901a | 命中 |
| mvu.apply-and-migrations | 源码 | install | `tavern-plugin/lib/domain/mvu-card-apply.js` | planMvuApply | 169 | 3a8968af41d8 | 命中 |
| mvu.apply-and-migrations | 源码 | install | `tavern-plugin/lib/domain/live-card-update.js` | validateStateMigrations | 177 | 4a86ab884160 | 命中 |
| mvu.apply-and-migrations | 源码 | install | `tavern-plugin/lib/domain/live-card-update.js` | migrateCardSnapshots | 243 | 39e6525c0f65 | 命中 |
| mvu.panel-derived.on-panel-edit | 源码 | install | `tavern-plugin/lib/domain/mvu-derived-graph.js` | normalizeDerivedSpec | 44 | 01f365a42ed8 | 命中 |
| mvu.panel-derived.on-panel-edit | 源码 | install | `tavern-plugin/lib/domain/mvu-panel-derived.js` | derivePanelEdit | 150 | b25539d4e128 | 命中 |
| mvu.panel-derived.on-panel-edit | 源码 | install | `tavern-plugin/lib/domain/mvu-panel-derived.js` | pendingPanelUpdate | 121 | be7b3015d55a | 命中 |
