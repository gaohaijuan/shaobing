// 全解锁测试包专用（制作人 2026-11-30：“打个全部功能解锁的包，我需要测试其他页面功能和 UI”）。
// 本文件不在 assets/ 里：只有 tools/unlock/build_unlock.ps1 打包时把它拷进导出副本的
// assets/scripts/view/，Cocos 加载全部脚本时它把钩子挂到 globalThis.__pizzaDebug，Boot 看到才调用。
// 正式包和 QA 包的源码里没有它（tools/test/release.test.ts 守住）。
import { _decorator, Component, director, Node, UITransform } from 'cc';
import { LOCALE, LOCALE_KEY } from '../config/locale';
import { RANKS } from '../config/balance';
import { ITEMS } from '../config/items';
import { SKILLS } from '../config/craft';
import { SHAOBING_KINDS } from '../config/collection';
import { STAGES } from '../config/scene';
import { Game } from '../core/game';
import { prestigeOwed } from '../core/rules';
import { sceneStage } from '../core/scene';
import { migrateUnlocks } from '../core/featureQueue';
import { SAVE_KEYS, serialize } from '../core/save';
import type { GameState } from '../core/state';
import { Platform } from '../platform/Platform';
import { addDim } from './Dialog';
import { addLabel, makeNode, onTap, TextStyle } from './ui';

const { ccclass } = _decorator;
const SEEDED_KEY = 'pizza.unlock.seeded';
const DAY = 86_400_000;
const BTN: TextStyle = { size: 30, color: '#FFFFFF', bold: true, outline: '#1B5E20', outlineWidth: 3 };
const HEAD: TextStyle = { size: 26, color: '#FFE082', bold: true, outline: '#000000', outlineWidth: 2 };

interface Ctx { root: Node; game: Game; save: () => void; open: (id: string) => boolean }

// 一个“什么都开着”的存档：重启 3 次（食材、节庆、季票开）、到过世界首富（王朝开）、
// 终身收入到最高称号（世界地图开）、全部设备和员工 50 级（科技开、最后一个店面）、钻石金币给足。
function unlockedState(now: number): GameState {
    const s = new Game({ now }).state;
    const top = RANKS[RANKS.length - 1].at;
    s.perm.lifetimeEarned = Math.max(top * 3, 1e6);
    s.perm.tycoonAt = now - DAY;
    s.perm.prestigeCount = 3;
    // 新手引导已完成（狗腿子 2026-12-01）：引导步骤只看有没有点过和买过，
    // 重启次数为 0 的档（比如面板里改回第一局）也不再出手指和“点大披萨”。
    s.perm.lifetimeClicks = Math.max(s.perm.lifetimeClicks, 5000);
    s.perm.prestigePoints = 300;
    s.perm.prestigeClaimed = Math.max(0, prestigeOwed(s.perm.lifetimeEarned) - 100);
    s.perm.collection = SHAOBING_KINDS.map(k => k.id);
    s.perm.gems = 99_999;
    s.run.coins = 1e18;
    s.run.earned = 1e18;
    s.run.tapLevel = 100;
    for (const d of ITEMS) s.run.levels[d.id] = 50;
    for (const d of SKILLS) s.run.skills[d.id] = Math.min(10, d.maxLevel);
    // 解锁队列（core/featureQueue）：全部算已开放、已看过，不再一项一项等。
    s.perm.unlocks = migrateUnlocks(s);
    return s;
}

function writeAndReload(ctx: Ctx, next?: GameState): void {
    // 原地替换再存：网页刷新前的“切到后台自动存档”存的也是新状态，不会把旧档写回去。
    if (next) Object.assign(ctx.game.state, next);
    ctx.save();
    Platform.reload();
}

function stageIndex(s: GameState): number {
    return STAGES.indexOf(sceneStage(s));
}

// 只留到第 k 个店面：它的设备至少 1 级，后面店面的设备清零。
function goStage(s: GameState, k: number): void {
    STAGES.forEach((st, j) => {
        if (!st.fromTool) return;
        if (j <= k) s.run.levels[st.fromTool] = Math.max(1, s.run.levels[st.fromTool]);
        else s.run.levels[st.fromTool] = 0;
    });
}

function rankIndexOf(s: GameState): number {
    let r = 0;
    RANKS.forEach((x, i) => { if (s.perm.lifetimeEarned >= x.at) r = i; });
    return r;
}

