# 当前状态（Claude 维护）

更新：2026-11-18

## 当前焦点
P0 起步：搭建 Cocos 工程骨架 + 纯逻辑核心 + 确定美术风格。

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
| playtest-main-screen（编译、预览、交互取证、对比 M1） | Codex | playtest-main-screen | 已派发 |
| core-logic（经济、设施、升级、传承、离线、格式化 + 单测 + 数值模拟） | Claude | master | 已完成（现共 28 项单测） |

## 待出图（第一版用占位代替）
- 金烧饼（现用大烧饼缩小染金色）
- 小烤炉以外的设施图标（现用师傅剪影）
- 升级、图鉴、传承三个标签页的界面

## 已知环境问题
- 编辑器每次打开有 2 条 `406: Session Does Not Exist Or Has Expired`，来自 Cocos 账号遥测与 im-plugin，与工程无关，不计入“编辑器零错误”验收。
- 桌面 Chrome 打开 web-mobile 构建有 favicon.ico 404，不计入验收。

## 已批准资产
（用户每通过一张效果图，在此登记路径、SHA256、日期、范围。）
| 范围 | 文件 | SHA256 | 通过日期 |
|---|---|---|---|
| 主界面（路边摊阶段），风格方向 B | art/approved/main-screen/M1.png（916×1717） | a501b52b2351affb17b38f18402a7d7403f82125e926a349a705e480005ae5b3 | 2026-11-18 |
