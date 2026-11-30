import { EventTouch, Label, Mask, Node, Sprite, UITransform } from 'cc';
import { ACHIEVEMENT_LIST_TEXT } from '../config/achievements';
import { FeedbackId } from '../config/audio';
import { COLLECTION_PAGE, COLLECTION_STYLE, COLLECTION_TEXT } from '../config/collection';
import { LocalRect } from '../config/mainLayout';
import { KIT_FRAME } from '../config/popupPages';
import { collectionCards } from '../core/collection';
import { kitFrameRects } from '../core/kitFrame';
import { ScreenMetrics } from '../core/layout';
import { GameState } from '../core/state';
import { addDim, addSheet, rel } from './Dialog';
import { closePanel, isClosing, overlayIn } from './anim';
import { addLabel, addSprite, makeNode, onTap, placeNode } from './ui';

export interface CollectionHost {
    state(): GameState;
    // The big pizza's picture for a kind (the plain one while art loads).
    sprite(kind: string): string;
    wear(kind: string): void;
    // Asks, then buys a kind sold for gems; `done` runs once it is bought.
    buy(kind: string, done: () => void): void;
    openAchievements(): void;
    feedback(id: FeedbackId): void;
}

// A long name breaks at the space nearest its middle ("Chicago / Deep-Dish"),
// not wherever the card edge falls.
function twoLines(name: string): string {
    if (name.length <= COLLECTION_PAGE.nameOneLine) return name;
    const spaces = name.split('').map((c, i) => (c === ' ' ? i : -1)).filter(i => i > 0);
    if (spaces.length === 0) return name;
    const mid = name.length / 2;
    const at = spaces.reduce((a, b) => (Math.abs(b - mid) < Math.abs(a - mid) ? b : a));
    return `${name.slice(0, at)}\n${name.slice(at + 1)}`;
}

// Pizzas of the world (approved R6): the count, every pizza in a scrolling
// grid of three, Achievements and OK. Built on first open, once the popups
// and collection bundles are in.
export class CollectionPanel {
    private readonly root: Node;
    private built = false;
    private box: LocalRect = { x: 0, y: 0, w: 720, h: 0 };
    private content!: Node;
    private thumb!: Node;
    private count!: Label;
    private offset = 0;
    private dragStartY = 0;
    private dragStartOffset = 0;
    private dragged = false;
    private scale = 1;

    constructor(parent: Node, private readonly m: ScreenMetrics, private readonly host: CollectionHost) {
        this.root = makeNode('Collection', parent, { x: 0, y: 0, w: 720, h: m.visibleHeight });
        this.root.active = false;
    }

    get isOpen(): boolean {
        return this.root.active && !isClosing(this.root);
    }

    open(): void {
        if (!this.built) {
            this.build();
            this.built = true;
        }
        this.root.active = true;
        overlayIn(this.root, 'panel');
        this.host.feedback('dialog');
        this.rebuild(0);
    }

    close(): void {
        closePanel(this.root);
    }

    private build(): void {
        const P = COLLECTION_PAGE;
        const S = COLLECTION_STYLE;
        const T = COLLECTION_TEXT;
        addDim(this.root, { x: 0, y: 0, w: 720, h: this.m.visibleHeight });
        // Kit frame (大总管 2026-11-30)：标题条以旧标题牌为中心，旧牌去掉。
        const kit = kitFrameRects(P.panel, { plate: P.plate });
        const top = Math.min(P.plate.y, kit.frame.y);
        this.box = { x: 0, y: top, w: 720, h: P.confirm.y + P.confirm.h - top };
        const usable = this.m.visibleHeight - this.m.safeTop - this.m.safeBottom;
        this.scale = Math.min(1, usable / this.box.h);
        const sheet = addSheet(this.root, 'Sheet', this.box, 360, this.m.safeTop + usable / 2, this.scale);
        const at = (r: LocalRect) => rel(r, this.box);
        const sliced = (name: string, r: LocalRect, path: string) => {
            addSprite(makeNode(name, sheet, at(r)), path).type = Sprite.Type.SLICED;
        };
        sliced('Panel', kit.frame, KIT_FRAME.sprite);
        addLabel(makeNode('Title', sheet, at(kit.title)), T.title, KIT_FRAME.titleStyle);
        sliced('CountPlate', P.countPlate, 'popups/row_settings');
        this.count = addLabel(makeNode('Count', sheet, at(P.count)), '', S.count);
        sliced('List', P.list, 'popups/row_settings');
        sliced('ScrollTrack', P.scrollTrack, 'popups/scroll_legacy_track');

        const view = at(P.viewport);
        const viewport = makeNode('Grid', sheet, view);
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
        this.thumb = makeNode('Thumb', sheet, { x: 0, y: 0, w: P.thumb.w, h: P.thumb.h });
        addSprite(this.thumb, 'popups/scroll_legacy_thumb').type = Sprite.Type.SLICED;

        const button = (name: string, r: LocalRect, textRect: LocalRect, path: string, text: string, f: () => void) => {
            const n = makeNode(name, sheet, at(r));
            addSprite(n, path).type = Sprite.Type.SLICED;
            addLabel(makeNode(`${name}Text`, sheet, at(textRect)), text, S.button).overflow = Label.Overflow.SHRINK;
            onTap(n, () => {
                this.host.feedback('button');
                f();
            });
        };
        button('Achievements', P.achievements, P.achievementsText, 'popups/button_deep_green', ACHIEVEMENT_LIST_TEXT.open, () => {
            this.close();
            this.host.openAchievements();
        });
        button('Ok', P.confirm, P.confirmText, 'popups/button_confirm', T.close, () => this.close());
    }

