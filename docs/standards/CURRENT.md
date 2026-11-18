# 当前状态（Claude 维护）

更新：2026-11-19

## 当前焦点
传承界面（核心循环最后一环）与金烧饼正式美术。

## 环境
| 项 | 值 |
|---|---|
| 引擎 | Cocos Creator 3.8.8（Dashboard 2.2.2，C:/ProgramData/cocos/editors/Creator/3.8.8） |
| 微信开发者工具 | 2.02.2609250 |
| 微信 AppID | 暂无（用户 2026-11-18 确认暂时无法提供）；试玩先用 Windows 本地 Cocos 编辑器预览，不走微信开发者工具 |
| 空工程主包 | 1,907,848 字节（引擎裁剪后），首包预算余量约 2.1MB |
| Windows 机器 | win-orca（Orca 环境名） |
| 中心仓库 | Claude 机器 /home/dev/orca/projects/claude-work/shaobing，集成分支 master |

## 进行中
| 任务 | 负责 | 分支 | 状态 |
|---|---|---|---|
| cocos-scaffold（工程骨架、环境盘点） | Codex | cocos-scaffold | 已合并（557709d） |
| style-exploration（主界面风格效果图） | Codex | 无（只出图） | 完成：用户选定方向 B（B1） |
| main-screen-art（B1 修改第 2 轮） | Codex | 无（只出图） | 完成：用户 2026-11-18 通过 M1 |
| main-screen-slices（M1 切图、干净素材、版面测量） | Codex | main-screen-slices | 已合并（c86bfda）：32 张，1,035,977 字节 |
| main-screen-view（主界面代码） | Claude | master | 第一版完成，已按实测布局对齐，通过 Cocos 类型检查 |
| playtest-main-screen（编译、预览、交互取证、对比 M1） | Codex | playtest-main-screen | 已合并；问题已修，回归 playtest-fixes 通过（R6 为不存在的机型组合，记为已知） |
| growth-v1.2（三条升级线、突破、羁绊、数值重调） | Claude | master | 已完成（3045db3），40 项单测 |
| playtest-growth / qa-rows（v1.2 试玩与排版回归） | Codex | qa-rows | 已合并；排版已核实通过（3202209） |
| growth-art（新标签、16 个行图标、新行结构效果图） | Codex | 无（只出图） | 完成：选定 G2 + I1（用户授权 Claude 决定，2026-11-19） |
| growth-slices（G2/I1 切图、版面测量） | Codex | growth-slices | 已合并（b7ad4ed）：19 张，142,539 字节；主包 3,586,076 字节 |
| playtest-g2（G2/I1 接入验收） | Codex | qa-g2 | 已合并：25/25 行通过，主包 3,587,236 字节 |
| heritage-art（传承界面、路线弹窗、金烧饼效果图） | Codex | 无（只出图） | 已派发 |
| heritage-logic（传承界面数据层与建议） | Claude | master | 已完成，46 项单测 |
| core-logic（经济、传承、离线、格式化 + 单测 + 数值模拟） | Claude | master | 已完成；成长部分已被 v1.2 取代 |

## 待出图（现用占位代替）
- 金烧饼（现用大烧饼缩小染金色）
- 突破特效（现用光芒碎片代替）
- 传承、图鉴界面

## 已知问题
- 预览参数“刘海屏预留 + 16:9 矮屏”组合下新闻条会压住摊车顶篷；现实中无此机型，暂不处理。

## 已知环境问题
- 编辑器每次打开有 2 条 `406: Session Does Not Exist Or Has Expired`，来自 Cocos 账号遥测与 im-plugin，与工程无关，不计入“编辑器零错误”验收。
- 桌面 Chrome 打开 web-mobile 构建有 favicon.ico 404，不计入验收。

## 已批准资产
（用户每通过一张效果图，在此登记路径、SHA256、日期、范围。）
| 范围 | 文件 | SHA256 | 通过日期 |
|---|---|---|---|
| 主界面（路边摊阶段），风格方向 B | art/approved/main-screen/M1.png（916×1717） | a501b52b2351affb17b38f18402a7d7403f82125e926a349a705e480005ae5b3 | 2026-11-18 |
| 主界面 v1.2（新标签、新行结构、突破角标） | art/approved/growth/G2.png（Windows 原件 C:/work/evidence/growth-art-20261119-0432/） | eb6403899ac52d5fc0e0790c757f4db869e0a5fc6a4253f289ea040b6ecab601 | 2026-11-19（用户授权 Claude 选定） |
| 行图标总览（老板、7 设备、8 员工） | art/approved/growth/I1.png | b272a45623f413a473153f78b7b57a4fa4ff614a42332fef6bbd8a720b3c3ada | 2026-11-19（用户授权 Claude 选定） |
