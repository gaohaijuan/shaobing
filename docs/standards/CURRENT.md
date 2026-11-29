# 当前状态（Claude 维护）

更新：2026-11-29

## 当前焦点
**恢复开发（制作人 2026-11-28）：传承节奏选定 N-gate4。** 秘方 v5（36 项、每项可多次升级、价格几何增长、每点秘方 +1%）已并入 master；世界首富另需 12 家全球分店全部开张，建造时长 8–96 小时（合计约 21 天）。规格见 content-v4.md 第 13 节，对照报告 docs/work-log/pacing-compare/report.md。
12 张新秘方图标已由 Codex 交付并合并（perk-tiles-v5，048f422；Claude 代选通过），36 项各有自己的图标。
**环境变化（2026-11-28，待制作人确认）**：本会话所在机器是 192.168.1.252（workstation-252），仓库的最新提交只在这里；规则里写的中心仓库 192.168.1.251 停在 fd9732f，Windows 各克隆的 origin 仍指向 251。Windows 上 C:\work 现在是指向 E:\work 的链接：Cocos 通过链接路径构建会漏掉全部游戏脚本（主包 index.js 只有 937 字节，启动报 3817），试玩包要用 E:\work\shaobing-play\更新试玩包.ps1 这条真实路径更新。
**UI / 动画 / 玩法检查（2026-11-29）**：汇总清单见 docs/work-log/ui-gameplay-audit/report.md（P0 十条、首页、动画逐帧 21 项、各窗口、玩法）。制作人要求首页重做、动画重做：
- 动画第一批（只写代码，不需要新美术）已并入 master（d2c81d9、e4d9270），时长和曲线集中在 config/anim.ts。内容：弹窗与 9 个全屏面板开合、买升级反馈、金币滚动、飘字、点披萨、列表展开、标签切换、新卡和新行弹出、新闻换字、弹窗之上的浮动提示、顾客步态、称号升级徽章回弹。
- 首页三套效果图已交付（main-redo-art），Claude 代选 L3。理由：收起时露出 4 行（L1、L2 为 3 行）；四个系统入口常驻并带文字，新系统解锁时一眼可见（L2 收进侧栏把手）；店铺、两名员工和四名顾客都没有被遮挡。实现时“Buy”按钮按 88 设计像素做（图上偏矮），火力全开不要压在邻店窗台上。首页已按 L3 重做：main-redo-slices 交付 24 张素材和版面测量（71d93dd，Claude 已核对并合并，e9dec0e），506c89e 接入实测位置、L3 素材，以及带径向冷却环的火力全开。试玩包 11 组截图 0 报错；视觉、手感待用户。
- 第二批动画需要美术：扫光、碎屑、爆单光晕、顾客和员工循环帧、称号升级庆祝。效果图任务 anim2-art 已交付（22 张原图，校验 40/40）。Claude 代选：K1 六款顾客和 K2 两名员工的 4 帧循环全部采用；K3 选 B（卡通碎屑，小尺寸下更好认）；K4 选 A（窄扫光，不糊字）；K5 选 B（金色光环，静态素材靠缩放和透明度就能做出呼吸感，火焰描边静止时像贴图）；K6 选 B（红绶带加彩纸，更喜庆；Codex 推荐 A，理由是给世界首富庆祝留层级，Claude 认为称号升级次数少，应当热闹）。下一步派切图。
- **制作人 2026-11-29 试玩首页后的意见，已按下面的方式落地**（efdd2ea、6445d65、adae0bd；视觉、手感待用户）：
  - 技能行改回正序：三个标签都按解锁顺序排，下一项待解锁的在最后；新项目出现时列表自动滚到它。
  - 置顶的科技卡条取消。升级卡归成 8 种大科技（披萨铲、设备专精、招牌菜单、搭档菜谱、员工培训、顾客好评、无人机改装、祖传菜谱，见 config/upgrades.ts 的 FAMILIES）。火力全开右边竖排两个图标位，一种有货的大科技一个图标，显示最便宜一档的价格，买得起时有红点；种类多于两个时，第二个图标位显示“+N”，点开列出全部。点图标弹出科技窗口（view/TechPanel.ts），逐档购买，买完自动关闭。为腾出这一列，大披萨缩到 0.92 倍并靠右。
  - 展开列表的把手改为列表顶边的通栏标题条（“展开 / 收起”加两侧箭头），整条可点。
  - 点击数字重做：从手指处弹出后沿扇形向不同方向抛出（相邻两次方向错开），边飞边落边淡出。十倍暴击和连击打满：手指处炸开光环和金币，披萨重压并抖动，红色大数字砸出、停留后上升，上方一行写倍数，配更响的音效和中等震动；长按和火力全开的自动点击最多每 0.35 秒表现一次，不震动。同时修正：高屏上自动点击的数字原先出现在披萨下方。
  - 技能栏图标位、标题条和科技窗口目前用现有素材拼成（方形按钮底、拉长的绿色胶囊、通用弹窗外框），属于占位。
  - 披萨盒子难看、披萨怎么放放哪里：效果图任务 home-stage-art 已交付（三种摆法各两张，科技弹窗两张，校验 13/13）。Claude 先代选了 A 操作台，制作人看图后先定了 B（去掉木铲把柄，只留圆木底托），随后改定：**技能按钮和版面照 C（火力全开在披萨左，科技图标在披萨右，看着更舒服），披萨托具用 B 的圆木底托、不要把柄**。弹窗用 S3A（Claude 代选）：一档一张卡片，与首页升级行一致；S3B 把罗马数字画在图标上，属于文字烘进图，而且专精、培训这两种科技的图标是设备和员工，没法套用。实现注意：披萨沿用现有 14 张披萨图（比例 2.3:1），底托按它们的轮廓配；C 的升级行约 80 高。随后又定：展开窗口也照 C，但边框用 B 的整齐边框，不加装饰。此前三单切图都已停，改派 home-stage-final-slices。
  - **首页舞台已接入（3d44134 合并切图，fea53a2、11fe660）**：home-stage-final-slices 交付 9 张素材和三页版面测量（604857d，Claude 核对：校验 26/26，摆回对比图逐组看过）。披萨放在无把柄圆木底托上居中，火力全开在左、两个科技图标位在右；纸盒取消。升级列表是一个绿金无装饰窗口，顶边为通栏标题条；行高 78.5，16:9 屏收起露出 4 整行，高屏 5.6 行；底部标签栏按 C 降低 27 像素。科技窗口换成 S3A 的外框、关闭钮、“已拥有”胶囊和卡片行。试玩包 11fe660：27 张截图，游戏内 0 报错（另有 2 条本地 http 服务的 ERR_ADDRESS_IN_USE）。视觉、手感待用户。
  - **第二批动画已接入**：anim2-slices 交付 46 张素材（f55490f，Claude 核对：校验 70/70，对比图逐项看过），已合并（5094782）。7615db7：街景 6 款顾客走 4 帧循环（月球顾客仍是两帧加起伏），师傅抛饼、学徒装盒各 4 帧。2c7e955：点披萨碎屑、按钮变为可买时的扫光、爆单（披萨外圈金环呼吸、热浪上升、屏幕四周暖光、每秒胶囊变橙并显示倍数和剩余时间）、称号升级庆祝弹窗。试玩包 2c7e955：41 张截图，游戏内 0 报错；爆单开始和结束、称号弹窗打开和关闭都实测过；扫光没能在截图里触发（测试存档金币涨得太快），待下一轮补测。视觉、手感待用户。
  - **制作人 2026-11-29 追加**：补其他设备运转的动画；有工厂的画面不要顾客，改成车辆运输。效果图任务 stage-motion-art 已交付（20 张原图，校验 36/36），Claude 代选：工厂用 V1B（侧门货车加滑槽，能直接看见箱子装进去；V1A 车尾传送带被车身挡住）、沙漠烤场 V2（货车加吊货飞艇）、旗舰店 V3（外卖摩托）、月球 M1（牵引车）、6 台设备的 3 帧循环全部采用（流水线用主稿，切图时按机腿对齐）。同时发现：首页改成 L3 的矮场景带之后，旗舰店、工厂、沙漠、月球的旧背景是按原来的高场景画的，现在只露出建筑最底下一条；切图单要求按矮场景带重出这四张背景。切图 stage-motion-slices 已派出。原任务内容：工厂货车装货进出（两个候选）、沙漠烤场的货车加飞艇或列车、旗舰店的外卖车、6 台设备的 3 帧运转循环、月球车（可选）。Claude 的取舍：工厂和沙漠烤场去掉顾客；旗舰店保留顾客另加外卖车；月球保留宇航员和外星顾客（制作人 2026-11-23 的要求）。
  - 师傅抛饼：制作人 2026-11-29 定为保留。16:9 屏上面团抛到最高的那一帧会被入口栏挡住，循环里跳过那一帧（73ada1d）；高屏四帧全播。
  - 制作人 2026-11-29：机器放的位置不对；顶部留白太多，只保留状态栏那一行。处理（80dbb85、5af0205）：摊位的烤炉贴到自家摊车左侧（原来隔着半个店面摆在邻居咖啡店门口）；小店里的机器缩到 70 宽，放在窗口最左端、脚藏在窗台后，不再压住师傅。顶栏底板向上延伸到屏幕最上沿，状态栏那一行并入顶栏，不再露出一条街景；游戏只预留系统状态栏的高度（16:9 安卓 24 点，刘海屏 47 点）。试玩包 5af0205：44 张截图，游戏内 0 报错；扫光补测到（6 行同时扫过）。
  - **场景动画流程重定（制作人 2026-11-29：传送带烤炉方向不对、中间的人应打包、右边的人递盒、顾客拿到后往回走，不要再有人穿墙）**：各阶段分镜和 8 条通用规则写在 docs/design/scene-animation.md，是场景动画的正本。9e6d083、702cffa：隧道炉和流水线水平翻转，出口朝向员工；学徒面朝右，平时装盒，顾客到取餐点时才递出，盒子从学徒手里飞到顾客手里；顾客拿到盒子后转身，沿红绳外侧走回右边出画；摊位“绕到摊车后面走远”和小店“走进未登记的门”都删掉；旗舰店和月球的顾客走进登记过的正门、带着盒子出来；外卖摩托和月球车改为从右边开进来、停一下再开走，不再凭空淡入。单元测试守住规则（门必须在版面测量里登记、取餐点在柜台右侧之外、离开终点在屏幕外、传送带出口朝右）。试玩包逐阶段各截 10 帧核对：每个离开的顾客都面朝右、手里有盒子，游戏内 0 报错。仍是凑合的：顾客手里的盒子用打开的大披萨盒缩小代替；有传送带时师傅仍在抛面团；学徒用旧帧翻转。素材任务 scene-flow-art 已派出（外卖盒、师傅打包 4 帧、学徒接盒递出 4 帧、月球顾客走路循环）。视觉、手感待用户。
  - **逐个场景检查（制作人 2026-11-29：店铺位置、店铺大小、排队方向、人数、销售动画、怎么体现火爆、动画是否合理）**：结论和规则写进 docs/design/scene-animation.md 第 1 节 9–11 条和第 3 节。ac41915：（1）大小：后四个阶段的人和车相对建筑大了约一半（场景带比效果图矮，建筑压矮了，人和车没缩），现在旗舰店顾客 0.5 倍（和门一样高）、进门 0.38 倍，货车 0.7 倍，外卖摩托 0.62 倍，月球顾客 0.62 倍；队伍从门的右侧排起，不再站在门口正前方。（2）人数：原来按总产量算，到小店就封顶 6 人；现在每个阶段从少到多（摊位 1–4、小店 3–5、旗舰店 5–8、月球 4–7），货车 2–3 辆。（3）成交：顾客拿到盒子、货车装满开走、外卖车出发时冒金币（用界面已有的金币图标）。（4）爆单：队伍排到屏幕右边缘（摊位和小店 6、旗舰店 11、月球 9），进场、出餐、走路加快，员工和设备加速，排队的人原地跳，金币一次三枚，货车 3 辆且装货快一倍。204 项测试通过（新增：人不比门高出四分之一、进门比门矮、货车不超过厂房一半高、各阶段队伍随产量只增不减、爆单多于平时最多）。试玩包 ac41915：六个阶段各截“刚进入 / 做满 / 爆单”三种状态共 25 组 326 张，逐组看过，游戏内 0 报错。没改的：摊位和小店的位置与大小（16:9 屏上小店的招牌被入口栏挡住，只露出橱窗）；离开的人仍走在队伍前面，爆单时比较乱。视觉、手感、真机 NOT_RUN（待用户）。
  - **场景流水素材已接入**：scene-flow-art 交付外卖盒（白盒绿边）、学徒接盒递出 4 帧（朝右）、师傅打包 4 帧、7 款月球顾客走路各 4 帧，共 37 张（e585224，Claude 核对：校验 47/47，对比图逐组看过），已合并（6a1e63f）并接入（9ae3c15）：顾客手里拿合上的外卖盒；学徒平时捧盒，顾客到取餐点时向右递出，递完空手收回再接下一个；隧道炉和流水线阶段师傅改为取饼、装盒、合盖、推给学徒，和面机和石窑阶段仍抛面团；月球顾客用画好的走路循环。新员工帧里人物只占画布约三分之二，接入时整帧放大 1.5 倍、按旧帧眼睛位置对齐（放大后比旧帧略糊，要更清晰需按原大小重画）。试玩包 9ae3c15：六个阶段三种状态再截 25 组，逐组看过，游戏内 0 报错。对比图在制作人桌面“披萨游戏参考图\\2026-11-29 场景检查（各阶段 改前改后 冷清 正常 爆单）”。视觉、手感待用户。
  - **制作人 2026-11-29“先做出来我看一下”**：87566b7 离开的顾客改为从队伍后面、贴着店铺一侧走回右边（试行，QUEUE.exitBehind 可切回走红绳外侧）；截帧核对队伍不再被挡，游戏内 0 报错。学徒递盒和师傅打包 8 帧按原大小重切已派给 Codex（scene-flow-staff-hd，从正本帧表切大 1.5 倍，不重新出图）。七个场景各录了一段视频（前 8 秒平时、后 11 秒爆单，录制时游戏 60 帧），在制作人桌面“披萨游戏参考图\\2026-11-29 场景动画视频（每段前8秒平时 后11秒爆单）”。视觉、手感待用户。
  - **员工帧高清重切已接入**：scene-flow-staff-hd 交付学徒递盒 4 帧（176×203）和师傅打包 4 帧（242×212），从正本帧表重切、uuid 不变（6def0fe，Claude 核对：校验 26/26，对比图逐帧看过，构图与上一版一致、明显更清晰，主包增加 31KB），已合并。游戏里的位置和大小不变，不再放大显示。视觉待用户。
  - **窗口拉伸（制作人 2026-11-29：电脑上太宽时页面跑出窗口，太窄时上边留白过多）**：原因是界面只在启动时按当时的窗口排一次版，之后拉伸不重排。fc6b27e、af38375：设计分辨率取窗口自身的宽高比，但限制在 9:16 到 9:22 之间（config SCREEN_FIT），超出范围时整屏按最近的手机比例完整显示，四周是深色边；窗口停止变化 0.25 秒后整屏重新排版。实测：从 420×830 依次拉到 900×700、300×820、1400×800、380×560，以及 1280×720、360×640、360×880、300×900、768×1024 直接打开，顶栏和底栏都贴在游戏区域上下沿，游戏内 0 报错。手机上的表现不变（宽高比都在范围内）；平板会在两侧留边。真机 NOT_RUN。
  - **阶段运输与设备运转已接入**：stage-motion-slices 交付 4 张按矮场景带重出的背景、12 张运输零件、18 张设备帧（a4f07b1，Claude 核对：校验 27/27，对比图逐组看过），已合并（1ed68e7）。edafea4、a4e2aba、5ed009a：工厂和沙漠烤场不再有顾客，货车从右侧开进、在门口打开侧门、披萨箱沿滑槽滑进车厢（空 / 半满 / 满）、装满后开走、后车补位，爆单或火力全开时多一辆车、装货快一倍；沙漠烤场有飞艇飘过；旗舰店和月球保留顾客（按新背景缩到 0.72 倍），另有外卖摩托 / 月球牵引车定时从门口出发；摊位烤炉和小店设备播放 3 帧运转循环。试玩包 5ed009a：57 张截图，游戏内 0 报错。货车数量目前只随爆单变化，不随产量变化。视觉、手感待用户。
