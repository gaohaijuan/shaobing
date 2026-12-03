import { assetManager, Color, Font, Label, LabelOutline, LabelShadow, Node, Rect as TextureRect, resources, RichText, Size, Sprite, SpriteFrame, TTFFont, UITransform, Vec2, Vec3 } from 'cc';
import { ICON_ASPECT, SLICED, TEXTURE_SCALE } from '../config/slices';

// Small helpers for building UI from code. Rectangles are top-left based in
// the parent's space (y down) to match the mock-up measurements.

export interface Rect {
    x: number;
    y: number;
    w: number;
    h: number;
}

export interface TextStyle {
    size: number;
    color: string;
    bold?: boolean;
    // Set in the display font (config/slices DISPLAY_FONT: headings,
    // figures, buttons) rather than the system's.
    display?: boolean;
    // Set in the text font (config/slices TEXT_FONT: dialog words, list
    // rows) where the language has it; the system font otherwise.
    textFont?: boolean;
    outline?: string;
    outlineWidth?: number;
    // A drop shadow (white words on the green rail), offset in design px
    // with y up.
    shadow?: string;
    shadowOffset?: { x: number; y: number };
}

export function hex(color: string): Color {
    return new Color().fromHEX(color);
}

const frames = new Map<string, SpriteFrame>();

// The display font, once loaded. Characters it lacks (Chinese, arrows) fall
// back to the system font.
let displayFont: Font | null = null;
let textFont: Font | null = null;

function loadFont(path: string, done: (font: Font) => void): Promise<boolean> {
    return new Promise(resolve => {
        resources.load(path, Font, (err, font) => {
            if (!err && font) done(font);
            resolve(!err && !!font);
        });
    });
}

// Resolve with whether the font loaded; without it labels keep the system font.
export const loadDisplayFont = (path: string) => loadFont(path, f => { displayFont = f; });
export const loadTextFont = (path: string) => loadFont(path, f => { textFont = f; });

// The font a style is set in, or null for the system font.
function fontFor(style: TextStyle): Font | null {
    if (style.display && displayFont) return displayFont;
    if (style.textFont && textFont) return textFont;
    return null;
}

function setFont(l: Label, style: TextStyle): void {
    const font = fontFor(style);
    l.useSystemFont = font === null;
    if (font) l.font = font;
    // Both fonts are heavy already; faux bold would smear them.
    l.isBold = !!style.bold && font === null;
}

// Rich text in bold, unless its style's own font is bold already.
export function richBold(style: TextStyle, text: string): string {
    return fontFor(style) ? text : `<b>${text}</b>`;
}

// Loads every listed sprite frame; resolves with the paths that failed so the
// caller can report them instead of crashing on missing art.
export function loadFrames(paths: readonly string[]): Promise<string[]> {
    return Promise.all(paths.map(p => new Promise<string | null>(resolve => {
        resources.load(`${p}/spriteFrame`, SpriteFrame, (err, sf) => {
            if (err || !sf) {
                resolve(p);
                return;
            }
            const border = SLICED[p];
            if (border) {
                sf.insetTop = border.top;
                sf.insetBottom = border.bottom;
                sf.insetLeft = border.left;
                sf.insetRight = border.right;
            }
            frames.set(p, sf);
            resolve(null);
        });
    }))).then(r => r.filter((p): p is string => p !== null));
}

// Whether every one of a bundle's sprites is already loaded, so a stage can be
// shown in the same frame instead of after the bundle callback.
export function bundleFramesLoaded(name: string, paths: readonly string[]): boolean {
    return paths.every(p => frames.has(`${name}/${p}`));
}

// Sprites in an Asset Bundle (a WeChat subpackage), loaded on first use and
// then looked up as `<bundle>/<path>`. Resolves with the ones that failed.
export function loadBundleFrames(name: string, paths: readonly string[]): Promise<string[]> {
    const keys = paths.map(p => `${name}/${p}`);
    return new Promise(resolve => {
        assetManager.loadBundle(name, (err, bundle) => {
            if (err || !bundle) {
                resolve(keys);
                return;
            }
            Promise.all(paths.map((p, i) => new Promise<string | null>(done => {
                bundle.load(`${p}/spriteFrame`, SpriteFrame, (e, sf) => {
                    if (e || !sf) {
                        done(keys[i]);
                        return;
                    }
                    frames.set(keys[i], sf);
                    done(null);
                });
            }))).then(r => resolve(r.filter((k): k is string => k !== null)));
        });
    });
}

