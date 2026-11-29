# 主题 v2.0：披萨（2026-11-22，制作人决定；与其他设计文档冲突时以本文为准）

## 1. 决定
- 不做微信版，只上海外：Google Play 与 Apple App Store。
- 卖的东西从烧饼换成披萨：全球都认识、圆形适合当大按钮、"烤面饼"的设备路线可以沿用、收藏可以做成"世界各地的披萨"。
- 主语言英文；中文保留为开发语言，之后按市场加其他语言。玩家可见文字全部走文案表，不写死在代码里。
- 玩法、数值、成长结构（手艺 / 设备 / 员工 / 传承、突破、羁绊、金饼、场景随设备变化）全部保留，只换主题和文案。
- 品牌名：**Pizza Baron**（制作人 2026-11-29 定，各语言都用英文），商店标题 “Pizza Baron: Idle Tycoon Game”；中文“卖披萨成为世界首富”是开发用名。旧工作名 Pizza Billionaire 因 17 个字符会在桌面图标下被截断而换掉（docs/store/naming.md）。

## 2. 场景
- 街景仍是一排临街商铺、我们是其中一间（规则不变），换成通用的西式城市主街：砖墙、彩色门面、条纹雨棚、花箱。
- 邻居：花店、咖啡馆、冰淇淋店、书店、便利店（不出现别的披萨店、面包店，不出现真实品牌、国旗、文字）。
- 顾客多样：不同肤色、年龄、职业（上班族、学生、妈妈、外卖骑手、老人、小孩）。
- 阶段与设备的对应不变：摊位（小披萨炉 → 双层烤箱）→ 临街披萨店（和面机 → 传送带烤炉 → 披萨流水线，店内可见）→ 智能披萨工厂 → 沙漠太阳烤场 → 轨道烤炉。

## 3. 名称对照（代码 id 不变）
| 类别 | id | 原名 | 中文 | English |
|---|---|---|---|---|
| 主食物 | — | 烧饼 | 披萨 | pizza |
| 金饼 | golden | 金烧饼 | 礼物无人机（待确认，见 monetization.md） | Gift Drone |
| 老板手艺 | tap | 老板手艺 | 老板手艺 | Your Craft |
| 设备 | oven | 小烤炉 | 小披萨炉 | Countertop Oven |
| 设备 | doubleOven | 双层烤箱 | 双层烤箱 | Double-Deck Oven |
| 设备 | mixer | 自动和面机 | 自动和面机 | Dough Mixer |
| 设备 | tunnel | 隧道烤炉 | 传送带烤炉 | Conveyor Oven |
| 设备 | line | 烤饼流水线 | 披萨流水线 | Pizza Line |
| 设备 | factory | 智能烧饼工厂 | 智能披萨工厂 | Smart Pizza Factory |
| 设备 | solar | 沙漠太阳烤场 | 沙漠太阳烤场 | Desert Solar Ovens |
| 设备 | orbital | 轨道烤炉 | 轨道烤炉 | Orbital Oven |
| 员工 | apprentice | 学徒 | 学徒 | Trainee |
| 员工 | master | 烧饼师傅 | 披萨师傅 | Pizzaiolo |
| 员工 | cashier | 收银员 | 收银员 | Cashier |
| 员工 | pastry | 面点大师 | 面团大师 | Dough Master |
| 员工 | rider | 外卖骑手 | 外卖骑手 | Delivery Rider |
| 员工 | manager | 店长 | 店长 | Store Manager |
| 员工 | regional | 区域经理 | 区域经理 | Regional Manager |
| 员工 | marketing | 营销总监 | 营销总监 | Marketing Director |
| 称号 | — | 路边小摊 | 路边小摊 | Street Cart |
| 称号 | — | 隔壁烧饼王 | 街区披萨王 | Local Pizza King |
| 称号 | — | 早餐街大老板 | 主街大老板 | Main Street Boss |
| 称号 | — | 连锁餐饮大亨 | 连锁餐饮大亨 | Chain Mogul |
| 称号 | — | 全球食品巨头 | 全球食品巨头 | Global Food Giant |
| 称号 | — | 世界首富 | 世界首富 | World's Richest |
| 传承 | heritage | 祖传秘方 | 祖传秘方 | Family Recipe |
| 传承 | restart | 重新开张 | 重新开张 | Grand Reopening |
| 路线 | takeout | 外卖路线 | 外卖路线 | Delivery Route |
| 路线 | heritage | 老字号路线 | 老字号路线 | Classic Pizzeria Route |
| 路线 | export | 出海路线 | 全球扩张路线 | Go Global Route |
| 标签 | — | 手艺 / 设备 / 员工 / 传承 | 同左 | Craft / Ovens / Staff / Legacy |

手艺技能、秘方、羁绊、成就、新闻的英文名在文案表里一并改写；"铲"改成"披萨铲"（peel）。

## 4. 收藏：世界披萨图鉴（替代地方烧饼图鉴，解锁门槛不变）
| id | 中文 | English | 解锁 |
|---|---|---|---|
| plain | 玛格丽特 | Margherita | 开局 |
| pepperoni | 意式辣香肠 | Pepperoni | 1e5 |
| hawaiian | 夏威夷 | Hawaiian | 1e7 |
| newyork | 纽约大片 | New York Slice | 1e8 |
| chicago | 芝加哥深盘 | Chicago Deep-Dish | 1e10 |
| detroit | 底特律方形 | Detroit Square | 1e12 |
| gold | 首富金箔披萨 | Gold-Leaf Pizza | 成为世界首富 |

主图（大按钮）默认是玛格丽特：番茄、芝士、罗勒，素披萨，不碰宗教与饮食禁忌。

## 5. 美术沿用与重画
- 沿用（与食物、地域无关）：UI 外框与面板、按钮、升级行、底栏、顶栏、新闻条、目标方块、弹窗外框（P1–P4 外框）、突破特效 F1、传承面板外框 H3、设置图标。
- 重画：大按钮（披萨）、礼物无人机与礼盒（替代金饼，见 monetization.md）、图鉴披萨、所有场景背景（摊位、披萨店内外、工厂、太阳烤场、轨道）、披萨摊车、员工与顾客（顾客多样化）、设备与员工行图标（披萨版）、手艺技能图标里带烧饼或铲子的、欢迎回来插画、抉择事件插画、成就徽章里带烧饼的、世界首富奖杯若带烧饼。
- 先出主界面摊位阶段效果图定调，通过后再按上面的清单逐批出图、切图。

## 6. 平台
- Cocos Creator 3.8.8 原生构建：Android（AAB，Google Play）、iOS（Xcode，需 Mac）。web-mobile 构建保留为日常试玩与自动化截图。
- 微信专属内容作废：4MB 主包红线、微信广告、开放数据域好友榜、诱导分享规则。分包结构保留（原生包内本地加载），资源仍按阶段拆 Bundle 以便以后做远程包。
- 激励广告改接海外广告平台（首选 AdMob，经 Cocos 原生桥接）；隐私政策、Google 数据安全表、苹果隐私标签、ATT、欧盟同意框在上架前补齐。
- 大数字格式改为英文：K、M、B、T，之后 aa、ab……（中文模式保留万、亿）。
