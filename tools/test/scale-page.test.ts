import { describe, expect, it } from 'vitest';

// UI restore 2026-12-02 (还原差异清单 33): a popup drawn larger keeps its
// centre line and its top, text sizes grow with it.
describe('scalePage', () => {
    it('grows rects about x 360 and the page top, and text with them', async () => {
        const { scalePage } = await import('../../assets/scripts/core/kitFrame');
        const out = scalePage([
            { kind: 'sprite', id: 'frame', sprite: 's', rect: { x: 60, y: 300, w: 600, h: 400 } },
            { kind: 'text', id: 't', rect: { x: 160, y: 400, w: 400, h: 50 }, style: { size: 30, color: '#000', bold: true, outlineWidth: 2 }, align: 'center' },
        ], 1.1);
        expect(out[0].rect.x).toBeCloseTo(30);
        expect(out[0].rect.y).toBeCloseTo(300);
        expect(out[0].rect.w).toBeCloseTo(660);
        expect(out[0].rect.x + out[0].rect.w / 2).toBeCloseTo(360);
        expect(out[1].rect.y).toBeCloseTo(410);
        const t = out[1];
        expect(t.kind === 'text' && t.style.size).toBeCloseTo(33);
        expect(t.kind === 'text' && t.style.outlineWidth).toBeCloseTo(2.2);
    });
    it('moves the page so the named panel sits centred', async () => {
        const { scalePage } = await import('../../assets/scripts/core/kitFrame');
        const out = scalePage([
            { kind: 'sprite', id: 'panel', sprite: 's', rect: { x: 50, y: 300, w: 600, h: 400 } },
        ], 1, 360, 'panel');
        expect(out[0].rect.x + out[0].rect.w / 2).toBeCloseTo(360);
    });
});