export function frame(path: string): SpriteFrame | null {
    return frames.get(path) ?? null;
}

// The largest rect with the sprite's proportions centred in `rect`, so icons
// of different shapes share one slot without stretching.
export function fitRect(path: string, rect: Rect): Rect {
    const f = frame(path);
    if (!f) return rect;
    // A picture squeezed when it was cut keeps its true shape (ICON_ASPECT).
    const aspect = ICON_ASPECT[path] ?? f.originalSize.width / f.originalSize.height;
    const k = Math.min(rect.w / aspect, rect.h);
    const w = aspect * k;
    const h = k;
    return { x: rect.x + (rect.w - w) / 2, y: rect.y + (rect.h - h) / 2, w, h };
}

// Texture pixel rows top..bottom of a loaded sprite, so a band of an image
// can be drawn again in front of other nodes.
export function bandFrame(path: string, top: number, bottom: number): SpriteFrame | null {
    const base = frame(path);
    if (!base) return null;
    const r = base.rect;
    const band = new SpriteFrame();
    band.reset({
        texture: base.texture,
        rect: new TextureRect(r.x, r.y + top, r.width, bottom - top),
        originalSize: new Size(r.width, bottom - top),
        offset: new Vec2(0, 0),
        isRotate: false,
    });
    return band;
}

// A piece of a loaded sprite as a frame of its own, so part of a picture can
// be drawn again in front of other nodes. `rect` is in the picture's design
// pixels, `designW` wide, from its top-left corner.
export function cropFrame(path: string, rect: Rect, designW: number): SpriteFrame | null {
    const base = frame(path);
    if (!base) return null;
    const r = base.rect;
    const k = r.width / designW;
    const piece = new SpriteFrame();
    piece.reset({
        texture: base.texture,
        rect: new TextureRect(r.x + rect.x * k, r.y + rect.y * k, rect.w * k, rect.h * k),
        originalSize: new Size(rect.w * k, rect.h * k),
        offset: new Vec2(0, 0),
        isRotate: false,
    });
    return piece;
}

export function makeNode(name: string, parent: Node, rect: Rect): Node {
    const n = new Node(name);
    parent.addChild(n);
    n.addComponent(UITransform).setContentSize(rect.w, rect.h);
    placeNode(n, rect);
    return n;
}

// Positions a node from a top-left rect inside its parent's content box.
export function placeNode(n: Node, rect: Rect): void {
    const parent = n.parent?.getComponent(UITransform);
    const pw = parent ? parent.width : 0;
    const ph = parent ? parent.height : 0;
    n.setPosition(rect.x + rect.w / 2 - pw / 2, ph / 2 - (rect.y + rect.h / 2));
    n.getComponent(UITransform)?.setContentSize(rect.w, rect.h);
}

// Sprites are drawn by a child scaled down by TEXTURE_SCALE, so nine-slice
// borders (in texture pixels) keep their designed thickness.
export function addSprite(n: Node, path: string): Sprite {
    const img = new Node('img');
    n.addChild(img);
    const t = n.getComponent(UITransform)!;
    img.addComponent(UITransform).setContentSize(t.width * TEXTURE_SCALE, t.height * TEXTURE_SCALE);
    img.setScale(1 / TEXTURE_SCALE, 1 / TEXTURE_SCALE, 1);
    const s = img.addComponent(Sprite);
    s.sizeMode = Sprite.SizeMode.CUSTOM;
    if (SLICED[path]) s.type = Sprite.Type.SLICED;
    s.spriteFrame = frame(path);
    return s;
}

export function setSprite(s: Sprite, path: string): void {
    s.type = SLICED[path] ? Sprite.Type.SLICED : Sprite.Type.SIMPLE;
    s.spriteFrame = frame(path);
}

