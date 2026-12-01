import { EventTouch, Label, Mask, Node, Sprite, UITransform } from 'cc';
import { SPEND_CONFIRM_TEXT } from '../config/news';
import { ConfirmSpend } from './confirm';
import { FeedbackId } from '../config/audio';
import { LocalRect } from '../config/mainLayout';
import { INGREDIENT_KIND_TEXT, INGREDIENTS, IngredientDef, PANTRY, PANTRY_BUNDLE, PANTRY_FRAMES, PANTRY_PAGE, PANTRY_STYLE, PANTRY_TEXT, RARITIES, RARITY_NAME } from '../config/pantry';
import { Game } from '../core/game';
import { levelUpCost, PantryDrop } from '../core/pantry';
import { ScreenMetrics } from '../core/layout';
import { Platform } from '../platform/Platform';
import { addKitFrame, mountSheet, rel } from './Dialog';
import { kitFrameRects } from '../core/kitFrame';
import { closePanel, isClosing, overlayIn, pageIn, pageOut } from './anim';
import { addLabel, addSprite, hex, loadBundleFrames, makeNode, onTap, placeNode, Rect, resizeSprite } from './ui';

export interface PantryHost {
    toast(text: string, mode?: 'now' | 'front' | 'queue'): void;
    // Asks before gems or medals are spent (view/confirm).
    confirm: ConfirmSpend;
    feedback(id: FeedbackId): void;
    save(): void;
    // Set: shown as a page between the news bar and the bottom menu, without
    // its close button (view/Dialog mountSheet).
    page?: Rect | null;
}

interface CardView {
    def: IngredientDef;
    level: Label | null;
    bonus: Label | null;
    fill: Node | null;
    shards: Label;
}

// The pantry (approved I4): the free daily crate, every ingredient by rarity
// in a scrolling list, and the day's market. Tapping an ingredient levels it
// up when its shards allow, or says how to get more. Built on first open,
// once the pantry and popups bundles are in.
export class PantryPanel {
    private readonly root: Node;
    private built = false;
    private loading: Promise<boolean> | null = null;
    private box: LocalRect = { x: 0, y: 0, w: 720, h: 0 };
    private sheet!: Node;
    private content!: Node;
    private openLabel!: Label;
    private openButton!: Sprite;
    private pity!: Label;
    private cards: CardView[] = [];
    private offers: Node[] = [];
    private offset = 0;
    private dragStartY = 0;
    private dragStartOffset = 0;
    private dragged = false;
    private scale = 1;

    constructor(parent: Node, private readonly game: Game, private readonly m: ScreenMetrics, private readonly host: PantryHost) {
        this.root = makeNode('Pantry', parent, { x: 0, y: 0, w: 720, h: m.visibleHeight });
        this.root.active = false;
    }

    get isOpen(): boolean {
        return this.root.active && !isClosing(this.root);
    }

    // Waits for the popups bundle (passed in) and its own art.
    open(popups: Promise<boolean>): void {
        this.loading ??= Promise.all([popups, loadBundleFrames(PANTRY_BUNDLE, PANTRY_FRAMES)]).then(([ok, missing]) => {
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
            // As a bottom menu page it swaps in place (the menu button
            // already clicked); as a popup it rises with its sound.
            if (this.host.page) pageIn(this.root);
            else {
                overlayIn(this.root, 'panel');
                this.host.feedback('dialog');
            }
            this.rebuild();
        });
    }

    close(): void {
        if (this.host.page) pageOut(this.root);
        else closePanel(this.root);
    }

