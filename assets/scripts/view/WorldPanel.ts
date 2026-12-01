import { Label, Node, Sprite, tween, UIOpacity, Vec3 } from 'cc';
import { ANIM } from '../config/anim';
import { SPEND_CONFIRM_TEXT } from '../config/news';
import { ConfirmSpend } from './confirm';
import { FeedbackId } from '../config/audio';
import { kindById } from '../core/collection';
import { LocalRect } from '../config/mainLayout';
import { INGREDIENT_KIND_NAME, IngredientKind } from '../config/pantry';
import { CITIES, CITY_MAP, CityDef, WORLD, WORLD_BUNDLE, WORLD_FRAMES, WORLD_PAGE, WORLD_SPEED_UI, WORLD_STYLE, WORLD_TEXT } from '../config/world';
import { formatCountdown, formatDuration, formatNumber } from '../core/format';
import { Game } from '../core/game';
import { ScreenMetrics } from '../core/layout';
import { buildHours, cityBonus, cityStatus, nextStarCost, speedUpGems } from '../core/world';
import { AdPlacement } from '../config/analytics';
import { EVENT } from '../config/analytics';
import { Platform } from '../platform/Platform';
import { addKitFrame, mountSheet, rel } from './Dialog';
import { kitFrameRects } from '../core/kitFrame';
import { KIT_SECTION } from '../config/popupPages';
import { closePanel, isClosing, overlayIn, pageIn, pageOut } from './anim';
import { addLabel, addSprite, hex, loadBundleFrames, makeNode, onTap, placeNode, Rect, resizeSprite, setSprite } from './ui';

export interface WorldHost {
    toast(text: string, mode?: 'now' | 'front' | 'queue'): void;
    // Asks before gems or medals are spent (view/confirm).
    confirm: ConfirmSpend;
    feedback(id: FeedbackId): void;
    save(): void;
    // A collection kind's picture (the plain pizza while art loads).
    sprite(kind: string): string;
    // A rewarded video for `placement`, counted toward the daily cap; `then`
    // hears whether it was watched (view/MainScreen watchAd).
    watchAd(placement: AdPlacement, then: (ok: boolean) => void): void;
    // A video can be offered now (loaded, or VIP).
    adReady(): boolean;
    // Set: shown as a page between the news bar and the bottom menu, without
    // its close button (view/Dialog mountSheet).
    page?: Rect | null;
}

// What a branch's bonus looks like.
const BONUS_ICON: Record<IngredientKind, string> = {
    golden: `${WORLD_BUNDLE}/bonus_drone`,
    tap: 'ui/tab_craft',
    tools: 'ui/icon_oven_small',
    staff: 'ui/tab_staff',
    global: 'cards/stars',
    offline: 'ui/icon_coin',
};

interface OrderView {
    value: Label;
    fill: Node;
}

// World branches (approved F1): the map with every city, the chosen city's
// card and today's city orders, Speed up and Build. Built on first open,
// once the popups and world bundles are in.
export class WorldPanel {
    private readonly root: Node;
    private built = false;
    private loading: Promise<boolean> | null = null;
    private box: LocalRect = { x: 0, y: 0, w: 720, h: 0 };
    private sheet!: Node;
    private markers = new Map<string, Sprite>();
    private chosen = CITIES[0].id;
    private cityName!: Label;
    private stars: Sprite[] = [];
    private pizza!: Sprite;
    private pizzaName!: Label;
    private bonusIcon!: Sprite;
    private bonusName!: Label;
    private bonusValue!: Label;
    private orders: OrderView[] = [];
    private speed!: Sprite;
    private speedCost!: Label;
    private speedGem!: Node;
    private speedAd!: Node;
    // The left button offers a video instead of gems (docs/design/branch-speedup.md 4).
    private speedByAd = false;
    private build!: Sprite;
    private buildText!: Label;
    private gate!: Node;
    private gateText!: Label;
    private buildCoin!: Node;
    private buildCost!: Label;
    // Coin speed-up buttons in the build button's place while it builds.
    private buildLeftLabel!: Label;
    private buildTrack!: Node;
    private buildFill!: Node;
    private coinBtns: { root: Node; sprite: Sprite; line: Label; cost: Label }[] = [];
    private holding = false;
    private holdNext = 0;
    // The time left counts down from tickFrom to its new value after a purchase.
    private tickFrom = 0;
    private tickStart = -Infinity;

