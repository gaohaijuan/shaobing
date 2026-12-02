import { EventTouch, Label, Node, Sprite } from 'cc';
import { SPEND_CONFIRM_TEXT } from '../config/news';
import { ConfirmSpend } from './confirm';
import { FeedbackId } from '../config/audio';
import { LocalRect } from '../config/mainLayout';
import { ingredientDef, PANTRY_BUNDLE, PANTRY_FRAMES } from '../config/pantry';
import { LOOKS, PASS, PASS_BUNDLE, PASS_FRAMES, PASS_PAGE, PASS_STYLE, PASS_TEXT, PassReward } from '../config/pass';
import { IAP, PRODUCTS } from '../config/shop';
import { formatNumber } from '../core/format';
import { Game, PassGrant } from '../core/game';
import { ScreenMetrics } from '../core/layout';
import { canClaimPass, passClaimed, passLevel, passReward, PassTrack, seasonDaysLeft, seasonDef } from '../core/pass';
import { EVENT } from '../config/analytics';
import { Platform } from '../platform/Platform';
import { addDim, addKitFrame, addSheet, rel } from './Dialog';
import { kitFrameRects } from '../core/kitFrame';
import { closePanel, isClosing, overlayIn } from './anim';
import { addLabel, addSprite, fitRect, hex, loadBundleFrames, makeNode, onTap, placeNode, resizeSprite, setSprite } from './ui';

export interface PassHost {
    toast(text: string, mode?: 'now' | 'front' | 'queue'): void;
    // Asks before gems or medals are spent (view/confirm).
    confirm: ConfirmSpend;
    feedback(id: FeedbackId): void;
    save(): void;
}

const PAGES = Math.ceil(PASS.levels / PASS_PAGE.perPage);

// The season pass (approved P5): season banner and days left, level and XP,
// the free and premium rewards five levels a page (swipe or the arrows), and
// the premium button. Built on first open, once its bundles are in.
export class PassPanel {
    private readonly root: Node;
    private built = false;
    private loading: Promise<boolean> | null = null;
    private box: LocalRect = { x: 0, y: 0, w: 720, h: 0 };
    private scale = 1;
    private cols!: Node;
    private banner!: Sprite;
    private seasonName!: Label;
    private days!: Label;
    private level!: Label;
    private xp!: Label;
    private fill!: Node;
    private dots: Sprite[] = [];
    private left!: Node;
    private right!: Node;
    private button!: Sprite;
    private price!: Label;
    private alternate!: Node;
    private page = 0;
    private key = '';
    private dragStartX = 0;
    private dragged = false;

    constructor(parent: Node, private readonly game: Game, private readonly m: ScreenMetrics, private readonly host: PassHost) {
        this.root = makeNode('Pass', parent, { x: 0, y: 0, w: 720, h: m.visibleHeight });
        this.root.active = false;
    }

    get isOpen(): boolean {
        return this.root.active && !isClosing(this.root);
    }

    open(popups: Promise<boolean>): void {
        this.loading ??= Promise.all([popups, loadBundleFrames(PASS_BUNDLE, PASS_FRAMES), loadBundleFrames(PANTRY_BUNDLE, PANTRY_FRAMES)]).then(([ok, a, b]) => {
            const missing = [...a, ...b];
            if (missing.length > 0) console.warn(`MISSING_FRAMES ${missing.join(',')}`);
            return ok && missing.length === 0;
        });
        void this.loading.then(ok => {
            if (!ok) {
                this.loading = null;
                return;
            }
            if (!this.built) {
                this.build();
                this.built = true;
            }
            this.root.active = true;
            overlayIn(this.root, 'panel');
            this.host.feedback('dialog');
            this.page = this.firstPage();
            this.key = '';
            this.refresh();
        });
    }

    close(): void {
        closePanel(this.root);
    }

    update(): void {
        if (this.root.active) this.refresh();
    }

    // The page with the first reward to claim, else the current level's.
    private firstPage(): number {
        const s = this.game.state;
        this.game.passState(Platform.now());
        for (let level = 1; level <= passLevel(s); level++) {
            if (canClaimPass(s, 'free', level) || canClaimPass(s, 'premium', level)) return Math.floor((level - 1) / PASS_PAGE.perPage);
        }
        return Math.floor((passLevel(s) - 1) / PASS_PAGE.perPage);
    }

