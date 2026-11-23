# 运行时素材逐图排查

基线 `238c098`。清单内逐张检查 225 张，另查其余 79 张运行时纹理，共 304 张 PNG/JPEG。19 张同路径重画，6 张图鉴旧图换为新文件，279 张沿用。逐项判断依据为原图内容。

成就故事徽章共 8 张；另有同前缀的空倍率角标 `badge_x2`，一并列入。所有最终改动均可在 [新旧对照图](compare.png) 中查看。

## assets/bundles/popups

| 素材 | 是否重画 | 原图观察与处理 |
|---|---|---|
| `art_giftbox.png` | 否 | 弹盖礼盒与星币 |
| `art_influencer.png` | 是 | 直播镜头右侧的售货台摆着芝麻饼；新图为摊主展示番茄、芝士、罗勒披萨，前排装盒 |
| `art_poach.png` | 是 | 商人与厨师身前和货架上有成排芝麻饼；新图为商人与厨师的对话保留，台面改为玛格丽特和外带纸盒 |
| `art_rocket.png` | 否 | 红白火箭及烟团 |
| `art_welcome.png` | 是 | 前景主角为一摞芝麻烧饼；新图为桌上开盒玛格丽特与叠放的披萨盒 |
| `badge_autoCps.png` | 是 | 红底勋章中央是冒热气的芝麻圆饼；新图为冒热气的披萨与红金奖章 |
| `badge_clicks.png` | 是 | 蓝底勋章中央是开槽煎铲；新图为实心金属披萨铲与蓝金奖章 |
| `badge_firstAuto.png` | 否 | 白厨帽与绿围裙属通用厨师形象 |
| `badge_firstSale.png` | 是 | 绿底勋章上是芝麻饼和一枚星币；新图为小披萨、星币与绿色奖章 |
| `badge_global.png` | 否 | 蓝绿地球仪及金色底座 |
| `badge_heritage.png` | 否 | 系带卷轴与金月桂 |
| `badge_lifetime.png` | 否 | 摞起的普通金币 |
| `badge_tycoon.png` | 否 | 麦克风与金色月桂 |
| `badge_x2.png` | 否 | 金边空红角标 |
| `bar_boost_fill.png` | 否 | 绿色进度条填充 |
| `bar_boost_track.png` | 否 | 奶油色凹槽 |
| `bar_task_fill.png` | 否 | 绿色任务进度块 |
| `bar_task_track.png` | 否 | 圆角任务槽 |
| `button_achievements.png` | 否 | 无字绿金按钮 |
| `button_close.png` | 否 | 红底白色关闭符号 |
| `button_gem.png` | 否 | 绿色圆按钮 |
| `button_help.png` | 否 | 无字金色圆按钮 |
| `button_news_accept.png` | 否 | 金边红色长按钮 |
| `button_news_decline.png` | 否 | 米色长按钮 |
| `button_restore.png` | 否 | 圆形奶油色按钮 |
| `button_side.png` | 否 | 金边绿圆按钮 |
| `button_start.png` | 否 | 橙红金边按钮 |
| `button_tycoon.png` | 否 | 红色金边长按钮 |
| `button_vip.png` | 否 | 金色空按钮 |
| `button_welcome_ad.png` | 否 | 浅色绿边按钮 |
| `button_welcome_collect.png` | 否 | 橙红金边领奖按钮 |
| `card_legacy_info.png` | 否 | 奶油色信息卡底 |
| `card_legacy_node.png` | 否 | 奶油色节点卡底 |
| `card_legacy_restart.png` | 否 | 金色重开卡底 |
| `card_shop.png` | 否 | 米色商店卡底 |
| `card_starter.png` | 否 | 绿边光芒卡底 |
| `card_vip.png` | 否 | 紫色金边卡底 |
| `check_achievement.png` | 否 | 绿勾与白色轮廓 |
| `check_day.png` | 否 | 亮绿色对勾 |
| `check_task.png` | 否 | 灰色对勾 |
| `chest_weekly.png` | 否 | 带锁的金边木箱 |
| `coin_fall.png` | 是 | 旧币中间为方孔，有传统方孔钱特征；新图为实心凸印五角星金币 |
| `confetti_a.png` | 否 | 红色纸屑 |
| `confetti_b.png` | 否 | 绿色纸屑 |
| `day_cell.png` | 否 | 米色圆角方格 |
| `day_cell_today.png` | 否 | 带光芒的金色方格 |
| `emblem_breakthrough.png` | 否 | 放射形金徽记 |
| `glow_row.png` | 否 | 矩形金色发光框 |
| `halo_corner.png` | 否 | 弧形光点 |
| `icon_ad.png` | 否 | 电视与播放三角形 |
| `icon_day_reward_chest.png` | 否 | 木制宝箱 |
| `icon_day_reward_coins.png` | 否 | 星币叠放 |
| `icon_day_reward_gift.png` | 否 | 红金礼盒 |
| `icon_day_reward_pizza.png` | 否 | 完整玛格丽特披萨 |
| `icon_gem.png` | 否 | 单颗蓝钻 |
| `icon_gems_1.png` | 否 | 单颗蓝钻 |
| `icon_gems_2.png` | 否 | 三颗蓝钻 |
| `icon_gems_3.png` | 否 | 一簇蓝钻 |
| `icon_gems_4.png` | 否 | 蓝钻堆 |
| `icon_gems_5.png` | 否 | 装钻石的宝箱 |
| `icon_license_1.png` | 否 | 带铜色披萨封印的证书 |
| `icon_license_2.png` | 否 | 带银色披萨封印的证书 |
| `icon_license_3.png` | 否 | 带金色披萨封印的证书 |
| `icon_node_clover.png` | 否 | 四叶草方形图标 |
| `icon_node_hands.png` | 否 | 双手压揉生面团，画面保留指压痕，符合面团技能 |
| `icon_node_star.png` | 否 | 金星图标 |
| `icon_recipe_points.png` | 否 | 厨帽图案的展开卷轴 |
| `icon_recipe_price.png` | 否 | 卷起的配方纸 |
| `icon_refill.png` | 否 | 火焰 |
| `icon_reward_coins.png` | 否 | 钱袋及星币 |
| `icon_side_boost.png` | 否 | 小火箭 |
| `icon_side_daily.png` | 否 | 日历对勾 |
| `icon_side_settings.png` | 否 | 设置齿轮 |
| `icon_side_shop.png` | 否 | 装蓝钻的布袋 |
| `icon_starter.png` | 否 | 礼盒和星币 |
| `icon_task_cards.png` | 否 | 烤炉与和面机设备卡 |
| `icon_task_coins.png` | 否 | 三枚星币 |
| `icon_task_drone.png` | 否 | 携带披萨盒的无人机 |
| `icon_task_tap.png` | 否 | 玛格丽特披萨勋章 |
| `icon_task_upgrade.png` | 否 | 橙色烤炉勋章 |
| `icon_vip.png` | 否 | 王冠与月桂 |
| `icon_warp24.png` | 否 | 沙漏与闪电 |
| `icon_warp4.png` | 否 | 沙漏 |
| `panel_achievements.png` | 否 | 翡翠金边面板 |
| `panel_boost.png` | 否 | 条幅与米色面板 |
| `panel_giftbox.png` | 否 | 绿白条纹雨篷与空面板 |
| `panel_news.png` | 否 | 空剪报夹板 |
| `panel_welcome.png` | 否 | 绿白雨篷面板外框 |
| `pill_achievement_progress.png` | 否 | 金色进度胶囊 |
| `pill_gems.png` | 否 | 蓝色钻石栏底 |
| `plate_achievements.png` | 否 | 绿色月桂标题牌 |
| `plate_giftbox.png` | 否 | 红金标题牌 |
| `plate_news.png` | 否 | 空红色新闻条幅 |
| `plate_tycoon.png` | 否 | 金月桂红缎带 |
| `plate_tycoon_reward.png` | 否 | 月桂奖励条 |
| `plate_welcome.png` | 否 | 空红色拱形标题牌 |
| `rays_breakthrough.png` | 否 | 金色突破射线 |
| `rays_tycoon.png` | 否 | 橙金色庆祝射线 |
| `ribbon_tycoon_left.png` | 否 | 红绿卷带 |
| `ribbon_tycoon_right.png` | 否 | 红绿卷带 |
| `ring_breakthrough.png` | 否 | 金色圆环与闪点 |
| `row_achievement.png` | 否 | 奶油色成就行底 |
| `row_task.png` | 否 | 米色任务行底 |
| `rule_news.png` | 否 | 暖色水平细线 |
| `rule_popup_vertical.png` | 否 | 浅色竖线 |
| `scroll_legacy_thumb.png` | 否 | 金色滚动滑块 |
| `scroll_legacy_track.png` | 否 | 米色滚动轨道 |
| `ticks_breakthrough.png` | 否 | 三道金色短线 |
| `trophy_tycoon.png` | 是 | 奖杯顶端托着叠放的芝麻饼；新图为奖杯托一整张披萨 |
| `veil_tycoon.png` | 否 | 橙褐色渐变遮罩 |