**安卓**：AdMob 激励视频、UMP 同意和 Firebase 统计已接入（439e8b5），清单合并冲突已修（245523b）。小米真机验收通过（android-ads-verify2），调试 APK 57,200,341 字节，比无广告版多 6,597,039 字节。上架前需要制作人提供：正式包名、Firebase 项目和 google-services.json、AdMob 正式 ID、上传签名密钥、隐私政策网址（docs/design/analytics.md 第 3 节）。
其余待定：传承栏位自动带最贵的卡、外观不在场景显示、美食节按钮位置、头像只出现在手艺行。

## 环境
| 项 | 值 |
|---|---|
| 引擎 | Cocos Creator 3.8.8（Dashboard 2.2.2，C:/ProgramData/cocos/editors/Creator/3.8.8） |
| 发布平台 | Google Play（AAB）、Apple App Store（需 Mac 打包，暂无）；微信版已取消（2026-11-22） |
| 本地试玩包 | Windows 桌面“卖烧饼成为世界首富-试玩”快捷方式 → C:/work/shaobing-play（web-mobile 构建 + 本地服务 127.0.0.1:8765 + Edge 手机窗口）。更新：Claude 通过 Orca 运行 C:/work/shaobing-play/更新试玩包.ps1（拉 origin/master、构建、保留旧版）；当前 最新 master（每次改完由 Claude 更新） |
| 空工程主包 | 1,907,848 字节（引擎裁剪后），首包预算余量约 2.1MB |
| Windows 机器 | win-orca（Orca 环境名） |
| 中心仓库 | Claude 机器 /home/dev/orca/projects/claude-work/shaobing，集成分支 master |

