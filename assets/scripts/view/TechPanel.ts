import { EventTouch, Label, Mask, Node, RichText, Sprite, UITransform } from 'cc';
import { ANIM } from '../config/anim';
import { EVENT } from '../config/analytics';
import { FeedbackId } from '../config/audio';
import { EFFECT_COLORS } from '../config/mainLayout';
import { ROW_TEXT } from '../config/news';
import { TECH_STYLE, TECH_TEXT, TECH_WINDOW } from '../config/tech';
import { KIT_CLOSE, KIT_FRAME, KIT_SECTION } from '../config/popupPages';
import { CardFamily } from '../config/upgrades';
import { formatNumber } from '../core/format';
import { Game } from '../core/game';
import { kitFrameRects } from '../core/kitFrame';
import { ScreenMetrics } from '../core/layout';
import { PanelCard, TechFamily } from '../core/panel';
import { Platform } from '../platform/Platform';
import { isClosing, overlayIn, overlayOut, press, punch, release, sheen } from './anim';
import { addDim, addSheet } from './Dialog';
import { CostBox, placeCost } from './rowCost';
import { addLabel, addRichText, addSprite, colored, makeNode, placeNode, Rect, setSprite } from './ui';

export interface TechHost {
    toast(text: string, mode?: 'now' | 'front' | 'queue'): void;
    feedback(id: FeedbackId): void;
    save(): void;
    // Families with cards on offer, in skill-bar order.
    families(): TechFamily[];
    // Draws a card's picture inside `slot`, keeping its proportions.
    addIcon(parent: Node, slot: Rect, icon: string): void;
}

const BUY_BOX: CostBox = { w: TECH_WINDOW.buy.w, coin: TECH_WINDOW.buyCoin, cost: TECH_WINDOW.buyCost, size: TECH_STYLE.buyCost.size };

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
    private owned: Label | null = null;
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

    // The frame (approved S3A) is sized for the cards on offer when it opens.
    private build(families: readonly TechFamily[]): void {
        const W = TECH_WINDOW;
        const S = TECH_STYLE;
        // Detach the old dim and sheet now: destroyAllChildren only removes them
        // at the end of the frame, so overlayIn found the old 'Dim' and faded
        // the new one in as body, to full black (every second opening).
        for (const old of [...this.root.children]) {
            old.removeFromParent();
            old.destroy();
        }
        addDim(this.root, { x: 0, y: 0, w: 720, h: this.m.visibleHeight });
        const usable = this.m.visibleHeight - this.m.safeTop - this.m.safeBottom;
        this.viewportH = Math.min(this.listHeight(families), W.maxRows * W.row.pitch);
        const one = families.length === 1 && this.only !== null;
        // Only one family's window has the owned plate under the rail; the
        // full list starts right under the rail (its section strips say it).
        const listY = one ? W.list.y : W.list.yNoOwned;
        const box = { x: 0, y: 0, w: W.w, h: listY + this.viewportH + W.bottom };
        this.scale = Math.min(1, usable / box.h);
        const sheet = addSheet(this.root, 'Sheet', box, 360, this.m.safeTop + usable / 2, this.scale);
        const sliced = (name: string, r: Rect, path: string) => {
            const n = makeNode(name, sheet, r);
            addSprite(n, path).type = Sprite.Type.SLICED;
            return n;
        };
        // Kit frame (大总管 2026-11-30)：标题条以旧标题牌为中心、旧牌去掉，关闭钮放到条上。
        const kit = kitFrameRects({ x: 0, y: W.panelTop, w: W.w, h: box.h - W.panelTop }, { plate: W.plate });
        sliced('Panel', kit.frame, KIT_FRAME.sprite);
        // The kit close button sits on the rail's right end; the title keeps
        // the same margin on both sides so it stays centred and clear of it.
        const title = kit.titleClear(kit.close.x);
        addLabel(makeNode('Title', sheet, title), one ? families[0].name : TECH_TEXT.title, KIT_FRAME.titleStyle);
        if (one) {
            const owned = sliced('Owned', W.owned, 'popups/tech_owned');
            this.owned = addLabel(makeNode('Text', owned, { x: 0, y: 0, w: W.owned.w, h: W.owned.h }), '', S.owned);
        } else this.owned = null;
        const close = makeNode('Close', sheet, kit.close);
        addSprite(close, KIT_CLOSE.sprite);
        close.on(Node.EventType.TOUCH_START, () => press(close));
        close.on(Node.EventType.TOUCH_CANCEL, () => release(close));
        close.on(Node.EventType.TOUCH_END, () => {
            release(close);
            this.host.feedback('button');
            this.close();
        });

        const view = { x: W.list.x, y: listY, w: W.list.w, h: this.viewportH };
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
        if (this.owned) {
            const text = TECH_TEXT.owned(families[0].owned, families[0].total);
            if (this.owned.string !== text) this.owned.string = text;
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
                const became = row.affordable === false && c.affordable;
                row.affordable = c.affordable;
                setSprite(row.button, c.affordable ? 'ui/button_buy' : 'ui/button_buy_disabled');
                if (became) sheen(row.button.node.parent!);
            }
        });
    }

    // What the card does, then (in green) what it adds now, and how soon
    // it pays back.
    private cardText(c: PanelCard): string {
        const gain = c.gain ? `\n${colored(c.gain, EFFECT_COLORS.next)}` : '';
        const payback = c.payback ? `\n${c.payback}` : '';
        return `${c.desc}${gain}${payback}`;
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
                const strip = makeNode('Strip', head, { x: 0, y: W.section.strip.y, w, h: W.section.strip.h });
                addSprite(strip, KIT_SECTION.sprite).type = Sprite.Type.SLICED;
                addLabel(makeNode('Name', head, W.section.name), f.name, KIT_SECTION.style, 'left');
                addLabel(makeNode('Owned', head, W.section.owned), TECH_TEXT.owned(f.owned, f.total), KIT_SECTION.side, 'right');
                y += W.section.h;
            }
            for (const c of f.cards) {
                const row = makeNode(`Card_${c.id}`, content, { x: 0, y, w, h: W.row.h });
                addSprite(row, 'popups/tech_row').type = Sprite.Type.SLICED;
                addSprite(makeNode('Tile', row, W.tile), 'popups/tech_icon_tile').type = Sprite.Type.SLICED;
                this.host.addIcon(row, W.icon, c.icon);
                addSprite(makeNode('Rule', row, W.rule), 'ui/divider');
                addLabel(makeNode('Name', row, W.name), c.name, S.name, 'left');
                const text = addRichText(makeNode('Text', row, W.text), S.text);
                const buy = makeNode('Buy', row, W.buy);
                const button = addSprite(buy, 'ui/button_buy');
                addLabel(makeNode('Title', buy, W.buyTitle), ROW_TEXT.buy, S.buyTitle);
                const coin = makeNode('Coin', buy, W.buyCoin);
                addSprite(coin, 'ui/icon_coin');
                const cost = addLabel(makeNode('Cost', buy, W.buyCost), '', S.buyCost, 'left');
                placeCost(coin, cost, formatNumber(c.cost), BUY_BOX);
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