## assets/resources/craft

| 素材 | 是否重画 | 原图观察与处理 |
|---|---|---|
| `blaze_cooldown.png` | 否 | 灰色冷却火焰键 |
| `blaze_ready.png` | 否 | 橙色火焰键 |
| `blaze_running.png` | 否 | 金色高亮火焰键 |
| `button_settings.png` | 否 | 齿轮按钮 |
| `skill_aroma.png` | 是 | 三道蒸汽下方为芝麻饼；新图为三道热气与玛格丽特 |
| `skill_blaze.png` | 否 | 橙色烤炉、火焰与速度线 |
| `skill_burst.png` | 是 | 金色星轨里飞过三张芝麻饼；新图为三张披萨沿金色星轨前进 |
| `skill_combo.png` | 否 | 手指与点击波纹，无食物 |
| `skill_crit.png` | 是 | 开槽金煎铲；新图为带闪光的金色实心披萨铲 |
| `skill_double.png` | 是 | 金属小铲上有两枚芝麻饼；新图为一把宽披萨铲托两张披萨 |
| `skill_helper.png` | 是 | 厨师手中是一张芝麻饼；新图为学徒在披萨上放罗勒 |
| `skill_lucky.png` | 是 | 金手指点中一枚芝麻饼；新图为金手指点中披萨 |
| `skill_shout.png` | 否 | 戴便帽和围裙的店主使用扩音器，服装为日常工作服 |

