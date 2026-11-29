import { EventTouch, Mask, Node, RichText, Sprite, UITransform } from 'cc';
import { ANIM } from '../config/anim';
import { EVENT } from '../config/analytics';
import { FeedbackId } from '../config/audio';
import { EFFECT_COLORS, ROW_LAYOUT, TEXT_STYLE } from '../config/mainLayout';
import { ROW_TEXT } from '../config/news';
import { TECH_STYLE, TECH_TEXT, TECH_WINDOW } from '../config/tech';
import { CardFamily } from '../config/upgrades';
import { formatNumber } from '../core/format';
import { Game } from '../core/game';
import { ScreenMetrics } from '../core/layout';
import { PanelCard, TechFamily } from '../core/panel';
import { Platform } from '../platform/Platform';
import { isClosing, overlayIn, overlayOut, press, punch, release } from './anim';
import { addDim, addSheet } from './Dialog';
import { placeCost } from './rowCost';
import { addLabel, addRichText, addSprite, colored, makeNode, onTap, placeNode, Rect, setSprite } from './ui';

export interface TechHost {
    toast(text: string, mode?: 'now' | 'front' | 'queue'): void;
    feedback(id: FeedbackId): void;
    save(): void;
    // Families with cards on offer, in skill-bar order.
    families(): TechFamily[];
    // Draws a card's picture inside `slot`, keeping its proportions.
    addIcon(parent: Node, slot: Rect, icon: string): void;
}

interface CardRow {
    id: string;
    text: RichText;
    button: Sprite;
    affordable?: boolean;
    shown?: string;
}

// The upgrade-card window (producer feedback 2026-11-29): opened from a
// family's tile in the skill bar, it lists that family's cards on offer, each
// with what it adds and a Buy button; opened from the "more" tile it lists
// every family under its own heading. It closes itself when nothing is left.
export class TechPanel {
    private readonly root: Node;
    private only: CardFamily | null = null;
    private content: Node | null = null;
    private viewportH = 0;
    private rows: CardRow[] = [];
    private key = '';
    private offset = 0;
    private dragStartY = 0;
    private dragStartOffset = 0;
    private dragged = false;
    private scale = 1;

    constructor(parent: Node, private readonly game: Game, private readonly m: ScreenMetrics, private readonly host: TechHost) {
        this.root = makeNode('Tech', parent, { x: 0, y: 0, w: 720, h: m.visibleHeight });
        this.root.active = false;
    }

    get isOpen(): boolean {
        return this.root.active && !isClosing(this.root);
    }

    // `only` shows one family; null shows them all.
    open(only: CardFamily | null): void {
        this.only = only;
        const families = this.shown();
        if (families.length === 0) return;
        this.build(families);
        this.root.active = true;
        overlayIn(this.root, 'dialog');
        this.host.feedback('dialog');
        this.refresh();
    }

    close(): void {
        if (!this.root.active) return;
        overlayOut(this.root, 'dialog', () => {
            this.root.active = false;
        });
    }

    // Each frame while open: prices met, cards bought elsewhere.
    update(): void {
        if (this.isOpen) this.refresh();
    }

    private shown(): TechFamily[] {
        const all = this.host.families();
        return this.only ? all.filter(f => f.id === this.only) : all;
    }

    private listHeight(families: readonly TechFamily[]): number {
        const W = TECH_WINDOW;
        const sections = families.length > 1 ? families.length * W.section.h : 0;
        return sections + families.reduce((n, f) => n + f.cards.length, 0) * W.row.pitch;
    }

    // The frame is sized for the cards on offer when it opens.
    private build(families: readonly TechFamily[]): void {
        const W = TECH_WINDOW;
        const S = TECH_STYLE;
        this.root.destroyAllChildren();
        addDim(this.root, { x: 0, y: 0, w: 720, h: this.m.visibleHeight });
        const usable = this.m.visibleHeight - this.m.safeTop - this.m.safeBottom;
        this.viewportH = Math.min(this.listHeight(families), W.maxRows * W.row.pitch);
        const box = { x: 0, y: 0, w: W.w, h: W.list.y + this.viewportH + W.bottom };
        this.scale = Math.min(1, usable / box.h);
        const sheet = addSheet(this.root, 'Sheet', box, 360, this.m.safeTop + usable / 2, this.scale);
        addSprite(makeNode('Panel', sheet, { x: 0, y: W.panelTop, w: W.w, h: box.h - W.panelTop }), 'popups/panel_green_gold').type = Sprite.Type.SLICED;
        addSprite(makeNode('Plate', sheet, W.plate), 'popups/plate_heading').type = Sprite.Type.SLICED;
        const one = families.length === 1 && this.only !== null;
        addLabel(makeNode('Title', sheet, W.title), one ? families[0].name : TECH_TEXT.title, S.title);
        const close = makeNode('Close', sheet, W.close);
        addSprite(close, 'ui/button_close');
        onTap(close, () => {
            this.host.feedback('button');
            this.close();
        });

        const view = { x: W.list.x, y: W.list.y, w: W.list.w, h: this.viewportH };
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
        this.key = '';
        this.offset = 0;
    }

