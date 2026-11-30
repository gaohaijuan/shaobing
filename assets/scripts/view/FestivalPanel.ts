import { Label, Mask, Node, Sprite } from 'cc';
import { SPEND_CONFIRM_TEXT } from '../config/news';
import { ConfirmSpend } from './confirm';
import { FeedbackId } from '../config/audio';
import { FESTIVAL, FESTIVAL_BUNDLE, FESTIVAL_FRAMES, FESTIVAL_PAGE, FESTIVAL_STAGES, FESTIVAL_STYLE, FESTIVAL_TEXT } from '../config/festival';
import { LocalRect } from '../config/mainLayout';
import { cityDef } from '../config/world';
import { formatCountdown, formatNumber } from '../core/format';
import { festivalDaysLeft, festivalDef, festivalRate, stallCost } from '../core/festival';
import { Game } from '../core/game';
import { ScreenMetrics } from '../core/layout';
import { Platform } from '../platform/Platform';
import { addDim, addKitFrame, addSheet, rel } from './Dialog';
import { kitFrameRects } from '../core/kitFrame';
import { KIT_FRAME } from '../config/popupPages';
import { closePanel, isClosing, overlayIn } from './anim';
import { addLabel, addSprite, fitRect, hex, loadBundleFrames, makeNode, onTap, placeNode, setSprite } from './ui';

export interface FestivalHost {
    toast(text: string, mode?: 'now' | 'front' | 'queue'): void;
    // Asks before gems or medals are spent (view/confirm).
    confirm: ConfirmSpend;
    feedback(id: FeedbackId): void;
    save(): void;
}

interface StallRow {
    art: Sprite;
    name: Label;
    level: Label;
    income: Label;
    button: Sprite;
    text: Label;
    cost: Label;
}

// Ms until the festival that is on now ends (local midnight after Sunday).
export function festivalEndsIn(game: Game, now: number): number {
    const left = festivalDaysLeft(game.localDay(now));
    const d = new Date(now);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + left).getTime() - now;
}

// The weekend food festival (approved W1): city banner and time left,
// festival coins and an hour's skip for gems, the four stalls with their
// upgrades, and the five stage chests on a track. Built on first open.
export class FestivalPanel {
    private readonly root: Node;
    private built = false;
    private loading: Promise<boolean> | null = null;
    private box: LocalRect = { x: 0, y: 0, w: 720, h: 0 };
    private banner!: Sprite;
    private title!: Label;
    private countdown!: Label;
    private balance!: Label;
    private income!: Label;
    private warp!: Sprite;
    private rows: StallRow[] = [];
    private fillMask!: Node;
    private chests: Sprite[] = [];

    constructor(parent: Node, private readonly game: Game, private readonly m: ScreenMetrics, private readonly host: FestivalHost) {
        this.root = makeNode('Festival', parent, { x: 0, y: 0, w: 720, h: m.visibleHeight });
        this.root.active = false;
    }

    get isOpen(): boolean {
        return this.root.active && !isClosing(this.root);
    }

    open(popups: Promise<boolean>): void {
        this.loading ??= Promise.all([popups, loadBundleFrames(FESTIVAL_BUNDLE, FESTIVAL_FRAMES)]).then(([ok, missing]) => {
            if (missing.length > 0) console.warn(`MISSING_FRAMES ${missing.join(',')}`);
            return ok && missing.length === 0;
        });
        void this.loading.then(ok => {
            if (!ok) {
                this.loading = null;
                return;
            }
            if (!this.game.festivalState(Platform.now())) return;
            if (!this.built) {
                this.build();
                this.built = true;
            }
            this.root.active = true;
            overlayIn(this.root, 'panel');
            this.host.feedback('dialog');
            this.refresh();
        });
    }

    close(): void {
        closePanel(this.root);
    }

    // Each frame while open: coins, prices and the time left. Closes when the
    // festival ends.
    update(): void {
        if (!this.root.active) return;
        if (!this.game.festivalState(Platform.now())) {
            this.close();
            return;
        }
        this.refresh();
    }