## 进行中
| 任务 | 负责 | 分支 | 状态 |
|---|---|---|---|
| cocos-scaffold（工程骨架、环境盘点） | Codex | cocos-scaffold | 已合并（557709d） |
| style-exploration（主界面风格效果图） | Codex | 无（只出图） | 完成：用户选定方向 B（B1） |
| main-screen-art（B1 修改第 2 轮） | Codex | 无（只出图） | 完成：用户 2026-11-18 通过 M1 |
| main-screen-slices（M1 切图、干净素材、版面测量） | Codex | main-screen-slices | 已合并（c86bfda）：32 张，1,035,977 字节 |
| main-screen-view（主界面代码） | Claude | master | 第一版完成，已按实测布局对齐，通过 Cocos 类型检查 |
| playtest-main-screen（编译、预览、交互取证、对比 M1） | Codex | playtest-main-screen | 已合并；问题已修，回归 playtest-fixes 通过（R6 为不存在的机型组合，记为已知） |
| growth-v1.2（三条升级线、突破、羁绊、数值重调） | Claude | master | 已完成（3045db3），40 项单测 |
| playtest-growth / qa-rows（v1.2 试玩与排版回归） | Codex | qa-rows | 已合并；排版已核实通过（3202209） |
| growth-art（新标签、16 个行图标、新行结构效果图） | Codex | 无（只出图） | 完成：选定 G2 + I1（用户授权 Claude 决定，2026-11-19） |
| growth-slices（G2/I1 切图、版面测量） | Codex | growth-slices | 已合并（b7ad4ed）：19 张，142,539 字节；主包 3,586,076 字节 |
| playtest-g2（G2/I1 接入验收） | Codex | qa-g2 | 已合并：25/25 行通过，主包 3,587,236 字节 |
| heritage-art（传承界面、路线弹窗、金烧饼效果图） | Codex | 无（只出图） | 完成：用户选 H3（秘方树列头改用 H1 的绿色）+ J2，R2 与列头颜色授权 Claude 决定（2026-11-19） |
| heritage-slices（H3/R2/J2 切图、金色光圈、版面测量） | Codex | heritage-slices | 已合并（bb9cc5f）：46 张，280,490 字节；主包 3,909,949 字节 |
| heritage-view（传承面板、重新开张弹窗、金烧饼光圈动画） | Claude | master | 已完成（2d49a9c），49 项单测，类型检查通过 |
| playtest-heritage（传承与金烧饼接入验收） | Codex | qa-heritage | 已合并（e5c6bd2）：三条传承流程与金烧饼动画通过；主包 3,931,098 字节。之后修正弹窗下移 37.5px、老字号图标偏小、混色文字未加粗，补金烧饼两颗星光（未取证） |
| no-art-features（新手引导、8 个成就、2 个抉择事件、离线回来弹窗、登顶庆祝与 +50% 奖励、广告接口） | Claude | master | 已完成（8bcb14a、a1975ba），61 项单测；Claude 经 Orca 在 Windows 构建并用无头浏览器验证 5 个场景，0 报错。弹窗沿用 R2 外框，属占位视觉，待出效果图 |
| audio（音乐、13 个音效、振动、设置开关） | Claude | master | 已完成（f20d821、b77ef78）：tools/audio/synth.py 合成、Windows ffmpeg 编码，audio 分包 489,946 字节；主包 3,951,904 字节。Windows 实测音乐播放、设置开关与持久化正常，0 报错。听感、手机振动 NOT_RUN（待用户） |
| v1.3 试玩反馈（去火候、手艺 5 技能、任务方块与加高升级行、待解锁剪影、网红改付费、经济公式重算、传承加强、传承面板重排） | Claude | master | 已完成（9f70537…）：68 项单测，含 balance.test.ts 自动检查经济与节奏目标（docs/design/economy.md）；Windows 构建与无头浏览器截图 0 报错。视觉、手感 NOT_RUN（待用户） |
| street-scene（摊位居中、左侧设备、柜台后员工、右侧排队随产量增长、顾客买完离开的循环动画） | Claude | master | 已完成（6a78162、67525ec），74 项单测（含 scene.test.ts：摊位居中、队伍不被目标方块挡住）；Windows 构建与无头浏览器截图 0 报错。顾客与员工是占位图（剪影、行图标），背景仍是旧图（带烘焙的两个剪影和隔离墩），等 scene-art 通过后替换 |
| craft-v1.4（长按降速并随手艺突破提速、主动技能火力全开含视频试用、新技能金牌一铲 / 饼香四溢 / 一气呵成） | Claude | master | 已完成（048ffb0…e1a35aa），84 项单测（craft.test.ts）；节奏：首次传承 43 分、首富第 5 天（目标 5–7）。Windows 实测：长按 Lv.60 四秒 6 下、火力全开自动连点、冷却弹窗与看视频试用正常，0 报错。浏览器版视频为模拟（config/ads.ts simulateInBrowser）。按钮与新技能图标是占位图；手感 NOT_RUN（待用户） |
| scene-art（路边摊位新构图 S1–S3、后续阶段 T1 小店 / T2 酒楼 / T3 集团总部效果图） | Codex | 无（只出图） | 完成：用户 2026-11-20 按 Claude 推荐选 S3；T1–T3 只作后续阶段方向参考，未通过 |
| scene-slices（S3 分层素材：无人背景、隔离墩、6 款顾客站立与迈步、员工制作与打包、设备场景版、版面测量） | Codex | scene-slices | 已合并（56e46c8）：19 张新 PNG + 新背景，净增 55,050 字节；主包 4,043,475 字节。Claude 接入（8585b92）：顾客换帧走路、员工两帧循环、红绳前景、摊车篷顶与台沿盖在员工前；Windows 构建与两种屏幕截图 0 报错。视觉、手感 NOT_RUN（待用户） |
| collection-v1（地方烧饼图鉴：7 种按累计销量解锁、解锁播新闻、换上只改大烧饼外观；称号牌进图鉴，图鉴里有“设置”） | Claude | master | 已完成（51810dc），89 项单测（collection.test.ts）；Windows 两种屏幕实测解锁、换上、存档、进设置 0 报错。烧饼图是大烧饼染色占位 |
| craft-collection-art（9 个手艺图标、火力全开按钮三态、设置图标 A1/A2；图鉴面板 B1/B2） | Codex | 无（只出图） | 完成：用户授权 Claude 选定 A1 + B2（2026-11-21） |
| craft-collection-slices（A1 图标与按钮切图进主包；6 种地方烧饼大图进新分包 collection） | Codex | craft-collection-slices | 已合并（efb5a1a）：主包 4,139,669 字节（+89,613），collection 分包 920,758 字节。Claude 接入（3b368b9）：9 个技能图标、火力全开按钮按状态换图、图鉴烧饼从分包按需加载、锁定卡加锁；Windows 两种屏幕实测 0 报错。设置齿轮图标已入库，暂未使用。视觉 NOT_RUN（待用户） |
| stage-slices（T1–T3 阶段背景） | Codex | 无 | 已叫停（2026-11-21）：制作人要求背景改为临街商铺一排、我们是其中一间，摊位阶段也一样；T1–T3 只保留门面造型参考 |
| street-row-art（临街商铺街景：摊位 R0-A/B、小店 R1、酒楼 R2、总部 R3 效果图） | Codex | 无（只出图） | 完成：Claude 选定 R0-A + R1–R3（老城骑楼） |
| street-row-slices（四阶段背景、小店窗台、新版面测量） | Codex | street-row-slices | 已合并（65e0aa1）：bg_street 199,570 字节（主包 4,157,711），stage-shop 446,738，stage-global 231,790；木台以下差异 0 |
| stage-view（按身价切换场景：路边小摊 / 隔壁烧饼王 = 摊位，早餐街大老板 = 小店，连锁餐饮大亨 = 酒楼，全球食品巨头及以上 = 总部） | Claude | master | 已完成（0e54f20、3897ec9）：背景走分包按需加载，小店员工在外卖窗口，付完钱的顾客走进店门；91 项单测；Windows 两种屏幕四阶段截图 0 报错。视觉 NOT_RUN（待用户） |
| achievements-view（成就列表：称号牌 → 图鉴 → “成就”；设置改为新闻条左下的齿轮按钮） | Claude | master | 已完成（2bea625），93 项单测；Windows 两种屏幕实测 0 报错。外观已换成 P4 |
| popup-fx-art（欢迎回来、抉择事件、世界首富、成就列表弹窗，突破特效 F1/F2，设置齿轮位置，效果图） | Codex | 无（只出图） | 完成：Claude 选定 P1–P4 + F1；S1 的齿轮位置在刘海屏状态栏内，不采用，齿轮保持新闻条左下 |
| popup-fx-slices（P1–P4、F1 切图进新分包 popups，版面测量） | Codex | popup-fx-slices | 已合并（c228d87）：44 张，popups 分包 1,188,637 字节，主包不变 |
| popup-fx-view（欢迎回来、抉择事件、世界首富、成就列表按 P1–P4 拼装；突破时行发光 + 大烧饼后光圈射线；分包未就绪时退回 R2 外框） | Claude | master | 已完成（45be8a2、08aa32a）：tools/popups/gen_pages.py 由 layout.json 生成 config/popupPages；95 项单测；Windows 两种屏幕实测四种弹窗与突破特效 0 报错。视觉、手感 NOT_RUN（待用户） |
| v1.5 试玩反馈（满级按钮居中；手艺 9 技能核查，学徒代点补算十倍；传承点改平方根、第二次传承“值得”时身价约为第一次的 2–3 倍；场景改为随设备变化） | Claude | master | 已完成（01d92ef、b8b50d0 及之后），96 项单测。场景：摊位（小烤炉→双层烤箱）→ 小店（和面机→隧道烤炉→流水线，店内可见）→ 智能烧饼工厂 → 沙漠太阳烤场 → 轨道烤炉；工厂、太阳烤场、轨道暂用总部背景占位，隧道烤炉 / 流水线暂用行图标 |
| equipment-stage-art（小店内景 K1–K3、工厂 K4、太阳烤场 K5、轨道 K6，效果图） | Codex | 无（只出图） | 完成：Claude 选定 K1–K6 |
| equipment-stage-slices（小店空店背景 + 店内三种设备 + 柜台前景，工厂 / 太阳烤场 / 轨道背景，版面测量） | Codex | equipment-stage-slices | 已叫停（2026-11-22）：主题改为披萨，烧饼街景作废 |
| theme-v2（披萨主题、海外平台：设计文档与规则改写） | Claude | master | 已完成：docs/design/theme.md，CLAUDE.md / AGENTS.md、ART.md、VERIFICATION.md 同步 |
| pizza-main-art（披萨主界面摊位阶段效果图，定调） | Codex | 无（只出图） | 完成：Claude 选定 W2 欧洲老城（W1 美式小镇、W3 现代城市落选） |
| v3-slices（I2 / I3 / D1 / U1 / U2 切图：16 档设备与 10 名员工图标、6 款老板头像、6 个升级类别图标、无人机与礼盒、升级卡与成就页部件） | Codex | v3-slices | 已合并（a77058b）：57 张 1,254,840 字节；主包 5,792,294 字节（取消 4MB 限制后） |
| v3b-art（广告礼盒奖励卡 A1、营业加速 B1、钻石商店 G1、每日任务 T1，效果图） | Codex | 无（只出图） | 完成：Claude 选定 A1、B1、G1、T1 |
| v3b-slices（A1 / B1 / G1 / T1 切图与版面测量） | Codex | v3b-slices | 已合并（bfc4a4d）：54 张 707,718 字节，popups 分包 1,943,647 字节 |
| v3-monetization-view（礼物无人机与广告礼盒 A1、营业加速 B1、左侧按钮列与钻石、商店 G1、每日任务 T1，规则与页面） | Claude | master | 已完成（8ac8969…d947723），121 项单测；Windows 两种屏幕实测 0 报错。购买在浏览器里为模拟 |
| v3.1 试玩反馈（2026-11-23：大店以后不和邻居拼在一起、排队改蛇形、外卖员去蓝色、披萨放纸盒、升级面板可展开、升级行两排、按钮文字居中、传承页重做） | Claude / Codex | master | 代码部分已完成（478e631、d947723）：蛇形队列、两排升级行、展开面板、价格居中；场景、纸盒、外卖员、传承页、展开面板外观待 v3c-art |
| v3c-art（S1 临街小店、S2 旗舰店、S3 工厂、S4 全球、S5 太空，C1 顾客总表，H4 传承页，E1 展开面板，效果图） | Codex | 无（只出图） | 完成：Claude 选定 8 张主候选 |
| v3c-slices（新场景背景与纸盒、外卖员、传承页与展开面板部件，版面测量） | Codex | v3c-slices | 已合并（530155a）：29 张 2,145,554 字节 |
| v3c-view（6 个场景阶段、店内设备、纸盒、列表外框、传承页重做、最新的排在最上面） | Claude | master | 已完成（f0d0f6f…ec7dfad），121 项单测；Windows 两种屏幕实测 6 个场景、传承页、重开弹窗、中英文 0 报错，试玩包已更新 |
| queue-gates（2026-11-23 试玩反馈：蛇形队列看着像第二队在倒退，改单列只往柜台走；工厂、沙漠烤场、月球基地的入口画成了小店遮阳棚窗口，重画成工厂正门 / 玻璃大门 / 气闸门） | Claude / Codex | master、stage-gates | 单列队列已完成（8b98523），124 项单测；Windows 两种屏幕实测摊位、小店、工厂三个阶段各 15 秒、18 名顾客，排队中没有人往后退，0 报错，试玩包已更新到 8f04d2f；ART.md 自检表加 g 条“场景合常理”。stage-gates 已合并（fc4162d、bf9357d、e03e575）：工厂玻璃访客大厅、沙漠烤场玻璃车间与玻璃大门、月球基地气闸，三张均选候选 B，地面像素差 0，各 ≤300,000 字节；新门口点已接入。Windows 两种屏幕实测工厂、沙漠、月球三阶段 0 报错，排队无人后退，付款顾客走进新门并缩小到 0.78 / 0.65 / 0.66，试玩包已更新到 e03e575。原 S3–S5 的取餐窗口是派单要求写错、Claude 代选时漏审。视觉 NOT_RUN（待用户） |
| space-crew（月球阶段的顾客：4 种宇航服地球人 + 3 种外星人，C2 设定图与 14 帧素材） | Codex / Claude | space-crew、master | 已完成（c7a2626、a4ebaf3）：C2 选候选 B；14 帧共 90,203 字节，放 stage-global 分包（695,127 字节），只在月球阶段加载；队伍里宇航员与外星人交替。升级到月球时原来的地球顾客离场、队伍从右边重新排满。Windows 两种屏幕实测直接进月球与从沙漠现场升级到月球，升级后只出现 7 种月球顾客，无人后退，0 报错，试玩包已更新到 a4ebaf3。视觉 NOT_RUN（待用户） |
| content-v4（制作人 2026-11-23：“先把游戏的所有流程需要的内容全部补齐，然后开始逐页优化”）：盘点与规格见 docs/design/content-v4.md | Claude / Codex | master | 进行中（2026-11-25）：第一阶段内容已全部接入——U1 升级卡条、U2 成就格、抉择事件 6 个、秘制配料、入口栏、全球分店与 12 款城市披萨图鉴（R6）、研发厨房（ad49c10）、美食季票（5dee07b）、周末美食节（5bd7657）、秘方 24 项与传承栏位、王朝传承、设置 R5 与老板头像、火力全开 R7、重新开张 R8（b2d52eb）；取舍见 content-v4.md 第 12 节。sim：普通玩家首富第 38 天。第二阶段已改 0.2 表 #4–#9（bec028e）；2026-11-25 全页面对照效果图巡检（两种屏幕 24 页，0 报错）后改 #10–#17（1a26ebb、e15c2c3）。Windows 每项都实测过；视觉、手感、真机 NOT_RUN（待用户） |
| perk-tiles-v4（秘方树 12 → 24 的 12 张新节点图标） | Codex / Claude | perk-tiles-v4 | 已合并（c42d778）：12 张 184×160，popups 分包 +165,758 字节；Cocos 导入 0 错误。Claude 代选通过 |
| perk-tiles-v5（秘方 24 → 36 的 12 张新节点图标） | Codex / Claude | perk-tiles-v5 | 已合并（048f422）：12 张 184×160，popups 分包 +170,571 字节；Cocos 导入 0 错误，浏览器加载 12/12。Claude 代选通过（2026-11-28），新 12 项不再借用旧图标 |
| legacy-polish（传承页对照 H4 返工：分支标签保持九宫、12 个秘方换 H4 彩色底板图标、价格深棕、连线金色、“已点亮”居中） | Codex / Claude | perk-tiles、master | 已完成（6662bd8、64b0508、357e2d3、9966aa9）：Codex 出 12 张 perk_tile_*；122 项单测，Windows 两种屏幕实测传承页三个分支、滚动、重开弹窗、秘方弹窗、中英文 0 报错，试玩包已更新。视觉 NOT_RUN（待用户） |
| pizza-redraw（排查并重画残留烧饼 / 中国元素的素材：欢迎回来插画、抉择插画、徽章、技能与秘方图标、路线图标；图鉴换 6 款城市披萨） | Codex / Claude | pizza-redraw | 已合并（b66bb4c）：核查 304 张、替换 25 张；Claude 接入城市披萨图鉴并清理旧存档里的旧款（6bba15d），122 项单测，Windows 两种屏幕实测 0 报错，试玩包已更新 |
| v3-core（玩法 v3 第一、二步：设备 16 档、员工 10 人、升级卡、成就 125 个与好评星、四次方根传承与分步生效、午市晚市、无人机节奏、sim 新目标） | Claude | master | 已完成（5d78a1f），108 项单测；sim：普通玩家首次传承 43 分、首富第 41 天；轻度 86 天、重度 15 天未达标（见 economy.md v3）。Windows 两种屏幕实测升级卡显示与购买、新图标、成就星数、中英文 0 报错，试玩包已更新。升级卡暂用行样式，U1 卡条与 U2 成就网格待接；成就页故事徽章仍是旧图 |
| gameplay-v3-design（参照 Cookie Clicker 重整：四条花钱路线与升级卡、设备 16 档、员工 10 人与形象多样化、成就与好评、无人机少而重、午市晚市、研发厨房、立方根传承与分步生效、全球化检查） | Claude | master | 制作人 2026-11-22 同意按方案调整，进行中 |
| v3-art（升级卡条、成就与好评页、16 档设备图标、10 名员工与 6 款老板头像、礼物无人机，效果图） | Codex | 无（只出图） | 完成：Claude 选定 U1、U2（备选版，文字准确）、I2、I3、D1 |
| longterm-design（节奏拉长到首富第 35–45 天；全球分店、秘制配料、任务与季票、周末美食节、太空篇、王朝传承、锦标赛；钻石护栏） | Claude | master | 草案：docs/design/longterm.md，待制作人确认第 5 节 |
| monetization-design（礼物无人机替代金饼、激励广告位置、钻石与内购） | Claude | master | 草案：docs/design/monetization.md，待制作人确认第 5 节 |
| pizza-stall-slices（W2 摊位阶段：街景背景、披萨车、员工与 6 种顾客、烤炉、大披萨、两个底栏图标，原名替换，版面测量；金披萨已随金饼取消） | Codex | pizza-stall-slices | 已合并（87e0f65）：23 张 575,883 字节，木台以下差异 0。Claude 接入（99ba05c）：摊车居中、左右两段红绳、顾客放大到 W2 比例、大披萨上移 7px；Windows 两种屏幕实测 0 报错，试玩包已更新。小店及以后阶段、欢迎回来插画仍是旧图。视觉 NOT_RUN（待用户） |
| i18n-v2（全部文案中英双语、英文为主，披萨文案，英文数字单位，设置里切换语言） | Claude | master | 已完成（acdfbcc 及之后），96 项单测；Windows 两种屏幕英文与切换中文实测 0 报错。主界面、手艺、传承、图鉴、设置、欢迎回来截图核对英文不出框。视觉 NOT_RUN（待用户） |
| heritage-logic（传承界面数据层与建议） | Claude | master | 已完成，46 项单测 |
| core-logic（经济、传承、离线、格式化 + 单测 + 数值模拟） | Claude | master | 已完成；成长部分已被 v1.2 取代 |