## assets/resources/perks

| 素材 | 是否重画 | 原图观察与处理 |
|---|---|---|
| `craft_hands.png` | 否 | 双手揉生面团，符合技能含义 |
| `craft_long.png` | 否 | 绿色四叶草 |
| `craft_luck.png` | 是 | 招手的招财猫是地域性幸运物；新图为单颗带尾迹的金色幸运星 |
| `craft_zone.png` | 否 | 橙红火焰 |
| `ind_allday.png` | 否 | 指针时钟，刻度无数字 |
| `ind_late.png` | 否 | 月牙、星点与烤炉 |
| `ind_night.png` | 否 | 戴白厨帽的厨师枕臂小憩 |
| `ind_stove.png` | 否 | 燃火的砖炉 |
| `ven_manual.png` | 否 | 带麦穗图案的红皮手册 |
| `ven_open.png` | 否 | 系丝带的无字开业牌 |
| `ven_regulars.png` | 否 | 三代顾客穿日常衬衫 |
| `ven_reopen.png` | 否 | 红白雨篷小店 |

## assets/resources/routes

| 素材 | 是否重画 | 原图观察与处理 |
|---|---|---|
| `export.png` | 否 | 集装箱货轮与海浪 |
| `heritage.png` | 是 | 悬挂牌上有上翘的中式青瓦檐；新图为欧式卷铁支架、金属链和无字酒红色铸铁吊牌 |
| `takeout.png` | 否 | 带送餐图案的保温箱 |

## assets/resources/fx

| 素材 | 是否重画 | 原图观察与处理 |
|---|---|---|
| `box_ad.png` | 否 | 红金礼盒 |
| `box_open.png` | 否 | 打开的金色星币礼盒 |
| `box_plain.png` | 否 | 牛皮纸包装盒 |
| `drone.png` | 否 | 携带包裹的送礼无人机 |
| `golden.png` | 是 | 独立旧金饼仍有芝麻与层叠饼皮；新图为金色披萨，保留旧效果键 |
| `golden_halo.png` | 否 | 环形金色辉光 |
| `spark.png` | 否 | 黄色火花短线 |
| `steam.png` | 否 | 半透明蒸汽，图中无食物 |

## assets/resources/ui

