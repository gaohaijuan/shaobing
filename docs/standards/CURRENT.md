# 当前状态（Claude 维护）

更新：2026-11-18

## 当前焦点
P0 起步：搭建 Cocos 工程骨架 + 纯逻辑核心 + 确定美术风格。

## 环境
| 项 | 值 |
|---|---|
| 引擎 | Cocos Creator 3.8.8（Dashboard 2.2.2，C:/ProgramData/cocos/editors/Creator/3.8.8） |
| 微信开发者工具 | 2.02.2609250 |
| 微信 AppID | 待用户提供（默认 AppID 被开发者工具拒绝，code 10） |
| 空工程主包 | 1,907,848 字节（引擎裁剪后），首包预算余量约 2.1MB |
| Windows 机器 | win-orca（Orca 环境名） |
| 中心仓库 | Claude 机器 /home/dev/orca/projects/claude-work/shaobing，集成分支 master |

## 进行中
| 任务 | 负责 | 分支 | 状态 |
|---|---|---|---|
| cocos-scaffold（工程骨架、环境盘点） | Codex | cocos-scaffold | 已合并（557709d） |
| style-exploration（主界面风格效果图） | Codex | 无（只出图） | 完成：用户选定方向 B（B1） |
| main-screen-art（B1 修改第 2 轮） | Codex | 无（只出图） | 已交付 M1/M2，待用户通过（桌面 烧饼主界面第2轮_20261118-1829） |
| core-logic（经济、设施、升级、传承、离线、格式化 + 单测 + 数值模拟） | Claude | master | 已完成（21 项单测） |

## 已知环境问题
- 编辑器每次打开有 2 条 `406: Session Does Not Exist Or Has Expired`，来自 Cocos 账号遥测与 im-plugin，与工程无关，不计入“编辑器零错误”验收。
- 桌面 Chrome 打开 web-mobile 构建有 favicon.ico 404，不计入验收。

## 已批准资产
（用户每通过一张效果图，在此登记路径、SHA256、日期、范围。）
- 暂无。
