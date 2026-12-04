import { Label, Node, Sprite, tween, UIOpacity, UITransform, Vec3 } from 'cc';
import { ANIM } from '../config/anim';
import { SPEND_CONFIRM_TEXT } from '../config/news';
import { ConfirmSpend } from './confirm';
import { FeedbackId } from '../config/audio';
import { kindById } from '../core/collection';
import { INGREDIENT_KIND_NAME, IngredientKind } from '../config/pantry';
import { CITIES, CITY_MAP, CityDef, WORLD, WORLD_BUNDLE, WORLD_FRAMES, WORLD_FULL, WORLD_PAGE, WORLD_SPEED_UI, WORLD_STYLE, WORLD_TEXT } from '../config/world';
import { FULL_PAGE, PAGE_ART } from '../config/fullPage';
import { KIT_SECTION } from '../config/popupPages';
import { formatCountdown, formatDuration, formatNumber } from '../core/format';
import { Game } from '../core/game';
import { ScreenMetrics } from '../core/layout';
import { buildHours, cityBonus, cityStatus, nextStarCost, speedUpGems } from '../core/world';
import { AdPlacement } from '../config/analytics';
import { EVENT } from '../config/analytics';
import { Platform } from '../platform/Platform';
import { buildFullPage, FullPageFrame, label, loadPageArt, ScrollList } from './FullPage';
import { isClosing, pageIn, pageOut } from './anim';
import { addSprite, hex, loadBundleFrames, makeNode, onTap, placeNode, Rect, resizeSprite, setSprite } from './ui';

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
    // The page area between the news bar and the bottom menu.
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

interface PageButton {
    root: Node;
    sprite: Sprite;
}

