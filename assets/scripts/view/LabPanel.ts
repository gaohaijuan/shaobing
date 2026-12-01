import { EventTouch, Label, Mask, Node, Sprite, UITransform } from 'cc';
import { SPEND_CONFIRM_TEXT } from '../config/news';
import { ConfirmSpend } from './confirm';
import { FeedbackId } from '../config/audio';
import { LAB_BUNDLE, LAB_FRAMES, LAB_PAGE, LAB_STYLE, LAB_TEXT, RESEARCH, ResearchDef } from '../config/lab';
import { LocalRect } from '../config/mainLayout';
import { formatCountdown, formatDuration, formatNumber } from '../core/format';
import { Game } from '../core/game';
import { studyGems, studyMs, studyStatus } from '../core/lab';
import { ScreenMetrics } from '../core/layout';
import { EVENT } from '../config/analytics';
import { Platform } from '../platform/Platform';
import { addKitFrame, mountSheet, rel } from './Dialog';
import { kitFrameRects } from '../core/kitFrame';
import { closePanel, isClosing, overlayIn, pageIn, pageOut } from './anim';
import { addLabel, addSprite, hex, loadBundleFrames, makeNode, onTap, placeNode, Rect, resizeSprite, setSprite } from './ui';

export interface LabHost {
    toast(text: string, mode?: 'now' | 'front' | 'queue'): void;
    // Asks before gems or medals are spent (view/confirm).
    confirm: ConfirmSpend;
    feedback(id: FeedbackId): void;
    save(): void;
    // Set: shown as a page between the news bar and the bottom menu, without
    // its close button (view/Dialog mountSheet).
    page?: Rect | null;
}

// The test kitchen (approved K1): the study under way, or the next one to
// start, on top; every study in a scrolling list; Close. Built on first open,
// once the popups and lab bundles are in.
export class LabPanel {
    private readonly root: Node;
    private built = false;
    private loading: Promise<boolean> | null = null;
    private box: LocalRect = { x: 0, y: 0, w: 720, h: 0 };
    private content!: Node;
    private thumb!: Node;
    private icon!: Sprite;
    private name!: Label;
    private effect!: Label;
    private fill!: Node;
    private track!: Node;
    private duration!: Label;
    private action!: Sprite;
    private actionText!: Label;
    private actionIcon!: Sprite;
    private actionCost!: Label;
    private listKey = '';
    // The study card (shown only while a study runs), the list and its track.
    private card!: Node;
    private viewport!: Node;
    private track2!: Node;
    private viewH = 0;
    private trackRect: Rect = { x: 0, y: 0, w: 0, h: 0 };
    private busy: boolean | null = null;
    private offset = 0;
    private dragStartY = 0;
    private dragStartOffset = 0;
    private dragged = false;
    private scale = 1;

    constructor(parent: Node, private readonly game: Game, private readonly m: ScreenMetrics, private readonly host: LabHost) {
        this.root = makeNode('Lab', parent, { x: 0, y: 0, w: 720, h: m.visibleHeight });
        this.root.active = false;
    }

    get isOpen(): boolean {
        return this.root.active && !isClosing(this.root);
    }

    open(popups: Promise<boolean>): void {
        this.loading ??= Promise.all([popups, loadBundleFrames(LAB_BUNDLE, LAB_FRAMES)]).then(([ok, missing]) => {
            if (missing.length > 0) console.warn(`MISSING_FRAMES ${missing.join(',')}`);
            return ok && missing.length === 0;
        });
        void this.loading.then(ok => {
            if (!ok) {
                this.loading = null;
                return;
            }
            if (!this.built) {
                this.build();
                this.built = true;
            }
            this.root.active = true;
            // As a bottom menu page it swaps in place (the menu button
            // already clicked); as a popup it rises with its sound.
            if (this.host.page) pageIn(this.root);
            else {
                overlayIn(this.root, 'panel');
                this.host.feedback('dialog');
            }
            this.listKey = '';
            this.offset = 0;
            this.refresh();
        });
    }

    close(): void {
        if (this.host.page) pageOut(this.root);
        else closePanel(this.root);
    }

