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

## 2. 事件表
| 事件 | 参数 | 什么时候发 |
|---|---|---|
| tutorial_step | step: tap / upgrade / hire / done | 新手引导走到新的一步 |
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
| ad_result | placement, result: done / not_done / capped / vip | 广告结束（看完、没看完或没广告、当天次数用完、免广告 VIP 直接领） |
| iap_click / iap_result | product / product, ok | 点了内购商品 / 商店返回 |
| ad_impression（原生发） | value, currency, ad_platform, ad_source, ad_format, ad_unit_name | AdMob 回报一次展示的收入（onPaidEvent） |

广告位（placement）：ad_box（无人机广告礼盒）、boost（营业加速）、offline_double（欢迎回来双倍）、blaze_trial（火力全开试用）。
Firebase 自带的 first_open、session_start、user_engagement、app_update 等不用自己发。

## 3. 上线前要换的
- 正式包名（现为 com.example.pizzabillionaire）。
- google-services.json 放到 native/engine/android/app/（没有这个文件时构建照常，Firebase 不生效）。
- AdMob 应用 ID（AndroidManifest.xml）和激励视频广告位 ID（config/analytics.ts 的 ADMOB，并改 analytics.test.ts 里那条“仍是测试 ID”的检查）。
- 隐私政策网页、app-ads.txt、Play 后台的“含广告”和数据安全表单（收集广告 ID、应用互动、诊断数据）。
- 设置页加“隐私选项”入口（Platform.openPrivacyOptions，欧洲等地必需）和隐私政策链接。
- iOS 需要 Mac，另做。