// World branches as a full-screen page (docs/design/nav-pages-full.md 2c):
// the map with every city at the top, the chosen city's card under it (its
// stars, pizza and bonus, what to do now, Speed up and Build), then today's
// city orders. Built on first open, once the popups and world art are in.
export class WorldPanel {
    private readonly root: Node;
    private built = false;
    private loading: Promise<boolean> | null = null;
    private page!: FullPageFrame;
    private list!: ScrollList;
    private card!: Node;
    private cardY = 0;
    private markers = new Map<string, Sprite>();
    private chosen = CITIES[0].id;
    private cityName!: Label;
    private stars: Sprite[] = [];
    private pizza!: Sprite;
    private pizzaFrame!: Node;
    private pizzaName!: Label;
    private bonusIcon!: Sprite;
    private bonusName!: Label;
    private bonusValue!: Label;
    private now!: Label;
    private orders: OrderView[] = [];
    private speed!: PageButton;
    private speedCost!: Label;
    private speedGem!: Node;
    private speedAd!: Node;
    // The left button offers a video instead of gems (docs/design/branch-speedup.md 4).
    private speedByAd = false;
    private build!: PageButton;
    private buildText!: Label;
    private buildCoin!: Node;
    private buildCost!: Label;
    // While the chosen branch builds: time left and progress in the pizza's
    // place, and two coin speed-up buttons in the build button's.
    private buildLeftLabel!: Label;
    private buildTrack!: Node;
    private buildFill!: Node;
    private coinBtns: (PageButton & { line: Label; cost: Label })[] = [];
    // The single coin step: bought on release (so a drag scrolls instead),
    // repeating while held.
    private holding = false;
    private holdNext = 0;
    private stepped = false;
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
        this.loading ??= Promise.all([ready, loadBundleFrames(WORLD_BUNDLE, WORLD_FRAMES), loadPageArt('world')]).then(([ok, missing, bg]) => {
            if (missing.length + bg.length > 0) console.warn(`MISSING_FRAMES ${[...missing, ...bg].join(',')}`);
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
            pageIn(this.root);
            this.refresh();
        });
    }

    close(): void {
        pageOut(this.root);
    }

    // Each frame while open: the build countdown and order progress.
    update(): void {
        if (!this.root.active || !this.built) return;
        // A held single step repeats (WORLD_SPEED_UI); a drag stops it.
        if (this.holding && this.list.dragged) this.holding = false;
        if (this.holding && Date.now() >= this.holdNext) {
            this.holdNext += WORLD_SPEED_UI.holdRepeatSec * 1000;
            this.stepped = true;
            if (!this.coinBuy(false)) this.holding = false;
        }
        this.refresh();
    }

    private buildPage(): void {
        const F = FULL_PAGE;
        const W = WORLD_FULL;
        const C = W.card;
        const S = F.style;
        const T = WORLD_TEXT;
        const area = this.host.page ?? { x: 0, y: 0, w: 720, h: this.m.visibleHeight };
        this.page = buildFullPage(this.root, area, 'world', T.title, `${WORLD_BUNDLE}/marker_open`);
        const top = this.page.top;
        this.list = new ScrollList(this.page.root, { x: F.margin, y: top, w: area.w - 2 * F.margin, h: area.h - top - F.bottomPad });
        const content = this.list.content;
        const width = this.list.content.getComponent(UITransform)!.width;
        const tap = (n: Node, f: () => void) => onTap(n, () => {
            if (this.list.dragged) return;
            this.host.feedback('button');
            f();
        });

        const rowsH = WORLD.orders.length * (W.rowH + W.rowGap) - W.rowGap;
        this.cardY = W.map.h + W.gap;
        const ordersY = this.cardY + W.cardH + W.sectionGap;
        this.list.setHeight(ordersY + W.stripH + W.stripGap + W.noteH + rowsH);

        // The map, its city parts placed by their F1 spots.
        const map = makeNode('Map', content, { x: (width - W.map.w) / 2, y: 0, ...W.map });
        addSprite(map, `${WORLD_BUNDLE}/map_world`);
        const k = W.map.w / W.mapFrom.w;
        const onMap = (r: Rect): Rect => ({ x: (r.x - W.mapFrom.x) * k, y: (r.y - W.mapFrom.y) * k, w: r.w * k, h: r.h * k });
        for (const c of CITIES) {
            const spot = CITY_MAP[c.id];
            if (spot.leader) addSprite(makeNode(`Leader_${c.id}`, map, onMap(spot.leader)), `${WORLD_BUNDLE}/leader_city`);
            if (spot.point) addSprite(makeNode(`Point_${c.id}`, map, onMap(spot.point)), `${WORLD_BUNDLE}/pin_city`);
            const marker = addSprite(makeNode(`Marker_${c.id}`, map, { ...onMap({ ...spot.marker, w: 1, h: 1 }) }), `${WORLD_BUNDLE}/marker_locked`);
            this.markers.set(c.id, marker);
            const pill = makeNode(`Pill_${c.id}`, map, onMap(spot.pill));
            addSprite(pill, `${WORLD_BUNDLE}/pill_city`).type = Sprite.Type.SLICED;
            const t = WORLD_PAGE.pillText;
            const p = onMap(spot.pill);
            label(pill, 'Text', { x: t.x, y: t.y, w: p.w + t.w, h: p.h + t.h }, W.pillStyle, c.name);
            const choose = () => {
                this.chosen = c.id;
                this.refresh();
                // Bring the card into view under the map.
                this.list.scrollTo(Math.max(this.list.scroll, this.cardY + W.cardH - this.list.height));
            };
            tap(marker.node.parent!, choose);
            tap(pill, choose);
        }

        // The chosen city's card.
        const card = makeNode('City', content, { x: 0, y: this.cardY, w: width, h: W.cardH });
        this.card = card;
        addSprite(card, PAGE_ART.hero);
        this.cityName = label(card, 'Name', C.name, S.heroTitle, '', 'left');
        this.stars = [0, 1, 2, 3, 4].map(i => addSprite(makeNode(`Star${i}`, card, { x: C.stars.x + i * C.stars.pitch, y: C.stars.y, w: C.stars.size, h: C.stars.size }), `${WORLD_BUNDLE}/star_off`));
        this.pizzaFrame = makeNode('PizzaFrame', card, C.pizza);
        addSprite(this.pizzaFrame, `${WORLD_BUNDLE}/frame_pizza`);
        this.pizza = addSprite(makeNode('Pizza', this.pizzaFrame, { x: 10, y: 10, w: C.pizza.w - 20, h: C.pizza.h - 20 }), 'stage-stall/shaobing_main');
        this.pizzaName = label(card, 'PizzaName', C.pizzaName, { ...S.rowName, size: 26 }, '', 'left');
        this.pizzaName.enableWrapText = true;
        this.buildLeftLabel = label(card, 'BuildLeft', C.buildLeft, S.heroTitle, '', 'left');
        this.buildTrack = makeNode('BuildTrack', card, C.buildTrack);
        addSprite(this.buildTrack, 'popups/bar_task_track').type = Sprite.Type.SLICED;
        this.buildFill = makeNode('BuildFill', card, C.buildTrack);
        addSprite(this.buildFill, 'popups/bar_task_fill').type = Sprite.Type.SLICED;
        addSprite(makeNode('Rule', card, C.rule), 'popups/setting_divider');
        addSprite(makeNode('BonusFrame', card, C.bonusFrame), `${WORLD_BUNDLE}/frame_bonus`);
        this.bonusIcon = addSprite(makeNode('BonusIcon', card, C.bonusIcon), BONUS_ICON.golden);
        this.bonusName = label(card, 'BonusName', C.bonusName, { ...S.rowName, size: 24 }, '', 'left');
        this.bonusName.enableWrapText = true;
        this.bonusValue = label(card, 'BonusValue', C.bonusValue, { ...S.heroGood, size: 34 }, '', 'left');
        this.now = label(card, 'Now', C.now, S.heroText, '');

        const button = (name: string, r: Rect): PageButton => {
            const root = makeNode(name, card, r);
            return { root, sprite: addSprite(root, PAGE_ART.button) };
        };
        this.speed = button('Speed', C.speed);
        label(this.speed.root, 'Text', C.text, S.button, T.speed);
        this.speedGem = addSprite(makeNode('Gem', this.speed.root, C.icon), 'popups/icon_gem').node;
        this.speedAd = addSprite(makeNode('Ad', this.speed.root, C.icon), 'popups/icon_ad').node;
        this.speedCost = label(this.speed.root, 'Cost', C.cost, S.button, '', 'left');
        tap(this.speed.root, () => this.speedUp());
        this.build = button('Build', C.build);
        this.buildText = label(this.build.root, 'Text', C.text, S.button, T.build);
        this.buildCoin = addSprite(makeNode('Coin', this.build.root, C.icon), 'ui/icon_coin').node;
        this.buildCost = label(this.build.root, 'Cost', C.cost, S.button, '', 'left');
        tap(this.build.root, () => this.startBuild());

        this.coinBtns = [C.coinStep, C.coinMax].map((r, i) => {
            const b = button(i === 0 ? 'CoinStep' : 'CoinMax', r);
            const line = label(b.root, 'Line', C.coinLine, S.button, '');
            addSprite(makeNode('Coin', b.root, C.coinIcon), 'ui/icon_coin');
            const cost = label(b.root, 'Cost', C.coinCost, S.button, '', 'left');
            return { ...b, line, cost };
        });
        // One step on release, repeating while held; up to done on tap.
        const step = this.coinBtns[0].root;
        step.on(Node.EventType.TOUCH_START, () => {
            this.holding = true;
            this.stepped = false;
            this.holdNext = Date.now() + WORLD_SPEED_UI.holdDelaySec * 1000;
        });
        step.on(Node.EventType.TOUCH_END, () => {
            if (this.holding && !this.stepped && !this.list.dragged) {
                this.host.feedback('button');
                this.coinBuy(true);
            }
            this.holding = false;
        });
        step.on(Node.EventType.TOUCH_CANCEL, () => (this.holding = false));
        tap(this.coinBtns[1].root, () => this.coinMax());

        // Today's city orders.
        let y = ordersY;
        const strip = makeNode('OrdersStrip', content, { x: 0, y, w: width, h: W.stripH });
        addSprite(strip, KIT_SECTION.sprite).type = Sprite.Type.SLICED;
        label(strip, 'Text', { x: 0, y: 0, w: width, h: W.stripH - 4 }, { size: 30, color: '#FFFFFF', bold: true, outline: '#14463C', outlineWidth: 2 }, T.ordersHead);
        y += W.stripH + W.stripGap;
        label(content, 'OrdersNote', { x: 0, y, w: width, h: W.noteH - 6 }, { ...S.about, color: '#FFFFFF', outline: '#3A1E0C', outlineWidth: 2 }, T.ordersNote);
        y += W.noteH;
        const icons = { taps: 'order_tap', levels: 'order_upgrade', drones: 'order_drone' } as const;
        const R = W.row;
        this.orders = WORLD.orders.map((o, i) => {
            const row = makeNode(`Order${i}`, content, { x: 0, y: y + i * (W.rowH + W.rowGap), w: width, h: W.rowH });
            addSprite(row, PAGE_ART.row);
            addSprite(makeNode('Icon', row, R.icon), `${WORLD_BUNDLE}/${icons[o.kind]}`);
            label(row, 'Title', R.title, S.rowName, T.orders[o.kind], 'left');
            const value = label(row, 'Value', R.value, S.rowName, '');
            addSprite(makeNode('Track', row, R.track), 'popups/bar_task_track').type = Sprite.Type.SLICED;
            const fill = makeNode('Fill', row, R.track);
            addSprite(fill, 'popups/bar_task_fill').type = Sprite.Type.SLICED;
            tap(row, () => this.claim(i));
            return { value, fill };
        });
    }

    private refresh(): void {
        const P = WORLD_PAGE;
        const W = WORLD_FULL;
        const C = W.card;
        const T = WORLD_TEXT;
        const s = this.game.state;
        const now = Platform.now();
        const k = W.map.w / W.mapFrom.w;
        for (const c of CITIES) {
            const status = cityStatus(s, c);
            const marker = this.markers.get(c.id)!;
            const size = P.marker[status];
            const spot = CITY_MAP[c.id].marker;
            const z = (c.id === this.chosen ? P.chosenScale : 1) * k;
            const r = { x: (spot.x - W.mapFrom.x) * k - size.w * z / 2, y: (spot.y - W.mapFrom.y) * k - size.h * z / 2, w: size.w * z, h: size.h * z };
            placeNode(marker.node.parent!, r);
            resizeSprite(marker.node.parent!, r.w, r.h);
            setSprite(marker, `${WORLD_BUNDLE}/${status === 'building' ? 'marker_building' : status === 'locked' ? 'marker_locked' : 'marker_open'}`);
            marker.color = hex(status === 'available' ? P.availableTint : '#FFFFFF');
        }

        const open = Object.keys(s.perm.world.built).length;
        this.page.chipText.string = T.chip(open, CITIES.length);
        const b = s.perm.world.building;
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
        this.pizzaFrame.active = !showBuild;
        this.pizzaName.node.active = !showBuild;
        for (const n of [this.buildLeftLabel.node, this.buildTrack, this.buildFill]) n.active = showBuild;
        if (showBuild) {
            const left = this.shownLeft(now);
            this.buildLeftLabel.string = T.building(formatCountdown(left / 1000));
            const full = buildHours(city) * 3_600_000;
            const share = Math.max(0, Math.min(1, 1 - left / full));
            const r = { ...C.buildTrack, w: Math.max(C.buildTrack.h, C.buildTrack.w * share) };
            placeNode(this.buildFill, r);
            resizeSprite(this.buildFill, r.w, r.h);
        }
        setSprite(this.bonusIcon, BONUS_ICON[city.kind]);
        const pct = (v: number) => `${Math.round(v * 100)}%`;
        this.bonusName.string = INGREDIENT_KIND_NAME[city.kind];
        this.bonusValue.string = stars > 0 ? `+${pct(cityBonus(city, stars))}` : T.perStar(`+${pct(city.perStar)}`);
        this.now.string = status === 'locked' ? T.nowLocked(formatNumber(city.at))
            : status === 'building' ? T.nowBuilding
            : status === 'available' ? (b ? T.nowBusy : T.nowBuild)
            : nextStarCost(stars) === null ? T.nowMax : T.nowStars;

        this.game.cityOrders(now).forEach((o, i) => {
            const v = this.orders[i];
            const done = o.have >= o.target;
            v.value.string = o.claimed ? T.claimed : done ? T.claim : `${formatNumber(o.have)}/${formatNumber(o.target)}`;
            v.value.color = hex(done && !o.claimed ? WORLD_STYLE.claim.color : WORLD_STYLE.orderValue.color);
            const r = { ...W.row.track, w: Math.max(W.row.track.h, W.row.track.w * Math.min(1, o.have / o.target)) };
            placeNode(v.fill, r);
            resizeSprite(v.fill, r.w, r.h);
            v.fill.active = o.have > 0;
        });

        const gems = speedUpGems(s, now);
        // Gems while they can pay; otherwise a video while one is left today.
        this.speedByAd = !!b && (gems === null || gems > s.perm.gems) && this.game.adsLeft(now) > 0 && this.host.adReady();
        this.speedGem.active = !this.speedByAd;
        this.speedAd.active = this.speedByAd;
        setSprite(this.speed.sprite, gems !== null || this.speedByAd ? PAGE_ART.button : PAGE_ART.buttonOff);
        this.speedCost.string = this.speedByAd ? T.adSpeed(Math.round(WORLD.adSpeedShare * 100)) : gems !== null ? String(gems) : '-';
        // While the chosen branch builds, two coin buttons take the build
        // button's place (branch-speedup.md 4).
        const speeding = status === 'building';
        this.build.root.active = !speeding;
        this.coinBtns.forEach(c => (c.root.active = speeding));
        if (speeding) {
            const one = this.game.coinSpeedOffer(now);
            const all = this.game.coinSpeedBatch(now, Infinity);
            const can = this.game.coinSpeedBatch(now);
            const [stepBtn, maxBtn] = this.coinBtns;
            if (one) {
                stepBtn.line.string = T.coinCut(formatCountdown(one.cutMs / 1000));
                stepBtn.cost.string = formatNumber(one.cost);
                setSprite(stepBtn.sprite, one.cost <= s.run.coins ? PAGE_ART.button : PAGE_ART.buttonOff);
            }
            if (all && can && all.steps > 0) {
                // Not all affordable: as many steps as the coins pay for. Up to
                // the coin limit (all not done) the line is the cut, not "to done".
                const some = can.steps > 0 && can.steps < all.steps;
                maxBtn.line.string = some ? T.coinCut(formatCountdown(can.cutMs / 1000)) : all.done ? T.coinAll(formatCountdown(all.cutMs / 1000)) : T.coinCut(formatCountdown(all.cutMs / 1000));
                maxBtn.cost.string = formatNumber(some ? can.cost : all.cost);
                setSprite(maxBtn.sprite, can.steps > 0 ? PAGE_ART.button : PAGE_ART.buttonOff);
            }
            // Coins have cut all they may: both buttons grey, the video and gem button goes on.
            if (!one) {
                for (const c of this.coinBtns) {
                    c.line.string = T.coinCapped;
                    c.cost.string = '-';
                    setSprite(c.sprite, PAGE_ART.buttonOff);
                }
            }
        }
        const buildable = status === 'available' && !b;
        setSprite(this.build.sprite, buildable && this.game.branchCost(now) <= s.run.coins ? PAGE_ART.button : PAGE_ART.buttonOff);
        this.buildCoin.active = status === 'available';
        this.buildCost.node.active = status === 'available';
        if (status === 'open') this.buildText.string = T.open;
        else if (status === 'locked') this.buildText.string = T.lockedAt(formatNumber(city.at));
        else this.buildText.string = T.build;
        this.buildCost.string = status === 'available' ? formatNumber(this.game.branchCost(now)) : '';
        // Long texts take the whole button when there is no price.
        placeNode(this.buildText.node, status === 'available' ? C.text : { x: 12, y: C.text.y, w: C.build.w - 24, h: C.text.h });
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
        if (!offer) {
            if (say && this.game.state.perm.world.building) this.host.toast(WORLD_TEXT.coinCappedToast, 'now');
            return false;
        }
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
        if (!one) {
            if (this.game.state.perm.world.building) this.host.toast(WORLD_TEXT.coinCappedToast, 'now');
            return;
        }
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
            const coin = makeNode('FlyCoin', this.card, { x: 0, y: 0, w: F.size, h: F.size });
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
