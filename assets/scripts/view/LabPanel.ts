import { Label, Node, Sprite, UITransform } from 'cc';
import { SPEND_CONFIRM_TEXT } from '../config/news';
import { ConfirmSpend } from './confirm';
import { FeedbackId } from '../config/audio';
import { LAB_BUNDLE, LAB_FRAMES, LAB_FULL, LAB_TEXT, RESEARCH, ResearchDef } from '../config/lab';
import { FULL_PAGE, PAGE_ART } from '../config/fullPage';
import { formatCountdown, formatDuration, formatNumber } from '../core/format';
import { Game } from '../core/game';
import { studyGems, studyMs, studyStatus } from '../core/lab';
import { ScreenMetrics } from '../core/layout';
import { EVENT } from '../config/analytics';
import { Platform } from '../platform/Platform';
import { buildFullPage, FullPageFrame, label, loadPageArt, ScrollList } from './FullPage';
import { isClosing, pageIn, pageOut } from './anim';
import { addSprite, fitRect, hex, loadBundleFrames, makeNode, onTap, placeNode, Rect, resizeSprite, setSprite } from './ui';

export interface LabHost {
    toast(text: string, mode?: 'now' | 'front' | 'queue'): void;
    // Asks before gems or medals are spent (view/confirm).
    confirm: ConfirmSpend;
    feedback(id: FeedbackId): void;
    save(): void;
    // The page area between the news bar and the bottom menu.
    page?: Rect | null;
}

// The test kitchen as a full-screen page (docs/design/nav-pages-full.md):
// the hero card says what to do now — the study under way with its time
// left and a gem speed-up, or the next study with Start — and every study is
// listed below. Built on first open, once the popups and lab art are in.
export class LabPanel {
    private readonly root: Node;
    private built = false;
    private loading: Promise<boolean> | null = null;
    private page!: FullPageFrame;
    private heroIcon!: Sprite;
    private kicker!: Label;
    private name!: Label;
    private effect!: Label;
    private track!: Node;
    private fill!: Node;
    private time!: Label;
    private button!: Sprite;
    private buttonText!: Label;
    private buttonIcon!: Sprite;
    private buttonCost!: Label;
    private list!: ScrollList;
    private listKey = '';

    constructor(parent: Node, private readonly game: Game, private readonly m: ScreenMetrics, private readonly host: LabHost) {
        this.root = makeNode('Lab', parent, { x: 0, y: 0, w: 720, h: m.visibleHeight });
        this.root.active = false;
    }

    get isOpen(): boolean {
        return this.root.active && !isClosing(this.root);
    }

    open(popups: Promise<boolean>): void {
        this.loading ??= Promise.all([popups, loadBundleFrames(LAB_BUNDLE, LAB_FRAMES), loadPageArt('lab')]).then(([ok, missing, bg]) => {
            if (missing.length + bg.length > 0) console.warn(`MISSING_FRAMES ${[...missing, ...bg].join(',')}`);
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
            pageIn(this.root);
            this.listKey = '';
            this.refresh();
        });
    }

    close(): void {
        pageOut(this.root);
    }

    update(): void {
        if (this.root.active && this.built) this.refresh();
    }

    private area(): Rect {
        return this.host.page ?? { x: 0, y: 0, w: 720, h: this.m.visibleHeight };
    }

