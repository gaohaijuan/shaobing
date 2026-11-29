# 统计与广告接入（Firebase Analytics + AdMob，2026-11-28）

制作人 2026-11-28 定：接 Firebase 统计和 AdMob 激励视频，先做安卓；不加插屏和横幅（monetization.md 第 2 节不变）。后台还没建，先用 Google 官方测试广告位和占位包名 com.example.pizzabillionaire。

## 1. 结构
| 层 | 文件 | 做什么 |
|---|---|---|
| 事件名与广告位 | assets/scripts/config/analytics.ts | EVENT（事件名）、AdPlacement（广告位）、ADMOB（广告单元，现为测试 ID） |
| 规则事件 → 统计 | assets/scripts/core/analytics.ts | trackedEvent（称号、登顶、分店开业、研发完成、成就、抉择）、tutorialProgress（新手漏斗） |
| 平台 | assets/scripts/platform/Platform.ts | init、track、showRewardedAd(placement)、rewardedAdAvailable、openPrivacyOptions；原生走 jsbBridgeWrapper，浏览器里广告仍是模拟、事件只留在内存（Platform.trackedEvents） |
| 安卓原生 | native/engine/android/app/…/GameBridge.java、GameAds.java、GameAnalytics.java | 桥、AdMob 激励视频 + UMP 同意弹窗、Firebase 事件与广告收入上报 |

脚本与原生之间的事件（JSON 字符串）：
| 脚本 → 原生 | 原生 → 脚本 |
|---|---|
| game.init {ads: {rewarded}} | game.ads {ready, off} |
| game.rewarded {placement} | game.rewarded {result: done / skipped / unavailable} |
| game.log {name, params} | — |
| game.privacy {} | — |

## 1b. 年龄题与启动顺序（2026-11-29，上架合规；同日按工作室新基准改为三档）
依据工作室流程 game-studio-pipeline 07 第 2–3 节、11 第 4.4 节：
| 玩家选的 | 广告 | 统计 | 其它 |
|---|---|---|---|
| 12 岁及以下 | 儿童待遇（child-directed + G 级，不个性化、不传广告 ID），UMP 带 TFUA 不出同意表 | 不收 | 不自动弹限时礼包 / 倒计时促销（游戏里目前没有） |
| 13–17 岁 | 同上，不分地区 | 不收 | 同成人 |
| 18 岁及以上 | 普通广告（欧洲经济区 / 英国 / 瑞士先 UMP，TCF 第 1 项同意后才请求；分级上限 T） | 开（设置里可关；欧洲随同意表） | — |
| 未答 | 不请求 | 不收 | — |
三档等大等色、无默认、不能跳过，只问一次，设置里没有修改入口；三档玩到的游戏完全一样。旧五档存档：13–15、16–17 归入 13–17；“暂不回答”视为未答，再问一次。此前“未成年不出广告、激励入口隐藏”的做法作废。
- 什么时候问（工作室基线第 25、26 条，2026-11-29 改）：第一次可能出广告之前，即新手引导结束后（core/tutorial tutorialDone）；已过引导的老存档进主页即问。不在首次启动问，不再写“继续游戏即表示同意”，题目里也不放条款链接（隐私政策、用户协议、联系方式都在设置“隐私与帮助”里）。回答前不出任何广告入口，统计事件只在内存里存（最多 100 条），答 18+ 才补发，否则丢弃，不落盘。三个选项等大等色，不能关闭，必须选一项。答案存在本机设置里（不随存档），以后不再问。
- 数据统计开关（基线第 33 条）：设置“隐私与帮助”里，只对 18+ 显示，默认开；关掉立即停止（Firebase setAnalyticsCollectionEnabled(false) + 同意全部拒绝），再开恢复。规则在 core/consent eligibility(age, analyticsOn)。
- 欧洲随同意表（工作室 2026-11-29 新规则）：答 18+ 后原生先初始化 Firebase、打开收集（清单里四项同意默认拒绝），再调 UMP；欧洲经济区 / 英国 / 瑞士由 UMP 3.2+ 的同意模式把玩家的选择写给 Firebase，代码不自己授予 analytics_storage；同意表不需要问的地区（UMP 状态 NOT_REQUIRED）由代码授予 analytics_storage，广告三项始终拒绝（GameAnalytics.consentSettled）。需要 AdMob 后台“隐私权和消息”打开“同意模式”（后台未建）。不给任何奖励换同意，拒绝后玩法和奖励不变。
- iOS（以后做）：年龄题之后只问合格玩家一次“允许统计游戏数据以改进游戏吗？”，“允许 / 不允许”一样大一样醒目，允许才开；欧洲 iOS 以 UMP 为准不重复问；设置里可改。
- 规则在 core/consent.ts（单测 consent.test.ts）；Platform.applyEligibility 把结果发给原生（game.consent）。回答前的统计事件先存在内存（最多 100 条），回答允许统计才补发，否则丢弃；激励视频入口在不允许时一律隐藏（浏览器试玩包同样遵守）。
- 安卓原生：启动时什么都不开。收到 game.consent 且允许广告后才走 UMP 同意表单；只有 canRequestAds 为真、且 GDPR 适用时 TCF 第 1 项已同意，才设置请求配置（内容分级上限 T）、读回核对、初始化 SDK、加载广告。清单里删掉了广告 SDK 自启动的 MobileAdsInitProvider；Firebase 默认不收集（firebase_analytics_collection_enabled=false），允许后才打开，并且同意模式只给分析存储，广告相关一律拒绝，不收集广告 ID。
- 设置页“隐私与帮助”（占位，等 release-ui-art 选定后换图）：隐私选项（UMP 要求时才显示）、隐私政策、用户协议、联系我们、恢复购买、删除存档、版本号。
- 未做：安卓原生代码还没有在 Windows 上编译和真机验证（GameAds.java、GameAnalytics.java、GameBridge.java、清单都改了）；验收矩阵（成人同意 / 拒绝 / 撤回 / 未成年 / 不回答 / 免广告 VIP / 无填充 / 看广告时切后台）待做。