    constructor(parent: Node, private readonly game: Game, private readonly m: ScreenMetrics, private readonly host: WorldHost) {
        this.root = makeNode('World', parent, { x: 0, y: 0, w: 720, h: m.visibleHeight });
        this.root.active = false;
    }

    get isOpen(): boolean {
        return this.root.active && !isClosing(this.root);
    }

    // Waits for the popups and collection bundles (passed in) and its own art.
    open(ready: Promise<boolean>): void {
        this.loading ??= Promise.all([ready, loadBundleFrames(WORLD_BUNDLE, WORLD_FRAMES)]).then(([ok, missing]) => {
            if (missing.length > 0) console.warn(`MISSING_FRAMES ${missing.join(',')}`);
            return ok && missing.length === 0;
        });
        void this.loading.then(ok => {
            if (!ok) {
                this.loading = null;
                return;
            }
            if (!this.built) {
                this.buildPage();
                this.built = true;
            }
            // With an order to hand in, start on the branch that takes it
            // (audit P1: claiming did nothing on a branch not open yet);
            // else on the branch being built, else the newest available.
            const w = this.game.state.perm.world;
            const avail = CITIES.filter(c => cityStatus(this.game.state, c) !== 'locked');
            const due = this.game.cityOrders(Platform.now()).some(o => !o.claimed && o.have >= o.target);
            const taker = due ? this.orderTaker() : null;
            this.chosen = taker?.id ?? w.building?.city ?? avail[avail.length - 1]?.id ?? CITIES[0].id;
            this.root.active = true;
            // As a bottom menu page it swaps in place (the menu button
            // already clicked); as a popup it rises with its sound.
            if (this.host.page) pageIn(this.root);
            else {
                overlayIn(this.root, 'panel');
                this.host.feedback('dialog');
            }
            this.refresh();
        });
    }

    close(): void {
        if (this.host.page) pageOut(this.root);
        else closePanel(this.root);
    }

    // Each frame while open: the build countdown and order progress.
    update(): void {
        if (!this.root.active) return;
        // A held single step repeats (WORLD_SPEED_UI).
        if (this.holding && Date.now() >= this.holdNext) {
            this.holdNext += WORLD_SPEED_UI.holdRepeatSec * 1000;
            if (!this.coinBuy(false)) this.holding = false;
        }
        this.refresh();
    }

