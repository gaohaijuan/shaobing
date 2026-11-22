# 验证与汇报

## 1. 检查
- 逻辑单测（Claude 机器，Node）：`cd tools/test && npm test`。core/ 的每个规则都要有测试。
- 编辑器与构建（Codex，Windows）：Cocos Creator 打开工程无报错；构建 web-mobile 成功；进入上架阶段后加 Android（AAB）与 iOS 构建。
- 运行取证（Codex）：用 MCP 浏览器工具打开 web-mobile 构建，按任务单的操作脚本点击并截图；读取控制台错误数。
- 包体（Codex）：构建后报告主包与各 Bundle 大小（字节）。

## 2. 截图
- 用 MCP 浏览器工具在 720×1280（或 360×640 逻辑视口、DPR 2）截图，不抢用户前台。
- 截图文件名写清时间点与操作，例如 03_after_buy_oven.png。

## 3. 汇报格式
每份报告写：精确命令、结果数量（通过/失败/跳过）、失败原文、证据路径、未验证的部分、需要决定的问题。视觉、手感、真机未经用户确认写 NOT_RUN（待用户）。

## 4. 证据回传
Claude 在另一台 Linux 机器上，看不到 Windows 文件。用既有 scp 通道：
`scp -i C:/Users/Administrator/.ssh/orca_claude_251 -P 2222 -o BatchMode=yes <文件> dev@192.168.1.251:/tmp/<任务名>_<时间>/`
（先用 ssh 在目标端 mkdir；不新建、不修改密钥与 ssh 配置）。单图 ≤3MB（必要时缩到长边 1600px），总包 ≤60MB；传完在目标端核对 SHA256。

## 5. 代码回传
`git push origin <任务分支>`（origin 为中心仓库）。不得 push master。