| 素材 | 是否重画 | 原图观察与处理 |
|---|---|---|
| `badge_breakthrough.png` | 否 | 无字橙色突破角标 |
| `badge_check.png` | 否 | 绿底对勾 |
| `badge_corner_check.png` | 否 | 绿色折角与对勾 |
| `badge_lock.png` | 否 | 灰色锁 |
| `badge_plus.png` | 否 | 绿色加号 |
| `badge_rank.png` | 否 | 带王冠的等级牌 |
| `bar_news.png` | 否 | 奶油色新闻栏底 |
| `box_keep.png` | 否 | 浅绿保留栏底 |
| `box_reset.png` | 否 | 浅粉重置栏底 |
| `button_buy.png` | 否 | 绿色购买键 |
| `button_buy_disabled.png` | 否 | 灰色禁用键 |
| `button_close.png` | 否 | 红白关闭键 |
| `button_primary.png` | 否 | 橙色主按钮 |
| `button_secondary.png` | 否 | 奶油色次按钮 |
| `card_bubble.png` | 否 | 奶油色气泡 |
| `card_bubble_arrow.png` | 否 | 气泡三角尾 |
| `card_frame_1.png` | 否 | 铜色宝石卡框 |
| `card_frame_2.png` | 否 | 银色宝石卡框 |
| `card_frame_3.png` | 否 | 金色宝石卡框 |
| `card_frame_4.png` | 否 | 绿色宝石卡框 |
| `card_frame_5.png` | 否 | 紫色宝石卡框 |
| `card_goal.png` | 否 | 米色目标卡底 |
| `card_price.png` | 否 | 浅色价格栏 |
| `card_restart.png` | 否 | 米色重开卡底 |
| `card_route.png` | 否 | 浅色路线卡底 |
| `card_route_selected.png` | 否 | 绿色选中外框 |
| `card_row.png` | 否 | 浅色升级行底 |
| `card_row_locked.png` | 否 | 暗色锁定行底 |
| `card_strip.png` | 否 | 麦穗装饰与卡条 |
| `chip_column.png` | 否 | 绿芯片底 |
| `divider.png` | 否 | 竖向分隔线 |
| `header_craft.png` | 是 | 灰色开槽煎铲；新图为斜置的实心金属披萨铲 |
| `header_industry.png` | 否 | 橙色便携烤炉 |
| `header_venture.png` | 否 | 空红色悬牌，横杆配绳，无瓦檐 |
| `heat_pointer.png` | 否 | 橙色三角指针 |
| `heat_track.png` | 否 | 热度渐变条 |
| `icon_coin.png` | 否 | 金色星币 |
| `icon_megaphone.png` | 否 | 红色扩音器 |
| `icon_oven_small.png` | 否 | 橙色小烤炉 |
| `icon_scroll.png` | 否 | 系红绳的卷轴 |
| `icon_target.png` | 否 | 靶心与箭 |
| `list_chevron.png` | 否 | 棕色折角指示 |
| `list_frame.png` | 否 | 橙边列表框 |
| `list_handle.png` | 否 | 绿色拖动把手 |
| `node_buyable.png` | 否 | 发亮购买节点底 |
| `node_locked.png` | 否 | 灰色锁定节点底 |
| `node_owned.png` | 否 | 金色已拥有节点底 |
| `panel_dialog.png` | 否 | 米色圆角弹窗底 |
| `panel_heritage.png` | 否 | 金边传承面板底 |
| `panel_tree.png` | 否 | 展开书页的空面板 |
| `pill_bonus.png` | 否 | 黄色奖励胶囊 |
| `pill_coin.png` | 否 | 浅黄金币胶囊 |
| `pill_points.png` | 否 | 米色点数胶囊 |
| `pill_rate.png` | 否 | 绿色速率胶囊 |
| `pill_route_name.png` | 否 | 奶油色路线胶囊 |
| `plate_title.png` | 否 | 橙金无字标题牌 |
| `progress_fill.png` | 否 | 黄红色进度条 |
| `progress_track.png` | 否 | 浅色进度底轨 |
| `ribbon_title.png` | 否 | 带麦穗的红缎带 |
| `silhouette_master.png` | 否 | 戴高厨帽与领巾的通用厨师剪影 |
| `star_big.png` | 否 | 五角金星 |
| `tab_button.png` | 否 | 奶油色标签底 |
| `tab_button_selected.png` | 否 | 黄色选中标签底 |
| `tab_collection.png` | 否 | 摊开的书，弧线装饰 |
| `tab_craft.png` | 否 | 实心方头披萨铲与擀面杖，与 W2 底栏一致 |
| `tab_facility.png` | 否 | 绿白雨篷摊车 |
| `tab_heritage.png` | 否 | 配方卷轴与三角披萨 |
| `tab_staff.png` | 否 | 白厨帽员工头像 |
| `tab_upgrade.png` | 否 | 黄色升级箭头 |
| `tabbar_bg.png` | 否 | 绿色标签栏底 |
| `tree_link.png` | 否 | 短竖线 |

## assets/bundles/collection

