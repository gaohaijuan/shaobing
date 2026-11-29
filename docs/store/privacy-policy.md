# 隐私政策草稿（Pizza Billionaire / 卖披萨成为世界首富）

> 草稿，2026-11-29，Claude。发布到 https://tengda-games-studio.pages.dev/games/pizza-billionaire/privacy/{zh,en}/ 之前需要制作人授权（工作室流程 11 第 6 节）。内容按 1.0.0 包里实际启用的功能写：AdMob 激励视频 + UMP、Firebase Analytics（只对 18 岁及以上）、Google Play 内购（若首版带内购）。标 【待定】 的地方发布前要定。
> 改动规则：SDK 或数据流有变化时，本文、Play 数据安全表、广告 ID 声明、合并后的清单、申报依据表（declaration-basis.md）在同一次提交里一起改。

---

## 中文版

**生效日期**：【待定】（首次发布日）　**版本**：1.0

本政策说明郑州腾达游戏科技有限公司（以下称“我们”，商店显示名 Tengda Games）开发的手机游戏《卖披萨成为世界首富》（Pizza Billionaire，以下称“本游戏”）如何处理你的信息。如有疑问，请发邮件到 tengdagames@gmail.com。

### 1. 我们自己不收集的信息
本游戏没有账号系统，也没有我们自己的服务器。游戏进度、设置和你对年龄问题的回答只保存在你的设备上；卸载游戏或在“设置 → 隐私与帮助 → 删除存档”中删除后即清除。我们不收集你的姓名、电子邮件、电话号码、精确位置、通讯录或照片。

### 2. 年龄问题
在你第一次可能看到广告之前（新手引导结束后），我们会请你选择年龄段（12 岁及以下 / 13–17 岁 / 18 岁及以上）。这个答案只保存在你的设备上，只问一次。无论选哪一项，游戏内容完全相同；它只决定广告怎样投放、是否启用统计：
- 选择“18 岁及以上”：自愿观看的激励视频广告按普通方式投放，并启用匿名统计（可在“设置 → 隐私与帮助 → 数据统计”随时关闭）。
- 选择“12 岁及以下”或“13–17 岁”：自愿观看的激励视频广告按儿童标准投放（不做个性化、不使用广告标识符、内容限于适合所有人的“G”级），不启用统计。
- 回答之前：不加载任何广告，不启用统计。

### 3. 广告（Google AdMob）
广告只有在你主动点了“看广告”按钮时才会播放（激励视频，用来换取游戏内奖励），由 Google AdMob 提供；没有自动弹出的广告。
- 18 岁及以上：在欧洲经济区、英国、瑞士以及美国部分州，我们会先通过 Google 的同意管理工具（UMP）征求你的同意；你可以随时在“设置 → 隐私与帮助 → 隐私选项”中更改（该入口在需要时显示）。AdMob 可能收集：设备的广告标识符、大致位置（由 IP 地址推断）、与广告的互动、设备和应用的诊断信息，用于投放和衡量广告、防止欺诈。是否个性化取决于你的同意选择。广告内容的分级上限为“青少年（T）”。
- 未满 18 岁：广告请求一律标记为面向儿童，不做个性化，不使用广告标识符，内容限于“G”级；AdMob 仍会处理投放和防欺诈所必需的信息（如 IP 地址推断的大致位置、与广告的互动、诊断信息）。
详见 Google 的说明：https://policies.google.com/technologies/partner-sites
在回答年龄问题之前，广告 SDK 不会启动。

### 4. 统计（Google Firebase Analytics）
只有选择“18 岁及以上”的玩家才会启用统计；在欧洲经济区、英国和瑞士，还需要你在 Google 的同意表中允许在设备上存储和访问信息，否则统计不会开启。你可以随时在“设置 → 隐私与帮助 → 数据统计”关闭统计，关闭后立即停止收集。我们用它了解玩家如何玩（例如新手引导完成到哪一步、称号进度、打开了哪些页面、广告是否看完），以改进游戏。Firebase 会收集应用内的互动事件、设备型号和系统版本、应用版本、语言和大致所在国家（由 IP 地址推断）以及一个应用实例标识符。统计数据**不用于广告**：我们关闭了 Google 信号，不收集广告标识符，不用统计数据投放或个性化广告。统计里会记录激励视频的展示次数和收入（由 AdMob 汇入 Firebase），只用于了解游戏的收入情况。统计数据保存 【待定】2 个月（在 Firebase 项目中设置）后自动删除。详见：https://firebase.google.com/support/privacy

### 5. 内购（Google Play）【待定】（首版带内购时保留本节）
本游戏可能提供可选的付费商品（如钻石、免广告、新手礼包、季票）。付款由 Google Play 处理，我们收不到你的银行卡或支付信息，只会收到 Google Play 告诉我们的购买结果，用于发放商品。

### 6. 儿童
所有年龄的玩家都可以完整游玩本游戏。对未满 18 岁的玩家：不启用统计；广告只在主动点击时播放，并按儿童标准投放（不个性化、不使用广告标识符、内容为“G”级，只使用通过 Google Play 家庭政策认证的广告 SDK）。我们不会向 12 岁及以下的玩家自动弹出限时促销。游戏内商品的价格以真实货币标明，购买由 Google Play 处理，可由家长在 Google Play 中设置购买验证。如果你认为我们在不应该的情况下收到了儿童的信息，请联系我们，我们会删除。