// Shows `path` on a node's sprite at the picture's own shape, as large as
// fits the node and centred in it (a fixed slot whose picture changes).
export function setSpriteFitted(n: Node, path: string): void {
    const sprite = n.getComponentInChildren(Sprite);
    const t = n.getComponent(UITransform);
    if (!sprite || !t) return;
    setSprite(sprite, path);
    const r = fitRect(path, { x: 0, y: 0, w: t.width, h: t.height });
    sprite.node.getComponent(UITransform)?.setContentSize(r.w * TEXTURE_SCALE, r.h * TEXTURE_SCALE);
}

// Resizes a node and its sprite child together.
export function resizeSprite(n: Node, w: number, h: number): void {
    n.getComponent(UITransform)?.setContentSize(w, h);
    n.getChildByName('img')?.getComponent(UITransform)?.setContentSize(w * TEXTURE_SCALE, h * TEXTURE_SCALE);
}

export function addLabel(n: Node, text: string, style: TextStyle, align: 'left' | 'center' | 'right' = 'center'): Label {
    const l = n.addComponent(Label);
    l.string = text;
    l.fontSize = style.size;
    l.lineHeight = Math.round(style.size * 1.2);
    l.color = hex(style.color);
    l.horizontalAlign = align === 'left' ? Label.HorizontalAlign.LEFT : align === 'right' ? Label.HorizontalAlign.RIGHT : Label.HorizontalAlign.CENTER;
    l.verticalAlign = Label.VerticalAlign.CENTER;
    // Single-line labels: shrink to fit instead of wrapping (a long rank name
    // used to drop its last character onto a second line).
    l.enableWrapText = false;
    l.overflow = Label.Overflow.SHRINK;
    // Only after the overflow: assigning a TTF font lays the label out at
    // once, and under the default overflow (resize to the text) that shrank
    // the node to its text, or to nothing for an empty string; every later
    // text then shrank to fit a width of 0 and vanished.
    setFont(l, style);
    if (style.outline) {
        const o = n.addComponent(LabelOutline);
        o.color = hex(style.outline);
        o.width = style.outlineWidth ?? 2;
    }
    setShadow(l, style);
    return l;
}

function setShadow(l: Label, style: TextStyle): void {
    let sh = l.node.getComponent(LabelShadow);
    if (!style.shadow) {
        if (sh) sh.enabled = false;
        return;
    }
    if (!sh) sh = l.node.addComponent(LabelShadow);
    sh.enabled = true;
    sh.color = hex(style.shadow);
    const o = style.shadowOffset ?? { x: 0, y: -2 };
    sh.offset = new Vec2(o.x, o.y);
    sh.blur = 0;
}

// A label's size and colour changed in place (a tab chosen or not).
export function styleLabel(l: Label, style: TextStyle): void {
    setFont(l, style);
    setShadow(l, style);
    l.fontSize = style.size;
    l.lineHeight = Math.round(style.size * 1.2);
    l.color = hex(style.color);
}

// Multi-line text with inline <color=#rrggbb> runs; bold throughout.
export function addRichText(n: Node, style: TextStyle, align: 'left' | 'center' = 'left'): RichText {
    // Read the width first: adding RichText resizes the node to its (empty)
    // content, and wrapping at that width split every line into fragments.
    const width = n.getComponent(UITransform)!.width;
    const r = n.addComponent(RichText);
    const font = fontFor(style);
    if (font) {
        r.useSystemFont = false;
        r.font = font as TTFFont; // both fonts are TTF
    }
    r.fontSize = style.size;
    // 优化稿: the text font's lines sit closer (about 1.17 of the size).
    r.lineHeight = Math.round(style.size * (font ? 1.18 : 1.25));
    r.fontColor = hex(style.color);
    r.maxWidth = width;
    r.horizontalAlign = align === 'left' ? Label.HorizontalAlign.LEFT : Label.HorizontalAlign.CENTER;
    r.verticalAlign = Label.VerticalAlign.CENTER;
    return r;
}

export function colored(text: string, color: string): string {
    return `<color=${color}>${text}</color>`;
}

export function onTap(n: Node, cb: () => void): void {
    n.on(Node.EventType.TOUCH_END, cb);
}

export const ONE = new Vec3(1, 1, 1);
