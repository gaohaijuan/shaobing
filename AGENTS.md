# 卖披萨成为世界首富（Pizza Baron）— 项目约束（所有会话必读）

> AGENTS.md 与 CLAUDE.md 必须逐字相同。本文件和 docs/ 下的文档是本项目的有效规则。
> **开发流程（制作人 2026-12-04 定）**：不再按工作室技能手册 game-studio-pipeline 走（含其中的 GitHub 管理规范），改走标准 GitHub 流程（照 crazyniu/hungrybirds）：私有仓库 + 分支 + PR + CI + squash 合并，细则见 docs/standards/WORKFLOW.md。本文件其余条款中引用工作室基线的地方，以本文件和 docs/ 为准。
> 开始任何工作前按顺序读：本文件 → docs/standards/WORKFLOW.md → docs/standards/CURRENT.md → 与任务相关的标准文档。

## 1. 项目是什么
海外手机游戏（Google Play + Apple App Store，不做微信版），竖屏点击增量 + 放置成长（参考 Cookie Clicker 的核心循环，主题是披萨）。
- 引擎：Cocos Creator 3.8 LTS（以 docs/standards/CURRENT.md 登记的确切版本为准）+ TypeScript，纯 2D。
- 设计分辨率 720×1280，竖屏，适配宽度（Fit Width）。
- 玩法正本：docs/design/gameplay.md（v1.0 原案）+ docs/design/decisions.md（v1.1 起的增补）+ docs/design/theme.md（v2.0 披萨主题与平台，冲突时以它为准）。
- 主语言英文，中文为开发语言；玩家可见文字全部来自文案表。

## 2. 角色与权限
| 角色 | 做什么 | 不做什么 |
|---|---|---|
| 用户（制作人） | 定方向；选风格、验收每批图（每轮最多 3 张）；确认数值方案；试玩；决定发布 | — |
| Claude（主程 + 总指挥，Linux） | 规格与数值；**仓库里的全部改动**（代码、配置、场景、.meta、文档）；自己写英文出图提示词（art/prompts/）并在 Windows 终端用 tools/art_gen.ps1 调 Codex 画图；验收、拆图、去底、登记 art/kit.json、用共用组件拼页面；测试（单测、Windows 网页版、真机与模拟器）；商店资料、截图与宣传图、后台表单、送审与被拒处理；亲自验收 Codex 交来的图 | 不替用户批准视觉；不替用户决定发布 |
| Codex（Windows） | ① 照 Claude 写好的提示词画图（tools/art_gen.ps1）；② 跑既定打包脚本，失败只回传日志；③ 按 Claude 写的测试单做检查和测试（Windows 网页版测试窗口 + 调试接口截图，出差异与 bug 清单；制作人 2026-12-03：检查和测试交 Codex，Claude 验收） | 不改仓库代码和配置、不编提示词、不切图、不去底；不碰 master、不合并 PR；不发布 |

Codex 会话不得再派生会话；问题与汇报回给派任务的 Claude。

## 3. 铁律
1. **界面用已有部件拼，缺件才补画**（2026-11-30 第 2 版）：本项目已有的界面图（经营页 V3 一族、art/kit.json 登记的部件）继续用，不重做、不再出整页效果图和逐页部件图；新页面、新弹窗先写一页规格给用户确认，再用现有部件拼；缺件时照已有部件的尺寸、九宫和可写区补画，附已有部件当参考，同类一次画整套。
2. **位图只由 Codex 画，提示词自己写**：美术素材只能由 Codex 内置作图生成，必须是有质感的位图；提示词按 03 第 1 节六块写成英文，存 art/prompts/<名字>.prompt.txt，用 tools/art_gen.ps1 一条命令画一张（附风格锚图）；要改图就改提示词重画；每轮最多 3 张给用户。代码只负责摆放和写字，以及拆图、去底、缩放、测量、排版对比，不画色块。
3. **文字不烘进图**：玩家可见文字一律用 Label（多语言靠它）。
4. **改动归属**：仓库里的改动都由 Claude 做；Codex 只交图片原图和打包产物。
5. **数值集中**：所有价格、产量、倍率、时长只来自 assets/scripts/config/ 下的数据，代码里不散落数字。
6. **包体**：安装包尽量小（安卓 AAB 基础包 ≤ 150MB 为硬线）；单个 Bundle 或总量明显增长先上报。
7. **发布由用户决定**：送审、上线、对外公开发布都要用户决定；动 Play / AdMob / Firebase 等后台前先问一次（工作室流程第 7b 条）。中心仓库（私有）分支上的提交与推送不用问；合并到 master 前跑测试；公开仓库推送先问。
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

## 6. 协作与分支（GitHub 流程，细则 docs/standards/WORKFLOW.md）
- 仓库：GitHub 私有仓库 https://github.com/gaohaijuan/shaobing，`master` 是唯一主干、始终能跑；252 上的 /home/dev/orca/projects/claude-work/shaobing 是它的本地副本（远端 origin）。
- 一件事一个分支、一个 PR：从最新 master 开 `claude/<主题>-<月日>` → 提交 → `git push -u origin <分支>` → `gh pr create`（标题 `类型(范围): 说明`，正文：改了什么 / 怎么验证的（命令和结果数字）/ Closes #n）→ CI 绿了 `gh pr merge --squash --delete-branch` → 本地 `git pull`。
- 什么时候开 PR 由 Claude 定：一件能单独验收的事做完就开并合并；不攒大 PR、不混无关改动；规则或数值的文档和代码同一个 PR。做到一半要换机器可以先推分支不合并。
- 问题记 issue：复核或测试发现的问题，一次开一个总单，按 P1/P2/P3 分级，每条写现象、复现、期望、验收标准，附带提交号的源码链接；PR 用 `Closes #n` 关闭。
- 发版：送审的包打 tag `v主.次.修`，GitHub Release 写构建号和这一版改了什么。
- 不提交：构建产物、缓存、node_modules、art/raw 原图、任何密钥、签名文件和 google-services.json。
- Codex 只交图和测试结果（scp 到 Claude 机器或推 `codex/<主题>` 分支），由 Claude 验收后走 PR 合并。证据（截图、报告）用 scp 回传到 Claude 机器 /tmp/<任务名>_<时间>/，单图 ≤3MB。
- 提交信息用 `类型(范围): 说明`（如 `feat(经营页): …`、`fix(统计): …`、`docs(规则): …`），说明用中文；新写的注释写“为什么”，中文优先；文档、任务单、报告、给用户的汇报用中文（汇报几行写 原因 / 改了什么 / 检查结果 / 还有哪些没处理）；不使用 emoji。

## 7. 标准文档索引
| 文档 | 内容 |
|---|---|
| docs/standards/WORKFLOW.md | GitHub 流程：分支、PR、CI、issue、发版 |
| docs/baseline-audit.md | 旧工作室基线的对照记录（2026-12-04 起不再作为规则，仅供参考） |
| docs/standards/CURRENT.md | 当前焦点、引擎版本、进行中任务、已批准资产 |
| docs/standards/ART.md | 作图规范、提示词模板、自检表、切图与命名 |
| docs/standards/VERIFICATION.md | 构建、测试、取证、汇报与回传 |
| docs/design/decisions.md | v1.1 起的玩法增补与数值目标 |
| docs/design/theme.md | v2.0 披萨主题、名称对照、美术沿用与重画、平台 |