    private rebuild(offset: number): void {
        const P = COLLECTION_PAGE;
        const S = COLLECTION_STYLE;
        const T = COLLECTION_TEXT;
        const cards = collectionCards(this.host.state());
        this.count.string = T.progress(cards.filter(c => c.status === 'inUse' || c.status === 'wear').length, cards.length);
        this.content.removeAllChildren();
        const rows = Math.ceil(cards.length / P.columns.length);
        const w = this.content.getComponent(UITransform)!.width;
        placeNode(this.content, { x: 0, y: 0, w, h: Math.max(P.viewport.h, P.firstRow + rows * P.rowPitch) });
        cards.forEach((c, i) => {
            const rect = { x: P.columns[i % P.columns.length], y: P.firstRow + Math.floor(i / P.columns.length) * P.rowPitch, ...P.card };
            const card = makeNode(`Kind_${c.kind.id}`, this.content, rect);
            addSprite(card, 'popups/card_collection').type = Sprite.Type.SLICED;
            addLabel(makeNode('Name', card, P.name), twoLines(c.kind.name), S.name).enableWrapText = true;
            if (c.status === 'locked') {
                addSprite(makeNode('Art', card, P.art), 'popups/collection_locked');
                const need = addLabel(makeNode('Requirement', card, P.requirement), c.text, S.requirement);
                need.overflow = Label.Overflow.SHRINK;
                need.enableWrapText = true;
                return;
            }
            addSprite(makeNode('Art', card, P.art), this.host.sprite(c.kind.id));
            if (c.status === 'buy') {
                addSprite(makeNode('Use', card, P.use), 'popups/button_gem').type = Sprite.Type.SLICED;
                addSprite(makeNode('Gem', card, P.gemIcon), 'ui/icon_gem');
                addLabel(makeNode('Price', card, P.gemText), c.text, S.use, 'left').overflow = Label.Overflow.SHRINK;
                onTap(card, () => {
                    if (this.dragged) return;
                    this.host.feedback('button');
                    this.host.buy(c.kind.id, () => this.rebuild(this.offset));
                });
                return;
            }
            const worn = c.status === 'inUse';
            addSprite(makeNode('Use', card, P.use), worn ? 'popups/button_restore' : 'popups/button_confirm').type = Sprite.Type.SLICED;
            addLabel(makeNode('UseText', card, P.useText), c.text, worn ? S.inUse : S.use).overflow = Label.Overflow.SHRINK;
            if (!worn) onTap(card, () => {
                if (this.dragged) return;
                this.host.feedback('buy');
                this.host.wear(c.kind.id);
                this.rebuild(this.offset);
            });
        });
        this.scrollTo(offset);
    }

    // Content is top-aligned at offset 0; positive offsets reveal lower rows.
    private scrollTo(offset: number): void {
        const P = COLLECTION_PAGE;
        const contentH = this.content.getComponent(UITransform)!.height;
        const max = Math.max(0, contentH - P.viewport.h);
        this.offset = Math.min(max, Math.max(0, offset));
        this.content.setPosition(0, (P.viewport.h - contentH) / 2 + this.offset);
        const tr = rel(P.scrollTrack, this.box);
        const y = tr.y + (max > 0 ? (this.offset / max) * (tr.h - P.thumb.h) : 0);
        placeNode(this.thumb, { x: tr.x + (tr.w - P.thumb.w) / 2, y, w: P.thumb.w, h: P.thumb.h });
        this.thumb.active = max > 0;
    }
}
