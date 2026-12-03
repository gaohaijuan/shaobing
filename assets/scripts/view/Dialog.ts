import { BlockInputEvents, Label, LabelOutline, Node, Sprite, Tween, UIOpacity } from 'cc';
import { CORNER_CLOTH, DIALOG_FRAME, DIM, HERITAGE_SPRITES, HERITAGE_TEXT_STYLE, KIT_DIALOG, PAGE_BACK } from '../config/heritageLayout';
import { FeedbackId } from '../config/audio';
import { LocalRect } from '../config/mainLayout';
import { KIT_CLOSE, KIT_FRAME, KIT_LOCK, KIT_REWARD, PageElement } from '../config/popupPages';
import { KitFrameRects } from '../core/kitFrame';
import { ScreenMetrics } from '../core/layout';
import { overlayIn, overlayOut } from './anim';
import { addLabel, addRichText, addSprite, hex, makeNode, onTap, Rect, richBold } from './ui';

// Modal dialogs in the kit frame (dialog-family A: mint title rail, cream
// card, one or two buttons). One shows at a time; later ones wait in a queue.

// Rect inside a sheet whose top-left is `origin` in mock-up coordinates.
export function rel(r: LocalRect, origin: LocalRect): Rect {
    return { x: r.x - origin.x, y: r.y - origin.y, w: r.w, h: r.h };
}

// A checkered cloth draped over a frame's top-left corner.
export function addCornerCloth(sheet: Node, at: (r: LocalRect) => Rect, frameRect: LocalRect, kind: keyof typeof CORNER_CLOTH): Node {
    const c = CORNER_CLOTH[kind];
    const node = makeNode('Cloth', sheet, at({ x: frameRect.x + c.x, y: frameRect.y + c.y, w: c.w, h: c.h }));
    addSprite(node, c.sprite);
    return node;
}

export function addDim(parent: Node, rect: Rect, opacity = DIM.opacity): Node {
    const o = DIM.overscan;
    const dim = makeNode('Dim', parent, { x: rect.x - o, y: rect.y, w: rect.w + 2 * o, h: rect.h });
    addSprite(dim, HERITAGE_SPRITES.dim).color = hex('#000000');
    dim.addComponent(UIOpacity).opacity = opacity;
    dim.addComponent(BlockInputEvents);
    return dim;
}

// A sheet node holding a mock-up region, scaled down as a whole when the
// screen is shorter than the mock-up and centred on (cx, cy).
export function addSheet(parent: Node, name: string, box: LocalRect, cx: number, cy: number, scale: number): Node {
    const sheet = makeNode(name, parent, { x: cx - box.w / 2, y: cy - box.h / 2, w: box.w, h: box.h });
    sheet.setScale(scale, scale, 1);
    return sheet;
}

// A full-screen panel's sheet: as a popup over a dim covering the whole
// screen, or (producer 2026-11-29: "传承页本来是一个独立的页面") as a page in
// `page`, the area between the news bar and the bottom menu, which stay in
// sight and live; an opaque backing there takes the page's touches. The sheet
// is centred in its area and scaled down to fit it.
export function mountSheet(parent: Node, m: ScreenMetrics, box: LocalRect, page: Rect | null): { sheet: Node; scale: number } {
    let area: Rect;
    if (page) {
        const back = makeNode('PageBack', parent, page);
        addSprite(back, PAGE_BACK.sprite).color = hex(PAGE_BACK.tint);
        back.addComponent(BlockInputEvents);
        area = page;
    } else {
        addDim(parent, { x: 0, y: 0, w: 720, h: m.visibleHeight });
        area = { x: 0, y: m.safeTop, w: 720, h: m.visibleHeight - m.safeTop - m.safeBottom };
    }
    const scale = Math.min(1, area.h / box.h);
    return { sheet: addSheet(parent, 'Sheet', box, 360, area.y + area.h / 2, scale), scale };
}

