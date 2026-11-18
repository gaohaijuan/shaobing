# 当前状态（Claude 维护）

更新：2026-11-19

## 当前焦点
成长体系 v1.2（手艺 / 设备 / 员工三条线 + 等级突破 + 羁绊）落地与试玩；之后补齐新体系所需美术。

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
| growth-art（新标签、16 个行图标、新行结构效果图） | Codex | 无（只出图） | 已交付 G1–G3、I1–I2，待用户选择（桌面 烧饼成长体系出图_20261119-0432） |
| core-logic（经济、传承、离线、格式化 + 单测 + 数值模拟） | Claude | master | 已完成；成长部分已被 v1.2 取代 |

## 待出图（现用占位代替）
- 金烧饼（现用大烧饼缩小染金色）
- 底部“手艺”“员工”标签图标（现借用升级箭头与师傅剪影）
- 设备 7 个、员工 8 个、老板手艺的行图标（现只有小烤炉有图，其余用师傅剪影）
- 突破特效、羁绊标记（现用文字与光芒碎片代替）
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