    private buildPage(): void {
        const P = WORLD_PAGE;
        const S = WORLD_STYLE;
        const T = WORLD_TEXT;
        // Kit frame (公共组件批次 2): the rail is centred on the old plate.
        const kit = kitFrameRects(P.panel, { plate: P.plate });
        const top = Math.min(P.plate.y, kit.frame.y);
        this.box = { x: 0, y: top, w: 720, h: P.panel.y + P.panel.h - top };
        const { sheet, scale } = mountSheet(this.root, this.m, this.box, this.host.page ?? null);
        this.sheet = sheet;
        const at = (r: LocalRect) => rel(r, this.box);
        const sprite = (name: string, r: LocalRect, path: string, sliced = false) => {
            const s = addSprite(makeNode(name, sheet, at(r)), path);
            if (sliced) s.type = Sprite.Type.SLICED;
            return s;
        };
        const tap = (n: Node, f: () => void) => onTap(n, () => {
            this.host.feedback('button');
            f();
        });

        // One way out everywhere, page or popup (狗腿子 2026-12-01).
        const { close } = addKitFrame(sheet, at, kit, T.title, !this.host.page);
        tap(close, () => this.close());
        sprite('Map', P.map, `${WORLD_BUNDLE}/map_world`);
        this.gate = sprite('Gate', P.gate, `${WORLD_BUNDLE}/pill_city`, true).node.parent!;
        this.gateText = addLabel(makeNode('GateText', this.gate, rel(P.gateText, P.gate)), '', S.gate);
        this.gateText.overflow = Label.Overflow.SHRINK;

        for (const c of CITIES) {
            const spot = CITY_MAP[c.id];
            if (spot.leader) sprite(`Leader_${c.id}`, spot.leader, `${WORLD_BUNDLE}/leader_city`);
            if (spot.point) sprite(`Point_${c.id}`, spot.point, `${WORLD_BUNDLE}/pin_city`);
            const marker = sprite(`Marker_${c.id}`, { ...spot.marker, w: 1, h: 1 }, `${WORLD_BUNDLE}/marker_locked`);
            this.markers.set(c.id, marker);
            const pill = sprite(`Pill_${c.id}`, spot.pill, `${WORLD_BUNDLE}/pill_city`, true).node.parent!;
            const t = P.pillText;
            addLabel(makeNode(`PillText_${c.id}`, sheet, at({ x: spot.pill.x + t.x, y: spot.pill.y + t.y, w: spot.pill.w + t.w, h: spot.pill.h + t.h })), c.name, S.pill).overflow = Label.Overflow.SHRINK;
            const choose = () => {
                this.chosen = c.id;
                this.refresh();
            };
            tap(marker.node.parent!, choose);
            tap(pill, choose);
        }

        sprite('Card', P.card, 'popups/row_settings', true);
        // The city's name on the kit section strip (公共组件批次 2), in place of
        // the dark green plate and its laurels.
        sprite('CityPlate', P.cityPlate, KIT_SECTION.sprite, true);
        this.cityName = addLabel(makeNode('CityName', sheet, at(P.cityName)), '', S.cityName);
        this.cityName.overflow = Label.Overflow.SHRINK;
        this.stars = P.stars.map((x, i) => sprite(`Star${i}`, { x, ...P.star }, `${WORLD_BUNDLE}/star_off`));
        sprite('Perks', P.perks, 'popups/row_settings', true);
        sprite('PizzaFrame', P.pizza, `${WORLD_BUNDLE}/frame_pizza`);
        this.pizza = sprite('Pizza', { x: P.pizza.x + 10, y: P.pizza.y + 12, w: P.pizza.w - 20, h: P.pizza.h - 24 }, 'stage-stall/shaobing_main');
        this.pizzaName = addLabel(makeNode('PizzaName', sheet, at(P.pizzaName)), '', S.pizzaName);
        this.pizzaName.overflow = Label.Overflow.SHRINK;
        this.pizzaName.enableWrapText = true;
        // Build progress in the pizza's place while the chosen branch builds.
        this.buildLeftLabel = addLabel(makeNode('BuildLeft', sheet, at(P.buildLeft)), '', S.buildLeft);
        this.buildLeftLabel.overflow = Label.Overflow.SHRINK;
        this.buildTrack = sprite('BuildTrack', P.buildTrack, 'popups/bar_task_track', true).node.parent!;
        this.buildFill = makeNode('BuildFill', sheet, at(P.buildFill));
        addSprite(this.buildFill, 'popups/bar_task_fill').type = Sprite.Type.SLICED;
        sprite('PerkRule', P.perkRule, 'popups/setting_divider');
        sprite('BonusFrame', P.bonusFrame, `${WORLD_BUNDLE}/frame_bonus`);
        this.bonusIcon = sprite('BonusIcon', P.bonusIcon, BONUS_ICON.golden);
        this.bonusName = addLabel(makeNode('BonusName', sheet, at(P.bonusName)), '', S.bonusName);
        this.bonusName.overflow = Label.Overflow.SHRINK;
        this.bonusName.enableWrapText = true;
        this.bonusValue = addLabel(makeNode('BonusValue', sheet, at(P.bonusValue)), '', S.bonusValue);
        this.bonusValue.overflow = Label.Overflow.SHRINK;

        const icons = { taps: 'order_tap', levels: 'order_upgrade', drones: 'order_drone' } as const;
        this.orders = WORLD.orders.map((o, i) => {
            const row = makeNode(`Order${i}`, sheet, at({ ...P.order, y: P.order.y + i * P.orderPitch }));
            addSprite(row, 'popups/row_settings').type = Sprite.Type.SLICED;
            addSprite(makeNode('Icon', row, P.orderIcon), `${WORLD_BUNDLE}/${icons[o.kind]}`);
            addSprite(makeNode('Rule', row, P.orderRule), 'popups/setting_divider');
            addLabel(makeNode('Title', row, P.orderTitle), T.orders[o.kind], S.orderTitle, 'left').overflow = Label.Overflow.SHRINK;
            const value = addLabel(makeNode('Value', row, P.orderValue), '', S.orderValue);
            addSprite(makeNode('Track', row, P.orderTrack), 'popups/bar_task_track').type = Sprite.Type.SLICED;
            const fill = makeNode('Fill', row, P.orderFill);
            addSprite(fill, 'popups/bar_task_fill').type = Sprite.Type.SLICED;
            tap(row, () => this.claim(i));
            return { value, fill };
        });

        this.speed = sprite('Speed', P.speed, 'popups/button_confirm', true);
        addLabel(makeNode('SpeedText', sheet, at(P.speedText)), T.speed, S.button).overflow = Label.Overflow.SHRINK;
        this.speedGem = sprite('SpeedGem', P.speedGem, 'popups/icon_gem').node.parent!;
        this.speedAd = sprite('SpeedAd', P.speedGem, 'popups/icon_ad').node.parent!;
        this.speedCost = addLabel(makeNode('SpeedCost', sheet, at(P.speedCost)), '', S.button);
        this.speedCost.overflow = Label.Overflow.SHRINK;
        tap(this.speed.node.parent!, () => this.speedUp());
        this.build = sprite('Build', P.build, 'popups/button_confirm', true);
        this.buildText = addLabel(makeNode('BuildText', sheet, at(P.buildText)), T.build, S.button);
        this.buildText.overflow = Label.Overflow.SHRINK;
        this.buildCoin = sprite('BuildCoin', P.buildCoin, 'ui/icon_coin').node.parent!;
        this.buildCost = addLabel(makeNode('BuildCost', sheet, at(P.buildCost)), '', S.button);
        this.buildCost.overflow = Label.Overflow.SHRINK;
        tap(this.build.node.parent!, () => this.startBuild());

        this.coinBtns = [P.coinStep, P.coinMax].map((r, i) => {
            const root = makeNode(i === 0 ? 'CoinStep' : 'CoinMax', sheet, at(r));
            const sp = addSprite(root, 'popups/button_confirm');
            sp.type = Sprite.Type.SLICED;
            const line = addLabel(makeNode('Line', root, P.coinLine), '', S.coinLine);
            line.overflow = Label.Overflow.SHRINK;
            addSprite(makeNode('Coin', root, P.coinIcon), 'ui/icon_coin');
            const cost = addLabel(makeNode('Cost', root, P.coinCost), '', S.coinLine, 'left');
            cost.overflow = Label.Overflow.SHRINK;
            return { root, sprite: sp, line, cost };
        });
        // One step on press, repeating while held; up to done on tap.
        const step = this.coinBtns[0].root;
        step.on(Node.EventType.TOUCH_START, () => {
            this.host.feedback('button');
            this.holding = this.coinBuy(true);
            this.holdNext = Date.now() + WORLD_SPEED_UI.holdDelaySec * 1000;
        });
        step.on(Node.EventType.TOUCH_END, () => (this.holding = false));
        step.on(Node.EventType.TOUCH_CANCEL, () => (this.holding = false));
        tap(this.coinBtns[1].root, () => this.coinMax());
    }

