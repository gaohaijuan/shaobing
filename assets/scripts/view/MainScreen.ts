import { EventTouch, Label, Mask, Node, Sprite, tween, UIOpacity, UITransform, Vec3 } from 'cc';
import { BUILDINGS, BuildingDef, BuildingId } from '../config/buildings';
import { HEAT, RANKS } from '../config/balance';
import { BACKGROUND, HEAT_TRACK_BANDS, MAIN_LAYOUT, MOCKUP, ROW_LAYOUT, TABS, TEXT_STYLE } from '../config/mainLayout';
import { NEWS_BY_RANK, NEWS_EVENTS, NEWS_ROTATE_SEC } from '../config/news';
import { BUILDING_ICON, LOCKED_ICON } from '../config/slices';
import { formatDuration, formatNumber } from '../core/format';
import { Game, GameEvent, GoldenOutcome, OfflineReport } from '../core/game';
import { currentGoal } from '../core/goal';
import { heatToTrack, resolveRect, ScreenMetrics } from '../core/layout';
import { affordableCount, buildingCost, heatZone, isBuildingVisible, rankIndex } from '../core/rules';
import { addLabel, addSprite, hex, makeNode, ONE, onTap, placeNode, Rect, resizeSprite, setSprite } from './ui';
import { Platform } from '../platform/Platform';

// Taps shorter than this are single taps; longer presses start "hold to bake".
const HOLD_AFTER_MS = 400;
const MAX_FLOATS = 12;
const TOAST_SEC = 4;
const MAX_QUEUED_TOASTS = 4;
const OFFLINE_REPORT_MIN_SEC = 60;
const FLOAT_W = 260;

interface Row {
    id: BuildingId | 'locked';
    node: Node;
    icon: Sprite;
    name: Label;
    count?: Label;
    price?: Label;
    button?: Sprite;
    buttonNode?: Node;
    affordable?: boolean;
}

export class MainScreen {
    private readonly root: Node;
    private readonly m: ScreenMetrics;

    private coinLabel!: Label;
    private rateLabel!: Label;
    private rankLabel!: Label;
    private newsLabel!: Label;
    private oven!: Node;
    private shaobing!: Node;
    private shaobingSprite!: Sprite;
    private heatPointer!: Node;
    private heatTrackRect!: Rect;
    private goalText!: Label;
    private goalProgressLabel!: Label;
    private goalFill!: Node;
    private listContent!: Node;
    private listHeight = 0;
    private rows: Row[] = [];
    private rowsKey = '';
    private golden!: Node;
    private sparks: Node[] = [];
    private floatLayer!: Node;
    private floats: Node[] = [];

    private pressAt: number | null = null;
    private holding = false;
    private dragStartY = 0;
    private dragStartOffset = 0;
    private listOffset = 0;
    private burntShown = false;
    private dragged = false;
    private newsIndex = 0;
    private newsTimer = 0;
    private toastTimer = 0;
    private toastQueue: string[] = [];
    private wasMorning = false;

    constructor(parent: Node, private readonly game: Game, metrics: ScreenMetrics) {
        this.m = metrics;
        this.root = makeNode('MainScreen', parent, { x: 0, y: 0, w: 720, h: metrics.visibleHeight });
        this.root.setPosition(0, 0);
        this.build();
        this.refresh(Platform.now());
        this.showNews(this.rotatingNews());
    }

    private at(r: (typeof MAIN_LAYOUT)['pillCoin']): Rect {
        return resolveRect(r, this.m);
    }

    // ---- Build ----

