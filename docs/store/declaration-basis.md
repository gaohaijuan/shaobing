# Pizza Billionaire Android：申报依据表 v1.0.0（code 【待定】1）草稿

> 用途：给隐私政策、Play「数据安全」「广告 ID」「广告」「目标受众」「内容分级」各项申报提供依据。只写本版包里实际启用的内容。
> 标记：【已核实】在包或代码里核实过 ·【依据文档】依据官方文档 ·【待定】待核对或待制作人决定。编写日期：2026-11-29（Claude）。代码依据提交：2520fe9。

## 0. 版本与包体
- 版本 1.0.0（config/app.ts APP.version；build.gradle versionName 现为 "1.0"、versionCode 1，出正式包前改成一致）【待定】
- 上架包、QA 包：未出 【待定】

## 1. 与上一版的差异
- 首版。

## 2. 清单与权限
| 权限 / 组件 | 来源 | 用途 |
|---|---|---|
| INTERNET、ACCESS_NETWORK_STATE、ACCESS_WIFI_STATE | 引擎 / 广告 SDK | 广告、统计 【已核实】 |
| com.google.android.gms.permission.AD_ID | play-services-ads 合并 | 成人广告 【依据文档】（合并后清单待在包里核实 【待定】） |
| com.android.vending.BILLING | 结算库 | 内购 【待定】（尚未接入 Play 结算） |
- 启动时的 provider：清单删掉了 MobileAdsInitProvider（tools:node="remove"）【已核实】（AndroidManifest.xml；合并后清单待在包里核实 【待定】）。FirebaseInitProvider 会初始化 Firebase 应用，但 firebase_analytics_collection_enabled=false，收到年龄答案前不收集 【已核实】。

## 3. 第三方 SDK 与数据
| SDK | 版本 | 何时启动 | 收集的数据（按官方披露）| 用途 | 共享 |
|---|---|---|---|---|---|
| Google Mobile Ads | 23.6.0 【已核实】 | 年龄答 18+ 且 UMP 允许、TCF 第 1 项同意之后 【已核实】 | 设备 ID（广告 ID）、大致位置（IP）、应用互动（广告）、诊断 【依据文档】 | 广告、分析、防欺诈 | 与 Google |
| UMP | 3.1.0 【已核实】 | 年龄答 18+ 之后 【已核实】 | 同意状态 | 合规 | — |
| Firebase Analytics | BOM 33.7.0 【已核实】 | 年龄答 18+ 之后 【已核实】 | 应用互动、应用实例 ID、设备型号与系统、大致国家 【依据文档】；不收集广告 ID（google_analytics_adid_collection_enabled=false）【已核实】 | 分析 | 不共享（Google 作为处理者）|
| Play Billing | — | 未接入 【待定】 | — | — | — |
- 游戏自身：无账号、无自建服务器，进度只存本机；不收集姓名、邮箱、位置、通讯录 【已核实】。

## 4. 年龄与广告规则
- 年龄题：首次启动弹出，五个选项（12 岁及以下 / 13–15 / 16–17 / 18 岁及以上 / 暂不回答），等大等色，不能关闭 【已核实】（core/consent.ts，MainScreen.askAge）。
- 只有 18 岁及以上：广告 + 统计；内容分级上限 T，设置后读回核对，不一致不加载 【已核实】。
- 其他答案：不创建广告、不调用 UMP、不开统计，激励入口隐藏 【已核实】。与工作室默认的差别：本游戏首版不对英国 13–17 岁开放广告（更保守）。

## 5. 数据安全表填写建议
| 数据类型 | 收集 | 共享 | 可选 | 用途 | 加密传输 | 可删除 |
|---|---|---|---|---|---|---|
| 设备或其他 ID（广告 ID；Firebase 应用实例 ID、Firebase 安装 ID）| 是（AdMob 广告 ID；Firebase 实例 / 安装 ID，均仅 18+）| 是（Google，广告）| 是（年龄答案、UMP）| 广告或营销、分析、防欺诈 | 是 | 不适用（无账号）|
| 大致位置 | 是（AdMob 由 IP 推断；Firebase 由掩码 IP 推断国家）| 是（Google）| 是 | 广告、防欺诈 | 是 | — |
| 应用互动 | 是（Firebase、AdMob）| AdMob 部分共享 | 是 | 分析、广告 | 是 | 统计数据到期自动删除 |
| 诊断（崩溃日志等）| 是（AdMob 【依据文档】）| 是（Google）| 是 | 分析、防欺诈 | 是 | — |
| 购买记录 | 【待定】 接内购后由 Google Play 处理 | — | — | — | — | — |
- “用户可以请求删除数据”：无账号；本机数据可删存档或卸载；统计数据保留期 【待定】2 个月（建 Firebase 项目时设置）。

## 6. 隐私政策需要对应的句子
见 docs/store/privacy-policy.md（中英），与本表第 3–5 节一致。

## 7. 内容分级与目标受众
- IARC 问卷要点：无暴力、无赌博（礼物无人机的礼盒是固定概率的游戏内奖励，不能用真钱买开箱 【已核实】；配料每日箱为免费，市场用钻石买的是标明种类和数量的指定配料，不是随机 【已核实】（game.ts buyOffer）；有应用内购买 【待定】；无用户互动、无用户生成内容 【已核实】。
- 目标受众：13–15、16–17、18+（公司默认）；不面向儿童，不加入“为家庭设计”计划。

## 8. 待决定 【待定】
- 包名、首版是否带内购、Firebase 项目与保留期、AdMob 应用与广告位、法律页面发布授权、英文法定公司名、适用法律。