    private refresh(): void {
        const P = WORLD_PAGE;
        const T = WORLD_TEXT;
        const s = this.game.state;
        const now = Platform.now();
        for (const c of CITIES) {
            const status = cityStatus(s, c);
            const marker = this.markers.get(c.id)!;
            const size = P.marker[status];
            const spot = CITY_MAP[c.id].marker;
            const k = c.id === this.chosen ? P.chosenScale : 1;
            const r = rel({ x: spot.x - size.w * k / 2, y: spot.y - size.h * k / 2, w: size.w * k, h: size.h * k }, this.box);
            placeNode(marker.node.parent!, r);
            resizeSprite(marker.node.parent!, r.w, r.h);
            setSprite(marker, `${WORLD_BUNDLE}/${status === 'building' ? 'marker_building' : status === 'locked' ? 'marker_locked' : 'marker_open'}`);
            marker.color = hex(status === 'available' ? P.availableTint : '#FFFFFF');
        }

        this.gate.active = WORLD.tycoonBranches > 0 && s.perm.tycoonAt === null;
        const open = Object.keys(s.perm.world.built).length;
        const b = s.perm.world.building;
        this.gateText.string = T.gate(open, WORLD.tycoonBranches);

        const city = CITIES.find(c => c.id === this.chosen)!;
        const status = cityStatus(s, city);
        const stars = s.perm.world.built[city.id]?.stars ?? 0;
        this.cityName.string = city.name;
        this.stars.forEach((st, i) => setSprite(st, `${WORLD_BUNDLE}/${i < stars ? 'star_on' : 'star_off'}`));
        const kind = kindById(city.pizza ?? 'plain');
        setSprite(this.pizza, this.host.sprite(kind.id));
        this.pizzaName.string = kind.name;
        // The chosen branch building: time left and progress instead of the
        // pizza (live, and counting down after a speed-up).
        const showBuild = status === 'building' && !!b;
        for (const n of [this.pizza.node.parent!, this.pizzaName.node]) n.active = !showBuild;
        for (const n of [this.buildLeftLabel.node, this.buildTrack, this.buildFill]) n.active = showBuild;
        if (showBuild) {
            const left = this.shownLeft(now);
            this.buildLeftLabel.string = T.building(formatCountdown(left / 1000));
            const full = buildHours(city) * 3_600_000;
            const k = Math.max(0, Math.min(1, 1 - left / full));
            const r = { ...P.buildFill, w: Math.max(P.buildFill.h, P.buildFill.w * k) };
            placeNode(this.buildFill, rel(r, this.box));
            resizeSprite(this.buildFill, r.w, r.h);
        }
        setSprite(this.bonusIcon, BONUS_ICON[city.kind]);
        const pct = (v: number) => `${Math.round(v * 100)}%`;
        this.bonusName.string = INGREDIENT_KIND_NAME[city.kind];
        this.bonusValue.string = stars > 0 ? `+${pct(cityBonus(city, stars))}` : T.perStar(`+${pct(city.perStar)}`);

        this.game.cityOrders(now).forEach((o, i) => {
            const v = this.orders[i];
            const done = o.have >= o.target;
            v.value.string = o.claimed ? T.claimed : done ? T.claim : `${formatNumber(o.have)}/${formatNumber(o.target)}`;
            v.value.color = hex(done && !o.claimed ? WORLD_STYLE.claim.color : WORLD_STYLE.orderValue.color);
            const r = { ...P.orderFill, w: Math.max(P.orderFill.h, P.orderFill.w * Math.min(1, o.have / o.target)) };
            placeNode(v.fill, r);
            resizeSprite(v.fill, r.w, r.h);
            v.fill.active = o.have > 0;
        });

        const gems = speedUpGems(s, now);
        const building = s.perm.world.building;
        // Gems while they can pay; otherwise a video while one is left today.
        this.speedByAd = !!building && (gems === null || gems > s.perm.gems) && this.game.adsLeft(now) > 0 && this.host.adReady();
        this.speedGem.active = !this.speedByAd;
        this.speedAd.active = this.speedByAd;
        this.speed.color = hex(gems !== null || this.speedByAd ? '#FFFFFF' : P.disabledTint);
        this.speedCost.string = this.speedByAd ? T.adSpeed(Math.round(WORLD.adSpeedShare * 100)) : gems !== null ? String(gems) : '-';
        // While the chosen branch builds, two coin buttons take the build
        // button's place (branch-speedup.md 4).
        const speeding = status === 'building';
        for (const n of [this.build.node.parent!, this.buildText.node, this.buildCost.node]) n.active = !speeding;
        this.coinBtns.forEach(c => (c.root.active = speeding));
        if (speeding) {
            const one = this.game.coinSpeedOffer(now);
            const all = this.game.coinSpeedBatch(now, Infinity);
            const can = this.game.coinSpeedBatch(now);
            const [stepBtn, maxBtn] = this.coinBtns;
            if (one) {
                stepBtn.line.string = T.coinCut(formatCountdown(one.cutMs / 1000));
                stepBtn.cost.string = formatNumber(one.cost);
                stepBtn.sprite.color = hex(one.cost <= s.run.coins ? '#FFFFFF' : P.disabledTint);
            }
            if (all && can) {
                // Not all affordable: as many steps as the coins pay for.
                const some = !can.done && can.steps > 0;
                maxBtn.line.string = some ? T.coinCut(formatCountdown(can.cutMs / 1000)) : T.coinAll(formatCountdown(all.cutMs / 1000));
                maxBtn.cost.string = formatNumber(some ? can.cost : all.cost);
                maxBtn.sprite.color = hex(can.steps > 0 ? '#FFFFFF' : P.disabledTint);
            }
        }
        const buildable = status === 'available' && !building;
        this.build.color = hex(buildable ? '#FFFFFF' : P.disabledTint);
        this.buildCoin.active = status === 'available';
        if (status === 'open') this.buildText.string = T.open;
        else if (status === 'building') this.buildText.string = T.building(formatDuration((building!.endsAt - now) / 1000));
        else if (status === 'locked') this.buildText.string = T.lockedAt(formatNumber(city.at));
        else this.buildText.string = T.build;
        this.buildCost.string = status === 'available' ? formatNumber(this.game.branchCost(now)) : '';
        // Long texts take the whole button when there is no price.
        placeNode(this.buildText.node, rel(status === 'available' ? P.buildText : { ...P.build, x: P.build.x + 16, w: P.build.w - 32 }, this.box));
    }