// A page built in code moved onto the kit frame (公共组件批次 2): the frame
// with its mint rail, the title on the rail and the kit close button at the
// rail's right end (hidden when the page leaves by the bottom menu instead).
export function addKitFrame(sheet: Node, at: (r: LocalRect) => Rect, k: KitFrameRects, title: string, withClose: boolean): { title: Label; close: Node } {
    addSprite(makeNode('Panel', sheet, at(k.frame)), KIT_FRAME.sprite).type = Sprite.Type.SLICED;
    const close = makeNode('Close', sheet, at(k.close));
    addSprite(close, KIT_CLOSE.sprite);
    close.active = withClose;
    const label = addLabel(makeNode('Title', sheet, at(withClose ? k.titleClear(k.close.x) : k.title)), title, KIT_FRAME.titleStyle);
    return { title: label, close };
}

// The kit reward tile (公共组件): the icon in its well, the amount in its pill.
export function addRewardTile(parent: Node, name: string, at: { x: number; y: number }, icon: string, count: string): Node {
    const R = KIT_REWARD;
    const tile = makeNode(name, parent, { x: at.x, y: at.y, w: R.w, h: R.h });
    addSprite(tile, R.sprite);
    const s = Math.min(R.well.w, R.well.h) * 0.8;
    addSprite(makeNode('Icon', tile, { x: R.well.x + (R.well.w - s) / 2, y: R.well.y + (R.well.h - s) / 2, w: s, h: s }), icon);
    addLabel(makeNode('Count', tile, R.pill), count, R.count);
    return tile;
}

// H3 and R2 set their mixed-colour lines in bold, like the Labels.
export const bold = (text: string) => `<b>${text}</b>`;

export interface DialogButton {
    text: string;
    primary?: boolean;
    // A destructive action (delete): the orange-red kit button.
    danger?: boolean;
    // Its own art, drawn at the button's size, in place of the dialog's;
    // `built` gets the sprite to change its look later.
    sprite?: string;
    built?: (sprite: Sprite) => void;
    // Return false to keep the dialog open (e.g. a choice is still missing).
    onTap?: () => boolean | void;
}

export interface DialogSpec {
    title: string;
    // Rich text centred in the body area.
    body?: string;
    // The body starts this far below the body area's top, for content drawn
    // above it (a reward tile).
    bodyTop?: number;
    bodyHeight: number;
    // Custom content, placed with R2's absolute coordinates.
    content?: (sheet: Node, at: (r: LocalRect) => Rect) => void;
    // One button, or [secondary, primary] as in R2.
    buttons: DialogButton[];
    // How dark the screen behind goes (0–255; DIM.opacity when left out).
    dim?: number;
    // A checkered cloth over the frame's top-left corner.
    cloth?: keyof typeof CORNER_CLOTH;
    // The Android back key leaves a one-button dialog as its button does;
    // set this where an answer is required (the age question).
    noBack?: boolean;
}

// A popup drawn from measured art (config/popupPages): sprites and Label
// slots at fixed mock-up positions, the whole page scaled down to fit.
export interface PageSpec {
    elements: readonly PageElement[];
    texts: Record<string, string>;
    // Element ids left out.
    hide?: readonly string[];
    // Moves an element by this much, in mock-up pixels.
    shift?: Record<string, { x: number; y: number }>;
    tint?: Record<string, string>;
    // Tapping one of these sprites runs its handler, then closes the page
    // unless the handler returns false.
    taps: Record<string, () => boolean | void>;
    // Animation once built, given the nodes by element id.
    decorate?: (nodes: Map<string, Node>) => void;
    // Shortens an element from the right to this share of its width (bars).
    widths?: Record<string, number>;
    // A row not open yet: its sprites lose their colour and darken, its
    // words go grey (with core/kitFrame lockBadge beside them).
    grey?: readonly string[];
    // How dark the screen behind goes (0–255; DIM.opacity when left out).
    dim?: number;
    // The tap the Android back key runs, where the page's way out is not an
    // element called close / button_close (Settings' Done, the restart
    // dialog's Later; Codex test round 13).
    backTap?: string;
    // Sits this many design px above the screen's middle (still kept inside
    // the safe area), where the mock-up does not centre the window.
    raise?: number;
}

type Spec = DialogSpec | PageSpec;

export class Dialogs {
    private readonly root: Node;
    private current: Node | null = null;
    private queue: Spec[] = [];
    // What the Android back key does in the open dialog, if anything.
    private backAction: (() => void) | null = null;

    constructor(parent: Node, private readonly m: ScreenMetrics, private readonly feedback: (id: FeedbackId) => void) {
        this.root = makeNode('Dialogs', parent, { x: 0, y: 0, w: 720, h: m.visibleHeight });
    }

