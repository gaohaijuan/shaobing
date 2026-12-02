# Pizza Baron Android：申报依据表 v1.0.0（versionCode 1）

> 用途：给隐私政策、Play「数据安全」「广告 ID」「广告」「目标受众」「内容分级」各项申报提供依据。只写本版包里实际启用的内容。
> 标记：【已核实】在代码或包里核实过 ·【依据文档】依据官方文档 ·【包内待核】出正式包后对着合并清单核。编写：2026-11-29，2026-11-30 按首版定稿更新（Claude）。
> 改动规则：SDK 或数据流有变化时，本表、隐私政策（docs/store/legal/）、合并后清单在同一次提交里一起改。

## 0. 版本与包体
- 版本 1.0.0、versionCode 1，只在 assets/scripts/config/app.ts 改，Gradle 打包时读它 【已核实】（tools/test/release.test.ts 守住）。
- 正式包名 com.tengdagames.pizza；QA 包 com.tengdagames.pizza.qa（debug 构建、Google 测试广告位）【已核实】。
- 正式 AAB、QA 包：路径、SHA-256 见打包报告 【包内待核】。

## 1. 与上一版的差异
- 首版。

## 2. 清单与权限
| 权限 / 组件 | 来源 | 用途 |
|---|---|---|
| INTERNET、ACCESS_NETWORK_STATE、ACCESS_WIFI_STATE | 引擎 / 广告 SDK | 广告、统计、崩溃报告 【已核实】 |
| VIBRATE | 游戏 | 点击振动（设置可关）【已核实】 |
| com.google.android.gms.permission.AD_ID | play-services-ads 合并 | 成人广告 【已核实：1.0.0(1) AAB 合并清单含此权限，同时有 ACCESS_ADSERVICES_AD_ID/ATTRIBUTION/TOPICS（同来自 play-services-ads）】 |
- 没有内购：IAP.enabled=false，商店只用钻石，原生不接结算库，清单没有 BILLING 权限 【已核实】（config/shop.ts、monetization.test.ts）。
- 启动时：清单删掉了 MobileAdsInitProvider（tools:node="remove"）【已核实】；FirebaseInitProvider 会初始化 Firebase 应用，但 firebase_analytics_collection_enabled=false、firebase_crashlytics_collection_enabled=false，收到年龄答案前不收集也不发送 【已核实】。
- usesCleartextTraffic=false 【已核实】。

## 3. 第三方 SDK 与数据
| SDK | 版本 | 何时启动 | 收集的数据（按官方披露）| 用途 | 共享 |
|---|---|---|---|---|---|
| Google Mobile Ads | 23.6.0 【已核实】 | 年龄题回答之后：18+ 需 UMP 允许；未满 18 按儿童待遇（不传广告 ID、不个性化、G 级）【已核实，红米真机 11-29 验过】 | 设备 ID（广告 ID）、大致位置（IP）、应用互动（广告）、诊断 【依据文档】 | 广告、分析、防欺诈 | 与 Google |
| UMP | 3.2.0 【已核实】 | 年龄答 18+ 之后 【已核实】 | 同意状态 | 合规 | — |
| Firebase Analytics | BoM 33.7.0 【已核实】 | 年龄答 18+、设置“数据统计”未关；欧洲由 UMP 同意模式决定存储 【已核实】 | 应用互动、应用实例 ID、设备型号与系统、大致国家 【依据文档】；不收集广告 ID（google_analytics_adid_collection_enabled=false）【已核实】 | 分析 | 不共享（Google 作为处理者）|
| Firebase Crashlytics（含 NDK）| BoM 33.7.0 【已核实】 | 与统计同一开关：年龄答 18+、“数据统计”未关；未满 18 或关闭时删除本机未发送的崩溃记录 【已核实】（GameAnalytics.crashReports）| 崩溃堆栈、设备型号与系统、应用版本、内存与存储状态、Crashlytics 安装 UUID 【依据文档】 | 应用功能（修崩溃）、分析 | 不共享（Google 作为处理者）|
- 游戏自身：无账号、无自建服务器，进度只存本机；不收集姓名、邮箱、位置、通讯录 【已核实】。