    // Each frame while open: the countdown, prices and finished studies.
    update(): void {
        if (this.root.active) this.refresh();
    }

    private build(): void {
        const P = LAB_PAGE;
        const S = LAB_STYLE;
        const T = LAB_TEXT;
        // Kit frame (公共组件批次 2): the rail is centred on the old plate.
        const kit = kitFrameRects(P.panel, { plate: P.plate });
        const top = Math.min(P.plate.y, kit.frame.y);
        this.box = { x: 0, y: top, w: 720, h: P.panel.y + P.panel.h - top };
        const mounted = mountSheet(this.root, this.m, this.box, this.host.page ?? null);
        this.scale = mounted.scale;
        const sheet = mounted.sheet;
        const at = (r: LocalRect) => rel(r, this.box);
        const sprite = (name: string, r: LocalRect, path: string, sliced = false) => {
            const s = addSprite(makeNode(name, sheet, at(r)), path);
            if (sliced) s.type = Sprite.Type.SLICED;
            return s;
        };
        const label = (name: string, r: LocalRect, style: (typeof S)[keyof typeof S], align: 'left' | 'center' = 'center') => {
            const l = addLabel(makeNode(name, sheet, at(r)), '', style, align);
            l.overflow = Label.Overflow.SHRINK;
            return l;
        };

        // As a popup: the kit close button on the rail (狗腿子 2026-12-01). As a
        // bottom menu page none: it leaves by the menu (producer 2026-12-01).
        const { close } = addKitFrame(sheet, at, kit, T.title, !this.host.page);
        onTap(close, () => {
            this.host.feedback('button');
            this.close();
        });

        const before = sheet.children.length;

        sprite('Current', P.current, `${LAB_BUNDLE}/card_current`, true);
        this.icon = sprite('CurrentIcon', P.currentIcon, `${LAB_BUNDLE}/research_${RESEARCH[0].id}`);
        sprite('CurrentRule', P.currentRule, 'popups/setting_divider');
        this.name = label('CurrentName', P.currentName, S.currentName, 'left');
        this.effect = label('CurrentEffect', P.currentEffect, S.currentEffect, 'left');
        this.track = sprite('CurrentTrack', P.currentTrack, 'popups/bar_task_track', true).node.parent!;
        this.fill = sprite('CurrentFill', P.currentFill, 'popups/bar_task_fill', true).node.parent!;
        sprite('TimePill', P.timePill, 'popups/button_restore', true);
        sprite('Clock', P.clock, `${LAB_BUNDLE}/icon_clock`);
        this.duration = label('Duration', P.duration, S.duration);
        this.action = sprite('Action', P.action, 'popups/button_confirm', true);
        this.actionText = label('ActionText', P.actionText, S.action);
        this.actionIcon = sprite('ActionIcon', P.actionIcon, 'popups/icon_gem');
        this.actionCost = label('ActionCost', P.actionCost, S.action);
        onTap(this.action.node.parent!, () => {
            this.host.feedback('button');
            this.onAction();
        });
        // The card's parts under one node, so it shows and hides as a whole.
        this.card = makeNode('CurrentCard', sheet, at(this.box));
        for (const n of sheet.children.slice(before, -1)) n.setParent(this.card);

        this.track2 = sprite('ScrollTrack', P.scrollTrack, 'popups/scroll_legacy_track', true).node.parent!;
        const view = at(P.viewport);
        const viewport = makeNode('List', sheet, view);
        this.viewport = viewport;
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
        this.thumb = sprite('Thumb', { x: 0, y: 0, ...P.thumb }, 'popups/scroll_legacy_thumb', true).node.parent!;
        this.busy = null;
    }

    // The list under the study card while one runs, else from the card's top.
    private layoutList(busy: boolean): void {
        const P = LAB_PAGE;
        const top = busy ? P.viewport.y : P.listTopIdle;
        const view = rel({ ...P.viewport, y: top, h: P.listBottom - top }, this.box);
        placeNode(this.viewport, view);
        this.viewH = view.h;
        const t = rel({ ...P.scrollTrack, y: top + P.scrollTrack.y - P.viewport.y, h: P.listBottom - top }, this.box);
        this.trackRect = t;
        placeNode(this.track2, t);
        resizeSprite(this.track2, t.w, t.h);
        const w = this.content.getComponent(UITransform)!.width;
        placeNode(this.content, { x: 0, y: 0, w, h: view.h });
    }