    get isOpen(): boolean {
        return this.current !== null;
    }

    // Android back key: closes the open dialog the way its close button or
    // single button would (UI audit P1: back did nothing on the shop, daily,
    // settings and info dialogs). Returns false where an answer is required.
    back(): boolean {
        if (!this.current || !this.backAction) return false;
        this.feedback('button');
        this.backAction();
        return true;
    }

    show(spec: Spec): void {
        if (this.current) this.queue.push(spec);
        else this.open(spec);
    }

    // Swaps the open dialog for a new state of itself at once, without the
    // closing and opening animations (producer 2026-11-30: claiming on the
    // daily page made the whole page bounce).
    replace(spec: Spec): void {
        const old = this.current;
        if (old) {
            Tween.stopAllByTarget(old);
            old.destroy();
        }
        this.current = null;
        this.instant = true;
        this.open(spec);
        this.instant = false;
    }

    private instant = false;

    private open(spec: Spec): void {
        if ('elements' in spec) this.buildPage(spec);
        else this.build(spec);
    }

    // The closing one plays its exit while the next one (if any) opens.
    close(): void {
        const old = this.current;
        this.current = null;
        this.backAction = null;
        if (old) overlayOut(old, 'dialog', () => old.destroy());
        const next = this.queue.shift();
        if (next) this.open(next);
    }

    private build(spec: DialogSpec): void {
        const F = DIALOG_FRAME;
        const T = HERITAGE_TEXT_STYLE;
        const buttonsY = F.body.y + spec.bodyHeight + F.bodyToButtons;
        const bottom = buttonsY + F.buttonHeight + F.bottomMargin;
        const box = { x: F.left, y: F.top, w: F.width, h: bottom - F.top };

        const overlay = makeNode('Dialog', this.root, { x: 0, y: 0, w: 720, h: this.m.visibleHeight });
        this.current = overlay;
        addDim(overlay, { x: 0, y: -DIM.overscan, w: 720, h: this.m.visibleHeight + 2 * DIM.overscan }, spec.dim);
        const usable = this.m.visibleHeight - this.m.safeTop - this.m.safeBottom;
        const scale = Math.min(1, usable / box.h);
        const half = box.h * scale / 2;
        const wanted = this.m.visibleHeight / 2 + F.centreOffset;
        const cy = Math.min(this.m.visibleHeight - this.m.safeBottom - half, Math.max(this.m.safeTop + half, wanted));
        const sheet = addSheet(overlay, 'Sheet', box, 360, cy, scale);
        const at = (r: LocalRect) => rel(r, box);

        const K = KIT_DIALOG;
        addSprite(makeNode('Panel', sheet, at(box)), K.frame);
        if (spec.cloth) addCornerCloth(sheet, at, box, spec.cloth);
        addLabel(makeNode('Title', sheet, at({ ...K.title, x: F.left + K.title.x, y: F.top + K.title.y })), spec.title, K.titleStyle);
        if (spec.body !== undefined) {
            const top = spec.bodyTop ?? 0;
            const body = addRichText(makeNode('Body', sheet, at({ ...F.body, y: F.body.y + top, h: spec.bodyHeight - top })), T.body, 'center');
            body.string = richBold(T.body, spec.body);
        }
        spec.content?.(sheet, at);

        const slots = spec.buttons.length === 1 ? [F.singleButton] : F.pair;
        spec.buttons.forEach((b, i) => {
            const r = at({ x: slots[i].x, y: buttonsY, w: slots[i].w, h: F.buttonHeight });
            const node = makeNode(`Button${i}`, sheet, r);
            const sprite = addSprite(node, b.sprite ?? (b.danger ? K.danger : b.primary ? K.primary : K.secondary));
            b.built?.(sprite);
            // The words sit on the button's face, above its thick bottom edge.
            const textRect = { x: r.x + 18, y: r.y + 4, w: r.w - 36, h: r.h - 16 };
            addLabel(makeNode(`ButtonText${i}`, sheet, textRect), b.text, b.danger ? K.text.danger : b.primary ? K.text.primary : K.text.secondary);
            onTap(node, () => {
                if (overlay !== this.current) return;
                this.feedback('button');
                if (b.onTap?.() === false) return;
                this.close();
            });
        });
        const only = spec.buttons.length === 1 && !spec.noBack ? spec.buttons[0] : null;
        this.backAction = only ? () => {
            if (only.onTap?.() === false) return;
            this.close();
        } : null;

        if (this.instant) return;
        this.feedback('dialog');
        overlayIn(overlay, 'dialog');
    }