    private startBuild(): void {
        const T = WORLD_TEXT;
        const now = Platform.now();
        const city = CITIES.find(c => c.id === this.chosen)!;
        if (cityStatus(this.game.state, city) !== 'available') return;
        if (this.game.state.perm.world.building) {
            this.host.toast(T.busy, 'now');
            return;
        }
        const cost = this.game.branchCost(now);
        if (this.game.state.run.coins < cost) {
            this.host.toast(T.noCoins(formatNumber(cost)), 'now');
            return;
        }
        // It ties up the only building slot for hours: ask first (audit P1).
        this.host.confirm({ coins: cost, what: SPEND_CONFIRM_TEXT.what.branch(city.name, formatDuration(buildHours(city) * 3600)) }, () => {
            const at = Platform.now();
            if (!this.game.startBuild(at, city.id)) {
                this.host.toast(T.noCoins(formatNumber(this.game.branchCost(at))), 'now');
                return;
            }
            Platform.track(EVENT.branchStart, { city: city.id, hours: buildHours(city) });
            this.host.feedback('buy');
            this.host.toast(T.started(city.name, formatDuration(buildHours(city) * 3600)), 'now');
            this.host.save();
            this.refresh();
        });
    }

    // The open branch an order's point goes to: the chosen one if it can take
    // it, else the open branch with the fewest stars (the latest opened on a tie).
    private orderTaker(): CityDef | null {
        const built = this.game.state.perm.world.built;
        const takes = (c: CityDef) => !!built[c.id] && nextStarCost(built[c.id].stars) !== null;
        const chosen = CITIES.find(c => c.id === this.chosen);
        if (chosen && takes(chosen)) return chosen;
        let best: CityDef | null = null;
        for (const c of CITIES) if (takes(c) && (!best || built[c.id].stars <= built[best.id].stars)) best = c;
        return best;
    }

