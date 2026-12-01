import { Label, Node, Sprite, UITransform } from 'cc';
import { SPEND_CONFIRM_TEXT } from '../config/news';
import { ConfirmSpend } from './confirm';
import { FeedbackId } from '../config/audio';
import { INGREDIENT_KIND_TEXT, INGREDIENTS, IngredientDef, PANTRY, PANTRY_BUNDLE, PANTRY_FRAMES, PANTRY_FULL, PANTRY_TEXT, RARITIES, RARITY_NAME } from '../config/pantry';
import { FULL_PAGE, PAGE_ABOUT, PAGE_ART } from '../config/fullPage';
import { formatNumber } from '../core/format';
import { Game } from '../core/game';
import { levelUpCost, PantryDrop } from '../core/pantry';
import { ScreenMetrics } from '../core/layout';
import { Platform } from '../platform/Platform';
import { buildFullPage, FullPageFrame, label, loadPageArt, ScrollList } from './FullPage';
import { isClosing, pageIn, pageOut } from './anim';
import { addSprite, hex, loadBundleFrames, makeNode, onTap, placeNode, Rect, resizeSprite, setSprite } from './ui';

export interface PantryHost {
    toast(text: string, mode?: 'now' | 'front' | 'queue'): void;
    // Asks before gems or medals are spent (view/confirm).
    confirm: ConfirmSpend;
    feedback(id: FeedbackId): void;
    save(): void;
    // The page area between the news bar and the bottom menu.
    page?: Rect | null;
}

interface TileView {
    def: IngredientDef;
    info: Label;
    fill: Node | null;
    shards: Label;
}

// The pantry as a full-screen page (docs/design/nav-pages-full.md): the free
// daily crate on the hero card (open it, or come back tomorrow), every
// ingredient by rarity three to a row, the day's market at the end. Tapping
// an ingredient levels it up when its shards allow, or says how to get more.
export class PantryPanel {
    private readonly root: Node;
    private built = false;
    private loading: Promise<boolean> | null = null;
    private page!: FullPageFrame;
    private kicker!: Label;
    private pity!: Label;
    private button!: Sprite;
    private buttonText!: Label;
    private list!: ScrollList;
    private tiles: TileView[] = [];
    private crateShown: boolean | null = null;

    constructor(parent: Node, private readonly game: Game, private readonly m: ScreenMetrics, private readonly host: PantryHost) {
        this.root = makeNode('Pantry', parent, { x: 0, y: 0, w: 720, h: m.visibleHeight });
        this.root.active = false;
    }

    get isOpen(): boolean {
        return this.root.active && !isClosing(this.root);
    }

    open(popups: Promise<boolean>): void {
        this.loading ??= Promise.all([popups, loadBundleFrames(PANTRY_BUNDLE, PANTRY_FRAMES), loadPageArt('pantry')]).then(([ok, missing, bg]) => {
            if (missing.length + bg.length > 0) console.warn(`MISSING_FRAMES ${[...missing, ...bg].join(',')}`);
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
            pageIn(this.root);
            this.rebuild();
        });
    }

    close(): void {
        pageOut(this.root);
    }

    // Each frame while open: the gems, and the crate after midnight.
    update(): void {
        if (!this.root.active || !this.built) return;
        this.page.chipText.string = formatNumber(this.game.state.perm.gems);
        if (this.game.crateReady(Platform.now()) !== this.crateShown) this.refreshCrate();
    }

    private build(): void {
        const F = FULL_PAGE;
        const P = PANTRY_FULL;
        const H = P.hero;
        const S = F.style;
        const T = PANTRY_TEXT;
        const area = this.host.page ?? { x: 0, y: 0, w: 720, h: this.m.visibleHeight };
        this.page = buildFullPage(this.root, area, 'pantry', T.title, PAGE_ABOUT.pantry, 'popups/icon_gem');
        const root = this.page.root;

        const hero = makeNode('Hero', root, { x: F.margin, y: this.page.top, w: area.w - 2 * F.margin, h: P.heroH });
        addSprite(hero, PAGE_ART.hero);
        const crate = makeNode('Crate', hero, H.crate);
        addSprite(crate, `${PANTRY_BUNDLE}/crate`);
        this.kicker = label(hero, 'Kicker', H.kicker, S.heroText, '', 'left');
        label(hero, 'Name', H.name, S.heroTitle, T.crate, 'left');
        this.pity = label(hero, 'Pity', H.pity, S.heroGood, '', 'left');
        // The crate's odds are public (longterm.md B).
        const w = PANTRY.crate.weights;
        const total = RARITIES.reduce((a, r) => a + w[r], 0);
        const pct = (r: keyof typeof w) => Math.round(w[r] / total * 100);
        const odds = label(hero, 'Odds', H.odds, S.rowNote, T.oddsShort(pct('common'), pct('rare'), pct('legendary')), 'left');
        odds.enableWrapText = true;
        const button = makeNode('Open', hero, H.button);
        this.button = addSprite(button, PAGE_ART.button);
        this.buttonText = label(button, 'Text', { x: 0, y: 0, w: H.button.w, h: H.button.h }, S.button, '');
        onTap(button, () => {
            this.host.feedback('button');
            this.openCrate();
        });

        const top = this.page.top + P.heroH + F.gap;
        this.list = new ScrollList(root, { x: F.margin, y: top, w: area.w - 2 * F.margin, h: area.h - top - F.bottomPad });
    }