    private build(): void {
        const F = FULL_PAGE;
        const L = LAB_FULL;
        const H = L.hero;
        const S = F.style;
        const area = this.area();
        this.page = buildFullPage(this.root, area, 'lab', LAB_TEXT.title, `${LAB_BUNDLE}/icon_check`);
        const root = this.page.root;

        const hero = makeNode('Hero', root, { x: F.margin, y: this.page.top, w: area.w - 2 * F.margin, h: L.heroH });
        addSprite(hero, PAGE_ART.hero);
        this.heroIcon = addSprite(makeNode('Icon', hero, H.icon), `${LAB_BUNDLE}/research_${RESEARCH[0].id}`);
        this.kicker = label(hero, 'Kicker', H.kicker, S.heroText, '', 'left');
        this.name = label(hero, 'Name', H.name, S.heroTitle, '', 'left');
        this.effect = label(hero, 'Effect', H.effect, S.heroGood, '', 'left');
        this.track = makeNode('Track', hero, H.track);
        addSprite(this.track, 'popups/bar_task_track').type = Sprite.Type.SLICED;
        this.fill = makeNode('Fill', hero, H.track);
        addSprite(this.fill, 'popups/bar_task_fill').type = Sprite.Type.SLICED;
        this.time = label(hero, 'Time', H.time, S.heroText, '', 'left');
        const button = makeNode('Button', hero, H.button);
        this.button = addSprite(button, PAGE_ART.button);
        const full = { x: 0, y: 0, w: H.button.w, h: H.button.h };
        this.buttonText = label(button, 'Text', full, S.button, '');
        this.buttonIcon = addSprite(makeNode('Icon', button, { x: 0, y: 0, w: H.buttonIcon, h: H.buttonIcon }), 'ui/icon_coin');
        this.buttonCost = label(button, 'Cost', full, S.button, '');
        // Sized to their words so the three can be centred as one line.
        for (const l of [this.buttonText, this.buttonCost]) l.overflow = Label.Overflow.NONE;
        onTap(button, () => {
            this.host.feedback('button');
            this.onHeroButton();
        });

        const top = this.page.top + L.heroH + F.gap;
        this.list = new ScrollList(root, { x: F.margin, y: top, w: area.w - 2 * F.margin, h: area.h - top - F.bottomPad });
    }

    // What the hero card shows: the study under way, else the next one open.
    private featured(): ResearchDef | null {
        const s = this.game.state;
        if (s.run.study) return RESEARCH.find(r => r.id === s.run.study!.id)!;
        return RESEARCH.find(r => studyStatus(s, r) === 'available') ?? null;
    }

    private refresh(): void {
        const T = LAB_TEXT;
        const L = LAB_FULL;
        const s = this.game.state;
        const now = Platform.now();
        const def = this.featured();
        const study = s.run.study;
        this.page.chipText.string = T.doneCount(s.run.research.length, RESEARCH.length);
        this.heroIcon.node.parent!.active = def !== null;
        this.track.active = study !== null;
        this.fill.active = study !== null;
        this.button.node.parent!.active = def !== null;
        if (!def) {
            this.kicker.string = '';
            this.name.string = T.allDone;
            this.effect.string = '';
            this.time.string = '';
        } else {
            setSprite(this.heroIcon, `${LAB_BUNDLE}/research_${def.id}`);
            this.name.string = def.name;
            this.effect.string = def.desc;
        }
        if (study) {
            const left = Math.max(0, study.endsAt - now);
            const share = 1 - left / Math.max(1, study.endsAt - study.startedAt);
            const r = L.hero.track;
            const w = Math.max(r.h, r.w * share);
            placeNode(this.fill, { ...r, w });
            resizeSprite(this.fill, w, r.h);
            this.kicker.string = T.now;
            this.time.string = T.left(formatCountdown(left / 1000));
            this.buttonText.string = T.speed;
            setSprite(this.buttonIcon, 'popups/icon_gem');
            this.buttonCost.string = String(studyGems(s, now) ?? 0);
            setSprite(this.button, PAGE_ART.button);
        } else if (def) {
            this.kicker.string = T.next;
            this.time.string = T.takes(formatDuration(studyMs(s, def) / 1000));
            this.buttonText.string = T.start;
            setSprite(this.buttonIcon, 'ui/icon_coin');
            const cost = this.game.studyCost(now, def.id);
            this.buttonCost.string = formatNumber(cost);
            setSprite(this.button, cost <= s.run.coins ? PAGE_ART.button : PAGE_ART.buttonOff);
        }
        if (def) this.layoutButton();

        // The list changes when a study starts or finishes, or a Start button
        // becomes affordable (or stops being).
        const open = RESEARCH.filter(r => studyStatus(s, r) === 'available');
        const affordable = study ? '' : open.map(r => (this.game.studyCost(now, r.id) <= s.run.coins ? 1 : 0)).join('');
        const key = `${s.run.research.join(',')}|${study?.id ?? ''}|${affordable}`;
        if (key !== this.listKey) {
            this.listKey = key;
            this.rebuildList();
        }
    }