### 7. 你的权利
如果你在欧洲经济区、英国或其他有类似法律的地区，你有权访问、更正、删除你的个人数据，以及撤回同意（在“隐私选项”中更改广告同意）。因为我们没有账号系统，设备上的数据可通过“删除存档”或卸载游戏清除；Firebase 中的统计数据会在保存期满后自动删除，你也可以发邮件给我们请求提前删除。我们不出售你的个人信息。

### 8. 数据安全
数据在你的设备和 Google 的服务之间通过加密连接传输。

### 9. 政策变更
政策有变化时，我们会更新本页并修改生效日期；重大变化会在游戏内提示。

### 10. 联系我们
郑州腾达游戏科技有限公司（Tengda Games）　电子邮件：tengdagames@gmail.com

---

## English version

**Effective date**: 【待定】 (first release)　**Version**: 1.0

This policy explains how Pizza Billionaire ("the Game"), developed by Zhengzhou Tengda Game Technology Co., Ltd. ("we", shown in the store as Tengda Games), handles your information. Questions: tengdagames@gmail.com.

### 1. What we do not collect ourselves
The Game has no accounts and no servers of our own. Your progress, settings and your answer to the age question stay on your device; they are removed when you uninstall the Game or use Settings → Privacy & Help → Delete save. We do not collect your name, email, phone number, precise location, contacts or photos.

### 2. The age question
Before you could first see an ad (after the tutorial) we ask for your age group (12 or under / 13–17 / 18 or over). The answer stays on your device and is asked once. The Game is exactly the same whatever you answer; it only decides how ads are served and whether analytics is turned on:
- "18 or over": optional rewarded video ads are served in the ordinary way and anonymous analytics is turned on (it can be turned off any time in Settings → Privacy & Help → Analytics).
- "12 or under" or "13–17": optional rewarded video ads are served to the standard for children (never personalised, no advertising ID, content rated G for general audiences), and analytics stays off.
- Before you answer: no ads are loaded and analytics stays off.

### 3. Advertising (Google AdMob)
Ads play only when you tap a "Watch ad" button yourself (rewarded videos, in exchange for in-game rewards) and are served by Google AdMob; no ad opens by itself.
- 18 or over: in the European Economic Area, the UK, Switzerland and some US states we first ask for your consent through Google's User Messaging Platform; you can change your choice at any time in Settings → Privacy & Help → Privacy choices (shown where required). AdMob may collect your device's advertising ID, approximate location (inferred from your IP address), ad interactions and device and app diagnostics, to serve and measure ads and prevent fraud. Whether ads are personalised depends on your consent. Ad content is limited to the Teen (T) rating.
- Under 18: every ad request is marked as directed to children: never personalised, no advertising ID, content rated G. AdMob still processes what serving ads and preventing fraud require (such as approximate location inferred from your IP address, ad interactions and diagnostics).
See https://policies.google.com/technologies/partner-sites
The ads SDK does not start before the age question is answered.

### 4. Analytics (Google Firebase Analytics)
Analytics is only turned on for players who chose "18 or over"; in the EEA, the UK and Switzerland it also needs your permission in Google's consent form to store and access information on your device, otherwise it stays off. You can turn analytics off any time in Settings → Privacy & Help → Analytics; collection stops at once. We use it to understand how the Game is played (for example how far the tutorial gets, rank progress, which pages are opened, whether ads are watched to the end) so we can improve it. Firebase collects in-app interaction events, device model and OS version, app version, language, approximate country (inferred from your IP address) and an app instance identifier. Analytics data is **not used for advertising**: Google signals are off, the advertising ID is not collected and analytics data is never used to target or personalise ads. Analytics records rewarded video impressions and their revenue (passed from AdMob to Firebase), only to understand the Game's income. Analytics data is kept for 【待定】2 months (set in the Firebase project) and then deleted automatically. See https://firebase.google.com/support/privacy

### 5. Purchases (Google Play) 【待定】 (keep if the first release sells items)
The Game may offer optional paid items (such as gems, ad removal, a starter pack or a season pass). Payments are handled by Google Play; we never receive your card or payment details, only the purchase result Google Play reports to the Game so it can deliver the item.

### 6. Children
Players of every age can play the whole Game. For players under 18: analytics stays off; ads play only when asked for and are served to the standard for children (never personalised, no advertising ID, rated G, only through an ads SDK certified for Google Play's Families policy). We never open timed offers by themselves for players aged 12 or under. Prices of in-game items are shown in real money and purchases are handled by Google Play, where a parent can require approval for purchases. If you believe we received a child's information when we should not have, contact us and we will delete it.

### 7. Your rights
If you are in the EEA, the UK or another region with similar laws, you have the right to access, correct and delete your personal data and to withdraw consent (change your ad consent in Privacy choices). As there are no accounts, data on your device can be cleared with Delete save or by uninstalling; analytics data in Firebase is deleted automatically when its retention period ends, and you can email us to ask for earlier deletion. We do not sell your personal information.

### 8. Security
Data travels between your device and Google's services over encrypted connections.

### 9. Changes
When this policy changes we will update this page and its effective date; important changes will be announced in the Game.

### 10. Contact
Zhengzhou Tengda Game Technology Co., Ltd. (Tengda Games)　Email: tengdagames@gmail.com