    // Time left on the build as shown: counting down to the new value for
    // WORLD_SPEED_UI.tickSec after a purchase.
    private shownLeft(now: number): number {
        const b = this.game.state.perm.world.building;
        if (!b) return 0;
        const left = Math.max(0, b.endsAt - now);
        const k = (Date.now() - this.tickStart) / (WORLD_SPEED_UI.tickSec * 1000);
        return k >= 1 ? left : this.tickFrom + (left - this.tickFrom) * k;
    }

    // One coin step; `say` toasts when the coins are short (not on repeats).
    private coinBuy(say: boolean): boolean {
        const now = Platform.now();
        const offer = this.game.coinSpeedOffer(now);
        if (!offer) return false;
        const before = this.shownLeft(now);
        if (!this.game.speedUpBuildCoins(now)) {
            if (say) this.host.toast(WORLD_TEXT.noCoinsSpeed(formatNumber(offer.cost)), 'now');
            return false;
        }
        this.bought(before, this.coinBtns[0].root);
        return true;
    }

    private coinMax(): void {
        const now = Platform.now();
        const one = this.game.coinSpeedOffer(now);
        const before = this.shownLeft(now);
        if (!this.game.speedUpBuildCoinsBatch(now)) {
            if (one) this.host.toast(WORLD_TEXT.noCoinsSpeed(formatNumber(one.cost)), 'now');
            return;
        }
        this.bought(before, this.coinBtns[1].root);
    }