    private build(): void {
        const P = PANTRY_PAGE;
        const S = PANTRY_STYLE;
        const T = PANTRY_TEXT;
        // Kit frame (公共组件批次 2): the rail is centred on the old plate.
        const kit = kitFrameRects(P.panel, { plate: P.plate });
        const top = Math.min(P.plate.y, kit.frame.y);
        this.box = { x: 0, y: top, w: 720, h: P.panel.y + P.panel.h - top };
        const mounted = mountSheet(this.root, this.m, this.box, this.host.page ?? null);
        this.scale = mounted.scale;
        const sheet = mounted.sheet;
        this.sheet = sheet;
        const at = (r: LocalRect) => rel(r, this.box);
        const sprite = (name: string, r: LocalRect, path: string, sliced = false) => {
            const s = addSprite(makeNode(name, sheet, at(r)), path);
            if (sliced) s.type = Sprite.Type.SLICED;
            return s;
        };

        // One way out everywhere, page or popup (狗腿子 2026-12-01).
        const { close } = addKitFrame(sheet, at, kit, T.title, !this.host.page);
        onTap(close, () => {
            this.host.feedback('button');
            this.close();
        });

        sprite('CratePanel', P.cratePanel, 'popups/row_settings', true);
        const crate = makeNode('Crate', sheet, at(P.crate));
        addSprite(crate, `${PANTRY_BUNDLE}/crate`);
        // The crate's odds are public (longterm.md B).
        onTap(crate, () => {
            const w = PANTRY.crate.weights;
            const total = RARITIES.reduce((a, r) => a + w[r], 0);
            const pct = (r: keyof typeof w) => Math.round(w[r] / total * 100);
            this.host.toast(T.odds(pct('common'), pct('rare'), pct('legendary')), 'now');
        });
        sprite('CrateRule', P.crateRule, 'popups/setting_divider');
        addLabel(makeNode('CrateTitle', sheet, at(P.crateTitle)), T.crate, S.crateTitle).overflow = Label.Overflow.SHRINK;
        const open = makeNode('Open', sheet, at(P.crateOpen));
        this.openButton = addSprite(open, 'popups/button_confirm');
        this.openButton.type = Sprite.Type.SLICED;
        this.openLabel = addLabel(makeNode('OpenText', sheet, at(P.crateOpenText)), T.open, S.open);
        this.openLabel.overflow = Label.Overflow.SHRINK;
        onTap(open, () => this.openCrate());
        this.pity = addLabel(makeNode('Pity', sheet, at(P.pity)), '', S.pity);
        this.pity.overflow = Label.Overflow.SHRINK;

        const view = at(P.viewport);
        const viewport = makeNode('List', sheet, view);
        viewport.addComponent(Mask);
        this.content = makeNode('Content', viewport, { x: 0, y: 0, w: view.w, h: view.h });
        viewport.on(Node.EventType.TOUCH_START, (e: EventTouch) => {
            this.dragStartY = e.getUILocation().y;
            this.dragStartOffset = this.offset;
            this.dragged = false;
        });
        viewport.on(Node.EventType.TOUCH_MOVE, (e: EventTouch) => {
            const dy = (e.getUILocation().y - this.dragStartY) / this.scale;
            if (Math.abs(dy) > 8) this.dragged = true;
            this.scrollTo(this.dragStartOffset + dy);
        });

        sprite('MarketPanel', P.marketPanel, 'popups/row_settings', true);
        sprite('MarketRibbon', P.marketRibbon, P.ribbonSprite.market, true);
        addLabel(makeNode('MarketTitle', sheet, at(P.marketTitle)), T.market, S.ribbon);
    }

    // Everything from the current state; the list keeps its scroll.
    private rebuild(): void {
        this.refreshCrate();
        this.rebuildList();
        this.rebuildMarket();
    }

    private refreshCrate(): void {
        const now = Platform.now();
        const ready = this.game.crateReady(now);
        this.openLabel.string = ready ? PANTRY_TEXT.open : PANTRY_TEXT.opened;
        this.openButton.color = hex(ready ? '#FFFFFF' : PANTRY_PAGE.soldTint);
        const p = this.game.state.perm.pantry;
        this.pity.string = PANTRY_TEXT.pity(Math.max(1, PANTRY.crate.pityDays - p.sinceLegendary));
    }