| 素材 | 是否重画 | 原图观察与处理 |
|---|---|---|
| `icon_lock.png` | 否 | 小挂锁 |
| `kind_diaolu.png` | 是 | 空腔炉饼旧图；新图为玉米粒与白奶酪；替换为 `kind_saopaulo.png` |
| `kind_huangqiao.png` | 是 | 芝麻铺面的圆烧饼旧图；新图为薄底、放射状大切片与芝士番茄；替换为 `kind_newyork.png` |
| `kind_jinyun.png` | 是 | 剖面有馅的烧饼旧图；新图为高饼边深盘，番茄酱在最上层；替换为 `kind_chicago.png` |
| `kind_meigancai.png` | 是 | 夹馅芝麻饼旧图；新图为矩形厚底、六块相连与焦脆芝士边；替换为 `kind_detroit.png` |
| `kind_niushe.png` | 是 | 长条烧饼旧图；新图为照烧鸡肉、深色海苔丝与美乃滋线；替换为 `kind_tokyo.png` |
| `kind_zhimajiang.png` | 是 | 螺旋芝麻酱饼旧图；新图为玛格丽特、金箔与罗勒；替换为 `kind_gold.png` |

## assets/resources/icons

| 素材 | 是否重画 | 原图观察与处理 |
|---|---|---|
| `tap.png` | 是 | 老板手持窄短厨房铲，主题要求统一为披萨铲；新图为老板手持宽面木制披萨铲 |

## 其余运行时图片