    private rebuild(): void {
        this.page.chipText.string = formatNumber(this.game.state.perm.gems);
        this.refreshCrate();
        this.rebuildList();
    }

    private refreshCrate(): void {
        const T = PANTRY_TEXT;
        const ready = this.game.crateReady(Platform.now());
        this.crateShown = ready;
        this.kicker.string = ready ? T.ready : T.tomorrow;
        this.buttonText.string = ready ? T.open : T.opened;
        setSprite(this.button, ready ? PAGE_ART.button : PAGE_ART.buttonOff);
        const p = this.game.state.perm.pantry;
        this.pity.string = T.pity(Math.max(1, PANTRY.crate.pityDays - p.sinceLegendary));
    }

    // The hint, then each rarity's strip and tiles, then the market.
    private rebuildList(): void {
        const P = PANTRY_FULL;
        const S = FULL_PAGE.style;
        const T = PANTRY_TEXT;
        const width = this.list.viewport.getComponent(UITransform)!.width;
        const rowsOf = (n: number) => Math.ceil(n / 3);
        const section = (n: number) => P.stripH + P.stripGap + rowsOf(n) * (P.tile.h + P.tileGap.y) - P.tileGap.y + P.sectionGap;
        const offers = this.game.marketOffers(Platform.now());
        let height = P.hintH;
        for (const r of RARITIES) height += section(INGREDIENTS.filter(i => i.rarity === r).length);
        height += section(offers.length);
        this.list.clear();
        this.list.setHeight(height);
        const content = this.list.content;
        this.tiles = [];

        label(content, 'Hint', { x: 0, y: 0, w: width, h: P.hintH - 8 }, { ...S.about, color: '#FFFFFF', outline: '#3A1E0C', outlineWidth: 2 }, T.hint);
        let y = P.hintH;
        const strip = (key: string, text: string) => {
            const s = makeNode(`Strip_${key}`, content, { x: 0, y, w: width, h: P.stripH });
            addSprite(s, P.stripSprite[key]);
            label(s, 'Text', { x: 0, y: 0, w: width, h: P.stripH - 4 }, { size: 30, color: '#FFFFFF', bold: true, outline: '#14463C', outlineWidth: 2 }, text);
            y += P.stripH + P.stripGap;
        };
        const tileAt = (i: number): Rect => ({
            x: (i % 3) * (P.tile.w + P.tileGap.x) + (width - (3 * P.tile.w + 2 * P.tileGap.x)) / 2,
            y: y + Math.floor(i / 3) * (P.tile.h + P.tileGap.y),
            w: P.tile.w, h: P.tile.h,
        });
        for (const rarity of RARITIES) {
            const defs = INGREDIENTS.filter(i => i.rarity === rarity);
            strip(rarity, RARITY_NAME[rarity]);
            defs.forEach((def, i) => this.tiles.push(this.buildTile(def, tileAt(i))));
            y += rowsOf(defs.length) * (P.tile.h + P.tileGap.y) - P.tileGap.y + P.sectionGap;
        }
        strip('market', T.market);
        offers.forEach((o, i) => this.buildOffer(o, tileAt(i)));
    }

    private buildTile(def: IngredientDef, rect: Rect): TileView {
        const P = PANTRY_FULL;
        const R = P.tileParts;
        const S = FULL_PAGE.style;
        const level = this.game.state.perm.pantry.levels[def.id] ?? 0;
        const tile = makeNode(`Ingredient_${def.id}`, this.list.content, rect);
        addSprite(tile, PAGE_ART.tile);
        const icon = addSprite(makeNode('Icon', tile, R.icon), `${PANTRY_BUNDLE}/ing_${def.id}`);
        label(tile, 'Name', R.name, { ...S.rowName, size: 24 }, def.name);
        let fill: Node | null = null;
        if (level <= 0) {
            icon.color = hex(P.lockedTint);
            addSprite(makeNode('Lock', tile, R.lock), 'ui/kit/lock_badge');
        } else {
            addSprite(makeNode('Track', tile, R.track), 'popups/bar_task_track').type = Sprite.Type.SLICED;
            fill = makeNode('Fill', tile, R.track);
            addSprite(fill, 'popups/bar_task_fill').type = Sprite.Type.SLICED;
        }
        const info = label(tile, 'Info', R.info, { ...S.rowText, size: 20 }, '');
        const shards = label(tile, 'Shards', R.shards, { ...S.chipSmall, size: 18 }, '');
        const view: TileView = { def, info, fill, shards };
        this.refreshTile(view);
        onTap(tile, () => {
            if (this.list.dragged) return;
            this.host.feedback('button');
            this.onTileTap(def);
        });
        return view;
    }