    // The study the top card shows: only the one under way.
    private featured(): ResearchDef | null {
        const s = this.game.state;
        return s.run.study ? RESEARCH.find(r => r.id === s.run.study!.id)! : null;
    }

    private refresh(): void {
        const P = LAB_PAGE;
        const T = LAB_TEXT;
        const s = this.game.state;
        const now = Platform.now();
        const def = this.featured();
        const study = s.run.study;
        const busy = study !== null;
        if (busy !== this.busy) {
            this.busy = busy;
            this.card.active = busy;
            this.layoutList(busy);
            this.listKey = '';
        }
        this.icon.node.parent!.active = def !== null;
        this.track.active = study !== null;
        this.fill.active = study !== null;
        if (def) {
            setSprite(this.icon, `${LAB_BUNDLE}/research_${def.id}`);
            this.name.string = def.name;
            this.effect.string = def.desc;
        } else {
            this.name.string = T.allDone;
            this.effect.string = '';
        }
        if (study) {
            const left = Math.max(0, study.endsAt - now);
            const share = 1 - left / Math.max(1, study.endsAt - study.startedAt);
            const r = rel({ ...P.currentFill, w: Math.max(P.currentFill.h, P.currentFill.w * share) }, this.box);
            placeNode(this.fill, r);
            resizeSprite(this.fill, r.w, r.h);
            this.duration.string = formatCountdown(left / 1000);
            this.actionText.string = T.speed;
            setSprite(this.actionIcon, 'popups/icon_gem');
            this.actionCost.string = String(studyGems(s, now) ?? 0);
            this.action.color = hex('#FFFFFF');
        } else if (def) {
            this.duration.string = formatCountdown(studyMs(s, def) / 1000);
            this.actionText.string = T.start;
            setSprite(this.actionIcon, 'ui/icon_coin');
            const cost = this.game.studyCost(now, def.id);
            this.actionCost.string = formatNumber(cost);
            this.action.color = hex(cost <= s.run.coins ? '#FFFFFF' : P.disabledTint);
        } else {
            this.duration.string = '';
            this.actionText.string = '';
            this.actionCost.string = '';
            this.action.color = hex(P.disabledTint);
        }
        this.actionIcon.node.parent!.active = def !== null;

        // The list changes only when a study starts or finishes.
        const key = `${s.run.research.join(',')}|${study?.id ?? ''}`;
        if (key !== this.listKey) {
            this.listKey = key;
            this.rebuildList();
        }
    }

