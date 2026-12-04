// 把旧的“绿框 + 桂叶标题牌”量版弹窗换成部件库的奶油框 + 薄荷绿标题条
// （基线第 51 条 / 大总管 2026-11-30：新玩家前 30 分钟看到的弹窗不能新旧两套混着）。
// 只换外框和标题，页里的卡片、插画、按钮位置不动，所以不用重新量版。
import type { PageElement, PageRestyle } from '../config/popupPages';
import { KIT_CLOSE, KIT_FRAME, KIT_LOCK } from '../config/popupPages';

export interface KitFrameIds {
    // The old panel sprite; its left, width and bottom are kept.
    panel: string;
    // The old title plate: the mint rail is centred on it and it is dropped.
    // Without one the rail sits on the panel's top edge.
    plate?: string;
    // The title text, moved onto the rail in the kit title style.
    title?: string;
    // Old-family decorations to drop too (laurels, clasps).
    drop?: readonly string[];
    // The rail goes on top of the old panel instead of over its top edge,
    // for pages whose art starts right at the panel's top (gift box, boost).
    railAbove?: boolean;
    // Elements moved onto the rail, vertically centred (a close button).
    onRail?: readonly string[];
    // An explicit top for the frame (the rank-up card: above its crown).
    top?: number;
    // The old close sprite: becomes the kit close button at the rail's right end.
    close?: string;
    // Groups packed right to left on the rail, left of the close button
    // (the gem balance); the first id is the group's box, the rest move with it.
    railRight?: readonly (readonly string[])[];
    // Per-element restyle onto kit parts (buttons, labels); applied last.
    restyle?: PageRestyle;
}

export interface FrameRect { x: number; y: number; w: number; h: number }

export interface KitFrameRects {
    // The kit frame sprite (rail included).
    frame: FrameRect;
    // Where the title goes on the rail.
    title: FrameRect;
    // An element of height h vertically centred on the rail.
    onRailY(h: number): number;
    // The kit close button at the rail's right end.
    close: FrameRect;
    // The title narrowed to keep equal margins and end `gap` short of x
    // (whatever stands at the rail's right end: the close button, a balance).
    titleClear(x: number): FrameRect;
}

// The kit frame for an old panel rect, shared by the measured pages
// (kitFramePage) and the panels built in code (tech, collection,
// achievements): left, width and bottom are the panel's; the top comes from
// the old plate (rail centred on it), an explicit top, or the panel's top.
export function kitFrameRects(panel: FrameRect, opts: { plate?: FrameRect; top?: number; railAbove?: boolean } = {}): KitFrameRects {
    const top = opts.top !== undefined ? opts.top
        : opts.railAbove ? panel.y - KIT_FRAME.railH
        : opts.plate ? opts.plate.y + opts.plate.h / 2 - KIT_FRAME.railH / 2 : panel.y;
    // An explicit top may also start the frame below the old panel's top
    // (the welcome: the old plate's room above the art goes).
    const y = opts.top !== undefined ? opts.top : Math.min(top, panel.y);
    const frame = { x: panel.x, y, w: panel.w, h: panel.y + panel.h - y };
    const t = KIT_FRAME.title;
    const title = { x: frame.x + t.side, y: frame.y + t.top, w: frame.w - 2 * t.side, h: t.h };
    const onRailY = (h: number) => frame.y + (KIT_FRAME.railH - h) / 2;
    const C = KIT_CLOSE;
    return {
        frame,
        title,
        onRailY,
        close: { x: frame.x + frame.w - C.inset - C.w, y: onRailY(C.h), w: C.w, h: C.h },
        titleClear: x => {
            const margin = Math.max(t.side, frame.x + frame.w - x + C.gap);
            return { ...title, x: frame.x + margin, w: frame.w - 2 * margin };
        },
    };
}