    private build(): void {
        const L = MAIN_LAYOUT;
        const bg = makeNode('Background', this.root, resolveRect({ x: 0, y: -BACKGROUND.mockupOffsetY, w: BACKGROUND.w, h: BACKGROUND.h, anchor: 'bottom' }, this.m));
        addSprite(bg, 'stage-stall/bg_street');

        addSprite(makeNode('StallCart', this.root, this.at(L.stallCart)), 'stage-stall/stall_cart');
        this.oven = makeNode('Oven', this.root, this.at(L.ovenSmall));
        addSprite(this.oven, 'stage-stall/oven_small');
        this.oven.active = this.game.state.run.buildings.oven > 0;

        // Steam rises from behind the shaobing, so it is added first.
        L.steams.forEach((r, i) => this.addSteam(this.at(r), i));
        this.shaobing = makeNode('Shaobing', this.root, this.at(L.shaobing));
        this.shaobingSprite = addSprite(this.shaobing, 'stage-stall/shaobing_main');
        this.sparks = [L.sparkLeft, L.sparkRight].map((r, i) => {
            const n = makeNode(`Spark${i}`, this.root, this.at(r));
            addSprite(n, 'fx/spark');
            n.addComponent(UIOpacity).opacity = 0;
            return n;
        });
        this.shaobing.on(Node.EventType.TOUCH_START, () => this.onPress());
        this.shaobing.on(Node.EventType.TOUCH_END, () => this.onRelease());
        this.shaobing.on(Node.EventType.TOUCH_CANCEL, () => this.onRelease());

        // HUD
        addSprite(makeNode('PillCoin', this.root, this.at(L.pillCoin)), 'ui/pill_coin');
        addSprite(makeNode('IconCoin', this.root, this.at(L.iconCoinHud)), 'ui/icon_coin');
        this.coinLabel = addLabel(makeNode('Coins', this.root, this.at(L.coinText)), '0', TEXT_STYLE.hud);
        addSprite(makeNode('PillRate', this.root, this.at(L.pillRate)), 'ui/pill_rate');
        this.rateLabel = addLabel(makeNode('Rate', this.root, this.at(L.rateText)), '', TEXT_STYLE.hud);
        addSprite(makeNode('BadgeRank', this.root, this.at(L.badgeRank)), 'ui/badge_rank');
        this.rankLabel = addLabel(makeNode('Rank', this.root, this.at(L.rankText)), '', TEXT_STYLE.rank);

        addSprite(makeNode('BarNews', this.root, this.at(L.barNews)), 'ui/bar_news');
        addSprite(makeNode('Megaphone', this.root, this.at(L.iconMegaphone)), 'ui/icon_megaphone');
        this.newsLabel = addLabel(makeNode('News', this.root, this.at(L.newsText)), '', TEXT_STYLE.news, 'left');

        // Heat
        addLabel(makeNode('HeatCaption', this.root, this.at(L.heatCaption)), '火候', TEXT_STYLE.heatCaption);
        this.heatTrackRect = this.at(L.heatTrack);
        addSprite(makeNode('HeatTrack', this.root, this.heatTrackRect), 'ui/heat_track');
        this.heatPointer = makeNode('HeatPointer', this.root, this.at(L.heatPointer));
        addSprite(this.heatPointer, 'ui/heat_pointer');

        // Goal card
        const goalCard = makeNode('GoalCard', this.root, this.at(L.cardGoal));
        addSprite(goalCard, 'ui/card_goal');
        onTap(goalCard, () => this.onGoalTap());
        addSprite(makeNode('IconTarget', this.root, this.at(L.iconTarget)), 'ui/icon_target');
        this.goalText = addLabel(makeNode('GoalText', this.root, this.at(L.goalText)), '', TEXT_STYLE.goal, 'left');
        const track = this.at(L.progressTrack);
        addSprite(makeNode('ProgressTrack', this.root, track), 'ui/progress_track');
        this.goalFill = makeNode('ProgressFill', this.root, this.at(L.progressFill));
        addSprite(this.goalFill, 'ui/progress_fill');
        this.goalProgressLabel = addLabel(makeNode('ProgressLabel', this.root, track), '', TEXT_STYLE.progress);

        // Facility list
        const listRect = this.at(L.list);
        this.listHeight = listRect.h;
        const viewport = makeNode('List', this.root, listRect);
        viewport.addComponent(Mask);
        this.listContent = makeNode('Content', viewport, { x: 0, y: 0, w: listRect.w, h: listRect.h });
        viewport.on(Node.EventType.TOUCH_START, (e: EventTouch) => {
            this.dragStartY = e.getUILocation().y;
            this.dragStartOffset = this.listOffset;
            this.dragged = false;
        });
        viewport.on(Node.EventType.TOUCH_MOVE, (e: EventTouch) => {
            const dy = e.getUILocation().y - this.dragStartY;
            if (Math.abs(dy) > 8) this.dragged = true;
            this.scrollListTo(this.dragStartOffset + dy);
        });

        // Tab bar
        const tabbar = this.at(L.tabbar);
        // The art already covers M1's home-indicator band; extend it further
        // when the device band is taller, so no sky shows under the bar.
        const extra = Math.max(0, this.m.safeBottom - (MOCKUP.height - MOCKUP.bottomBandTop)) + 20;
        addSprite(makeNode('TabBar', this.root, { ...tabbar, h: tabbar.h + extra }), 'ui/tabbar_bg');
        const tabIcons = ['ui/tab_facility', 'ui/tab_upgrade', 'ui/tab_collection', 'ui/tab_heritage'];
        L.tabs.forEach((t, i) => {
            const tab = makeNode(`Tab${i}`, this.root, this.at(t.button));
            addSprite(tab, i === 0 ? 'ui/tab_button_selected' : 'ui/tab_button');
            addSprite(makeNode(`TabIcon${i}`, this.root, this.at(t.icon)), tabIcons[i]);
            addLabel(makeNode(`TabText${i}`, this.root, this.at(t.text)), TABS[i], TEXT_STYLE.tab);
            if (i > 0) onTap(tab, () => this.toast(`${TABS[i]}即将开放`, 'now'));
        });

        // Golden shaobing (placeholder visual until its own art is approved).
        this.golden = makeNode('Golden', this.root, { x: 0, y: 0, w: 120, h: 60 });
        addSprite(this.golden, 'stage-stall/shaobing_main').color = hex('#FFD750');
        this.golden.active = false;
        onTap(this.golden, () => this.onGoldenTap());

        this.floatLayer = makeNode('Floats', this.root, { x: 0, y: 0, w: 720, h: this.m.visibleHeight });
    }