    private refreshTile(v: TileView): void {
        const P = PANTRY_FULL;
        const T = PANTRY_TEXT;
        const p = this.game.state.perm.pantry;
        const level = p.levels[v.def.id] ?? 0;
        if (level <= 0) {
            v.info.string = T.find;
            v.shards.string = '';
            return;
        }
        v.info.string = `${T.level(level)} · ${INGREDIENT_KIND_TEXT[v.def.kind](`${Math.round(v.def.per * level * 100)}%`)}`;
        const cost = levelUpCost(this.game.state, v.def.id);
        const have = p.shards[v.def.id] ?? 0;
        v.shards.string = cost === null ? T.maxed : `${have}/${cost}`;
        const share = cost === null ? 1 : Math.min(1, have / cost);
        const r = P.tileParts.track;
        const w = Math.max(r.h, r.w * share);
        placeNode(v.fill!, { ...r, w });
        resizeSprite(v.fill!, w, r.h);
        v.fill!.active = share > 0;
    }

    private buildOffer(o: { id: string; price: number; shards: number; bought: boolean }, rect: Rect): void {
        const P = PANTRY_FULL;
        const R = P.tileParts;
        const S = FULL_PAGE.style;
        const tile = makeNode(`Offer_${o.id}`, this.list.content, rect);
        addSprite(tile, PAGE_ART.tile);
        addSprite(makeNode('Icon', tile, R.icon), `${PANTRY_BUNDLE}/ing_${o.id}`);
        label(tile, 'Qty', R.qty, { ...S.rowName, size: 24 }, PANTRY_TEXT.shardsQty(o.shards));
        const price = makeNode('Price', tile, R.price);
        const chip = addSprite(price, PAGE_ART.chip);
        addSprite(makeNode('Gem', price, R.priceIcon), 'popups/icon_gem');
        label(price, 'Cost', R.priceText, S.chipSmall, String(o.price));
        if (o.bought) chip.color = hex(P.soldTint);
        onTap(tile, () => {
            if (this.list.dragged) return;
            this.host.feedback('button');
            this.buy(o.id, o.bought, o.price);
        });
    }

    private onTileTap(def: IngredientDef): void {
        const T = PANTRY_TEXT;
        const p = this.game.state.perm.pantry;
        if (!p.levels[def.id]) {
            this.host.toast(T.notFound(def.name), 'now');
            return;
        }
        const cost = levelUpCost(this.game.state, def.id);
        if (cost === null) return;
        if (!this.game.upgradeIngredient(def.id)) {
            this.host.toast(T.needShards(def.name, cost - (p.shards[def.id] ?? 0)), 'now');
            return;
        }
        this.host.feedback('buy');
        this.host.toast(T.upgraded(def.name, p.levels[def.id]), 'now');
        this.host.save();
        for (const t of this.tiles) if (t.def.id === def.id) this.refreshTile(t);
    }

    private openCrate(): void {
        const drops = this.game.openCrate(Platform.now());
        if (!drops) {
            this.host.toast(PANTRY_TEXT.tomorrow, 'now');
            return;
        }
        this.host.feedback('achievement');
        this.host.toast(PANTRY_TEXT.drops(drops.map(d => this.dropText(d)).join(', ')), 'now');
        this.host.save();
        this.rebuild();
    }

    private dropText(d: PantryDrop): string {
        const name = INGREDIENTS.find(i => i.id === d.id)!.name;
        return d.isNew ? PANTRY_TEXT.dropNew(name) : PANTRY_TEXT.dropShards(name, d.shards);
    }

    private buy(id: string, bought: boolean, price: number): void {
        const T = PANTRY_TEXT;
        if (bought) {
            this.host.toast(T.soldOut, 'now');
            return;
        }
        if (this.game.state.perm.gems < price) {
            this.host.toast(T.noGems, 'now');
            return;
        }
        const name = INGREDIENTS.find(d => d.id === id)?.name ?? '';
        this.host.confirm({ gems: price, what: SPEND_CONFIRM_TEXT.what.market(name) }, () => {
            const drop = this.game.buyOffer(Platform.now(), id);
            if (!drop) return;
            this.host.feedback('buy');
            this.host.toast(T.bought(this.dropText(drop)), 'now');
            this.host.save();
            this.rebuild();
        });
    }
}
