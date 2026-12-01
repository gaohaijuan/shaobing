import { BlockInputEvents, EventTouch, Label, Mask, Node, Sprite, UIOpacity, UITransform } from 'cc';
import { FULL_PAGE, PAGE_ART } from '../config/fullPage';
import { TextStyle, addLabel, addSprite, frame, hex, loadFrames, makeNode, placeNode, Rect } from './ui';

// The frame of a full-screen bottom-menu page (docs/design/nav-pages-full.md):
// the page picture, the header band with the name and a number chip, the line
// saying what the page is for. The page lays its own content under `top`.
export interface FullPageFrame {
    root: Node;
    // The page area, in its parent's space.
    area: Rect;
    // Where the page's content may start (local y, from the page's top).
    top: number;
    title: Label;
    chipIcon: Sprite;
    chipText: Label;
    about: Label;
}

export function loadPageArt(page: string): Promise<string[]> {
    const bg = PAGE_ART.bg[page];
    return bg ? loadFrames([bg]) : Promise.resolve([]);
}

export function buildFullPage(parent: Node, area: Rect, page: string, title: string, about: string, chipIcon: string): FullPageFrame {
    const F = FULL_PAGE;
    const root = makeNode('Page', parent, area);
    root.addComponent(BlockInputEvents);
    root.addComponent(Mask);
    // The picture covers the area: as wide as the page, cropped top and
    // bottom around its centre (it is drawn calm at both ends).
    const bgPath = PAGE_ART.bg[page];
    const pic = bgPath ? frame(bgPath) : null;
    const ratio = pic ? pic.originalSize.height / pic.originalSize.width : 1.5;
    const w = Math.max(area.w, area.h / ratio);
    const h = w * ratio;
    const bg = makeNode('Picture', root, { x: (area.w - w) / 2, y: (area.h - h) / 2, w, h });
    if (bgPath) addSprite(bg, bgPath).color = hex(F.bgTint);

    const header = makeNode('Header', root, F.header);
    addSprite(header, PAGE_ART.header);
    const titleLabel = label(header, 'Title', F.title, F.style.title, title, 'left');
    const chip = makeNode('Chip', header, F.chip);
    addSprite(chip, PAGE_ART.chip);
    const icon = addSprite(makeNode('Icon', chip, F.chipIcon), chipIcon);
    const chipText = label(chip, 'Value', F.chipText, F.style.chip, '');

    // A soft dark plate keeps the line readable over any picture.
    const plate = makeNode('AboutPlate', root, F.about);
    addSprite(plate, PAGE_ART.chip).color = hex(F.aboutPlate);
    plate.addComponent(UIOpacity).opacity = F.aboutOpacity;
    const aboutLabel = label(root, 'About', { ...F.about, x: F.about.x + 16, w: F.about.w - 32 }, F.style.about, about);
    return { root, area, top: F.contentTop, title: titleLabel, chipIcon: icon, chipText, about: aboutLabel };
}

export function label(parent: Node, name: string, r: Rect, style: TextStyle, text: string, align: 'left' | 'center' | 'right' = 'center'): Label {
    const l = addLabel(makeNode(name, parent, r), text, style, align);
    l.overflow = Label.Overflow.SHRINK;
    return l;
}

// A vertical scroll list: drag to scroll, taps on rows are ignored while
// dragging (`dragged`).
export class ScrollList {
    readonly viewport: Node;
    readonly content: Node;
    dragged = false;
    private offset = 0;
    private startY = 0;
    private startOffset = 0;
    private viewH: number;

    constructor(parent: Node, rect: Rect) {
        this.viewport = makeNode('List', parent, rect);
        this.viewport.addComponent(Mask);
        this.viewH = rect.h;
        this.content = makeNode('Content', this.viewport, { x: 0, y: 0, w: rect.w, h: rect.h });
        this.viewport.on(Node.EventType.TOUCH_START, (e: EventTouch) => {
            this.startY = e.getUILocation().y;
            this.startOffset = this.offset;
            this.dragged = false;
        });
        this.viewport.on(Node.EventType.TOUCH_MOVE, (e: EventTouch) => {
            const dy = e.getUILocation().y - this.startY;
            if (Math.abs(dy) > 8) this.dragged = true;
            this.scrollTo(this.startOffset + dy);
        });
    }

    place(rect: Rect): void {
        placeNode(this.viewport, rect);
        this.viewH = rect.h;
        this.setHeight(this.content.getComponent(UITransform)!.height);
    }

    // The content's full height (at least the view's); keeps the offset in range.
    setHeight(h: number): void {
        const w = this.viewport.getComponent(UITransform)!.width;
        placeNode(this.content, { x: 0, y: 0, w, h: Math.max(h, this.viewH) });
        this.scrollTo(this.offset);
    }

    // How far the content is scrolled up.
    get scroll(): number {
        return this.offset;
    }

    get height(): number {
        return this.viewH;
    }

    clear(): void {
        this.content.removeAllChildren();
    }

    scrollTo(offset: number): void {
        const max = Math.max(0, this.content.getComponent(UITransform)!.height - this.viewH);
        this.offset = Math.min(max, Math.max(0, offset));
        const top = this.viewport.getComponent(UITransform)!.height / 2;
        const ch = this.content.getComponent(UITransform)!.height;
        this.content.setPosition(0, top - ch / 2 + this.offset, 0);
    }
}