    private refresh(): void {
        const families = this.shown();
        if (families.length === 0) {
            this.close();
            return;
        }
        const key = families.map(f => `${f.id}:${f.cards.map(c => c.id).join(',')}`).join('|');
        if (key !== this.key) {
            this.key = key;
            this.rebuildList(families);
        }
        const cards = families.flatMap(f => f.cards);
        this.rows.forEach((row, i) => {
            const c = cards[i];
            const text = this.cardText(c);
            if (text !== row.shown) {
                row.shown = text;
                row.text.string = text;
            }
            if (c.affordable !== row.affordable) {
                row.affordable = c.affordable;
                setSprite(row.button, c.affordable ? 'ui/button_buy' : 'ui/button_buy_disabled');
            }
        });
    }

    // What the card does, then what it adds now and how soon it pays back.
    private cardText(c: PanelCard): string {
        const payback = c.payback ? colored(` · ${c.payback}`, EFFECT_COLORS.extra) : '';
        const gain = c.gain ? `\n${colored(c.gain, EFFECT_COLORS.next)}${payback}` : '';
        return `${c.desc}${gain}`;
    }

    private rebuildList(families: readonly TechFamily[]): void {
        const W = TECH_WINDOW;
        const S = TECH_STYLE;
        const content = this.content!;
        content.destroyAllChildren();
        this.rows = [];
        const w = content.getComponent(UITransform)!.width;
        placeNode(content, { x: 0, y: 0, w, h: Math.max(this.viewportH, this.listHeight(families)) });
        const headed = families.length > 1;
        let y = 0;
        for (const f of families) {
            if (headed) {
                const head = makeNode(`Family_${f.id}`, content, { x: 0, y, w, h: W.section.h });
                addLabel(makeNode('Name', head, W.section.name), f.name, S.section, 'left');
                addLabel(makeNode('Owned', head, W.section.owned), TECH_TEXT.owned(f.owned, f.total), S.owned, 'right');
                y += W.section.h;
            }
            for (const c of f.cards) {
                const row = makeNode(`Card_${c.id}`, content, { x: 0, y, w, h: W.row.h });
                addSprite(row, 'ui/card_row');
                this.host.addIcon(row, W.icon, c.icon);
                addSprite(makeNode('Rule', row, W.rule), 'ui/divider');
                addLabel(makeNode('Name', row, W.name), c.name, S.name, 'left');
                const text = addRichText(makeNode('Text', row, W.text), S.text);
                const B = ROW_LAYOUT.button;
                const buy = makeNode('Buy', row, { x: w - B.w - W.buttonRight, y: (W.row.h - B.h) / 2, w: B.w, h: B.h });
                const button = addSprite(buy, 'ui/button_buy');
                addLabel(makeNode('Title', buy, ROW_LAYOUT.buttonTitle), ROW_TEXT.buy, TEXT_STYLE.buttonTitle);
                const coin = makeNode('Coin', buy, ROW_LAYOUT.buttonCoin);
                addSprite(coin, 'ui/icon_coin');
                const cost = addLabel(makeNode('Cost', buy, ROW_LAYOUT.buttonCost), '', TEXT_STYLE.buttonCost, 'left');
                placeCost(coin, cost, formatNumber(c.cost));
                buy.on(Node.EventType.TOUCH_START, () => press(buy));
                buy.on(Node.EventType.TOUCH_CANCEL, () => release(buy));
                buy.on(Node.EventType.TOUCH_END, () => {
                    release(buy);
                    if (!this.dragged) this.buy(c, row);
                });
                this.rows.push({ id: c.id, text, button });
                y += W.row.pitch;
            }
        }
        this.scrollTo(this.offset);
    }

    private buy(c: PanelCard, row: Node): void {
        if (!this.game.buyCard(c.id)) {
            this.host.feedback('button');
            punch(row.getChildByName('Buy')!, ANIM.punchSoft);
            this.host.toast(TECH_TEXT.noCoins(formatNumber(c.cost)), 'now');
            return;
        }
        Platform.track(EVENT.cardBuy, { id: c.id });
        this.host.feedback('buy');
        this.host.toast(TECH_TEXT.bought(c.name), 'now');
        this.host.save();
        this.refresh();
    }

    // Content is top-aligned at offset 0; positive offsets reveal lower rows.
    private scrollTo(offset: number): void {
        const content = this.content!;
        const contentH = content.getComponent(UITransform)!.height;
        const max = Math.max(0, contentH - this.viewportH);
        this.offset = Math.min(max, Math.max(0, offset));
        content.setPosition(0, (this.viewportH - contentH) / 2 + this.offset);
    }
}
