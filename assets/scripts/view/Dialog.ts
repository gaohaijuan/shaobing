import { BlockInputEvents, Node, tween, UIOpacity } from 'cc';
import { DIALOG_CONFIRM_SCALE, DIALOG_FRAME, DIALOG_LAYOUT, DIM, HERITAGE_SPRITES, HERITAGE_TEXT_STYLE } from '../config/heritageLayout';
import { FeedbackId } from '../config/audio';
import { LocalRect } from '../config/mainLayout';
import { ScreenMetrics } from '../core/layout';
import { addLabel, addRichText, addSprite, hex, makeNode, ONE, onTap, Rect } from './ui';

// Modal dialogs in the approved R2 frame (plate title, cream panel, one or
// two buttons). One shows at a time; later ones wait in a queue.

// Rect inside a sheet whose top-left is `origin` in mock-up coordinates.
export function rel(r: LocalRect, origin: LocalRect): Rect {
    return { x: r.x - origin.x, y: r.y - origin.y, w: r.w, h: r.h };
}

export function addDim(parent: Node, rect: Rect): Node {
    const o = DIM.overscan;
    const dim = makeNode('Dim', parent, { x: rect.x - o, y: rect.y, w: rect.w + 2 * o, h: rect.h });
    addSprite(dim, HERITAGE_SPRITES.dim).color = hex('#000000');
    dim.addComponent(UIOpacity).opacity = DIM.opacity;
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

// H3 and R2 set their mixed-colour lines in bold, like the Labels.
export const bold = (text: string) => `<b>${text}</b>`;

export interface DialogButton {
    text: string;
    primary?: boolean;
    // Return false to keep the dialog open (e.g. a choice is still missing).
    onTap?: () => boolean | void;
}

export interface DialogSpec {
    title: string;
    // Rich text centred in the body area.
    body?: string;
    bodyHeight: number;
    // Custom content, placed with R2's absolute coordinates.
    content?: (sheet: Node, at: (r: LocalRect) => Rect) => void;
    // One button, or [secondary, primary] as in R2.
    buttons: DialogButton[];
}

export class Dialogs {
    private readonly root: Node;
    private current: Node | null = null;
    private queue: DialogSpec[] = [];

    constructor(parent: Node, private readonly m: ScreenMetrics, private readonly feedback: (id: FeedbackId) => void) {
        this.root = makeNode('Dialogs', parent, { x: 0, y: 0, w: 720, h: m.visibleHeight });
    }

    get isOpen(): boolean {
        return this.current !== null;
    }

    show(spec: DialogSpec): void {
        if (this.current) this.queue.push(spec);
        else this.build(spec);
    }

    close(): void {
        this.current?.destroy();
        this.current = null;
        const next = this.queue.shift();
        if (next) this.build(next);
    }

    private build(spec: DialogSpec): void {
        const F = DIALOG_FRAME;
        const D = DIALOG_LAYOUT;
        const S = HERITAGE_SPRITES;
        const T = HERITAGE_TEXT_STYLE;
        const buttonsY = F.body.y + spec.bodyHeight + F.bodyToButtons;
        const bottom = buttonsY + F.buttonHeight + F.bottomMargin;
        const box = { x: F.left, y: F.top, w: F.width, h: bottom - F.top };

        const overlay = makeNode('Dialog', this.root, { x: 0, y: 0, w: 720, h: this.m.visibleHeight });
        this.current = overlay;
        addDim(overlay, { x: 0, y: -DIM.overscan, w: 720, h: this.m.visibleHeight + 2 * DIM.overscan });
        const usable = this.m.visibleHeight - this.m.safeTop - this.m.safeBottom;
        const scale = Math.min(1, usable / box.h);
        const half = box.h * scale / 2;
        const wanted = this.m.visibleHeight / 2 + F.centreOffset;
        const cy = Math.min(this.m.visibleHeight - this.m.safeBottom - half, Math.max(this.m.safeTop + half, wanted));
        const sheet = addSheet(overlay, 'Sheet', box, 360, cy, scale);
        const at = (r: LocalRect) => rel(r, box);

        addSprite(makeNode('Panel', sheet, at({ ...D.panel, h: bottom - D.panel.y })), S.dialog);
        addSprite(makeNode('Plate', sheet, at(D.plate)), S.plate);
        addLabel(makeNode('Title', sheet, at(D.title)), spec.title, T.dialogTitle);
        if (spec.body !== undefined) {
            const body = addRichText(makeNode('Body', sheet, at({ ...F.body, h: spec.bodyHeight })), T.body, 'center');
            body.string = bold(spec.body);
        }
        spec.content?.(sheet, at);

        const slots = spec.buttons.length === 1
            ? [{ ...F.singleButton }]
            : [{ x: D.cancelButton.x, w: D.cancelButton.w }, { x: D.confirmButton.x, w: D.confirmButton.w }];
        spec.buttons.forEach((b, i) => {
            const r = at({ x: slots[i].x, y: buttonsY, w: slots[i].w, h: F.buttonHeight });
            let node: Node;
            if (b.primary) {
                // button_primary is H3's button: draw it at H3's size and scale it up.
                const k = DIALOG_CONFIRM_SCALE;
                node = makeNode(`Button${i}`, sheet, { x: r.x + (r.w - r.w / k) / 2, y: r.y + (r.h - r.h / k) / 2, w: r.w / k, h: r.h / k });
                addSprite(node, S.buttonPrimary);
                node.setScale(k, k, 1);
            } else {
                node = makeNode(`Button${i}`, sheet, r);
                addSprite(node, S.buttonSecondary);
            }
            const textRect = { x: r.x + 24, y: r.y + 8, w: r.w - 48, h: r.h - 26 };
            addLabel(makeNode(`ButtonText${i}`, sheet, textRect), b.text, b.primary ? T.confirm : T.cancel);
            onTap(node, () => {
                if (overlay !== this.current) return;
                this.feedback('button');
                if (b.onTap?.() === false) return;
                this.close();
            });
        });

        this.feedback('dialog');
        overlay.setScale(0.9, 0.9, 1);
        tween(overlay).to(0.12, { scale: ONE }).start();
    }
}