    private build(): void {
        const P = FESTIVAL_PAGE;
        const S = FESTIVAL_STYLE;
        const T = FESTIVAL_TEXT;
        addDim(this.root, { x: 0, y: 0, w: 720, h: this.m.visibleHeight });
        // Kit frame (公共组件批次 2): the rail ends where the banner starts.
        const kit = kitFrameRects(P.panel, { top: P.banner.y - KIT_FRAME.railH });
        const top = Math.min(P.plate.y, kit.frame.y);
        this.box = { x: 0, y: top, w: 720, h: P.panel.y + P.panel.h - top };
        const usable = this.m.visibleHeight - this.m.safeTop - this.m.safeBottom;
        const scale = Math.min(1, usable / this.box.h);
        const sheet = addSheet(this.root, 'Sheet', this.box, 360, this.m.safeTop + usable / 2, scale);
        const at = (r: LocalRect) => rel(r, this.box);
        const sprite = (name: string, r: LocalRect, path: string, sliced = false, parent: Node = sheet) => {
            const s = addSprite(makeNode(name, parent, at(r)), path);
            if (sliced) s.type = Sprite.Type.SLICED;
            return s;
        };
        const label = (name: string, r: LocalRect, style: (typeof S)[keyof typeof S], align: 'left' | 'center' = 'center') =>
            addLabel(makeNode(name, sheet, at(r)), '', style, align);
        const def = festivalDef(this.game.state.perm.festival.id);

        const framed = addKitFrame(sheet, at, kit, '', true);
        this.title = framed.title;
        const close = framed.close;
        this.banner = sprite('Banner', P.banner, `${FESTIVAL_BUNDLE}/${def.banner}`);
        sprite('Content', P.content, 'popups/card_collection', true);
        onTap(close, () => {
            this.host.feedback('button');
            this.close();
        });
        sprite('CountdownPlate', P.countdownPlate, 'popups/button_restore', true);
        sprite('Alarm', P.alarm, `${FESTIVAL_BUNDLE}/clock_festival`);
        this.countdown = label('Countdown', P.countdown, S.countdown);

        sprite('CoinCard', P.coinCard, `${FESTIVAL_BUNDLE}/row_stall`, true);
        sprite('CurrencyIcon', P.currencyIcon, `${FESTIVAL_BUNDLE}/coin_festival`);
        label('CurrencyName', P.currencyName, S.currencyName, 'left').string = T.coins;
        this.balance = label('Balance', P.balance, S.balance, 'left');
        sprite('IncomeDivider', P.incomeDivider, 'popups/setting_divider');
        this.income = label('Income', P.income, S.income);
        this.warp = sprite('Warp', P.warp, 'popups/button_confirm', true);
        label('WarpText', P.warpText, S.warp).string = T.warp;
        sprite('WarpGem', P.warpGem, 'popups/icon_gem');
        label('WarpCost', P.warpCost, S.warp).string = String(FESTIVAL.warp.gems);
        onTap(this.warp.node.parent!, () => {
            this.host.feedback('button');
            this.onWarp();
        });

        def.stalls.forEach((stall, i) => {
            const y = P.rows[i];
            const r = (x: LocalRect) => ({ ...x, y: y + x.y });
            const row = makeNode(`Stall_${stall.id}`, sheet, at({ x: P.row.x, y, w: P.row.w, h: P.row.h }));
            addSprite(row, `${FESTIVAL_BUNDLE}/row_stall`).type = Sprite.Type.SLICED;
            const artPath = `${FESTIVAL_BUNDLE}/stall_${stall.id}`;
            const art = sprite('Art', fitRect(artPath, r(P.art)), artPath);
            sprite('Divider', r(P.divider), 'popups/setting_divider');
            const name = label('Name', r(P.name), S.name, 'left');
            sprite('LevelBadge', r(P.levelBadge), 'popups/button_restore', true);
            const level = label('Level', r(P.level), S.level);
            const income = label('Income', r(P.income2), S.rowIncome, 'left');
            const button = sprite('Upgrade', r(P.button), `${FESTIVAL_BUNDLE}/button_stall`, true);
            const text = label('UpgradeText', r(P.buttonText), S.button);
            sprite('Coin', r(P.coin), `${FESTIVAL_BUNDLE}/coin_festival`);
            const cost = label('Cost', r(P.cost), S.cost, 'left');
            onTap(button.node.parent!, () => {
                this.host.feedback('button');
                this.onUpgrade(i);
            });
            this.rows.push({ art, name, level, income, button, text, cost });
        });

        sprite('Milestones', P.milestones, `${FESTIVAL_BUNDLE}/row_stall`, true);
        sprite('Track', P.track, `${FESTIVAL_BUNDLE}/bar_stage_track`, true);
        // The fill art is not sliced: a mask shows as much of it as is earned.
        this.fillMask = makeNode('FillMask', sheet, at(P.fill));
        this.fillMask.addComponent(Mask);
        addSprite(makeNode('Fill', this.fillMask, { x: 0, y: 0, w: P.fill.w, h: P.fill.h }), `${FESTIVAL_BUNDLE}/bar_stage_fill`);
        FESTIVAL_STAGES.forEach((stage, i) => {
            const chest = sprite(`Chest${i + 1}`, { x: P.chests[i], ...P.chest }, `${FESTIVAL_BUNDLE}/${stage.icon}`);
            onTap(chest.node.parent!, () => this.host.toast(T.stageAt(i + 1, formatNumber(stage.at)), 'now'));
            this.chests.push(chest);
            sprite(`Node${i + 1}`, { x: P.nodes[i] - P.node.w / 2, ...P.node }, `${FESTIVAL_BUNDLE}/node_milestone`);
        });
    }

