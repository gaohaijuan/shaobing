# 音频来源与许可

| 内容 | 来源 | 许可 | 记录 |
|---|---|---|---|
| 背景音乐 bgm_street.mp3（2026-11-29 版） | 原创旋律与编曲，Claude 写在 tools/audio/bgm/compose.py；用采样音色库渲染 | 作品归本项目 | 6/8 拍，G 大调，56 小节约 67 秒无缝循环；曼陀林（钢弦吉他音色在曼陀林音区、双弦微差、长音轮指）、手风琴、尼龙吉他、低音提琴、铃鼓与沙锤 |
| 音色库 FluidR3_GM.sf2 | Debian 包 fluid-soundfont-gm 3.1-6（http://deb.debian.org/debian/pool/main/f/fluid-soundfont/），sha256 74594e8f4250680adf590507a306655a299935343583256f3b722c48a1bc1cb0；不进仓库 | MIT（Frank Wen 2000–2002、2008；Toby Smithe 2008） | 只用于渲染音乐，渲染出的音频可商用 |
| 渲染库 TinySoundFont（tools/audio/bgm/tsf.h） | PyPI tinysoundfont 0.3.7 源码包内的 tsf.h | MIT（Bernhard Schelling 2017–2023，基于 SFZero，Steve Folta 2012） | 只在制作时使用，不进游戏包 |
| 13 个音效 | tools/audio/synth.py 全部由振荡器、噪声和拨弦模型合成 | 作品归本项目 | 无采样 |
| 编码 | Windows 上的 ffmpeg（libmp3lame）；音乐 44.1 kHz 立体声 112 kb/s | — | 只在制作时使用 |