    // After a coin speed-up: coins fly out of the button, the time left
    // counts down, and the purchase is saved.
    private bought(leftBefore: number, from: Node): void {
        this.tickFrom = leftBefore;
        this.tickStart = Date.now();
        this.flyCoins(from);
        this.host.feedback('buy');
        this.host.save();
        this.refresh();
    }

    private flyCoins(from: Node): void {
        const F = ANIM.coinFly;
        const start = from.position.clone();
        for (let i = 0; i < F.count; i++) {
            const coin = makeNode('FlyCoin', this.sheet, { x: 0, y: 0, w: F.size, h: F.size });
            addSprite(coin, 'ui/icon_coin');
            coin.setPosition(start);
            const fade = coin.addComponent(UIOpacity);
            const a = Math.PI * (0.15 + 0.7 * Math.random());
            const r = F.spread * (0.6 + Math.random() * 0.6);
            const to = new Vec3(start.x + Math.cos(a) * r, start.y + Math.sin(a) * r, 0);
            tween(coin).delay(i * F.stagger).to(F.burstSec + F.flySec, { position: to }, { easing: 'quadOut' }).call(() => coin.destroy()).start();
            tween(fade).delay(i * F.stagger + F.burstSec).to(F.flySec, { opacity: 0 }).start();
        }
    }

    private adSpeed(): void {
        this.host.watchAd('branch_speedup', ok => {
            if (ok && this.game.adSpeedUpBuild(Platform.now())) this.host.feedback('buy');
            this.refresh();
        });
    }

    private speedUp(): void {
        const T = WORLD_TEXT;
        const now = Platform.now();
        if (this.speedByAd) {
            this.adSpeed();
            return;
        }
        const gems = speedUpGems(this.game.state, now);
        if (gems === null) {
            if (this.game.state.perm.world.building) this.host.toast(T.speedLater, 'now');
            return;
        }
        if (this.game.state.perm.gems < gems) {
            this.host.toast(T.noGems, 'now');
            return;
        }
        this.host.confirm({ gems, what: SPEND_CONFIRM_TEXT.what.speedBuild }, () => {
            if (!this.game.speedUpBuild(Platform.now())) {
                this.host.toast(T.noGems, 'now');
                return;
            }
            this.host.feedback('buy');
            this.host.save();
            this.refresh();
        });
    }

    // A done order's point goes to the chosen branch.
    private claim(i: number): void {
        const T = WORLD_TEXT;
        const now = Platform.now();
        const o = this.game.cityOrders(now)[i];
        if (o.claimed || o.have < o.target) return;
        // A branch not open yet (or full) passes the point to one that is.
        const city = this.orderTaker();
        if (!city) {
            this.host.toast(Object.keys(this.game.state.perm.world.built).length > 0 ? T.maxStars : T.pickOpen, 'now');
            return;
        }
        this.chosen = city.id;
        const b = this.game.state.perm.world.built[city.id];
        const stars = b.stars;
        if (!this.game.claimOrder(now, i, city.id)) {
            this.host.toast(T.maxStars, 'now');
            return;
        }
        this.host.feedback('buy');
        this.host.toast(b.stars > stars ? T.star(city.name, b.stars) : T.point(city.name), 'now');
        this.host.save();
        this.refresh();
    }
}