    private addSteam(r: Rect, i: number): void {
        const s = makeNode(`Steam${i}`, this.root, r);
        addSprite(s, 'fx/steam');
        const op = s.addComponent(UIOpacity);
        const base = s.position.clone();
        const loop = () => {
            s.setPosition(base);
            op.opacity = 0;
            tween(op).to(0.6, { opacity: 200 }).to(1.2, { opacity: 0 }).start();
            tween(s).by(1.8, { position: new Vec3(0, 70, 0) }).call(loop).start();
        };
        // Stagger the wisps so they do not pulse in unison.
        tween(s).delay(i * 0.6).call(loop).start();
    }

    // ---- Input ----

    private onPress(): void {
        const now = Platform.now();
        this.pressAt = now;
        this.doTap(now);
        tween(this.shaobing).to(0.05, { scale: new Vec3(0.94, 0.9, 1) }).to(0.08, { scale: ONE }).start();
    }

    private onRelease(): void {
        this.pressAt = null;
        this.holding = false;
    }

    private doTap(now: number): void {
        const r = this.game.tap(now);
        if (r.burnt) {
            this.toast(NEWS_EVENTS.burnt, 'now');
            return;
        }
        this.spawnFloat(`+${formatNumber(r.gain)}`, r.crit);
        if (r.crit) {
            Platform.vibrateShort();
            this.flashSparks();
        }
    }

    private onBuy(id: BuildingId): void {
        if (this.dragged) return;
        const firstOven = id === 'oven' && this.game.state.run.buildings.oven === 0;
        if (!this.game.buyBuilding(id, 1)) return;
        if (firstOven) {
            this.oven.active = true;
            this.oven.setScale(0.2, 0.2, 1);
            tween(this.oven).to(0.25, { scale: new Vec3(1.1, 1.1, 1) }).to(0.1, { scale: ONE }).start();
            this.toast(NEWS_EVENTS.firstOven, 'now');
        }
    }

    private onGoalTap(): void {
        const goal = currentGoal(this.game.state);
        if (goal?.kind === 'upgrade' && goal.ready && this.game.buyUpgrade(goal.upgrade.id)) {
            this.toast(`已购买「${goal.upgrade.name}」：${goal.upgrade.desc}`, 'now');
        }
    }

    private onGoldenTap(): void {
        const out = this.game.clickGolden(Platform.now());
        this.golden.active = false;
        if (out) this.toast(this.goldenText(out), 'now');
    }

