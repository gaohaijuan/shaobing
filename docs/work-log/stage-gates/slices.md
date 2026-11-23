# 背景文件规格

三张运行图均为 RGB JPEG，纹理为 1080 × 2340 px，设计框为 `(0, −210.4, 720, 1560)`。每张的上限为 300,000 字节。Cocos 的 Image、Texture 和 SpriteFrame 沿用起点的三个对应标识。

| 运行文件 | 旧字节 | 新字节 | 增减 | Image UUID |
|---|---:|---:|---:|---|
| `assets/bundles/stage-factory/bg_factory.jpg` | 298,325 | 294,889 | −3,436 | `876adc37-716e-45ee-bd36-5539ac897670` |
| `assets/bundles/stage-global/bg_solar.jpg` | 297,927 | 295,936 | −1,991 | `0d1ca85b-dee3-4503-acfe-db1a7bf3b0ed` |
| `assets/bundles/stage-global/bg_space.jpg` | 299,298 | 293,532 | −5,766 | `fe93b7e6-6b7b-43b8-9691-385769ee7e83` |
| **合计** | **895,550** | **884,357** | **−11,193** | |

| 留档与复核文件 | 像素 | 字节 | 用途 |
|---|---|---:|---|
| `art/approved/v3/S3G.png` | 1080 × 2340 | 2,770,316 | 工厂 B，全画布 JPEG 编码前的 RGB 原图 |
| `art/approved/v3/S4G.png` | 1080 × 2340 | 2,592,127 | 烤场 B，全画布 JPEG 编码前的 RGB 原图 |
| `art/approved/v3/S5G.png` | 1080 × 2340 | 2,696,290 | 气闸 B，全画布 JPEG 编码前的 RGB 原图 |
| `docs/work-log/stage-gates/compare.png` | 1620 × 2472 | 2,979,351 | 各阶段四列同位裁幅和入口放大图 |

PNG 原稿和对比图位于游戏资源目录之外。入库 PNG 的 SHA256 与导入、构建验证见[报告](report.md)。
