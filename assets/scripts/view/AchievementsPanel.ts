import { EventTouch, Label, Mask, Node, Sprite, UITransform } from 'cc';
import { ACHIEVEMENT_LIST_TEXT, ACHIEVEMENTS_PAGE, ACHIEVEMENTS_STYLE } from '../config/achievements';
import { FeedbackId } from '../config/audio';
import { LocalRect } from '../config/mainLayout';
import { KIT_FRAME } from '../config/popupPages';
import { achievementsView } from '../core/achievements';
import { kitFrameRects } from '../core/kitFrame';
import { ScreenMetrics } from '../core/layout';
import { GameState } from '../core/state';
import { addDim, addSheet, rel } from './Dialog';
import { closePanel, isClosing, overlayIn } from './anim';
import { addLabel, addSprite, hex, makeNode, onTap, placeNode, resizeSprite } from './ui';

// The achievements page (approved U2): review stars and the next review card
// on top, every achievement as a badge in a scrolling grid of four, and what
// the stars add at the bottom. Tapping a badge names it in the bottom bar.
// Built on first open, once the popups bundle is in.
export class AchievementsPanel {
    private readonly root: Node;
    private built = false;
    private box: LocalRect = { x: 0, y: 0, w: 720, h: 0 };
    private content!: Node;
    private thumb!: Node;
    private starCount!: Label;
    private nextReview!: Label;
    private fill!: Node;
    private bonus!: Label;
    private offset = 0;
    private dragStartY = 0;
    private dragStartOffset = 0;
    private dragged = false;

    constructor(parent: Node, private readonly state: () => GameState, private readonly m: ScreenMetrics, private readonly feedback: (id: FeedbackId) => void) {
        this.root = makeNode('Achievements', parent, { x: 0, y: 0, w: 720, h: m.visibleHeight });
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
        this.feedback('dialog');
        this.rebuild();
    }

    close(): void {
        closePanel(this.root);
    }