    private build(): void {
        const P = PASS_PAGE;
        const S = PASS_STYLE;
        const T = PASS_TEXT;
        addDim(this.root, { x: 0, y: 0, w: 720, h: this.m.visibleHeight });
        // Kit frame (公共组件批次 2): the rail is centred on the old plate.
        const kit = kitFrameRects(P.panel, { plate: P.plate });
        const top = Math.min(P.plate.y, kit.frame.y);
        this.box = { x: 0, y: top, w: 720, h: P.panel.y + P.panel.h - top };
        const usable = this.m.visibleHeight - this.m.safeTop - this.m.safeBottom;
        this.scale = Math.min(1, usable / this.box.h);
        const sheet = addSheet(this.root, 'Sheet', this.box, 360, this.m.safeTop + usable / 2, this.scale);
        const sprite = (name: string, r: LocalRect, path: string, sliced = false) => {
            const s = addSprite(makeNode(name, sheet, this.at(r)), path);
            if (sliced) s.type = Sprite.Type.SLICED;
            return s;
        };
        const label = (name: string, r: LocalRect, style: (typeof S)[keyof typeof S]) => addLabel(makeNode(name, sheet, this.at(r)), '', style);

        const { close } = addKitFrame(sheet, r => this.at(r), kit, T.title, true);
        onTap(close, () => {
            this.host.feedback('button');
            this.close();
        });

        this.banner = sprite('Banner', P.banner, `${PASS_BUNDLE}/${seasonDef(0).banner}`);
        this.seasonName = label('SeasonName', P.seasonName, S.seasonName);
        sprite('CountdownPlate', P.countdownPlate, 'popups/button_restore', true);
        sprite('CountdownClock', P.countdownClock, `${PASS_BUNDLE}/clock_season`);
        this.days = label('Days', P.remainingDays, S.days);

        sprite('Track', P.track, `${PASS_BUNDLE}/bar_xp_track`, true);
        this.fill = sprite('Fill', P.fill, `${PASS_BUNDLE}/bar_xp_fill`, true).node.parent!;
        sprite('LevelBadge', P.levelBadge, 'ui/kit/level_badge');
        this.level = label('Level', P.level, S.level);
        this.xp = label('Xp', P.xp, S.xp);

        sprite('RewardArea', P.rewardArea, 'popups/card_collection', true);
        sprite('RewardRail', P.rewardRail, 'popups/card_collection', true);
        sprite('LevelLine', P.levelLine, `${PASS_BUNDLE}/link_level`);
        // Kit tags (2026-12-01): the cream pill for free, the gold one for premium.
        sprite('FreeTag', P.freeTag, 'ui/stall/batch', true);
        sprite('PremiumTag', P.premiumTag, 'ui/kit/pill_gold', true);
        label('FreeTitle', P.freeTitle, S.track).string = T.free;
        label('PremiumTitle', P.premiumTitle, { ...S.track, size: 26 }).string = T.premium;
        // Swiping anywhere on the rewards turns the page; the level columns
        // are drawn inside it.
        const area = { x: P.columns[0], y: P.token.y, w: P.rewardRail.x + P.rewardRail.w - P.columns[0], h: P.premiumCell.y + P.premiumCell.h - P.token.y };
        const swipe = makeNode('Swipe', sheet, this.at(area));
        swipe.on(Node.EventType.TOUCH_START, (e: EventTouch) => {
            this.dragStartX = e.getUILocation().x;
            this.dragged = false;
        });
        swipe.on(Node.EventType.TOUCH_MOVE, (e: EventTouch) => {
            if (Math.abs(e.getUILocation().x - this.dragStartX) / this.scale > 12) this.dragged = true;
        });
        // A drag that leaves the cell it began on ends as a cancel.
        const end = (e: EventTouch) => {
            const dx = (e.getUILocation().x - this.dragStartX) / this.scale;
            if (Math.abs(dx) >= P.swipe) this.turn(dx < 0 ? 1 : -1);
        };
        swipe.on(Node.EventType.TOUCH_END, end);
        swipe.on(Node.EventType.TOUCH_CANCEL, end);
        this.cols = makeNode('Columns', swipe, { x: 0, y: 0, w: area.w, h: area.h });

        const x0 = P.dotsCentre - ((PAGES - 1) * P.pageDot.pitch) / 2 - P.pageDot.w / 2;
        for (let i = 0; i < PAGES; i++) {
            this.dots.push(sprite(`PageDot${i}`, { x: x0 + i * P.pageDot.pitch, y: P.pageDot.y, w: P.pageDot.w, h: P.pageDot.h }, `${PASS_BUNDLE}/dot_page_off`));
        }
        this.left = sprite('PageLeft', P.pageLeft, `${PASS_BUNDLE}/arrow_page`).node.parent!;
        this.left.setScale(-1, 1, 1);
        this.right = sprite('PageRight', P.pageRight, `${PASS_BUNDLE}/arrow_page`).node.parent!;
        onTap(this.left, () => this.turn(-1));
        onTap(this.right, () => this.turn(1));

        this.button = sprite('PremiumButton', P.premiumButton, 'popups/button_confirm', true);
        this.price = label('Price', P.price, S.price);
        onTap(this.button.node.parent!, () => {
            this.host.feedback('button');
            // 首版不带内购：主按钮直接用钻石解锁，下面那行“或 N 钻石”不显示。
            if (IAP.enabled) this.buy();
            else this.buyWithGems();
        });
        this.alternate = makeNode('Alternate', sheet, this.at(P.alternate));
        addLabel(this.alternate, T.orGems(PASS.premiumGems), S.alternate);
        onTap(this.alternate, () => {
            this.host.feedback('button');
            this.buyWithGems();
        });
    }