export function kitFramePage(elements: readonly PageElement[], ids: KitFrameIds): PageElement[] {
    const panel = elements.find(e => e.id === ids.panel);
    if (!panel) return [...elements];
    const plate = ids.plate ? elements.find(e => e.id === ids.plate) : undefined;
    const k = kitFrameRects(panel.rect, { plate: plate?.rect, top: ids.top, railAbove: ids.railAbove });
    const drop = new Set([ids.plate, ...(ids.drop ?? [])].filter((x): x is string => !!x));
    // Right end of the rail: the close button, then each group to its left.
    const moved = new Map<string, { dx: number; dy: number }>();
    const hasClose = !!ids.close && elements.some(e => e.id === ids.close);
    let right = hasClose ? k.close.x : k.frame.x + k.frame.w;
    for (const group of ids.railRight ?? []) {
        const box = elements.find(e => e.id === group[0])?.rect;
        if (!box) continue;
        const d = { dx: right - KIT_CLOSE.gap - box.w - box.x, dy: k.onRailY(box.h) - box.y };
        for (const id of group) moved.set(id, d);
        right -= KIT_CLOSE.gap + box.w;
    }
    // The title keeps equal margins so it stays centred and clear of the right end.
    const title = right < k.frame.x + k.frame.w ? k.titleClear(right) : k.title;
    const out: PageElement[] = [];
    for (const e of elements) {
        if (drop.has(e.id)) continue;
        if (e.id === panel.id) {
            out.push({ kind: 'sprite', id: e.id, sprite: KIT_FRAME.sprite, rect: k.frame, sliced: true });
            continue;
        }
        if (e.id === ids.close) {
            out.push({ kind: 'sprite', id: e.id, sprite: KIT_CLOSE.sprite, rect: k.close });
            continue;
        }
        const d = moved.get(e.id);
        if (d) {
            out.push({ ...e, rect: { ...e.rect, x: e.rect.x + d.dx, y: e.rect.y + d.dy } });
            continue;
        }
        if (e.id === ids.title && e.kind === 'text') {
            out.push({ ...e, rect: title, style: KIT_FRAME.titleStyle, align: 'center' });
            continue;
        }
        if (ids.onRail?.includes(e.id)) {
            out.push({ ...e, rect: { ...e.rect, y: k.onRailY(e.rect.h) } });
            continue;
        }
        out.push(e);
    }
    const patch = ids.restyle;
    return patch ? out.map(e => (patch[e.id] ? ({ ...e, ...patch[e.id] } as PageElement) : e)) : out;
}

// The lock badge for a row not yet open, centred where `at` was (the row's
// price icon); the row itself is greyed in code (view/Dialog grey).
export function lockBadge(id: string, at: FrameRect): PageElement {
    const n = KIT_LOCK.size;
    return { kind: 'sprite', id, sprite: KIT_LOCK.sprite, rect: { x: at.x + at.w / 2 - n / 2, y: at.y + at.h / 2 - n / 2, w: n, h: n } };
}

// A whole popup drawn larger (UI restore 2026-12-02, 还原差异清单): every
// rect grows by k about the screen's centre line (x 360) and the page's top,
// text sizes and outlines with it. The dialog centres the result again.
// With `panel`, the page is also moved so that element sits centred on the
// screen (the choice card's art was 9 px left of centre).
export function scalePage(elements: readonly PageElement[], k: number, cx = 360, panel?: string): PageElement[] {
    const p = panel ? elements.find(e => e.id === panel) : undefined;
    const from = p ? p.rect.x + p.rect.w / 2 : cx;
    const top = Math.min(...elements.map(e => e.rect.y));
    const r = (x: { x: number; y: number; w: number; h: number }) => ({ x: cx + (x.x - from) * k, y: top + (x.y - top) * k, w: x.w * k, h: x.h * k });
    return elements.map(e => e.kind === 'sprite'
        ? { ...e, rect: r(e.rect) }
        : { ...e, rect: r(e.rect), style: { ...e.style, size: e.style.size * k, ...(e.style.outlineWidth ? { outlineWidth: e.style.outlineWidth * k } : {}) } });
}
