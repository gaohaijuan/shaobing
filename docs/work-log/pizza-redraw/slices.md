# 披萨素材切图清单

25 张成品 PNG 共 1,403,584 字节。对应旧 PNG 共 1,428,354 字节，运行时图片净变化 -24,770 字节。宽高和非透明像素的四边留白逐张实测。

| 原资产 | 新资产 | 画布 px | 留白 左/上/右/下 px | 原字节 | 新字节 | 差值 |
|---|---|---:|---:|---:|---:|---:|
| `assets/bundles/popups/art_welcome.png` | 原路径覆盖 | 670 × 435 | 2/2/2/2 | 114,746 | 101,561 | -13,185 |
| `assets/bundles/popups/art_influencer.png` | 原路径覆盖 | 726 × 336 | 2/2/2/2 | 76,620 | 82,391 | +5,771 |
| `assets/bundles/popups/art_poach.png` | 原路径覆盖 | 726 × 336 | 2/2/2/2 | 82,953 | 80,233 | -2,720 |
| `assets/bundles/collection/kind_huangqiao.png` | `kind_newyork.png` | 929 × 404 | 0/0/0/0 | 162,828 | 160,111 | -2,717 |
| `assets/bundles/collection/kind_jinyun.png` | `kind_chicago.png` | 929 × 404 | 0/0/0/0 | 148,946 | 131,162 | -17,784 |
| `assets/bundles/collection/kind_meigancai.png` | `kind_detroit.png` | 929 × 404 | 0/0/0/0 | 144,499 | 155,474 | +10,975 |
| `assets/bundles/collection/kind_diaolu.png` | `kind_saopaulo.png` | 929 × 404 | 0/0/0/0 | 142,254 | 144,482 | +2,228 |
| `assets/bundles/collection/kind_niushe.png` | `kind_tokyo.png` | 929 × 404 | 0/27/0/0 | 141,205 | 139,975 | -1,230 |
| `assets/bundles/collection/kind_zhimajiang.png` | `kind_gold.png` | 929 × 404 | 0/0/0/0 | 172,961 | 142,319 | -30,642 |
| `assets/bundles/popups/badge_autoCps.png` | 原路径覆盖 | 168 × 119 | 2/2/2/2 | 8,407 | 11,409 | +3,002 |
| `assets/bundles/popups/badge_clicks.png` | 原路径覆盖 | 168 × 123 | 2/2/2/2 | 8,272 | 9,541 | +1,269 |
| `assets/bundles/popups/badge_firstSale.png` | 原路径覆盖 | 168 × 126 | 2/2/2/2 | 9,991 | 12,361 | +2,370 |
| `assets/bundles/popups/coin_fall.png` | 原路径覆盖 | 99 × 94 | 2/2/2/2 | 4,683 | 6,631 | +1,948 |
| `assets/bundles/popups/trophy_tycoon.png` | 原路径覆盖 | 671 × 553 | 2/2/2/2 | 125,986 | 120,685 | -5,301 |
| `assets/resources/craft/skill_aroma.png` | 原路径覆盖 | 165 × 132 | 5/5/5/5 | 7,174 | 10,532 | +3,358 |
| `assets/resources/craft/skill_burst.png` | 原路径覆盖 | 165 × 132 | 5/5/5/5 | 8,549 | 11,711 | +3,162 |
| `assets/resources/craft/skill_crit.png` | 原路径覆盖 | 165 × 132 | 5/5/5/5 | 4,722 | 7,514 | +2,792 |
| `assets/resources/craft/skill_double.png` | 原路径覆盖 | 165 × 132 | 5/5/5/5 | 5,869 | 8,957 | +3,088 |
| `assets/resources/craft/skill_helper.png` | 原路径覆盖 | 165 × 132 | 5/5/5/5 | 5,622 | 9,744 | +4,122 |
| `assets/resources/craft/skill_lucky.png` | 原路径覆盖 | 165 × 132 | 5/5/5/5 | 5,689 | 8,700 | +3,011 |
| `assets/resources/perks/craft_luck.png` | 原路径覆盖 | 126 × 126 | 5/5/5/5 | 7,763 | 6,246 | -1,517 |
| `assets/resources/routes/heritage.png` | 原路径覆盖 | 225 × 195 | 5/5/5/5 | 12,910 | 15,305 | +2,395 |
| `assets/resources/fx/golden.png` | 原路径覆盖 | 184 × 131 | 6/5/6/5 | 14,911 | 14,687 | -224 |
| `assets/resources/ui/header_craft.png` | 原路径覆盖 | 94 × 74 | 5/5/5/5 | 2,134 | 3,138 | +1,004 |
| `assets/resources/icons/tap.png` | 原路径覆盖 | 150 × 120 | 5/5/5/5 | 8,660 | 8,715 | +55 |

## 图鉴导入文件

19 张覆盖图保留原有 .meta。以下 6 对为新建和删除的 .meta，采用原图的导入参数、中心锚点及完整画布，分配独立新 UUID。图鉴部分配对仅用于展示原版位与尺寸。

| 删除 .meta | 字节¹ | 新增 .meta | 字节¹ | 新 UUID |
|---|---:|---|---:|---|
| `kind_huangqiao.png.meta` | 2,848 | `kind_newyork.png.meta` | 2,844 | `8d36b25d-5449-4b84-ad95-a43c906586d9` |
| `kind_jinyun.png.meta` | 2,842 | `kind_chicago.png.meta` | 2,844 | `2fd4cffe-dd4f-42c6-8809-28958c489950` |
| `kind_meigancai.png.meta` | 2,848 | `kind_detroit.png.meta` | 2,844 | `bed73331-0ab2-4ed2-9789-1909bea3dd4f` |
| `kind_diaolu.png.meta` | 2,842 | `kind_saopaulo.png.meta` | 2,846 | `0c37f4d9-d150-4907-9a04-8586605a8f01` |
| `kind_niushe.png.meta` | 2,842 | `kind_tokyo.png.meta` | 2,840 | `c7646b76-05c8-4001-a8be-ccfff1f924d0` |
| `kind_zhimajiang.png.meta` | 2,850 | `kind_gold.png.meta` | 2,838 | `c4e3be3e-c849-4653-a30e-6ff70441937b` |

¹ .meta 字节按 Git 对象统计；文本换行在 Windows 检出时可转换。