    private rebuildList(): void {
        const P = PANTRY_PAGE;
        const S = PANTRY_STYLE;
        const levels = this.game.state.perm.pantry.levels;
        this.content.removeAllChildren();
        this.cards = [];
        let y = 0;
        const parts: (() => void)[] = [];
        for (const rarity of RARITIES) {
            const defs = INGREDIENTS.filter(i => i.rarity === rarity);
            const rows = Math.ceil(defs.length / 2);
            const bandY = y + P.ribbonToBand;
            const bandH = P.bandToCard + rows * P.rowPitch - (P.rowPitch - P.card.h) + P.cardToBandEnd;
            const top = y;
            parts.push(() => {
                const band = addSprite(makeNode(`Band_${rarity}`, this.content, { x: P.bandX, y: bandY, w: P.bandW, h: bandH }), 'popups/row_settings');
                band.type = Sprite.Type.SLICED;
                const ribbon = addSprite(makeNode(`Ribbon_${rarity}`, this.content, { x: P.ribbon.x, y: top, w: P.ribbon.w, h: P.ribbon.h }), P.ribbonSprite[rarity]);
                ribbon.type = Sprite.Type.SLICED;
                addLabel(makeNode(`RibbonText_${rarity}`, this.content, { x: P.ribbon.x, y: top, w: P.ribbon.w, h: P.ribbon.h - 4 }), RARITY_NAME[rarity], S.ribbon);
                defs.forEach((def, i) => {
                    const x = P.columns[i % 2];
                    const cy = bandY + P.bandToCard + Math.floor(i / 2) * P.rowPitch;
                    this.cards.push(this.buildCard(def, levels[def.id] ?? 0, { x, y: cy, w: P.card.w, h: P.card.h }));
                });
            });
            y = bandY + bandH + P.bandToRibbon;
        }
        const w = this.content.getComponent(UITransform)!.width;
        placeNode(this.content, { x: 0, y: 0, w, h: Math.max(P.viewport.h, y) });
        for (const build of parts) build();
        this.scrollTo(this.offset);
    }

    private buildCard(def: IngredientDef, level: number, rect: LocalRect): CardView {
        const P = PANTRY_PAGE;
        const S = PANTRY_STYLE;
        const card = makeNode(`Ingredient_${def.id}`, this.content, rect);
        const frame = addSprite(card, `${PANTRY_BUNDLE}/frame_${def.rarity}`);
        frame.type = Sprite.Type.SLICED;
        const owned = level > 0;
        const icon = addSprite(makeNode('Icon', card, P.icon), `${PANTRY_BUNDLE}/ing_${def.id}`);
        if (!owned) {
            icon.color = hex(P.lockedTint);
            addSprite(makeNode('Lock', card, P.lock), 'ui/badge_lock');
        }
        addSprite(makeNode('Rule', card, P.rule), 'popups/setting_divider');
        addLabel(makeNode('Name', card, P.name), def.name, S.name, 'left').overflow = Label.Overflow.SHRINK;
        const track = addSprite(makeNode('Track', card, P.track), owned ? 'popups/bar_task_track' : `${PANTRY_BUNDLE}/bar_locked`);
        track.type = Sprite.Type.SLICED;
        let levelLabel: Label | null = null;
        let bonus: Label | null = null;
        let fill: Node | null = null;
        if (owned) {
            addSprite(makeNode('LevelPill', card, P.levelPill), `${PANTRY_BUNDLE}/level_pill`).type = Sprite.Type.SLICED;
            levelLabel = addLabel(makeNode('Level', card, P.level), '', S.level);
            bonus = addLabel(makeNode('Bonus', card, P.bonus), '', S.bonus, 'left');
            bonus.overflow = Label.Overflow.SHRINK;
            fill = makeNode('Fill', card, P.fill);
            addSprite(fill, 'popups/bar_task_fill').type = Sprite.Type.SLICED;
        }
        const shards = addLabel(makeNode('Shards', card, P.shards), '', S.shards);
        const view: CardView = { def, level: levelLabel, bonus, fill, shards };
        this.refreshCard(view);
        onTap(card, () => {
            if (this.dragged) return;
            this.host.feedback('button');
            this.onCardTap(def);
        });
        return view;
    }