## 待出图（现用占位代替）

## 上架素材备忘
- 商店图标（制作人 2026-11-23，统筹事项 #8 附件 e77）：先保留第三版候选，整理商店素材时由 Claude 决定是否采用。候选：深青蓝底、金冠贴着饼边、番茄罗勒芝士披萨，无字。Windows 原图 C:/Users/Administrator/.codex/generated_images/01a20366-56eb-7923-9bab-1f073a3e8739/exec-487c86d9-f48d-4689-9895-4a13ddbe5041.png。规则：图标无字，不出现猪肉或像香肠的肉片。“Crust to Riches” 文字版只作宣传或启动效果字候选，若用须先换掉右上角的辣肠。

## 已知问题
- 主包 4,157,711 字节（street-row-slices 后）。4MB 是微信限制，已随微信版取消；资源仍按阶段拆 Bundle。
- 360×640 矮屏上传承面板与新闻条、底栏只余 2–3px，属设计内，但不再有余量。
- 预览参数“刘海屏预留 + 16:9 矮屏”组合下新闻条会压住摊车顶篷；现实中无此机型，暂不处理。

## 已知环境问题
- 编辑器每次打开有 2 条 `406: Session Does Not Exist Or Has Expired`，来自 Cocos 账号遥测与 im-plugin，与工程无关，不计入“编辑器零错误”验收。
- 桌面 Chrome 打开 web-mobile 构建有 favicon.ico 404，不计入验收。

