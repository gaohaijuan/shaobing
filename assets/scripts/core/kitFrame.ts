// 把旧的“绿框 + 桂叶标题牌”量版弹窗换成部件库的奶油框 + 薄荷绿标题条
// （基线第 51 条 / 大总管 2026-11-30：新玩家前 30 分钟看到的弹窗不能新旧两套混着）。
// 只换外框和标题，页里的卡片、插画、按钮位置不动，所以不用重新量版。
import type { PageElement } from '../config/popupPages';
import { KIT_FRAME } from '../config/popupPages';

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
}

export interface FrameRect { x: number; y: number; w: number; h: number }

export interface KitFrameRects {
    // The kit frame sprite (rail included).
    frame: FrameRect;
    // Where the title goes on the rail.
    title: FrameRect;
    // An element of height h vertically centred on the rail.
    onRailY(h: number): number;
}

// The kit frame for an old panel rect, shared by the measured pages
// (kitFramePage) and the panels built in code (tech, collection,
// achievements): left, width and bottom are the panel's; the top comes from
// the old plate (rail centred on it), an explicit top, or the panel's top.
export function kitFrameRects(panel: FrameRect, opts: { plate?: FrameRect; top?: number; railAbove?: boolean } = {}): KitFrameRects {
    const top = opts.top !== undefined ? opts.top
        : opts.railAbove ? panel.y - KIT_FRAME.railH
        : opts.plate ? opts.plate.y + opts.plate.h / 2 - KIT_FRAME.railH / 2 : panel.y;
    const y = Math.min(top, panel.y);
    const frame = { x: panel.x, y, w: panel.w, h: panel.y + panel.h - y };
    const t = KIT_FRAME.title;
    return {
        frame,
        title: { x: frame.x + t.side, y: frame.y + t.top, w: frame.w - 2 * t.side, h: t.h },
        onRailY: h => frame.y + (KIT_FRAME.railH - h) / 2,
    };
}

export function kitFramePage(elements: readonly PageElement[], ids: KitFrameIds): PageElement[] {
    const panel = elements.find(e => e.id === ids.panel);
    if (!panel) return [...elements];
    const plate = ids.plate ? elements.find(e => e.id === ids.plate) : undefined;
    const k = kitFrameRects(panel.rect, { plate: plate?.rect, top: ids.top, railAbove: ids.railAbove });
    const drop = new Set([ids.plate, ...(ids.drop ?? [])].filter((x): x is string => !!x));
    const out: PageElement[] = [];
    for (const e of elements) {
        if (drop.has(e.id)) continue;
        if (e.id === panel.id) {
            out.push({ kind: 'sprite', id: e.id, sprite: KIT_FRAME.sprite, rect: k.frame, sliced: true });
            continue;
        }
        if (e.id === ids.title && e.kind === 'text') {
            out.push({ ...e, rect: k.title, style: KIT_FRAME.titleStyle, align: 'center' });
            continue;
        }
        if (ids.onRail?.includes(e.id)) {
            out.push({ ...e, rect: { ...e.rect, y: k.onRailY(e.rect.h) } });
            continue;
        }
        out.push(e);
    }
    return out;
}