| 完整路径 | 是否重画 | 原图观察 |
|---|---|---|
| `assets/bundles/stage-factory/bg_factory.jpg` | 否 | 玻璃工厂建筑 |
| `assets/bundles/stage-factory/bg_flagship.jpg` | 否 | 独立旗舰披萨店 |
| `assets/bundles/stage-global/bg_solar.jpg` | 否 | 太阳能厂区与飞艇 |
| `assets/bundles/stage-global/bg_space.jpg` | 否 | 月球基地和地球 |
| `assets/bundles/stage-shop/bg_shop.jpg` | 否 | 临街石窑店面 |
| `assets/bundles/stage-shop/shop_counter.png` | 否 | 奶油色柜台 |
| `assets/bundles/stage-shop/shop_line.png` | 否 | 传送带上的玛格丽特 |
| `assets/bundles/stage-shop/shop_mixer.png` | 否 | 绿色和面机 |
| `assets/bundles/stage-shop/shop_stoneOven.png` | 否 | 砖石披萨窑 |
| `assets/bundles/stage-shop/shop_tunnel.png` | 否 | 披萨传送烤炉 |
| `assets/resources/badges/cat_drone.png` | 否 | 无人机与披萨盒 |
| `assets/resources/badges/cat_globe.png` | 否 | 无国界地球仪 |
| `assets/resources/badges/cat_legacy.png` | 否 | 厨帽印记卷轴 |
| `assets/resources/badges/cat_money.png` | 否 | 钱袋与星币 |
| `assets/resources/badges/cat_oven.png` | 否 | 烤炉 |
| `assets/resources/badges/cat_pizza.png` | 否 | 玛格丽特 |
| `assets/resources/badges/cat_staff.png` | 否 | 白厨帽员工 |
| `assets/resources/badges/cat_tap.png` | 否 | 点击手势 |
| `assets/resources/cards/drone.png` | 否 | 携带披萨盒的无人机 |
| `assets/resources/cards/peel.png` | 否 | 木制披萨铲 |
| `assets/resources/cards/recipe.png` | 否 | 披萨配方书 |
| `assets/resources/cards/research.png` | 否 | 研究烧瓶 |
| `assets/resources/cards/stars.png` | 否 | 金星 |
| `assets/resources/cards/training.png` | 否 | 厨帽奖章 |
| `assets/resources/icons/airship.png` | 否 | 飞艇与货箱 |
| `assets/resources/icons/apprentice.png` | 否 | 学徒与盒装披萨 |
| `assets/resources/icons/astronaut.png` | 否 | 宇航厨师 |
| `assets/resources/icons/boss_1.png` | 否 | 红发绿围裙老板 |
| `assets/resources/icons/boss_2.png` | 否 | 棕发橙围裙老板 |
| `assets/resources/icons/boss_3.png` | 否 | 卷发青围裙老板 |
| `assets/resources/icons/boss_4.png` | 否 | 雀斑橙围裙老板 |
| `assets/resources/icons/boss_5.png` | 否 | 留须青围裙老板 |
| `assets/resources/icons/boss_6.png` | 否 | 眼镜绿围裙老板 |
| `assets/resources/icons/cashier.png` | 否 | 收银员与支付终端 |
| `assets/resources/icons/doubleOven.png` | 否 | 双层烤炉 |
| `assets/resources/icons/factory.png` | 否 | 披萨工厂 |
| `assets/resources/icons/farm.png` | 否 | 奶牛与番茄农场 |
| `assets/resources/icons/fleet.png` | 否 | 配送车队 |
| `assets/resources/icons/kitchen.png` | 否 | 条纹雨篷厨房 |
| `assets/resources/icons/line.png` | 否 | 披萨流水线 |
| `assets/resources/icons/manager.png` | 否 | 经理与写字板 |
| `assets/resources/icons/marketing.png` | 否 | 营销员工与扩音器 |
| `assets/resources/icons/mars.png` | 否 | 火星穹顶 |
| `assets/resources/icons/master.png` | 否 | 抛生面团的厨师 |
| `assets/resources/icons/mixer.png` | 否 | 和面机 |
| `assets/resources/icons/moon.png` | 否 | 月面基地 |
| `assets/resources/icons/orbital.png` | 否 | 轨道烤炉 |
| `assets/resources/icons/pastry.png` | 否 | 面团师与生面团 |
| `assets/resources/icons/portal.png` | 否 | 传送门与披萨盒 |
| `assets/resources/icons/regional.png` | 否 | 区域经理 |
| `assets/resources/icons/rider.png` | 否 | 配送员与保温包 |
| `assets/resources/icons/scientist.png` | 否 | 研发员工与试管 |
| `assets/resources/icons/solar.png` | 否 | 太阳能披萨烤架 |
| `assets/resources/icons/stoneOven.png` | 否 | 石窑 |
| `assets/resources/icons/tunnel.png` | 否 | 披萨传送烤炉 |
| `assets/resources/stage-stall/bg_street.jpg` | 否 | 无字欧洲式沿街店面 |
| `assets/resources/stage-stall/customer_auntie_stand.png` | 否 | 穿日常衣裙的顾客站姿 |
| `assets/resources/stage-stall/customer_auntie_walk.png` | 否 | 穿日常衣裙的顾客迈步 |
| `assets/resources/stage-stall/customer_granny_stand.png` | 否 | 穿日常衣物的长者站姿 |
| `assets/resources/stage-stall/customer_granny_walk.png` | 否 | 穿日常衣物的长者迈步 |
| `assets/resources/stage-stall/customer_kid_stand.png` | 否 | 儿童站姿 |
| `assets/resources/stage-stall/customer_kid_walk.png` | 否 | 儿童迈步 |
| `assets/resources/stage-stall/customer_office_stand.png` | 否 | 上班族站姿 |
| `assets/resources/stage-stall/customer_office_walk.png` | 否 | 上班族迈步 |
| `assets/resources/stage-stall/customer_rider_stand.png` | 否 | 橙色配送员站姿 |
| `assets/resources/stage-stall/customer_rider_walk.png` | 否 | 橙色配送员迈步 |
| `assets/resources/stage-stall/customer_student_stand.png` | 否 | 背书包的学生站姿 |
| `assets/resources/stage-stall/customer_student_walk.png` | 否 | 背书包的学生迈步 |
| `assets/resources/stage-stall/oven_small.png` | 否 | 小型烤炉 |
| `assets/resources/stage-stall/pizza_box.png` | 否 | 展开的空纸盒 |
| `assets/resources/stage-stall/scene_rope.png` | 否 | 队列红绳 |
| `assets/resources/stage-stall/shaobing_main.png` | 否 | 玛格丽特主披萨，技术文件名沿用旧名 |
| `assets/resources/stage-stall/staff_apprentice_1.png` | 否 | 学徒与打开的披萨盒 |
| `assets/resources/stage-stall/staff_apprentice_2.png` | 否 | 学徒与合起的披萨盒 |
| `assets/resources/stage-stall/staff_master_1.png` | 否 | 厨师抛生面团 |
| `assets/resources/stage-stall/staff_master_2.png` | 否 | 厨师拉伸生面团 |
| `assets/resources/stage-stall/stall_cart.png` | 否 | 绿白摊车与三张披萨 |
| `assets/resources/stage-stall/tool_double_oven.png` | 否 | 双层烤炉 |
| `assets/resources/stage-stall/tool_mixer.png` | 否 | 绿色和面机 |