    private buildPage(spec: PageSpec): void {
        const hidden = new Set(spec.hide ?? []);
        const shown = spec.elements.filter(e => !hidden.has(e.id)).map(e => {
            const d = spec.shift?.[e.id];
            const share = spec.widths?.[e.id];
            const r = share === undefined ? e.rect : { ...e.rect, w: e.rect.w * Math.max(0, Math.min(1, share)) };
            return { ...e, rect: d ? { ...r, x: r.x + d.x, y: r.y + d.y } : r };
        });
        const top = Math.min(...shown.map(e => e.rect.y));
        const bottom = Math.max(...shown.map(e => e.rect.y + e.rect.h));
        // The sheet spans the screen width, so art wider than the screen
        // (the tycoon glow) keeps its place and just runs off the sides.
        const box = { x: 0, y: top, w: 720, h: bottom - top };

        const overlay = makeNode('Dialog', this.root, { x: 0, y: 0, w: 720, h: this.m.visibleHeight });
        this.current = overlay;
        addDim(overlay, { x: 0, y: -DIM.overscan, w: 720, h: this.m.visibleHeight + 2 * DIM.overscan }, spec.dim);
        const usable = this.m.visibleHeight - this.m.safeTop - this.m.safeBottom;
        const scale = Math.min(1, usable / box.h);
        const half = box.h * scale / 2;
        const cy = Math.min(this.m.visibleHeight - this.m.safeBottom - half, Math.max(this.m.safeTop + half, this.m.visibleHeight / 2 - (spec.raise ?? 0)));
        const sheet = addSheet(overlay, 'Sheet', box, 360, cy, scale);

        const nodes = new Map<string, Node>();
        for (const e of shown) {
            const node = makeNode(e.id, sheet, rel(e.rect, box));
            nodes.set(e.id, node);
            const text = spec.texts[e.id];
            if (e.kind === 'text') {
                if (e.rich) addRichText(node, e.style, e.align).string = richBold(e.style, text ?? '');
                // A wrapping block shrinks as a whole, so its lines share one size.
                else addLabel(node, text ?? '', e.style, e.align).enableWrapText = !!e.wrap;
                continue;
            }
            const sprite = addSprite(node, e.sprite);
            if (e.sliced) sprite.type = Sprite.Type.SLICED;
            node.setScale(e.mirrorX ? -1 : 1, e.mirrorY ? -1 : 1, 1);
            const tint = spec.tint?.[e.id];
            if (tint) sprite.color = hex(tint);
            const tap = spec.taps[e.id];
            if (tap) onTap(node, () => {
                if (overlay !== this.current) return;
                this.feedback('button');
                if (tap() === false) return;
                this.close();
            });
        }
        // Back works like the page's close button, where it has one.
        const closeId = spec.backTap ?? Object.keys(spec.taps).find(id => id === 'close' || id === 'button_close');
        this.backAction = closeId ? () => {
            if (spec.taps[closeId]() === false) return;
            this.close();
        } : null;
        // Text tints, for greyed-out rows.
        for (const [id, color] of Object.entries(spec.tint ?? {})) {
            const n = nodes.get(id);
            const label = n?.getComponent(Label);
            if (label) label.color = hex(color);
        }
        for (const id of spec.grey ?? []) {
            const n = nodes.get(id);
            // addSprite puts the sprite on a child node.
            const sprite = n?.getComponentInChildren(Sprite);
            if (sprite) {
                sprite.grayscale = true;
                sprite.color = hex(KIT_LOCK.tint);
            }
            const label = n?.getComponent(Label);
            if (label) {
                label.color = hex(KIT_LOCK.text);
                const outline = n!.getComponent(LabelOutline);
                if (outline) outline.enabled = false;
            }
        }
        spec.decorate?.(nodes);

        if (this.instant) return;
        this.feedback('dialog');
        overlayIn(overlay, 'dialog');
    }
}