    private refresh(): void {
        const P = FESTIVAL_PAGE;
        const T = FESTIVAL_TEXT;
        const now = Platform.now();
        const f = this.game.festivalState(now);
        if (!f) return;
        const def = festivalDef(f.id);
        setSprite(this.banner, `${FESTIVAL_BUNDLE}/${def.banner}`);
        this.title.string = T.title(cityDef(def.city)?.name ?? '');
        this.countdown.string = formatCountdown(festivalEndsIn(this.game, now) / 1000);
        this.balance.string = formatNumber(Math.floor(f.coins));
        this.income.string = T.perSec(formatNumber(festivalRate(this.game.state)));
        const W = FESTIVAL.warp;
        this.warp.color = hex(f.warps < W.perFestival && this.game.state.perm.gems >= W.gems ? '#FFFFFF' : P.disabledTint);

        def.stalls.forEach((stall, i) => {
            const row = this.rows[i];
            const level = f.levels[i] ?? 0;
            const cost = stallCost(this.game.state, i);
            row.name.string = stall.name;
            row.level.string = T.level(level);
            row.income.string = T.perSec(formatNumber(stall.rate * level));
            row.text.string = level > 0 ? T.upgrade : T.open;
            row.cost.string = formatNumber(cost);
            row.button.color = hex(f.coins >= cost ? '#FFFFFF' : P.disabledTint);
            row.art.color = hex(level > 0 ? '#FFFFFF' : P.disabledTint);
        });

        // The fill runs node to node, a stage's share each.
        const nodes = P.nodes;
        let x = nodes[0];
        if (f.stages >= nodes.length) x = P.fill.x + P.fill.w;
        else {
            const from = f.stages > 0 ? FESTIVAL_STAGES[f.stages - 1].at : 0;
            const to = FESTIVAL_STAGES[f.stages].at;
            const share = Math.min(1, Math.max(0, (f.earned - from) / (to - from)));
            const x0 = f.stages > 0 ? nodes[f.stages - 1] : P.fill.x;
            x = x0 + (nodes[f.stages] - x0) * share;
        }
        const w = Math.max(0, x - P.fill.x);
        this.fillMask.active = w > 1;
        const m = rel({ ...P.fill, w }, this.box);
        placeNode(this.fillMask, m);
        const fill = this.fillMask.getChildByName('Fill')!;
        placeNode(fill, { x: 0, y: 0, w: P.fill.w, h: P.fill.h });
        this.chests.forEach((c, i) => setSprite(c, `${FESTIVAL_BUNDLE}/${i < f.stages ? 'chest_open' : FESTIVAL_STAGES[i].icon}`));
    }

    private onUpgrade(index: number): void {
        if (!this.game.upgradeStall(Platform.now(), index)) {
            this.host.toast(FESTIVAL_TEXT.noCoins, 'now');
            return;
        }
        this.host.feedback('buy');
        this.host.save();
        this.refresh();
    }

    private onWarp(): void {
        const T = FESTIVAL_TEXT;
        const W = FESTIVAL.warp;
        const f = this.game.festivalState(Platform.now());
        if (!f) return;
        if (f.warps >= W.perFestival) {
            this.host.toast(T.noWarps, 'now');
            return;
        }
        if (this.game.state.perm.gems < W.gems) {
            this.host.toast(T.noGems(W.gems), 'now');
            return;
        }
        this.host.confirm({ gems: W.gems, what: SPEND_CONFIRM_TEXT.what.festivalWarp }, () => {
            const coins = this.game.buyFestivalWarp(Platform.now());
            if (coins <= 0) return;
            this.host.feedback('buy');
            this.host.toast(`${T.warped(formatNumber(coins))} ${T.warpsLeft(W.perFestival - f.warps)}`, 'now');
            this.host.save();
            this.refresh();
        });
    }
}
