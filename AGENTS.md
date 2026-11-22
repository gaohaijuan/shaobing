# 卖披萨成为世界首富（Pizza Billionaire）— 项目约束（所有会话必读）

> AGENTS.md 与 CLAUDE.md 必须逐字相同。本文件和 docs/ 下的文档是本项目的有效规则。
> 开始任何工作前按顺序读：本文件 → docs/standards/CURRENT.md → 与任务相关的标准文档。

## 1. 项目是什么
海外手机游戏（Google Play + Apple App Store，不做微信版），竖屏点击增量 + 放置成长（参考 Cookie Clicker 的核心循环，主题是披萨）。
- 引擎：Cocos Creator 3.8 LTS（以 docs/standards/CURRENT.md 登记的确切版本为准）+ TypeScript，纯 2D。
- 设计分辨率 720×1280，竖屏，适配宽度（Fit Width）。
- 玩法正本：docs/design/gameplay.md（v1.0 原案）+ docs/design/decisions.md（v1.1 起的增补）+ docs/design/theme.md（v2.0 披萨主题与平台，冲突时以它为准）。
- 主语言英文，中文为开发语言；玩家可见文字全部来自文案表。

## 2. 角色与权限
| 角色 | 做什么 | 不做什么 |
|---|---|---|
| 用户（制作人） | 定方向；验收效果图；试玩；决定发布 | — |
| Claude（主程 + 总指挥，Linux） | 规格与数值；**编写全部游戏代码**；拆分并派发任务；验收证据 | 不替用户批准视觉 |
| Codex（Windows） | 用自带作图接口出图、切图；操作 Cocos 编辑器（建场景、挂组件、导入设置、构建）；跑测试与 MCP 取证；出试玩包 | 不改 assets/scripts/ 下的代码（发现问题上报）；不自行设计规格外内容；不碰 master；不发布 |

Codex 会话不得再派生会话；问题与汇报回给派任务的 Claude。

## 3. 铁律
1. **先出图、后开发**：页面/弹窗/动画的视觉，先由 Codex 用作图接口出效果图，用户明确“通过”后才能进入游戏。
2. **只用作图接口出图，严禁代码画图**：效果图与美术素材只能由 Codex 内置 image_gen 生成；代码只用于切图、去边、缩放、测量、排版对比图。
3. **文字不烘进图**：玩家可见文字一律用 Label（多语言靠它）。
4. **代码归属**：assets/scripts/ 只由 Claude 修改。Codex 修改场景、预制体、资源、.meta、构建配置。
5. **数值集中**：所有价格、产量、倍率、时长只来自 assets/scripts/config/ 下的数据，代码里不散落数字。
6. **包体**：安装包尽量小（安卓 AAB 基础包 ≤ 150MB 为硬线）；单个 Bundle 或总量明显增长先上报。
7. **不 push 到外部远端、不发布**，除非用户明确授权。
8. **如实汇报**：跑了什么、没跑什么、失败了什么都写；视觉、手感、真机未经用户确认写 NOT_RUN（待用户）。

## 4. 代码分层（assets/scripts/）
| 目录 | 内容 | 依赖 |
|---|---|---|
| core/ | 纯逻辑：经济、设施、升级、金饼、传承、离线、存档结构、数字格式化 | 不得 import 'cc'，可在 Node 中单测 |
| config/ | 数值与文案数据 | 无 |
| platform/ | 存储、时间、广告、分享的平台适配（Android / iOS 原生、浏览器） | cc |
| view/ | 界面与表现，只读状态、播放反馈，不决定规则 | cc、core |
| Boot.ts | 唯一挂在场景上的入口组件 | 全部 |
界面由代码按数据搭建；场景里只有 Canvas + Boot 节点。

## 5. 包体与资源
- 主包：引擎（裁剪 3D、物理等无关模块）+ 启动场景 + 加载页 + 第一阶段（摊位）素材 + 主界面。
- 其余资源按 Asset Bundle 拆分（stage-shop、stage-factory、stage-global、collection、popups、audio），随安装包本地加载；以后需要时可改为远程包（CDN），只改 Bundle 配置，不改代码。
- 图片压缩、合图；音频 mp3。

## 6. 协作与分支
- 中心仓库在 Claude 机器：ssh://dev@192.168.1.251:2222/home/dev/orca/projects/claude-work/shaobing（密钥 C:/Users/Administrator/.ssh/orca_claude_251）。
- 一个任务一个分支，按主题命名（如 cocos-scaffold、main-screen-art）；Codex 把分支 push 回中心仓库，由 Claude 合并到 master。
- 证据（截图、报告）用 scp 回传到 Claude 机器 /tmp/<任务名>_<时间>/，单图 ≤3MB。
- 提交信息用英文；文档、任务单、报告用中文；交付中不使用 emoji。

## 7. 标准文档索引
| 文档 | 内容 |
|---|---|
| docs/standards/CURRENT.md | 当前焦点、引擎版本、进行中任务、已批准资产 |
| docs/standards/ART.md | 作图规范、提示词模板、自检表、切图与命名 |
| docs/standards/VERIFICATION.md | 构建、测试、取证、汇报与回传 |
| docs/design/decisions.md | v1.1 起的玩法增补与数值目标 |
| docs/design/theme.md | v2.0 披萨主题、名称对照、美术沿用与重画、平台 |