    private at(r: LocalRect): LocalRect {
        return rel(r, this.box);
    }

    private turn(step: number): void {
        const page = Math.min(PAGES - 1, Math.max(0, this.page + step));
        if (page === this.page) return;
        this.host.feedback('button');
        this.page = page;
        this.refresh();
    }

    private refresh(): void {
        const P = PASS_PAGE;
        const T = PASS_TEXT;
        const s = this.game.state;
        const now = Platform.now();
        const pass = this.game.passState(now);
        const season = seasonDef(pass.season);
        const level = passLevel(s);
        setSprite(this.banner, `${PASS_BUNDLE}/${season.banner}`);
        this.seasonName.string = season.name;
        this.days.string = T.days(seasonDaysLeft(this.game.localDay(now)));
        this.level.string = T.level(level);
        const top = level >= PASS.levels;
        const into = top ? PASS.xpPerLevel : pass.xp % PASS.xpPerLevel;
        this.xp.string = top ? T.max : T.xp(into, PASS.xpPerLevel);
        const r = this.at({ ...P.fill, w: Math.max(P.fill.h, (P.fill.w * into) / PASS.xpPerLevel) });
        placeNode(this.fill, r);
        resizeSprite(this.fill, r.w, r.h);
        this.fill.active = into > 0;

        this.dots.forEach((d, i) => setSprite(d, `${PASS_BUNDLE}/${i === this.page ? 'dot_page_on' : 'dot_page_off'}`));
        this.left.active = this.page > 0;
        this.right.active = this.page < PAGES - 1;
        this.price.string = pass.premium ? T.owned : IAP.enabled ? T.unlock(PRODUCTS.displayPrice[PRODUCTS.pass.id]) : T.unlockGems(PASS.premiumGems);
        this.button.color = hex(pass.premium ? P.disabledTint : '#FFFFFF');
        this.alternate.active = IAP.enabled && !pass.premium;

        const key = `${pass.season}|${level}|${pass.premium}|${pass.free.join(',')}|${pass.paid.join(',')}|${this.page}`;
        if (key !== this.key) {
            this.key = key;
            this.rebuildColumns();
        }
    }

    private rebuildColumns(): void {
        const P = PASS_PAGE;
        const s = this.game.state;
        const current = passLevel(s);
        const cps = this.game.rates(Platform.now()).baseCps;
        this.cols.removeAllChildren();
        P.columns.forEach((x, c) => {
            const level = this.page * P.perPage + c + 1;
            if (level > PASS.levels) return;
            const col = (r: LocalRect) => this.local({ ...r, x: x + r.x });
            const cell = (track: PassTrack) => {
                const free = track === 'free';
                const box = free ? P.freeCell : P.premiumCell;
                const node = makeNode(`${free ? 'Free' : 'Premium'}_${level}`, this.cols, col({ x: 0, y: box.y, w: P.column.w, h: box.h }));
                const bg = addSprite(node, `${PASS_BUNDLE}/${free ? 'cell_free' : 'cell_premium'}`);
                if (free) bg.type = Sprite.Type.SLICED;
                const reward = passReward(track, level);
                const path = rewardIcon(reward);
                const slot = free ? P.freeIcon : P.premiumIcon;
                const icon = addSprite(makeNode('Icon', this.cols, col(fitRect(path, slot))), path);
                const amount = rewardAmount(reward, cps);
                if (amount) addLabel(makeNode('Amount', this.cols, col(free ? P.freeAmount : P.premiumAmount)), amount, PASS_STYLE.amount);
                if (passClaimed(s, track, level)) {
                    icon.color = hex(P.claimedTint);
                    addSprite(makeNode('Check', this.cols, col(free ? P.check : P.premiumCheck)), 'ui/badge_check');
                } else if (canClaimPass(s, track, level)) {
                    addSprite(makeNode('Dot', this.cols, col(free ? P.dot : P.premiumDot)), 'ui/dot_red');
                }
                if (!free && !s.perm.pass.premium) addSprite(makeNode('Lock', this.cols, col(P.lock)), `${PASS_BUNDLE}/lock_premium`);
                onTap(node, () => {
                    if (this.dragged) return;
                    this.claim(track, level);
                });
            };
            cell('free');
            cell('premium');
            const now = level === current;
            if (now) addSprite(makeNode('Selected', this.cols, col(P.selected)), `${PASS_BUNDLE}/frame_current`).type = Sprite.Type.SLICED;
            addSprite(makeNode('Token', this.cols, col(now ? P.tokenCurrent : P.token)), `${PASS_BUNDLE}/token_level`);
            addLabel(makeNode('TokenText', this.cols, col(P.tokenText)), String(level), PASS_STYLE.token);
        });
    }

