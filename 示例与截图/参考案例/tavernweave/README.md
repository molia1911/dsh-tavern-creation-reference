# TavernWeave 参考案例

来源与许可见 [来源与许可](/示例与截图/参考案例/tavernweave/来源与许可.md)。

- 调查对象：TavernWeaveX 无限月读 `3.3.2`，教程页 <https://liarmttt.github.io/TavernWeave/#tw-capabilities>，仓库提交 `fa4a37cf45df1054395fa00fcee29bb5c7ef3b10`。
- 对照宿主：本机 DSH Tavern `3.7.0`，安装提交 `97e5b0779c79a8bf1b671c59746889b8968e04f0`（`tavernApi` 为 `8`，`tavernUi.apiVersion` 为 `14`）。

## 阅读入口

- [TavernWeave 经验在 DSH Tavern 中的转化](/开发制作/TavernWeave经验在DSH-Tavern中的转化.md)：把 TavernWeave 的前后端理念、变量与事件结算、前端交互、沙盒、生命周期和调试方法映射到 DSH Tavern 3.7.0 的实际接口，并给出程序型卡开发流程、三方分工和可直接发给 AIStudio／Codex 的任务提示模板。

## 一句话结论

TavernWeave 最值得吸收的不是它的 ST 具体 API，而是它的工程分层和证据纪律：

1. 模型判断“发生了什么”，程序计算“产生什么结果”，同一变量只设一个主写入者。
2. 先做承载面和数据归属，再写界面；展示型界面和操作型界面分开验收。
3. 操作按钮必须走完“点击 → 条件校验 → 防重复 → 写入真实状态 → 重新读取 → 刷新显示 → 失败反馈”。
4. 离线沙盒只打磨真实维护源码，真实宿主验收在隔离 DSH Tavern 中跑完整构建产物，最后用无调试设施版本再验一次。