## 2. 事件表
| 事件 | 参数 | 什么时候发 |
|---|---|---|
| tutorial_step | step: tap / upgrade / hire / done | 新手引导走到新的一步 |
| tutorial_begin / tutorial_complete | — | 新游戏第一步出现 / 引导完成（GA4 推荐名，2026-11-29 工作室统一口径） |
| level_start / level_end | level_name（店面阶段 id：stall、shop、shop2、diner、flagship、factory…）、restarts；level_end 另有 success（字符串 '1'，基线第 35 条：做维度的参数发字符串） | 新游戏开始摊位；店面升到下一阶段：上一阶段 level_end、新阶段 level_start；重新开张：最后阶段 level_end、摊位 level_start。放置游戏没有失败的关，success 恒为 1 |
| rank_up | rank, restarts | 称号升级（第 1 档起） |
| system_unlock | system: world / lab / pantry / pass | 入口第一次出现 |
| panel_open | panel | 从主界面点开全球、研发、配料、季票、美食节 |
| prestige | count, gain, route | 重新开张成功 |
| perk_buy | id, level | 秘方升一级 |
| card_buy | id | 买升级卡 |
| branch_start / branch_open | city, hours / city, branches | 分店开工 / 开业 |
| study_start / study_done | id | 研发开始 / 完成 |
| world_richest | restarts, branches | 登顶世界首富 |
| dynasty_found | medals | 建立王朝 |
| choice_shown | id | 抉择事件弹出 |
| achievement | id | 解锁成就 |
| ad_offer | placement | 带“看广告”按钮的弹窗出现 |
| ad_click | placement | 点了看广告 |
| rewarded_ad_complete / rewarded_ad_skipped / ad_load_fail | placement | 激励视频看完 / 中途关掉 / 没能播放（无填充、超时、出错）（工作室基线第 34 条，2026-11-29 代替 ad_result） |
| ad_capped | placement | 当天次数用完，没有播放（自定义） |
| reward_granted | placement, reward, vip（'1'/'0'） | 奖励实际到账（礼盒奖励种类、营业加速、离线双倍、火力全开试用）；免广告 VIP 不看视频直接领也记 |
| iap_click / iap_result | product / product, ok | 点了内购商品 / 商店返回 |
| ad_impression（SDK 自动） | value, currency 等 | AdMob 关联 Firebase 并开“展示层级广告收入”后由 SDK 自动记；原生不再手动发（会重复），onPaidEvent 只写调试日志 |

广告位（placement）：ad_box（无人机广告礼盒）、boost（营业加速）、offline_double（欢迎回来双倍）、blaze_trial（火力全开试用）。
Firebase 自带的 first_open、session_start、user_engagement、app_update 等不用自己发。

## 3. 上线前要换的
- 正式包名已定为 com.tengdagames.pizza（制作人 2026-11-29）；工程里现为占位 com.example.pizzabillionaire，建 Firebase 项目时一起换。
- google-services.json 放到 native/engine/android/app/（没有这个文件时构建照常，Firebase 不生效）。
- AdMob 应用 ID（AndroidManifest.xml）和激励视频广告位 ID（config/analytics.ts 的 ADMOB，并改 analytics.test.ts 里那条“仍是测试 ID”的检查）。
- 隐私政策网页、app-ads.txt、Play 后台的“含广告”和数据安全表单（收集广告 ID、应用互动、诊断数据）。
- 设置页加“隐私选项”入口（Platform.openPrivacyOptions，欧洲等地必需）和隐私政策链接。
- iOS 需要 Mac，另做。