    private goldenText(out: GoldenOutcome): string {
        if (out.kind === 'frenzy') return NEWS_EVENTS.frenzy;
        if (out.kind === 'livestream') return NEWS_EVENTS.livestream;
        return NEWS_EVENTS.bulkOrder(formatNumber(out.coins));
    }

    // ---- Per frame ----

    update(dt: number): void {
        const now = Platform.now();
        if (this.pressAt !== null && !this.holding && now - this.pressAt >= HOLD_AFTER_MS) this.holding = true;
        if (this.holding) this.game.hold(now, dt);
        this.game.tick(now);
        for (const e of this.game.drainEvents()) this.onEvent(e);

        if (this.toastTimer > 0) this.toastTimer -= dt;
        this.newsTimer += dt;
        if (this.toastTimer <= 0) {
            const next = this.toastQueue.shift();
            if (next !== undefined) this.showToast(next);
            else if (this.newsTimer >= NEWS_ROTATE_SEC) this.showNews(this.rotatingNews());
        }
        this.refresh(now);
    }

    showOfflineReport(r: OfflineReport): void {
        // A reload or a quick app switch is not "being away".
        if (r.seconds >= OFFLINE_REPORT_MIN_SEC && r.coins > 0) {
            this.toast(NEWS_EVENTS.offline(formatDuration(r.seconds), formatNumber(r.coins)), 'front');
        }
    }

    private onEvent(e: GameEvent): void {
        if (e.type === 'rankUp') this.toast(NEWS_EVENTS.rankUp(RANKS[e.rank].name));
        else if (e.type === 'newUnit') this.toast(NEWS_EVENTS.newUnit(e.unit));
        else if (e.type === 'tycoon') this.toast(NEWS_EVENTS.tycoon);
        else if (e.type === 'goldenSpawn') this.spawnGolden();
        else if (e.type === 'goldenMissed') this.golden.active = false;
    }

    private spawnGolden(): void {
        // Somewhere over the street, clear of the HUD and the big shaobing.
        const top = resolveRect(MAIN_LAYOUT.stallCart, this.m).y;
        const bottom = resolveRect(MAIN_LAYOUT.shaobing, this.m).y - 60;
        const x = 40 + Math.random() * (720 - 200);
        const y = top + Math.random() * Math.max(10, bottom - top);
        placeNode(this.golden, { x, y, w: 120, h: 60 });
        this.golden.active = true;
        this.golden.setScale(0, 0, 1);
        tween(this.golden).to(0.3, { scale: new Vec3(1.15, 1.15, 1) }).to(0.15, { scale: ONE }).start();
        this.toast(NEWS_EVENTS.goldenSpawn);
    }

    private refresh(now: number): void {
        const s = this.game.state;
        const rates = this.game.rates(now);
        this.coinLabel.string = formatNumber(s.run.coins);
        this.rateLabel.string = `每秒 ${formatNumber(rates.cps)}`;
        this.rankLabel.string = RANKS[rankIndex(s.perm.lifetimeEarned)].name;
        if (rates.morningRush && !this.wasMorning) this.toast(NEWS_EVENTS.morningRush);
        this.wasMorning = rates.morningRush;

        // Heat pointer and burnt look.
        const zone = heatZone(s);
        const frac = heatToTrack(this.game.heatAtTime(now) / HEAT.burnAt, zone.min / HEAT.burnAt, zone.max / HEAT.burnAt,
            HEAT_TRACK_BANDS.goldStart, HEAT_TRACK_BANDS.goldEnd);
        const p = this.heatPointer.getComponent(UITransform)!;
        placeNode(this.heatPointer, { x: this.heatTrackRect.x + frac * this.heatTrackRect.w - p.width / 2, y: resolveRect(MAIN_LAYOUT.heatPointer, this.m).y, w: p.width, h: p.height });
        const burnt = this.game.isBurnt(now);
        if (burnt !== this.burntShown) {
            this.burntShown = burnt;
            this.shaobingSprite.color = hex(burnt ? '#785A46' : '#FFFFFF');
        }

        this.refreshGoal();
        this.refreshRows();
    }