function goRank(s: GameState, i: number, now: number): void {
    s.perm.lifetimeEarned = Math.max(RANKS[i].at, i === 0 ? 0 : 1);
    s.perm.tycoonAt = i === RANKS.length - 1 ? now - DAY : null;
}

@ccclass('UnlockDebugTop')
class KeepOnTop extends Component {
    // 主界面换屏重建时节点会加到后面：每帧把调试按钮提到最上层。
    update() {
        const p = this.node.parent;
        if (p && this.node.getSiblingIndex() !== p.children.length - 1) this.node.setSiblingIndex(p.children.length - 1);
    }
}

function openPanel(ctx: Ctx, host: Node): void {
    const size = host.getComponent(UITransform)!;
    const W = size.width, H = size.height;
    const panel = makeNode('UnlockPanel', host, { x: 0, y: 0, w: W, h: H });
    addDim(panel, { x: 0, y: 0, w: W, h: H });
    const s = ctx.game.state;
    const now = Platform.now();
    const si = stageIndex(s), ri = rankIndexOf(s);
    const rows: [string, (() => void) | null][] = [
        [`调试面板（全解锁测试包）`, null],
        [`店面：${si + 1}/${STAGES.length} ${STAGES[si].id}`, null],
        ['◀ 上一个店面', () => { goStage(s, Math.max(0, si - 1)); writeAndReload(ctx); }],
        ['下一个店面 ▶', () => { goStage(s, Math.min(STAGES.length - 1, si + 1)); writeAndReload(ctx); }],
        [`称号：${ri + 1}/${RANKS.length} ${RANKS[ri].name}`, null],
        ['◀ 降一级称号', () => { goRank(s, Math.max(0, ri - 1), now); writeAndReload(ctx); }],
        ['升一级称号 ▶', () => { goRank(s, Math.min(RANKS.length - 1, ri + 1), now); writeAndReload(ctx); }],
        ['设备和员工全部 +25 级', () => { for (const d of ITEMS) s.run.levels[d.id] += 25; writeAndReload(ctx); }],
        ['金币 ×1000（至少 1e18）', () => { s.run.coins = Math.max(1e18, s.run.coins * 1000); ctx.save(); panel.destroy(); }],
        ['钻石 +10000', () => { s.perm.gems += 10_000; ctx.save(); panel.destroy(); }],
        ['恢复全解锁存档', () => writeAndReload(ctx, unlockedState(now))],
        // 已开放的功能都改回“没看过”：底部按钮重新出引导手指，进页面再弹一次说明。
        ['新功能引导重看', () => { s.perm.unlocks.seen = []; writeAndReload(ctx); }],
        ['重置存档（全新开始，含新手引导）', () => writeAndReload(ctx, new Game({ now }).state)],
        [LOCALE === 'zh' ? '切换到 English' : '切换到中文', () => { Platform.save(LOCALE_KEY, LOCALE === 'zh' ? 'en' : 'zh'); writeAndReload(ctx); }],
        ['关闭', () => panel.destroy()],
    ];
    const rowH = 64, top = Math.max(80, (H - rows.length * rowH) / 2);
    rows.forEach(([text, act], i) => {
        const n = makeNode(`row${i}`, panel, { x: 40, y: top + i * rowH, w: W - 80, h: rowH });
        addLabel(n, text, act ? BTN : HEAD);
        if (act) onTap(n, act);
    });
}

// 远程测试接口（工作室基准 01 第 5.2 节，2026-12-02）：只在全解锁包里、网址带 ?debug=1 时挂到
// window.__game，252 上用 Playwright connectOverCDP 调，不靠一下一下点按钮。
// 例：__game.openPage('legacy')、__game.stage(3)、__game.timeScale(4)、__game.skip(3600)、__game.grant({ gems: 500 })。
const PAGES = ['stall', 'lab', 'pantry', 'world', 'legacy', 'pass', 'festival', 'dynasty', 'collection', 'achievements', 'settings'];
let clockShift = 0;
let speed = 1;

function debugOn(): boolean {
    return typeof location !== 'undefined' && new URLSearchParams(location.search).get('debug') === '1';
}

