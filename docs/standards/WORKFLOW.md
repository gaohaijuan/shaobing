# 开发流程：GitHub（制作人 2026-12-04 定）

不再按工作室技能手册 game-studio-pipeline 走（含其中的 GitHub 管理规范），照 crazyniu/hungrybirds 的标准 GitHub 流程。

## 1. 仓库
- GitHub 私有仓库 https://github.com/gaohaijuan/shaobing，`master` 是唯一主干、始终能跑。
- 252 的 /home/dev/orca/projects/claude-work/shaobing 是本地副本（远端 origin）；Windows 上的副本以 GitHub 为远端，推不了 GitHub 的打 git bundle 拷回 252 再推。

## 2. 分支与 PR
1. 从最新 master 开分支 `claude/<主题>-<月日>`（Codex 交图或测试结果用 `codex/<主题>-<月日>`）。
2. 提交 → `git push -u origin <分支>` → `gh pr create`：
   - 标题 `类型(范围): 说明`，类型取 feat / fix / refactor / docs / test / chore / art，说明用中文；
   - 正文按模板：改了什么 / 怎么验证的（跑了什么命令、结果数字）/ Closes #n。
3. CI 绿了 → `gh pr merge --squash --delete-branch` → 本地 `git checkout master && git pull`。
4. 什么时候开 PR 由 Claude 定：一件能单独验收的事做完（修好一个问题、做完一项功能、接好一批美术、改完一份文档）就开并合并。不攒大 PR，不混无关改动；规则或数值的文档和代码同一个 PR。做到一半要换机器（Windows / 真机）可以先推分支、不合并。

## 3. CI（.github/workflows/ci.yml）
- 只在向 master 提 PR 时跑一个 job：安装 tools/test 依赖 → 核心类型检查（`tsc --noEmit -p .`）→ 单测（vitest）。整局节奏模拟这类几分钟的测试用 `describe.skipIf(!!process.env.CI)` 在 CI 跳过，合并前本地跑全量 `npx vitest run`。
- 界面层类型检查要 Cocos 的类型声明 tools/cc-types（不进仓库），只在本地跑 `npm run typecheck`。
- 不在每次 push 跑、不设定时任务、不做构建矩阵、不跑真机和界面自动化、不卡覆盖率。要加检查项，先证明它拦得住真实出现过的问题。

## 4. Issue
- 复核、回归、真机测试发现的问题开 issue，模板：功能 / 缺陷 / 美术需求。
- 一次复核（例如 Codex 一轮测试）开一个总单，按 P1（挡上架或功能错）/ P2（明显的界面或文字问题）/ P3（细节）分级，每条写现象、复现、期望、验收标准，附带提交号的源码链接（`https://github.com/gaohaijuan/shaobing/blob/<提交号>/<路径>#L<行>`）。
- PR 用 `Closes #n` 关闭。

## 5. 发版
- 送审的包打 tag `v主.次.修`（例 v1.1.0），GitHub Release 写 versionCode / 构建号、AAB 的 SHA-256 和这一版改了什么。
- 送审、上线仍由制作人决定（CLAUDE.md 铁律 7）。

## 6. 不提交
构建产物与缓存（library、temp、build、native 生成物）、node_modules、tools/cc-types、art/raw 原图、tools/sim/out、任何密钥、keystore、签名密码和 google-services.json。