    private refreshGoal(): void {
        const goal = currentGoal(this.game.state);
        const track = resolveRect(MAIN_LAYOUT.progressTrack, this.m);
        if (!goal) {
            this.goalText.string = '生意越做越大，继续加油！';
            this.goalFill.active = false;
            this.goalProgressLabel.string = '';
            return;
        }
        this.goalText.string = goal.text;
        this.goalProgressLabel.string = goal.label;
        // The fill cannot be narrower than its rounded ends.
        const w = Math.round(track.w * goal.progress);
        this.goalFill.active = w >= track.h;
        if (this.goalFill.active) {
            resizeSprite(this.goalFill, w, track.h);
            placeNode(this.goalFill, { x: track.x, y: track.y, w, h: track.h });
        }
    }

    // Rows: every visible building in order, then one silhouette for the next.
    private visibleBuildings(): { shown: BuildingDef[]; locked: BuildingDef | null } {
        const s = this.game.state;
        const shown = BUILDINGS.filter(b => isBuildingVisible(s, b));
        const locked = BUILDINGS.find(b => !shown.includes(b) && !(b.afterTycoon && s.perm.tycoonAt === null)) ?? null;
        return { shown, locked };
    }

    private refreshRows(): void {
        const { shown, locked } = this.visibleBuildings();
        const key = shown.map(b => b.id).join(',') + '|' + (locked?.id ?? '');
        if (key !== this.rowsKey) this.rebuildRows(shown, locked, key);

        const s = this.game.state;
        for (const row of this.rows) {
            if (row.id === 'locked') continue;
            const cost = buildingCost(s, row.id, 1);
            row.count!.string = String(s.run.buildings[row.id]);
            row.price!.string = formatNumber(cost);
            const affordable = affordableCount(s, row.id, 1) > 0;
            if (affordable !== row.affordable) {
                row.affordable = affordable;
                setSprite(row.button!, affordable ? 'ui/button_buy' : 'ui/button_buy_disabled');
            }
        }
    }

    private rebuildRows(shown: BuildingDef[], locked: BuildingDef | null, key: string): void {
        const grew = this.rows.length > 0 && key.split('|')[0].length > this.rowsKey.split('|')[0].length;
        this.listContent.removeAllChildren();
        this.rows = [];
        this.rowsKey = key;
        const L = MAIN_LAYOUT;
        const count = shown.length + (locked ? 1 : 0);
        const contentH = Math.max(this.listHeight, count * (L.rowHeight + L.rowGap));
        const listW = this.listContent.getComponent(UITransform)!.width;
        placeNode(this.listContent, { x: 0, y: 0, w: listW, h: contentH });

        const rowRect = (i: number): Rect => ({ x: 0, y: i * (L.rowHeight + L.rowGap), w: listW, h: L.rowHeight });
        shown.forEach((b, i) => {
            const node = makeNode(`Row_${b.id}`, this.listContent, rowRect(i));
            addSprite(node, 'ui/card_row');
            const icon = addSprite(makeNode('Icon', node, ROW_LAYOUT.icon), BUILDING_ICON[b.id] ?? LOCKED_ICON);
            const name = addLabel(makeNode('Name', node, ROW_LAYOUT.name), b.name, TEXT_STYLE.rowName);
            addSprite(makeNode('Div1', node, ROW_LAYOUT.divider1), 'ui/divider');
            const countL = addLabel(makeNode('Count', node, ROW_LAYOUT.count), '0', TEXT_STYLE.rowValue);
            addSprite(makeNode('Div2', node, ROW_LAYOUT.divider2), 'ui/divider');
            addSprite(makeNode('Coin', node, ROW_LAYOUT.coin), 'ui/icon_coin');
            const price = addLabel(makeNode('Price', node, ROW_LAYOUT.price), '', TEXT_STYLE.rowValue, 'left');
            const buttonNode = makeNode('Buy', node, ROW_LAYOUT.button);
            const button = addSprite(buttonNode, 'ui/button_buy');
            addLabel(makeNode('Text', buttonNode, { x: 0, y: 0, w: ROW_LAYOUT.button.w, h: ROW_LAYOUT.button.h }), '购买', TEXT_STYLE.button);
            onTap(buttonNode, () => this.onBuy(b.id));
            this.rows.push({ id: b.id, node, icon, name, count: countL, price, button, buttonNode });
        });
        if (locked) {
            const node = makeNode('Row_locked', this.listContent, rowRect(shown.length));
            addSprite(node, 'ui/card_row_locked');
            const icon = addSprite(makeNode('Icon', node, ROW_LAYOUT.lockedIcon), LOCKED_ICON);
            const name = addLabel(makeNode('Name', node, ROW_LAYOUT.name), '？？？', TEXT_STYLE.rowName);
            addSprite(makeNode('Div1', node, ROW_LAYOUT.divider1), 'ui/divider');
            const prev = BUILDINGS[BUILDINGS.indexOf(locked) - 1];
            addLabel(makeNode('Hint', node, ROW_LAYOUT.lockedHint), prev ? `买下第一台${prev.name}后解锁` : '即将解锁', TEXT_STYLE.rowLocked, 'left');
            this.rows.push({ id: 'locked', node, icon, name });
        }
        // Newly revealed buildings appear at the bottom: scroll there.
        this.scrollListTo(grew ? Number.POSITIVE_INFINITY : this.listOffset);
    }