function installApi(ctx: Ctx): void {
    // 计时（研究、分店、每日箱子、订单换天）都读 Platform.now：skip 把它往后拨。
    const realNow = Platform.now.bind(Platform);
    Platform.now = () => realNow() + clockShift;
    // 动画和逐帧产出都走 director 的 dt：timeScale 按倍率放大。
    const tick = director.tick.bind(director);
    director.tick = (dt: number) => tick(dt * speed);
    const s = () => ctx.game.state;
    const api = {
        pages: () => PAGES.slice(),
        // 打开任意页面：底部菜单页（stall/lab/pantry/world/legacy）或弹窗页。
        openPage: (id: string) => ctx.open(id),
        stages: () => STAGES.map(st => st.id),
        // 跳到第 k 个店面（0 起），存档后刷新。
        stage: (k: number) => { goStage(s(), Math.max(0, Math.min(STAGES.length - 1, k))); writeAndReload(ctx); },
        // 跳到第 i 个称号（0 起），存档后刷新。
        rank: (i: number) => { goRank(s(), Math.max(0, Math.min(RANKS.length - 1, i)), Platform.now()); writeAndReload(ctx); },
        // 动画与逐帧产出的时间倍率（1 = 正常）。
        timeScale: (k: number) => { speed = Math.max(0.1, Math.min(20, k)); return speed; },
        // 现实计时往后拨 sec 秒（研究、分店、每日箱子到点）。
        skip: (sec: number) => { clockShift += Math.max(0, sec) * 1000; return clockShift / 1000; },
        // 直接发奖励。
        grant: (r: { coins?: number; gems?: number; points?: number; shards?: Record<string, number> }) => {
            const st = s();
            if (r.coins) { st.run.coins += r.coins; st.run.earned += r.coins; }
            if (r.gems) st.perm.gems += r.gems;
            if (r.points) st.perm.prestigePoints += r.points;
            for (const [id, n] of Object.entries(r.shards ?? {})) st.perm.pantry.shards[id] = (st.perm.pantry.shards[id] ?? 0) + n;
            ctx.save();
        },
        // 读当前进度（测试断言用）。
        state: () => ({ stage: sceneStage(s()).id, rank: rankIndexOf(s()), coins: s().run.coins, gems: s().perm.gems, points: s().perm.prestigePoints, speed, skippedSec: clockShift / 1000 }),
        // 把最后一家已开的分店改成在建，再用金币加速到上限（WORLD.coinSpeed.maxShare），看“金币已加速到顶”的样子。
        capBuild: () => {
            const st = s();
            const now = Platform.now();
            const city = Object.keys(st.perm.world.built).pop();
            if (!city) return false;
            delete st.perm.world.built[city];
            const coins = st.run.coins;
            st.run.coins = 1e300;
            const ok = ctx.game.startBuild(now, city);
            if (ok) ctx.game.speedUpBuildCoinsBatch(now);
            st.run.coins = coins;
            ctx.save();
            if (!ok) return false;
            return st.perm.world.building !== null && ctx.game.coinSpeedOffer(now) === null;
        },
        unlockAll: () => writeAndReload(ctx, unlockedState(Platform.now())),
        reset: () => writeAndReload(ctx, new Game({ now: Platform.now() }).state),
    };
    (globalThis as unknown as { __game?: typeof api }).__game = api;
}

const hook = {
    // 第一次启动（或没有标记时）先写全解锁存档，Boot 随后照常读档。
    seed(now: number): void {
        if (Platform.load(SEEDED_KEY)) return;
        Platform.save(SAVE_KEYS.save, serialize(unlockedState(now)));
        Platform.save(SEEDED_KEY, '1');
    },
    attach(ctx: Ctx): void {
        if (debugOn()) installApi(ctx);
        // Boot 节点没有尺寸：和 MainScreen 一样建一层 720 × 可见高度的根，按钮和面板都放在里面。
        const H = Platform.safeInsets().visibleHeight;
        const layer = makeNode('UnlockDebugLayer', ctx.root, { x: 0, y: 0, w: 720, h: H });
        layer.setPosition(0, 0);
        layer.addComponent(KeepOnTop);
        const btn = makeNode('UnlockDebugButton', layer, { x: 8, y: Math.round(H * 0.42), w: 96, h: 56 });
        addLabel(btn, '调试', { size: 30, color: '#FFFFFF', bold: true, outline: '#C62828', outlineWidth: 4 });
        onTap(btn, () => openPanel(ctx, layer));
    },
};
(globalThis as unknown as { __pizzaDebug?: typeof hook }).__pizzaDebug = hook;