## 已批准资产
（用户每通过一张效果图，在此登记路径、SHA256、日期、范围。）

2026-11-22 主题改为披萨：下表 v2.0 之前的正本里，UI 外框、按钮、面板、弹窗外框、突破特效仍是有效参考；烧饼、中国街景、地方烧饼等食物与地域内容作废，按 docs/design/theme.md 第 5 节重画。
| 范围 | 文件 | SHA256 | 通过日期 |
|---|---|---|---|
| 阶段运转·工厂车辆运输（候选 B：侧门货车，披萨箱沿滑槽从大门滑进车厢；工厂门口没有顾客） | art/approved/stage-motion/V1B.png（941×1671） | bbb19c664722928d388276cc12ecafa27a132a3d8da6bfe673abafb513aab589 | 2026-11-29（用户授权 Claude 选定） |
| 阶段运转·工厂货车零件表（车身、车轮、车厢空 / 半满 / 满、一摞披萨箱、滑槽） | art/approved/stage-motion/V1_parts.png（1536×1024） | 547951de26c28f5797c9547fd50ee0689b22d568512eaa1741d8304044fac3c4 | 2026-11-29（用户授权 Claude 选定） |
| 阶段运转·工厂货车关键帧（开进、停下、装货、开走） | art/approved/stage-motion/V1_keys.png（2172×724） | c480114ffe74e3c5fb282607e54a3397972dce44a4b89e7a64ffe2838702a065 | 2026-11-29（用户授权 Claude 选定） |
| 阶段运转·货车车轮 | art/approved/stage-motion/V1_wheel.png（1254×1254） | 6114f257c0f3cb96a948d94c1bbf997d65cc74967d9009f7bfc2f894ae7337d1 | 2026-11-29（用户授权 Claude 选定） |
| 阶段运转·沙漠太阳烤场运输（货车加吊货飞艇，没有顾客） | art/approved/stage-motion/V2.png（941×1671） | f4f69ad5d1d7b6f8625fcbd24133f9bd72b698608d4f81598935a19497e0cd71 | 2026-11-29（用户授权 Claude 选定） |
| 阶段运转·飞艇零件表 | art/approved/stage-motion/V2_parts.png（1671×941） | 9717ea1a25e0070179939e2a607e9c95859c68cfe46cf85eaa86df6ea0f8948b | 2026-11-29（用户授权 Claude 选定） |
| 阶段运转·旗舰店外卖摩托（保留顾客排队） | art/approved/stage-motion/V3.png（941×1671） | ff4bd6cea08aff653b266d12cfe5608c1bdb7b4d6d2b1a691b8d7a2a494f7328 | 2026-11-29（用户授权 Claude 选定） |
| 阶段运转·外卖摩托零件表 | art/approved/stage-motion/V3_parts.png（1774×887） | 162b6abd8fae99a622d05cda22bf4c19bf41bccf55ad260fc536b021592313fa | 2026-11-29（用户授权 Claude 选定） |
| 阶段运转·外卖摩托车轮 | art/approved/stage-motion/V3_wheel.png（1254×1254） | 5b543287a9c405a3d26bc50be872c27d096777768ea3bdeffcfdca8875d9aecc | 2026-11-29（用户授权 Claude 选定） |
| 阶段运转·月球基地牵引车（保留宇航员和外星顾客） | art/approved/stage-motion/M1.png（941×1672） | cb826f12ac694aaab1d9803be346af7f330d9955470a865da72e83f28294c0f4 | 2026-11-29（用户授权 Claude 选定） |
| 阶段运转·月球车零件表 | art/approved/stage-motion/M1_parts.png（1536×1024） | fdaed889fabdadb51679ba73fd8ac3efa9135fbe8299f4c136e06f1d369a74fe | 2026-11-29（用户授权 Claude 选定） |
| 阶段运转·月球车车轮 | art/approved/stage-motion/M1_wheel.png（1254×1254） | cceadf3507f4077d3e0de1977b2104a644827ec84ab87b5404597bf4fdcba9ca | 2026-11-29（用户授权 Claude 选定） |
| 阶段运转·设备运转 3 帧·小烤炉 | art/approved/stage-motion/E1_oven.png（2172×724） | fb09ceb2859fd06b3a7bb77cc834b6ec4586a8886601c1aec10075ef613e466d | 2026-11-29（用户授权 Claude 选定） |
| 阶段运转·设备运转 3 帧·双层烤炉 | art/approved/stage-motion/E1_doubleOven.png（2172×724） | 4ada5dafe7902de663223b9c8ea3a927b76ecae57ef3aa5918cdd8c0b9c91ad8 | 2026-11-29（用户授权 Claude 选定） |
| 阶段运转·设备运转 3 帧·和面机 | art/approved/stage-motion/E1_mixer.png（2172×724） | bee0652432bff37357ede23a44613b40b938ffe07e2074e5046e5b1284a6a52d | 2026-11-29（用户授权 Claude 选定） |
| 阶段运转·设备运转 3 帧·石窑 | art/approved/stage-motion/E1_stoneOven.png（2172×724） | b76a43519a18a9a5590c5ec68f89a698dac5a8624333b7ef08a2f623aadeb802 | 2026-11-29（用户授权 Claude 选定） |
| 阶段运转·设备运转 3 帧·隧道炉 | art/approved/stage-motion/E1_tunnel.png（2172×724） | defef5fffb65533fd21133eeda394cd5c15b1c748d96ec7461525851bcaa430b | 2026-11-29（用户授权 Claude 选定） |
| 阶段运转·设备运转 3 帧·流水线（主稿） | art/approved/stage-motion/E1_line.png（2172×724） | 961f85d788f590303ab7ce9df438cec0106ba1cf06d05bab3c67399675f7f16b | 2026-11-29（用户授权 Claude 选定） |
| 首页舞台（收起），**制作人 2026-11-29 定稿：版面和技能按钮照 C（火力全开在披萨左边，两个科技图标位在披萨右边），披萨的托具改用 B 的圆木底托、去掉把柄**；不要金属高脚托盘和石板；升级列表窗口的位置和大小照 C，边框用 B 那种整齐的边框，不加任何装饰（不要 C 的卷草花纹和标题条凸起块） | art/approved/home-stage/C_folded.png（941×1672） | 7e5b47ee21efc4a1471713906c62af62e8d462043979ae7221a8aa3d139093d9 | 2026-11-29（制作人选定） |
| 首页舞台（展开）：列表顶到入口栏下方，标题条写 Collapse | art/approved/home-stage/C_expanded.png（941×1671） | 81752198cb80c8eb0cb165650f117ee8b5502e5642e31bf4e986eceb10fd0e7d | 2026-11-29（制作人选定） |
| 首页舞台·圆木底托的木纹和颜色参考（只用它的木铲，去掉把柄），以及列表窗口的边框风格（整齐、无装饰）；版面不照这张 | art/approved/home-stage/B_folded.png（941×1672） | 6afdb083a1e1942f7d47eb59467e782c312bac2dda6cd021db88abb660246c73 | 2026-11-29（制作人选定） |
| 科技弹窗（候选 A）：绿金外框，标题牌，“已拥有”胶囊，一档一张米色卡片，右上圆形关闭按钮 | art/approved/home-stage/S3A.png（941×1672） | 9aaef8a42137d8ccda62e5d739c7f0675092054475c272afca3953ace5ea20d0 | 2026-11-29（用户授权 Claude 选定；B 披萨铲、C 展示架、S3B 落选） |
| 动画二批·顾客走路 4 帧·上班族 | art/approved/anim2/K1_office.png（2172×724） | 9697e81ba455ab2f7c18eefb94176c8eb94467d3e3b8ce70f70b0db3b7fea445 | 2026-11-29（用户授权 Claude 选定） |
| 动画二批·顾客走路 4 帧·学生 | art/approved/anim2/K1_student.png（2172×724） | 3e074777e94968611d685766421813513dba1ad38bfaa599702c78d4135ed471 | 2026-11-29（用户授权 Claude 选定） |
| 动画二批·顾客走路 4 帧·阿姨 | art/approved/anim2/K1_auntie.png（1774×887） | 7afd90e557d8659c9652d35d4e7a154b4bbddda82afed31564c45106708d586d | 2026-11-29（用户授权 Claude 选定） |
| 动画二批·顾客走路 4 帧·外卖员 | art/approved/anim2/K1_rider.png（2172×724） | 48b7446c5ffa35453a6faa88abd40f0c9f6ae84c162310cf3a4338c8041927dd | 2026-11-29（用户授权 Claude 选定） |
| 动画二批·顾客走路 4 帧·奶奶 | art/approved/anim2/K1_granny.png（2172×724） | f66af79dcb85e428e693699355fdca4b6d0d0234ed2bbe0562e28de72975968e | 2026-11-29（用户授权 Claude 选定） |
| 动画二批·顾客走路 4 帧·小孩 | art/approved/anim2/K1_kid.png（2172×724） | b623a086f3f3a85ae9ebbba1405faab4629194f2c3476b1aa46b47c67f753ae9 | 2026-11-29（用户授权 Claude 选定） |
| 动画二批·师傅抛饼 4 帧 | art/approved/anim2/K2_master.png（2172×724） | 55ffc0fc542925b9a46cf1093fa4e830d03246ba8922ff33b99ecc5504203afd | 2026-11-29（用户授权 Claude 选定） |
| 动画二批·学徒装盒 4 帧 | art/approved/anim2/K2_apprentice.png（2172×724） | 2ba6792a3364446b2b71eaf9e900499bcc77103f10433aee5424834f25dccac7 | 2026-11-29（用户授权 Claude 选定） |
| 动画二批·点披萨碎屑（候选 B，卡通） | art/approved/anim2/K3B.png（941×1672） | 3c666467365735e8620f631b316641d55da652a078dd2a3a99574f09529ec544 | 2026-11-29（用户授权 Claude 选定） |
| 动画二批·碎屑零件表 | art/approved/anim2/K3B_parts.png（1774×887） | 4c194fd2006fc7cbb7eb0459a76df1fff6face75e7820e3e1579bf14e2e8e24b | 2026-11-29（用户授权 Claude 选定） |
| 动画二批·按钮扫光（候选 A，窄而锐利） | art/approved/anim2/K4A.png（2172×724） | ac2677f7b54c59dd5774b57e0040eef7f2eeb353cc2039287631afffe0805eed | 2026-11-29（用户授权 Claude 选定） |
| 动画二批·爆单（候选 B，金色光环加热浪，四周暖色光晕） | art/approved/anim2/K5B.png（941×1672） | d5465267931c5bd58972d2a669c2ae1efdf40099d97d3b032eacbf7240a5364d | 2026-11-29（用户授权 Claude 选定） |
| 动画二批·爆单零件表 | art/approved/anim2/K5B_parts.png（1774×887） | 17ad020ac4d0901c49febfe3038cf8ae15184f94fe7ae4c2a7904c09fb322787 | 2026-11-29（用户授权 Claude 选定） |
| 动画二批·称号升级庆祝弹窗（候选 B，红绶带加彩纸） | art/approved/anim2/K6B.png（941×1672） | 2496f92a2a2d4e6fea5424e4b5e30213a30d4a8b4dc9d3e2f8a6f3842c90428f | 2026-11-29（用户授权 Claude 选定） |
| 动画二批·称号升级关键帧 | art/approved/anim2/K6B_keys.png（2172×724） | 9a8a8bb67d166f573190f71496ebc76d494f8efece5bf36044d7cbd03936b4c3 | 2026-11-29（用户授权 Claude 选定） |
| 首页布局重做 L3（HUD 一条：金币 + 每秒 + 营业加速、称号进度、商店带钻石数、每日、设置；四个入口常驻在 HUD 下方；场景带压缩；“下一步”横条；卡条一行；收起时露出 4 行升级；圆形火力全开带冷却环）。取代 M1 / M2 的首页版面，画风仍照 W2 | art/approved/main-redo/L3.png（941×1672） | d7558bf605c2bdd3930b1245dfde66be3f1e27d1ac8086582fd330c5021df9c8 | 2026-11-29（用户授权 Claude 选定；L1、L2 落选） |
| v4·主界面右侧入口栏（World / Lab / Pantry / Pass，左侧美食节按钮） | art/approved/v4/M2.png | fe52fd315bfd8d7c1ef5907456dbb485d3466bc9898ffc77164a3fb9e3806097 | 2026-11-23（用户授权 Claude 选定） |
| v4·全球分店世界地图（候选 A：城市标记加引线，无国界） | art/approved/v4/F1.png | 526f0988d1f1a65c4fc7a2a91f5aa5af8050c2e7eb219f1b59863cde658c1b48 | 2026-11-23（用户授权 Claude 选定） |
| v4·研发厨房 | art/approved/v4/K1.png | 5b7201337c090dde08499275f8de0cd19f7c55d485c189c54880b1ef4e2ba13c | 2026-11-23（用户授权 Claude 选定） |
| v4·秘制配料（候选 B） | art/approved/v4/I4.png | 6c248a5524061cc0546f272e920b096b643a708022c2ea3d630a3401c9486f60 | 2026-11-23（用户授权 Claude 选定） |
| v4·美食季票 | art/approved/v4/P5.png | 3d3e10808458c6343c4e40f0ddb9b38eaadee30edcb833e941fd1c679d902e89 | 2026-11-23（用户授权 Claude 选定） |
| v4·周末美食节 | art/approved/v4/W1.png | f318957a1dd10a55bfd4e7ad36c1a6a845bd8d0535f70a7d329e1d4882a02ce3 | 2026-11-23（用户授权 Claude 选定） |
| v4·王朝传承（紫金） | art/approved/v4/D3.png | 49169a5d2a4414975487a06e602c2f5ef189fbf04155726f3bf06411283a6978 | 2026-11-23（用户授权 Claude 选定） |
| v4·抉择插画·美食评论家到访（竖稿；横版 p2/E3.png） | art/approved/v4/E3.png | 7d3a2907f45caad388c699362cfd89b40755bb0297083d0eb5b38820d2598cdb | 2026-11-23（用户授权 Claude 选定） |
| v4·抉择插画·雨天外卖暴增（竖稿；横版 p2/E4.png） | art/approved/v4/E4.png | c81862dc59b6626c3cf94d5125e399f1d51a4290bb7877160f9cbaaf9fbfa649 | 2026-11-23（用户授权 Claude 选定） |
| v4·抉择插画·大赛之夜（竖稿；横版 p2/E5.png） | art/approved/v4/E5.png | c8a200fcf5db490e004fff20b6b100d07016535d5fba99e53c9717b36baf92bc | 2026-11-23（用户授权 Claude 选定） |
| v4·抉择插画·街头美食节（竖稿；横版 p2/E6.png） | art/approved/v4/E6.png | 71cf3976f942a888bdcc12bba576ed3e05d695bcc3d61b0de516c1f8f1f76913 | 2026-11-23（用户授权 Claude 选定） |
| v4·设置（重做，绿金） | art/approved/v4/R5.png | 585f3e1ad04fa227fef0dff8310af37c11543a5f5dcf478c73e8b3ae1b6ef1c1 | 2026-11-23（用户授权 Claude 选定） |
| v4·图鉴（重做，13 款城市披萨，灰色剪影加锁） | art/approved/v4/R6.png | d95c4dbf813c855cf3b09e983662bdddb210ecbe2e2700e658b06b07b3db1a1d | 2026-11-23（用户授权 Claude 选定） |
| v4·小提示弹窗（重做，火力全开等） | art/approved/v4/R7.png | 7c7dc33105fa442499e004865d559c6586f85683183b86a7606713d16860d6dd | 2026-11-23（用户授权 Claude 选定） |
| v4·重新开张（重做，招牌带披萨） | art/approved/v4/R8.png | b6dcec0cdd5286459d3de344c761282f2872da931c3915d5ef08602bbfd28e7a | 2026-11-23（用户授权 Claude 选定） |
| v4·抉择插画横版 E3 | art/approved/v4/p2/E3.png | 8d11241f101338a994e3824460382ff8d55be60c5848c5dcf4181b19ca8f4227 | 2026-11-23（用户授权 Claude 选定） |
| v4·抉择插画横版 E4 | art/approved/v4/p2/E4.png | bad81d3801470cdfa7a355ed8f40ef530a159bc059c0fbd1b74ba9aa1f0eadf7 | 2026-11-23（用户授权 Claude 选定） |
| v4·抉择插画横版 E5 | art/approved/v4/p2/E5.png | b13ba8aceec2ddcc017fe8f8955687a0f7a09e60894460d90558831c21ce3db1 | 2026-11-23（用户授权 Claude 选定） |
| v4·抉择插画横版 E6 | art/approved/v4/p2/E6.png | c7b89fcb7e593abf32b7d0c9996faee2c52416f548aa8f30f2f6770730422662 | 2026-11-23（用户授权 Claude 选定） |
| v4·秘方节点图标 12 张（翻饼绝技 … 祖传菜单，与旧 12 张一套） | docs/work-log/perk-tiles-v4/compare.png（成品 assets/bundles/popups/perk_tile_*.png） | 9ad686b4fa893fac5fe9c63699d573faa8f0b76cdd5b4991c155a91cd9db97db | 2026-11-24（用户授权 Claude 选定） |
| 场景·临街披萨小店（有邻居，店内可见石窑与员工） | art/approved/v3/S1.png（941×1672） | fdbb47127ba25ca20211aa1087a64395c8c3f411234be029676c61fa82285810 | 2026-11-23（用户授权 Claude 选定） |
| 场景·玻璃旗舰店（独立成楼） | art/approved/v3/S2.png（941×1672） | a1c6861389bf7e7131923e5a6321a45d55432ca2c882eb19cec6afa73ecd12fe | 2026-11-23（用户授权 Claude 选定） |
| 场景·披萨工厂园区 | art/approved/v3/S3.png（941×1672） | 02c89350a5899514c244cb87b452bdbcc9c80845b9cfa0342dd76fb27407a176 | 2026-11-23（用户授权 Claude 选定） |
| 场景·披萨工厂正门（玻璃访客大厅，取代 S3 的取餐窗口） | art/approved/v3/S3G.png（1080×2340 背景原稿） | 12ae72b44063e273534700eda39fa2e9e7158cd4f4a76033ddcdef2878f1e208 | 2026-11-23（用户授权 Claude 选定） |
| 场景·沙漠太阳烤场正门（玻璃车间与玻璃大门，取代 S4 的整排遮阳棚店面） | art/approved/v3/S4G.png（1080×2340 背景原稿） | 9f3c260fae1bb98a6c40c996d1464e7be89dd896ca7cbcc22b2233709f422442 | 2026-11-23（用户授权 Claude 选定） |
| 场景·月球基地气闸（取代 S5 的遮阳棚小亭） | art/approved/v3/S5G.png（1080×2340 背景原稿） | 3385f99594063831cf8d77a0ac532638021c21fc6dd61f28b27dbd136387a152 | 2026-11-23（用户授权 Claude 选定） |
| 月球顾客设定（4 种宇航服地球人：上班族、妈妈、奶奶、外卖员；3 种外星人：绿色独眼、紫色果冻、青色持盘） | art/approved/v3/C2.png（941×1672） | 86dedccf160fafa7a22a07b890738027422258ec616439c3c7c43211b6979209 | 2026-11-23（用户授权 Claude 选定） |
| 场景·沙漠太阳烤场与飞艇 | art/approved/v3/S4.png（941×1672） | 9aa474dd0b78fb8e38ec9bf7a69f23a1a6b0576024f11dd5627b155ab2de6e99 | 2026-11-23（用户授权 Claude 选定） |
| 场景·月球披萨基地 | art/approved/v3/S5.png（941×1672） | 4da27a5688001c46f9bb0da9ddbf56899667cf1212654684630402000f0c3bb7 | 2026-11-23（用户授权 Claude 选定） |
| 顾客总表（外卖员改橙红骑行服） | art/approved/v3/C1.png（941×1672） | f98cc9de91c580fd8655e61e7eeb97cc4172ee88cde80d45a981c6ef27e6ed5a | 2026-11-23（用户授权 Claude 选定） |
| 传承页重做 | art/approved/v3/H4.png（941×1672） | 3282ebc1e6f625e4a066da186fa3f940653a5b69d9e246cdab0d9f0a055769d6 | 2026-11-23（用户授权 Claude 选定） |
| 展开式升级面板（两排信息） | art/approved/v3/E1.png（941×1672） | 1f7f12cfd81e8df321c8361fb641eb59541ceeb1e31a3fdf01ab03d85eae5845 | 2026-11-23（用户授权 Claude 选定） |
| 广告礼盒奖励卡 | art/approved/v3/A1.png（941×1672） | 09c1b13395c9bab9fcd6d8d122f4581cee05ed95d7e97744424c570555321ae7 | 2026-11-23（用户授权 Claude 选定） |
| 营业加速（左侧按钮列、顶栏钻石、加速弹窗） | art/approved/v3/B1.png（941×1672） | 81a0677d5e117fc6d4bc01af83e0a7a6389beb7beebd093b14b1239865e6652c | 2026-11-23（用户授权 Claude 选定） |
| 钻石商店 | art/approved/v3/G1.png（941×1672） | ec3aad4dab97521c2a68db35e546813a2761e3d0c41533d66bb463eab255f038 | 2026-11-23（用户授权 Claude 选定） |
| 每日任务与登录 | art/approved/v3/T1.png（941×1672） | df450fcbec38e8fd9c67f2b120faddd9a662ef6440f4487461e844e0515faa61 | 2026-11-23（用户授权 Claude 选定） |
| 玩法 v3·升级卡条（设备页） | art/approved/v3/U1.png（941×1671） | 9c404d821ab7abacadca42f137dcd66d6e4ef11a96f81e7710c0f33fc9db74a8 | 2026-11-23（用户授权 Claude 选定） |
| 玩法 v3·成就与顾客好评页 | art/approved/v3/U2.png（941×1671） | 9e8b21944f1a1b048eef1b909b2e6b448f18027ec2334830d5f8a52fc5d86b50 | 2026-11-23（用户授权 Claude 选定） |
| 玩法 v3·16 档设备图标（披萨版） | art/approved/v3/I2.png（941×1672） | 14d37ff0517d6bb1f62cc734cb53cc80827c5a8d84c34484c0968e334c1ae3e7 | 2026-11-23（用户授权 Claude 选定） |
| 玩法 v3·10 名员工、6 款老板头像、6 个升级类别图标 | art/approved/v3/I3.png（941×1672） | 170b62a0e9572b56f0ed3d8c520dfc5fc065b675c08c14b67c269c1cfba6aff4 | 2026-11-23（用户授权 Claude 选定） |
| 礼物无人机与两种礼盒 | art/approved/v3/D1.png（941×1672） | 6e9b58a055d24116aae5c342bde69371d3d562315b0dec74c81f13d2f5001e93 | 2026-11-23（用户授权 Claude 选定） |
| 披萨主题主界面·摊位阶段（欧洲老城临街商铺、披萨车、多样顾客、玛格丽特大披萨、英文 UI） | art/approved/pizza/W2.png（941×1672） | 526ec9f3283a750ea572b97c543e0d744c87002cfd440349d10fcf71a127d837 | 2026-11-22（用户授权 Claude 选定） |
| 主界面（路边摊阶段），风格方向 B | art/approved/main-screen/M1.png（916×1717） | a501b52b2351affb17b38f18402a7d7403f82125e926a349a705e480005ae5b3 | 2026-11-18 |
| 街景新构图（路边、摊位居中、左设备、右排队在隔离墩后、柜台后员工打包） | art/approved/scene/S3.png（941×1672，Windows 原件 C:/work/evidence/scene-art-20261120-023515/） | 2407175597f341bef2d970a659e37531a9e8a1c52f116c94935eb1632f03af2f | 2026-11-20（用户按 Claude 推荐选定） |
| 手艺技能图标、火力全开按钮三态、设置图标 | art/approved/craft/A1.png（941×1671） | e9ce1a8ccf6aa0990ab1affb6286acdf24ad251d509f7e03f9280963b44abaee | 2026-11-21（用户授权 Claude 选定） |
| 地方烧饼图鉴面板（三列） | art/approved/collection/B2.png（941×1672） | c10c4a0af0fb945a36902fd84014318a2e27b9db25114049112b9b77d6a2feba | 2026-11-21（用户授权 Claude 选定） |
| 后续阶段场景方向：小店（早餐街大老板） | art/approved/stages/T1.png（941×1671） | a5aea7e0d219e587f4473bbe02556eefb958592dc35e49b9918476d814542102 | 2026-11-21（用户授权 Claude 选定） |
| 后续阶段场景方向：酒楼（连锁餐饮大亨） | art/approved/stages/T2.png（941×1671） | 3beb0a6fac35c0a3d08728c246bd356dc73fad9f822fae856c4dabf1a57e666f | 2026-11-21（用户授权 Claude 选定） |
| 后续阶段场景方向：集团总部（全球食品巨头、世界首富） | art/approved/stages/T3.png（941×1672） | b812ed17696c4d34d207a5b453359bd23d82b534e915aa726d11f44471067e16 | 2026-11-21（用户授权 Claude 选定） |
| 临街商铺街景·摊位阶段（老城骑楼，取代 S3 的马路背景） | art/approved/street/R0-A.png（941×1672） | b258700471beb75cd533ce82150289eb4f373bf687f22e6cb9512b6ffc22e464 | 2026-11-21（用户授权 Claude 选定） |
| 临街商铺街景·小店阶段 | art/approved/street/R1.png（941×1672） | 00cb660b9b2d807c80a36aecae735d0dc4af9d3429c235ada83d704f66f86070 | 2026-11-21（用户授权 Claude 选定） |
| 临街商铺街景·酒楼阶段 | art/approved/street/R2.png（941×1672） | abf1b7420e52e7ded4e04e75f84c4d33d21b1f731ece241e777c2d5f61334326 | 2026-11-21（用户授权 Claude 选定） |
| 临街商铺街景·总部阶段 | art/approved/street/R3.png（941×1672） | 96a85238654cc08c5b794e7b8e495c9f679bb4d1447cb601f6be5aa359ae3b1f | 2026-11-21（用户授权 Claude 选定） |
| 欢迎回来弹窗 | art/approved/popups/P1.png（941×1672） | 0f38f40cfb9b5db4be7689e9d6867a35900ba3cee50ffff8f10cad0ffe10ecfb | 2026-11-22（用户授权 Claude 选定） |
| 抉择事件弹窗（网红探店；挖师傅同框换插画） | art/approved/popups/P2.png（941×1672） | dbde08036aa75947a77050314ad447d8fd8a5fdf33294ec403db495774edd457 | 2026-11-22（用户授权 Claude 选定） |
| 世界首富庆祝 | art/approved/popups/P3.png（941×1672） | 966826d633d410c938d5a08872461402686b6fc74ba6d83ef957c37e5fec872f | 2026-11-22（用户授权 Claude 选定） |
| 成就列表 | art/approved/popups/P4.png（941×1672） | d8475b794f97ee8dbcd63cfb571837de4d2ecc5b5cf1aa85f01f7ce2d611ae86 | 2026-11-22（用户授权 Claude 选定） |
| 突破特效（光环与射线） | art/approved/popups/F1.png（941×1672） | f27a59568be94b734f483ddb9c9bac35616e6d71365318933521b50e70ad0a8a | 2026-11-22（用户授权 Claude 选定） |
| 小店·和面机（店内可见设备） | art/approved/equipment/K1.png | 569b50ba0663d2b41fd401f2fd7e22ca9fd64d02ee4d4361bf422ce5e7747828 | 2026-11-22（用户授权 Claude 选定） |
| 小店·隧道烤炉 | art/approved/equipment/K2.png | 93537e634073c9e4ae4d791ca6b247ed4a167b41efcdec0d6b2fdb31e3953411 | 2026-11-22（用户授权 Claude 选定） |
| 小店·烤饼流水线 | art/approved/equipment/K3.png | eb696dfde3f68f2a52e258bd4ec84ea6d97eb039d08960a6b14cde321660abe9 | 2026-11-22（用户授权 Claude 选定） |
| 智能烧饼工厂场景 | art/approved/equipment/K4.png | 07a2594c4258f872518dcfd1fa1a905ab849f41e50695e8228d41744eda4e5c1 | 2026-11-22（用户授权 Claude 选定） |
| 沙漠太阳烤场场景 | art/approved/equipment/K5.png | a056abd89874ad899b14c9e88631d52cd0ccf5196d8cb3ded68e34526320f9c0 | 2026-11-22（用户授权 Claude 选定） |
| 轨道烤炉（地面接收站）场景 | art/approved/equipment/K6.png | b2587456f6a5187bae481edb6b9e56ec40e42e0fe5de8079587ee0aac1d2d206 | 2026-11-22（用户授权 Claude 选定） |
| 主界面 v1.2（新标签、新行结构、突破角标） | art/approved/growth/G2.png（Windows 原件 C:/work/evidence/growth-art-20261119-0432/） | eb6403899ac52d5fc0e0790c757f4db869e0a5fc6a4253f289ea040b6ecab601 | 2026-11-19（用户授权 Claude 选定） |
| 行图标总览（老板、7 设备、8 员工） | art/approved/growth/I1.png | b272a45623f413a473153f78b7b57a4fa4ff614a42332fef6bbd8a720b3c3ada | 2026-11-19（用户授权 Claude 选定） |
| 传承面板（秘方树列头颜色取 H1） | art/approved/heritage/H3.png | 8b46d453706fe499e11a78f2c3ec7cef892eb7d096540f245f7c139629abf52d | 2026-11-19（用户通过） |
| 传承面板列头绿色参考（只取列头） | art/approved/heritage/H1.png | e0043f7c7342f3d5e0417a0a965154b3d755e4158ed7d375dec4cb9624da9b00 | 2026-11-19（用户指定） |
| 重新开张路线弹窗 | art/approved/heritage/R2.png | c678f26c44b4fc9f16d6f80991c7393f07de4f5866b4a7e18cae08e2b01c788f | 2026-11-19（用户授权 Claude 选定） |
| 金烧饼场景（需加金色光圈动画） | art/approved/heritage/J2.png | 0453ea49906a56f66889b06c365acc683a905c57f316607f51a09b608bdb841f | 2026-11-19（用户通过） |
| 金烧饼独立素材 | art/approved/heritage/J2_sprite.png | b437c6e82a504da31d3e7cc39127718a48fc513b4def53be0c32501683b07b07 | 2026-11-19（用户通过） |
| 场景流水·外卖盒两款候选（左 A 牛皮纸，右 B 白盒绿边；选 B） | art/approved/scene-flow/box-sheet.png（1536×1024） | 9eac512b186c08a529fe6915f4a955750334e4b9bba9126ca1cfac3149154e25 | 2026-11-29（用户授权 Claude 选定） |
| 场景流水·学徒接盒递出 4 帧（朝右） | art/approved/scene-flow/apprentice-sheet.png（2172×724） | 539c32276bfd9a00e31f5ab32837b7407a79fa4485679ad2a7de9c55a880cdb2 | 2026-11-29（用户授权 Claude 选定） |
| 场景流水·师傅打包 4 帧 | art/approved/scene-flow/master-sheet.png（2172×724） | ba85a09ba9ebd56b48fe829e5fdf20c955a4a599f2ee3bf78fdef2f059413f87 | 2026-11-29（用户授权 Claude 选定） |
| 场景流水·对比排版（新旧员工帧、外卖盒试拿、小店窗口流水） | art/approved/scene-flow/compare.png（1320×1890） | 49135ac70deae42195357a3eef882db43bebf64a1c2bf326d2792313c569fd80 | 2026-11-29（用户授权 Claude 选定） |
| 场景流水·月球顾客走路 4 帧·宇航员上班族 | art/approved/scene-flow/moon_astro_office-sheet.png（1893×831） | e3b7e414195d1f0cd18b8120911755d3a12336056e093d0061df1a8a0839ff09 | 2026-11-29（用户授权 Claude 选定） |
| 场景流水·月球顾客走路 4 帧·绿色独眼外星人 | art/approved/scene-flow/moon_alien_green-sheet.png（2172×724） | d38c23d541986e9b301c474a81be0b5d7f8e76e3e0ebfe8a59a6d0a61d24eee6 | 2026-11-29（用户授权 Claude 选定） |
| 场景流水·月球顾客走路 4 帧·宇航员妈妈 | art/approved/scene-flow/moon_astro_mom-sheet.png（2172×724） | 808abd72772c465b1d2fa8a1439f80b066ec938a2481f9e7639a5086c2e46ff5 | 2026-11-29（用户授权 Claude 选定） |
| 场景流水·月球顾客走路 4 帧·青色外星人 | art/approved/scene-flow/moon_alien_teal-sheet.png（1920×819） | ec36cd0f3abb7bd95917fc0eb320939c72895064c20fc34e0da0e31c7814f366 | 2026-11-29（用户授权 Claude 选定） |
| 场景流水·月球顾客走路 4 帧·宇航员骑手 | art/approved/scene-flow/moon_astro_rider-sheet.png（2172×724） | 0f75aa0d3dbc4ac2e77640d8f8412bfa9867bbbf0954d3160378a6ef3cded16e | 2026-11-29（用户授权 Claude 选定） |
| 场景流水·月球顾客走路 4 帧·紫色果冻外星人 | art/approved/scene-flow/moon_alien_purple-sheet.png（2172×724） | b04955632c924b249e683d361a727a9e3dcb3d342154a2b1c7f5327542d751f1 | 2026-11-29（用户授权 Claude 选定） |
| 场景流水·月球顾客走路 4 帧·宇航员奶奶 | art/approved/scene-flow/moon_astro_granny-sheet.png（2172×724） | c0fa97390a826a991c8d41df5f009cc9a28098997fdf044f933843b7bfbfb298 | 2026-11-29（用户授权 Claude 选定） |
