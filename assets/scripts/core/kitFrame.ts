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

export function kitFramePage(elements: readonly PageElement[], ids: KitFrameIds): PageElement[] {
    const panel = elements.find(e => e.id === ids.panel);
    if (!panel) return [...elements];
    const plate = ids.plate ? elements.find(e => e.id === ids.plate) : undefined;
    const top = ids.top !== undefined ? ids.top
        : ids.railAbove ? panel.rect.y - KIT_FRAME.railH
        : plate ? plate.rect.y + plate.rect.h / 2 - KIT_FRAME.railH / 2 : panel.rect.y;
    const bottom = panel.rect.y + panel.rect.h;
    const frame = { x: panel.rect.x, y: Math.min(top, panel.rect.y), w: panel.rect.w, h: bottom - Math.min(top, panel.rect.y) };
    const drop = new Set([ids.plate, ...(ids.drop ?? [])].filter((x): x is string => !!x));
    const out: PageElement[] = [];
    for (const e of elements) {
        if (drop.has(e.id)) continue;
        if (e.id === panel.id) {
            out.push({ kind: 'sprite', id: e.id, sprite: KIT_FRAME.sprite, rect: frame, sliced: true });
            continue;
        }
        if (e.id === ids.title && e.kind === 'text') {
            const t = KIT_FRAME.title;
            out.push({ ...e, rect: { x: frame.x + t.side, y: frame.y + t.top, w: frame.w - 2 * t.side, h: t.h }, style: KIT_FRAME.titleStyle, align: 'center' });
            continue;
        }
        if (ids.onRail?.includes(e.id)) {
            out.push({ ...e, rect: { ...e.rect, y: frame.y + (KIT_FRAME.railH - e.rect.h) / 2 } });
            continue;
        }
        out.push(e);
    }
    return out;
}
