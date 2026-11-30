# 分店加速 v1.1：金币加速与视频加速（规格，2026-12-01）

来源：docs/work-log/sim-30d/report.md。现行数值下首富只由 12 家分店的建造时间决定，钱很早就够了，后期在线常常 5–15 分钟没东西可买；看广告的玩家也没有办法加快分店。本规格给建造中的分店加两种加速，数值只放在 config/world.ts 的 WORLD，规则放在 core/world.ts 与 core/game.ts（不引用 cc，有单测）。

## 1. 金币加速（任何时候可用）
- 一次购买把当前分店的剩余时间缩短 `WORLD.coinSpeed.stepHours` 小时（定为 0.05 小时 = 3 分钟；剩余不足就直接建完）。
- 价格 = 当前每秒产量 × 60 × 分钟数，分钟数 = `minMin + (maxMin − minMin) × 剩余比例`，剩余比例 = 剩余时间 ÷ 这家分店的完整建造时间。刚开工时最贵（maxMin 分钟收入），越接近完工越便宜（最低 minMin 分钟）。
- 因为价格按“几分钟收入”定，任何阶段、任何收入水平下都在 maxMin 分钟内买得起：从第 12 天起（钱早已够、只差分店）总有一个 5 分钟内能买的东西（目标）。
- 金币花在本轮的 run.coins 上，和开店一样；不影响生涯经营额。

## 2. 视频加速（每天和其它广告合计 12 次）
- 看一次激励视频，当前分店剩余时间缩短 `WORLD.adSpeedShare`（定为 10%），剩余不到 1 分钟直接建完。
- 计入每日广告上限 `ADS.dailyCap`（12）；VIP 不看视频直接生效。广告位名 `branch_speedup`。
- 目标：看广告的玩家首富比普通快 20–30%。

## 3. 钻石加速（不变）
仍只用于后一半、每 10 分钟 1 钻（WORLD.speedUpFromShare、gemsPer10Min）。

## 4. 界面（全球分店页现有两个按钮，不新增部件）
| 状态 | 左按钮 | 右按钮 |
|---|---|---|
| 没在建 | 钻石加速（灰） | 开店 + 金币价格（现状） |
| 在建，前一半，或钻石不够 | 视频加速：`popups/icon_ad` + “-10%”（没有视频或今天用完则变回钻石加速） | 金币加速：文字“加速”+ 金币图标 + 价格；钱不够时灰 |
| 在建，后一半且钻石够 | 钻石加速（现状） | 金币加速 |
v1.1 定稿（狗腿子 2026-12-01 批）：在建时右边“开店”按钮的位置换成两个金币按钮（WORLD_PAGE coinStep / coinMax，沿用 popups/button_confirm 与金币图标，不加新图）：
- **加速一步**：两行，上“加速 3分”，下金币 + 一步的价格；按下买一步，按住 0.4 秒后每 0.15 秒再买一步（WORLD_SPEED_UI.holdDelaySec / holdRepeatSec）。
- **加速到完工**：买得起全部时显示“完工 2小时13分”+ 总价；买不起时显示“加速 X 分钟”+ 能买的那几步的价格，点一下买尽可能多的步数。总价 = 每一步单价之和（core/world.ts coinSpeedBatch）。
- 买完金币从按钮飞出，地图上的“建造中，还剩 …”在 0.4 秒内倒数到新时间（WORLD_SPEED_UI.tickSec）。
- 视频 / 钻石按钮不变。

文字全部来自 WORLD_TEXT（coinStep、coinAll、coinSome、gateBuilding、adSpeed、noCoinsSpeed），中英两种。

## 5. 统计（同批加入，基线命名）
- `tycoon_waiting`：钱够首富但还差分店（branches_left、restarts）。
- `offline_return`：离线回来（away_sec、capped、cps_min = 所得折合几分钟产量）。
- `earn_virtual_currency` / `spend_virtual_currency`：钻石进出（virtual_currency_name=gems、value、source 或 item_name）。
- 视频加速沿用现有广告事件（placement=branch_speedup）。

## 6. 定值（sim 校准，3 种子）
步长 3 分钟、价格 1–5 分钟产量；视频 -10%；建造时长 ×1.5（原 ×1.2）：普通首富第 28 天、看广告快约 21%、重度第 17 天、轻度第 41 天（×1.4 时普通种子 1 为第 27 天，贴边）；后期在线最长空档 3.5 分钟。步长 1 小时时普通第 17 天、重度第 7 天，太快。

## 7. 验收
- 单测：价格随剩余比例下降、步长、建完；视频加速比例与上限；钻石事件。
- sim（5 种子）：普通首富 28–35 天，看广告快 20–30%，第 12 天起“5 分钟内有可买的东西”。