    // Content is top-aligned at offset 0; positive offsets reveal lower rows.
    private scrollListTo(offset: number): void {
        const contentH = this.listContent.getComponent(UITransform)!.height;
        const maxOffset = Math.max(0, contentH - this.listHeight);
        this.listOffset = Math.min(maxOffset, Math.max(0, offset));
        this.listContent.setPosition(0, (this.listHeight - contentH) / 2 + this.listOffset);
    }

    // ---- News, toasts, floats ----

    private rotatingNews(): string {
        const rank = rankIndex(this.game.state.perm.lifetimeEarned);
        const pool: string[] = [];
        for (let r = 0; r <= rank; r++) pool.push(...NEWS_BY_RANK[r]);
        // Prefer the current rank's lines; older ones are filler.
        const current = NEWS_BY_RANK[rank];
        const line = this.newsIndex % 3 === 2 ? pool[this.newsIndex % pool.length] : current[this.newsIndex % current.length];
        this.newsIndex++;
        return line;
    }

    private showNews(text: string): void {
        this.newsLabel.string = text;
        this.newsTimer = 0;
    }

    // 'now' answers the player's own action and replaces whatever is showing;
    // 'front' jumps the queue; 'queue' waits so announcements never hide each other.
    toast(text: string, mode: 'now' | 'front' | 'queue' = 'queue'): void {
        if (mode === 'now') {
            this.showToast(text);
            return;
        }
        if (mode === 'front') this.toastQueue.unshift(text);
        else this.toastQueue.push(text);
        if (this.toastQueue.length > MAX_QUEUED_TOASTS) this.toastQueue.length = MAX_QUEUED_TOASTS;
    }

    private showToast(text: string): void {
        this.showNews(text);
        this.toastTimer = TOAST_SEC;
    }

    private flashSparks(): void {
        for (const n of this.sparks) {
            const op = n.getComponent(UIOpacity)!;
            tween(op).stop();
            op.opacity = 255;
            tween(op).delay(0.15).to(0.3, { opacity: 0 }).start();
        }
    }

    private spawnFloat(text: string, crit: boolean): void {
        const origin = resolveRect(MAIN_LAYOUT.gainText, this.m);
        // Near M1's "+10" spot, jittered so rapid taps do not stack. The label
        // node is FLOAT_W wide and shrinks long text, so keeping x within
        // [720 - FLOAT_W - 140, 720 - FLOAT_W] keeps it fully on screen.
        const x = 720 - FLOAT_W - Math.random() * 140;
        const y = origin.y + (Math.random() - 0.5) * 50;
        let n = this.floats.length >= MAX_FLOATS ? this.floats.shift()! : null;
        if (n) {
            n.destroy();
        }
        n = makeNode('Float', this.floatLayer, { x, y, w: FLOAT_W, h: 90 });
        addLabel(n, text, crit ? TEXT_STYLE.floatCrit : TEXT_STYLE.float);
        const op = n.addComponent(UIOpacity);
        this.floats.push(n);
        const node = n;
        tween(node).by(0.7, { position: new Vec3(0, 110, 0) }).start();
        tween(op).delay(0.35).to(0.35, { opacity: 0 }).call(() => {
            const i = this.floats.indexOf(node);
            if (i >= 0) this.floats.splice(i, 1);
            node.destroy();
        }).start();
    }
}