    private build(): void {
        const P = ACHIEVEMENTS_PAGE;
        const S = ACHIEVEMENTS_STYLE;
        const T = ACHIEVEMENT_LIST_TEXT;
        addDim(this.root, { x: 0, y: 0, w: 720, h: this.m.visibleHeight });
        // Kit frame (大总管 2026-11-30: 前 30 分钟能打开的页不新旧混着)：
        // 薄荷绿标题条以旧标题牌为中心，旧牌去掉。
        const kit = kitFrameRects(P.panel, { plate: P.plate });
        const top = Math.min(P.plate.y, kit.frame.y);
        this.box = { x: 0, y: top, w: 720, h: P.ok.y + P.ok.h - top };
        const usable = this.m.visibleHeight - this.m.safeTop - this.m.safeBottom;
        const scale = Math.min(1, usable / this.box.h);
        const sheet = addSheet(this.root, 'Sheet', this.box, 360, this.m.safeTop + usable / 2, scale);
        const at = (r: LocalRect) => rel(r, this.box);

        addSprite(makeNode('Panel', sheet, at(kit.frame)), KIT_FRAME.sprite).type = Sprite.Type.SLICED;
        addLabel(makeNode('Title', sheet, at(kit.title)), T.title, KIT_FRAME.titleStyle);

        addSprite(makeNode('InfoBar', sheet, at(P.infoBar)), 'popups/row_achievement').type = Sprite.Type.SLICED;
        addSprite(makeNode('BigStar', sheet, at(P.bigStar)), 'ui/star_big');
        addSprite(makeNode('InfoRule', sheet, at(P.infoRule)), 'ui/divider');
        this.starCount = addLabel(makeNode('StarCount', sheet, at(P.starCount)), '', S.starCount);
        this.nextReview = addLabel(makeNode('NextReview', sheet, at(P.nextReview)), '', S.nextReview);
        addSprite(makeNode('Track', sheet, at(P.track)), 'ui/progress_track');
        this.fill = makeNode('Fill', sheet, at(P.fill));
        addSprite(this.fill, 'ui/button_buy');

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
            const dy = (e.getUILocation().y - this.dragStartY) / scale;
            if (Math.abs(dy) > 8) this.dragged = true;
            this.scrollTo(this.dragStartOffset + dy);
        });
        this.thumb = makeNode('Thumb', sheet, { x: 0, y: 0, w: P.thumb.w, h: P.thumb.h });
        addSprite(this.thumb, 'ui/progress_fill');

        addSprite(makeNode('BonusBar', sheet, at(P.bonusBar)), 'popups/row_achievement').type = Sprite.Type.SLICED;
        for (let i = 0; i < 5; i++) addSprite(makeNode(`BonusStar${i}`, sheet, at({ ...P.bonusStar, x: P.bonusStar.x + i * P.bonusStarPitch })), 'ui/star_big');
        addSprite(makeNode('BonusRule', sheet, at(P.bonusRule)), 'ui/divider');
        this.bonus = addLabel(makeNode('Bonus', sheet, at(P.bonusText)), '', S.bonus, 'left');
        this.bonus.overflow = Label.Overflow.SHRINK;

        const ok = makeNode('Ok', sheet, at(P.ok));
        addSprite(ok, 'popups/button_achievements');
        addLabel(makeNode('OkText', sheet, at(P.okText)), T.ok, S.ok);
        onTap(ok, () => {
            this.feedback('button');
            this.close();
        });
    }

    // Badges and the header from the current state; the grid scrolls back
    // to the top.
    private rebuild(): void {
        const P = ACHIEVEMENTS_PAGE;
        const T = ACHIEVEMENT_LIST_TEXT;
        const v = achievementsView(this.state());
        this.starCount.string = T.stars(v.stars);
        this.nextReview.string = v.nextReview ? T.nextReview(v.nextReview.at) : T.allReviews;
        const share = v.nextReview ? Math.min(1, (v.stars - v.nextReview.from) / (v.nextReview.at - v.nextReview.from)) : 1;
        const fill = rel({ ...P.fill, w: Math.max(P.fill.h, P.fill.w * share) }, this.box);
        placeNode(this.fill, fill);
        resizeSprite(this.fill, fill.w, fill.h);
        const summary = v.reviewBonusPct > 0 ? T.bonus(v.reviewBonusPct) : T.noBonus;
        this.bonus.string = summary;

        this.content.removeAllChildren();
        const rows = Math.ceil(v.badges.length / 4);
        const w = this.content.getComponent(UITransform)!.width;
        const viewH = P.viewport.h;
        placeNode(this.content, { x: 0, y: 0, w, h: Math.max(viewH, rows * P.rowPitch) });
        for (let r = 0; r < rows; r++) {
            const row = makeNode(`Row${r}`, this.content, { x: 0, y: r * P.rowPitch, w: P.row.w, h: P.row.h });
            addSprite(row, 'popups/row_achievement').type = Sprite.Type.SLICED;
        }
        v.badges.forEach(({ def, badge, done }, i) => {
            const r = Math.floor(i / 4);
            const rect = { ...P.badge, x: P.badge.x + (i % 4) * P.colPitch, y: r * P.rowPitch + P.badge.y };
            const node = makeNode(`Badge_${def.id}`, this.content, rect);
            const sprite = addSprite(node, `badges/cat_${badge}`);
            if (!done) {
                sprite.grayscale = true;
                sprite.color = hex(P.lockedTint);
                addSprite(makeNode('Lock', node, P.lock), 'ui/badge_lock');
            }
            onTap(node, () => {
                if (this.dragged) return;
                this.feedback('button');
                this.bonus.string = T.detail(def.name, def.desc, done);
            });
        });
        this.scrollTo(0);
    }

    // Content is top-aligned at offset 0; positive offsets reveal lower rows.
    private scrollTo(offset: number): void {
        const P = ACHIEVEMENTS_PAGE;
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