    // The word, the coin or gem and the amount in one line across the button,
    // centred together and scaled down only when they would not fit.
    private layoutButton(): void {
        const H = LAB_FULL.hero;
        const B = H.button;
        const width = (l: Label): number => {
            l.updateRenderData(true);
            return l.node.getComponent(UITransform)!.width;
        };
        const tw = width(this.buttonText);
        const cw = width(this.buttonCost);
        const total = tw + H.buttonGap + H.buttonIcon + H.buttonGap / 2 + cw;
        const k = Math.min(1, (B.w - 24) / total);
        let x = (B.w - total * k) / 2;
        const at = (n: Node, w: number) => {
            n.setScale(k, k, 1);
            n.setPosition(x + (w * k) / 2 - B.w / 2, 0);
        };
        at(this.buttonText.node, tw);
        x += (tw + H.buttonGap) * k;
        const icon = this.buttonIcon.node.parent!;
        at(icon, H.buttonIcon);
        x += (H.buttonIcon + H.buttonGap / 2) * k;
        at(this.buttonCost.node, cw);
    }

    private rebuildList(): void {
        const L = LAB_FULL;
        const R = L.row;
        const S = FULL_PAGE.style;
        const T = LAB_TEXT;
        const s = this.game.state;
        const now = Platform.now();
        const shown = this.featured();
        // The hero card's study is not listed again.
        const listed = RESEARCH.filter(def => def.id !== shown?.id);
        const pitch = L.rowH + L.rowGap;
        this.list.clear();
        this.list.setHeight(listed.length * pitch - L.rowGap);
        const width = this.list.content.getComponent(UITransform)!.width;
        listed.forEach((def, k) => {
            const i = RESEARCH.indexOf(def);
            const status = studyStatus(s, def);
            const row = makeNode(`Study_${def.id}`, this.list.content, { x: 0, y: k * pitch, w: width, h: L.rowH });
            addSprite(row, PAGE_ART.row);
            const icon = addSprite(makeNode('Icon', row, R.icon), `${LAB_BUNDLE}/research_${def.id}`);
            if (status !== 'done') label(row, 'Name', R.name, S.rowName, def.name, 'left');
            if (status === 'locked') {
                icon.grayscale = true;
                icon.color = hex(L.lockedTint);
                label(row, 'Effect', R.effect, S.rowNote, def.desc, 'left');
                label(row, 'Needs', { ...R.time, x: R.clock.x, w: R.cost.x + R.cost.w - R.clock.x }, S.rowNote, T.requires(RESEARCH[i - 1].name), 'left');
                addSprite(makeNode('Lock', row, R.mark), 'ui/kit/lock_badge');
                return;
            }
            if (status === 'done') {
                label(row, 'Name', { ...R.name, y: R.name.y + R.doneDrop }, S.rowName, def.name, 'left');
                label(row, 'Effect', { ...R.effect, y: R.effect.y + R.doneDrop }, S.rowText, def.desc, 'left');
                addSprite(makeNode('Check', row, fitRect(`${LAB_BUNDLE}/icon_check`, R.mark)), `${LAB_BUNDLE}/icon_check`);
                return;
            }
            label(row, 'Effect', R.effect, S.rowText, def.desc, 'left');
            addSprite(makeNode('Clock', row, R.clock), `${LAB_BUNDLE}/icon_clock`);
            label(row, 'Time', R.time, S.rowNote, formatDuration(studyMs(s, def) / 1000), 'left');
            addSprite(makeNode('Coin', row, R.coin), 'ui/icon_coin');
            const cost = this.game.studyCost(now, def.id);
            label(row, 'Cost', R.cost, S.rowNote, formatNumber(cost), 'left');
            const start = makeNode('Start', row, R.start);
            addSprite(start, cost <= s.run.coins && !s.run.study ? PAGE_ART.button : PAGE_ART.buttonOff);
            label(start, 'Text', { x: 0, y: 0, w: R.start.w, h: R.start.h }, S.button, T.start);
            onTap(start, () => {
                if (this.list.dragged) return;
                this.host.feedback('button');
                this.begin(def);
            });
        });
    }

    private onHeroButton(): void {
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
        const def = this.featured();
        if (def) this.begin(def);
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
}