    private rebuildList(): void {
        const P = LAB_PAGE;
        const S = LAB_STYLE;
        const T = LAB_TEXT;
        const s = this.game.state;
        const now = Platform.now();
        this.content.removeAllChildren();
        const w = this.content.getComponent(UITransform)!.width;
        // The study under way is on the card, not in the list too.
        const listed = RESEARCH.filter(def => def.id !== s.run.study?.id);
        placeNode(this.content, { x: 0, y: 0, w, h: Math.max(this.viewH, listed.length * P.rowPitch) });
        listed.forEach((def, k) => {
            const i = RESEARCH.indexOf(def);
            const status = studyStatus(s, def);
            const row = makeNode(`Study_${def.id}`, this.content, { x: 0, y: k * P.rowPitch, ...P.row });
            addSprite(row, `${LAB_BUNDLE}/${status === 'locked' ? 'row_locked' : 'row_research'}`).type = Sprite.Type.SLICED;
            const icon = addSprite(makeNode('Icon', row, P.icon), `${LAB_BUNDLE}/research_${def.id}`);
            addSprite(makeNode('Rule', row, P.rule), 'popups/setting_divider');
            const label = (name: string, r: LocalRect, style: (typeof S)[keyof typeof S], text: string, align: 'left' | 'center' = 'left') => {
                const l = addLabel(makeNode(name, row, r), text, style, align);
                l.overflow = Label.Overflow.SHRINK;
                return l;
            };
            label('Name', P.name, S.name, def.name);
            if (status === 'locked') {
                icon.grayscale = true;
                icon.color = hex(P.lockedTint);
                label('Effect', P.lockedEffect, S.locked, T.requires(RESEARCH[i - 1].name));
                addSprite(makeNode('Lock', row, P.lock), `${LAB_BUNDLE}/icon_lock`);
                return;
            }
            label('Effect', P.effect, S.effect, def.desc);
            if (status === 'done') {
                addSprite(makeNode('Check', row, P.check), `${LAB_BUNDLE}/icon_check`);
                return;
            }
            addSprite(makeNode('TimePill', row, P.rowTimePill), 'popups/button_restore').type = Sprite.Type.SLICED;
            addSprite(makeNode('Clock', row, P.rowClock), `${LAB_BUNDLE}/icon_clock`);
            label('Time', P.rowTime, S.small, formatCountdown(studyMs(s, def) / 1000), 'center');
            addSprite(makeNode('CoinPill', row, P.rowCoinPill), 'popups/button_restore').type = Sprite.Type.SLICED;
            addSprite(makeNode('Coin', row, P.rowCoin), 'ui/icon_coin');
            label('Cost', P.rowCost, S.small, formatNumber(this.game.studyCost(now, def.id)), 'center');
            if (status === 'active') return;
            const start = makeNode('Start', row, P.start);
            addSprite(start, `${LAB_BUNDLE}/button_research_start`).type = Sprite.Type.SLICED;
            const text = addLabel(makeNode('StartText', start, { ...P.startText, x: P.startText.x - P.start.x, y: P.startText.y - P.start.y }), T.start, S.start);
            text.overflow = Label.Overflow.SHRINK;
            onTap(start, () => {
                if (this.dragged) return;
                this.host.feedback('button');
                this.begin(def);
            });
        });
        this.scrollTo(this.offset);
    }

    private onAction(): void {
        const s = this.game.state;
        if (s.run.study) {
            const gems = studyGems(s, Platform.now()) ?? 0;
            if (s.perm.gems < gems) {
                this.host.toast(LAB_TEXT.noGems, 'now');
                return;
            }
            this.host.confirm({ gems, what: SPEND_CONFIRM_TEXT.what.speedStudy }, () => {
                if (!this.game.speedUpStudy(Platform.now())) this.host.toast(LAB_TEXT.noGems, 'now');
                else {
                    this.host.feedback('buy');
                    this.host.save();
                }
                this.refresh();
            });
            return;
        }
    }

    private begin(def: ResearchDef): void {
        const T = LAB_TEXT;
        const now = Platform.now();
        if (this.game.state.run.study) {
            this.host.toast(T.busy, 'now');
            return;
        }
        const cost = this.game.studyCost(now, def.id);
        if (!this.game.startStudy(now, def.id)) {
            this.host.toast(T.noCoins(formatNumber(cost)), 'now');
            return;
        }
        Platform.track(EVENT.studyStart, { id: def.id });
        this.host.feedback('buy');
        this.host.toast(T.started(def.name, formatDuration(studyMs(this.game.state, def) / 1000)), 'now');
        this.host.save();
        this.refresh();
    }

    // Content is top-aligned at offset 0; positive offsets reveal lower rows.
    private scrollTo(offset: number): void {
        const P = LAB_PAGE;
        const contentH = this.content.getComponent(UITransform)!.height;
        const max = Math.max(0, contentH - this.viewH);
        this.offset = Math.min(max, Math.max(0, offset));
        this.content.setPosition(0, (this.viewH - contentH) / 2 + this.offset);
        const tr = this.trackRect;
        const y = tr.y + (max > 0 ? (this.offset / max) * (tr.h - P.thumb.h) : 0);
        placeNode(this.thumb, { x: tr.x + (tr.w - P.thumb.w) / 2, y, w: P.thumb.w, h: P.thumb.h });
        this.thumb.active = max > 0;
    }
}