    private refreshCard(v: CardView): void {
        const P = PANTRY_PAGE;
        const T = PANTRY_TEXT;
        const p = this.game.state.perm.pantry;
        const level = p.levels[v.def.id] ?? 0;
        if (level <= 0) {
            v.shards.string = `0/${PANTRY.levelCost[0]}`;
            return;
        }
        v.level!.string = T.level(level);
        v.bonus!.string = INGREDIENT_KIND_TEXT[v.def.kind](`${Math.round(v.def.per * level * 100)}%`);
        const cost = levelUpCost(this.game.state, v.def.id);
        const have = p.shards[v.def.id] ?? 0;
        v.shards.string = cost === null ? T.maxed : `${have}/${cost}`;
        const share = cost === null ? 1 : Math.min(1, have / cost);
        const r = { ...P.fill, w: Math.max(P.fill.h, P.fill.w * share) };
        placeNode(v.fill!, r);
        resizeSprite(v.fill!, r.w, r.h);
        v.fill!.active = share > 0;
    }

    private onCardTap(def: IngredientDef): void {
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
        for (const c of this.cards) if (c.def.id === def.id) this.refreshCard(c);
    }

    private openCrate(): void {
        const drops = this.game.openCrate(Platform.now());
        if (!drops) return;
        this.host.feedback('achievement');
        this.host.toast(PANTRY_TEXT.drops(drops.map(d => this.dropText(d)).join(', ')), 'now');
        this.host.save();
        this.rebuild();
    }

    private dropText(d: PantryDrop): string {
        const name = INGREDIENTS.find(i => i.id === d.id)!.name;
        return d.isNew ? PANTRY_TEXT.dropNew(name) : PANTRY_TEXT.dropShards(name, d.shards);
    }

    private rebuildMarket(): void {
        const P = PANTRY_PAGE;
        const S = PANTRY_STYLE;
        for (const n of this.offers) n.destroy();
        this.offers = [];
        const at = (r: LocalRect) => rel(r, this.box);
        this.game.marketOffers(Platform.now()).forEach((o, i) => {
            const card = makeNode(`Offer${i}`, this.sheet, at({ x: P.offers[i], y: P.offerY, ...P.offer }));
            addSprite(card, `${PANTRY_BUNDLE}/market_card`).type = Sprite.Type.SLICED;
            addSprite(makeNode('Icon', card, P.offerIcon), `${PANTRY_BUNDLE}/ing_${o.id}`);
            addLabel(makeNode('Qty', card, P.offerQty), `×${o.shards}`, S.qty, 'right');
            const price = addSprite(makeNode('Price', card, P.offerPrice), 'popups/button_gem');
            price.type = Sprite.Type.SLICED;
            addSprite(makeNode('Gem', card, P.offerGem), 'popups/icon_gem');
            addLabel(makeNode('Cost', card, P.offerCost), String(o.price), S.cost);
            if (o.bought) price.color = hex(P.soldTint);
            onTap(card, () => {
                this.host.feedback('button');
                this.buy(o.id, o.bought, o.price);
            });
            this.offers.push(card);
        });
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

    // Content is top-aligned at offset 0; positive offsets reveal lower rows.
    private scrollTo(offset: number): void {
        const contentH = this.content.getComponent(UITransform)!.height;
        const max = Math.max(0, contentH - PANTRY_PAGE.viewport.h);
        this.offset = Math.min(max, Math.max(0, offset));
        this.content.setPosition(0, (PANTRY_PAGE.viewport.h - contentH) / 2 + this.offset);
    }
}