    // A sheet rect in the columns node's space (the swipe area).
    private local(r: LocalRect): LocalRect {
        const P = PASS_PAGE;
        return { x: r.x - P.columns[0], y: r.y - P.token.y, w: r.w, h: r.h };
    }

    private claim(track: PassTrack, level: number): void {
        const T = PASS_TEXT;
        const s = this.game.state;
        const now = Platform.now();
        if (passClaimed(s, track, level)) return;
        if (track === 'premium' && !s.perm.pass.premium) {
            this.host.toast(T.needPremium, 'now');
            return;
        }
        const got = this.game.claimPass(now, track, level);
        if (!got) {
            this.host.toast(T.needLevel(level), 'now');
            return;
        }
        this.host.feedback('buy');
        this.host.toast(rewardText(got), 'now');
        this.host.save();
        this.refresh();
    }

    private buy(): void {
        const id = PRODUCTS.pass.id;
        if (this.game.state.perm.pass.premium) return;
        Platform.track(EVENT.iapClick, { product: id });
        Platform.purchase(id).then(ok => {
            Platform.track(EVENT.iapResult, { product: id, ok: ok ? 1 : 0 });
            if (ok && this.game.applyPurchase(id)) {
                this.host.feedback('buy');
                this.host.toast(PASS_TEXT.bought, 'now');
                this.host.save();
                this.refresh();
            }
        });
    }

    private buyWithGems(): void {
        if (this.game.state.perm.gems < PASS.premiumGems) {
            this.host.toast(PASS_TEXT.noGems(PASS.premiumGems), 'now');
            return;
        }
        this.host.confirm({ gems: PASS.premiumGems, what: SPEND_CONFIRM_TEXT.what.pass }, () => {
            if (!this.game.buyPassWithGems(Platform.now())) {
                this.host.toast(PASS_TEXT.noGems(PASS.premiumGems), 'now');
                return;
            }
            this.host.feedback('buy');
            this.host.toast(PASS_TEXT.bought, 'now');
            this.host.save();
            this.refresh();
        });
    }
}

export function rewardIcon(r: PassReward): string {
    if ('gems' in r) return 'popups/icon_gems_1';
    if ('cpsSec' in r) return 'popups/icon_day_reward_coins';
    if ('ingredient' in r) return `${PANTRY_BUNDLE}/ing_${r.ingredient}`;
    return `${PASS_BUNDLE}/${LOOKS[r.look].icon}`;
}

function rewardAmount(r: PassReward, cps: number): string {
    if ('gems' in r) return `×${r.gems}`;
    if ('cpsSec' in r) return formatNumber(cps * r.cpsSec);
    if ('ingredient' in r) return `×${r.shards}`;
    return '';
}

export function rewardText(got: PassGrant): string {
    const T = PASS_TEXT;
    const r = got.reward;
    if ('gems' in r) return T.gotGems(got.gems);
    if ('cpsSec' in r) return T.gotCoins(formatNumber(got.coins));
    if ('ingredient' in r) {
        const name = ingredientDef(r.ingredient)!.name;
        return got.drop?.isNew ? T.newIngredient(name) : T.gotIngredient(name, r.shards);
    }
    return got.gems > 0 ? T.ownedLook(LOOKS[r.look].name, got.gems) : T.gotLook(LOOKS[r.look].name);
}