## 4. 年龄与广告规则
- 年龄题：新手引导结束后（第一次可能出广告之前）弹出，三个选项（12 岁及以下 / 13–17 岁 / 18 岁及以上），等大等色、无默认、不能关闭、不能跳过，只问一次（core/consent.ts，MainScreen.askAge）【已核实】。
- 18 岁及以上：广告（欧洲等地先 UMP；内容分级上限 T）+ 统计与崩溃报告（设置里可关）。
- 未满 18 岁（两档相同，不分地区）：setTagForChildDirectedTreatment(TRUE) + 内容分级 G，UMP 请求带 TFUA=true 不出同意表；不开统计、不发崩溃报告。AdMob 为家庭政策认证 SDK；无中介。
- 12 岁及以下另外：不自动弹限时促销（本来就没有付费促销）。
- 回答之前：不创建广告、不调用 UMP、不开统计和崩溃报告，激励入口隐藏。

## 5. 数据安全表填写依据
| 数据类型（Play 分类）| 收集 | 共享 | 可选 | 用途 | 来源 |
|---|---|---|---|---|---|
| 位置 → 大致位置 | 是 | 是（Google，广告）| 是 | 广告或营销、防欺诈、分析 | AdMob 由 IP 推断；Firebase 推断国家（仅 18+）|
| 应用活动 → 应用互动 | 是 | 是（AdMob 部分）| 是 | 分析、广告或营销 | Firebase 事件（仅 18+）、AdMob |
| 应用信息和性能 → 崩溃日志 | 是 | 否 | 是 | 应用功能、分析 | Crashlytics（仅 18+）|
| 应用信息和性能 → 诊断 | 是 | 是（AdMob）| 是 | 应用功能、分析、防欺诈 | Crashlytics、AdMob |
| 设备或其他 ID | 是 | 是（AdMob 广告 ID）| 是 | 广告或营销、分析、防欺诈、应用功能 | AdMob 广告 ID（仅 18+）；Firebase 实例 / 安装 ID、Crashlytics 安装 UUID（仅 18+）|
| 个人信息、财务信息、照片、通讯录、消息、文件、日历、健康 | 否 | — | — | — | — |
- 数据加密传输：是。
- 用户可以请求删除数据：是（邮件 tengdagames@gmail.com；无账号，本机数据可删存档或卸载；统计保留 2 个月、崩溃保留 90 天后自动删除）。
- “可选”的理由：未满 18 或关闭“数据统计”就不收集；成人广告由 UMP 同意决定个性化。
- 广告 ID 声明：使用，用途“广告或营销”“分析”“防欺诈”；儿童请求不传。
- 应用内含广告：是（只有玩家主动点的激励视频）。

## 6. 隐私政策
见 docs/store/legal/privacy.{zh,en}.md（与本表第 3–5 节一致）；用户协议 docs/store/legal/terms.{zh,en}.md。网址：https://www.tengdagames.com/games/pizza-baron/{privacy,terms}/{zh,en}/。

## 7. 内容分级与目标受众
- IARC 问卷要点：无暴力、无赌博（礼物无人机的礼盒是固定概率的游戏内奖励，不能用真钱买开箱；市场用钻石买的是标明种类和数量的配料，不是随机）【已核实】；**无应用内购买**；无用户互动、无用户生成内容、不分享位置 【已核实】。
- 目标受众（工作室基线第 26 条，可爱画风）：勾 9–12、13–15、16–17、18+；如出现“是否吸引儿童”选是，进入家庭政策范围。包的行为与此一致：未满 18 儿童待遇广告、不开统计和崩溃报告，广告 SDK 为家庭政策认证。
- 应用访问：无需登录，全部功能可直接使用；年龄题在新手引导后弹出，审核员选任一档都能继续。
