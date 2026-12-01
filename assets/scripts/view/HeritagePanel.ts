import { EventTouch, Label, Mask, Node, Sprite, tween, UITransform, Vec3 } from 'cc';
import { DIALOG_FRAME, HERITAGE_COLORS, HERITAGE_TEXT_STYLE, LEGACY_PAGE_FIT, LEGACY_STYLE } from '../config/heritageLayout';
import { LocalRect } from '../config/mainLayout';
import { HERITAGE_TEXT } from '../config/news';
import { KIT_LEGACY, LEGACY_LIST, LEGACY_NODE, LEGACY_PAGE, LEGACY_TABS, PageElement, ROUTE_ART, ROUTE_CARD, V4_PAGES } from '../config/popupPages';
import { kitFramePage } from '../core/kitFrame';
import { RouteId } from '../config/routes';
import { PERK_TILE_ASPECT, perkTile } from '../config/slices';
import { PRESTIGE } from '../config/balance';
import { DYNASTY_BUNDLE, DYNASTY_BUTTON } from '../config/dynasty';
import { featureOpen } from '../core/featureQueue';
import { formatNumber } from '../core/format';
import { Game } from '../core/game';
import { heritageView, HeritageView, PerkNode, routeOptions } from '../core/heritage';
import { ScreenMetrics } from '../core/layout';
import { EVENT } from '../config/analytics';
import { Platform } from '../platform/Platform';
import { FeedbackId } from '../config/audio';
import { bold, Dialogs, mountSheet, rel } from './Dialog';
import { closePanel, isClosing, overlayIn, pageIn, pageOut } from './anim';
import { addLabel, addRichText, addSprite, colored, hex, makeNode, ONE, onTap, placeNode, Rect, resizeSprite, setSprite, styleLabel } from './ui';

// The legacy (传承) page (approved H4, producer feedback 2026-11-23: less
// text, bigger buttons, the perk tree one branch at a time and scrolling):
// recipe points, starting over, and the perks, plus the start-over dialog
// with the route choice (R2).

export interface HeritageHost {
    toast(text: string, mode?: 'now' | 'front' | 'queue'): void;
    // The run was reset: the main screen rebuilds what depends on it.
    onRestarted(): void;
    save(): void;
    readonly dialogs: Dialogs;
    feedback(id: FeedbackId): void;
    // The dynasty page, opened from a medal button once World's Richest is
    // reached; its bundle loads first.
    loadDynasty(): Promise<boolean>;
    openDynasty(): void;
    // Set: shown as a page between the news bar and the bottom menu (view/
    // Dialog mountSheet), its tree as tall as the page leaves, no close button.
    page?: Rect | null;
}

interface PerkView {
    node: Node;
    icon: Sprite;
    level: Label;
    cost: Label;
    currency: Node;
    // The cost's own slot, and the badge inside its round ends for a maxed
    // recipe's word.
    costRect: Rect;
    ownedRect: Rect;
}

// Branch tabs: the chosen one is green (H4).

export class HeritagePanel {
    private readonly root: Node;
    private nodes = new Map<string, Node>();
    private box!: LocalRect;
    private treeContent!: Node;
    private treeViewH = 0;
    // How much taller the tree's viewport is than in the mock-up (a page's).
    private treeGrow = 0;
    private trackRect: LocalRect = { x: 0, y: 0, w: 0, h: 0 };
    private treeOffset = 0;
    private thumb!: Node;
    private dragStartY = 0;
    private dragStartOffset = 0;
    private dragged = false;
    private branch = 0;
    private dynastyButton: Node | null = null;
    private perks = new Map<string, PerkView>();
    private route: RouteId | null = null;
    private built = false;

    // Built on first open: the page's art is in the popups bundle, which is
    // still loading when the main screen starts.
    constructor(parent: Node, private readonly game: Game, private readonly m: ScreenMetrics, private readonly host: HeritageHost) {
        this.root = makeNode('Heritage', parent, { x: 0, y: 0, w: 720, h: m.visibleHeight });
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
        if (this.host.page) pageIn(this.root);
        else overlayIn(this.root, 'panel');
        this.rebuildTree();
        this.refresh();
        this.host.toast(heritageView(this.game.state).advice, 'now');
    }

    close(): void {
        if (this.host.page) pageOut(this.root);
        else closePanel(this.root);
    }

    update(): void {
        if (this.root.active && this.built) this.refresh();
    }

    // ---- Build ----

    private build(): void {
        const page = this.host.page ?? null;
        const V = LEGACY_LIST.viewport;
        const top = Math.min(...LEGACY_PAGE.map(e => e.rect.y));
        // As a page (N3) the close button goes and the tree's viewport takes
        // the height the page area leaves (never less than LEGACY_PAGE_FIT.minTree).
        const frameBottom = V.y + V.h + LEGACY_PAGE_FIT.underTree;
        this.treeGrow = page ? Math.max(LEGACY_PAGE_FIT.minTree - V.h, page.h - (frameBottom - top)) : 0;
        const grow = this.treeGrow;
        // Kit frame and tabs (公共组件批次 2); the tabs stand on a mint strip.
        const kitted = kitFramePage(LEGACY_PAGE, KIT_LEGACY.ids);
        const at0 = kitted.findIndex(e => e.id === 'branch0');
        const legacy = [...kitted.slice(0, at0), LEGACY_TABS.rail, ...kitted.slice(at0)];
        const elements = page
            ? legacy.map(e => {
                if (e.id === 'pageFrame') return { ...e, rect: { ...e.rect, h: frameBottom + grow - e.rect.y } };
                if (e.id === 'scrollTrack') return { ...e, rect: { ...e.rect, h: e.rect.h + grow } };
                return e;
            })
            : legacy;
        this.trackRect = elements.find(e => e.id === 'scrollTrack')!.rect;
        const bottom = Math.max(...elements.map(e => e.rect.y + e.rect.h));
        this.box = { x: 0, y: top, w: 720, h: bottom - top };
        const { sheet } = mountSheet(this.root, this.m, this.box, page);
        for (const e of elements) this.nodes.set(e.id, this.place(sheet, e, this.box));
        const T = HERITAGE_TEXT;
        this.text('title', T.title);
        this.text('pointsLabel', T.pointsLabel);
        this.text('restartWhat', T.restartWhat);
        this.text('restartWhen', T.restartWhen);
        this.text('startLabel', T.start);
        this.text('helpLabel', T.help);
        this.text('closeLabel', T.close);
        const tap = (id: string, f: () => void) => {
            const n = this.nodes.get(id);
            if (n) onTap(n, () => {
                this.host.feedback('button');
                f();
            });
        };
        // Top right, beside the title plate, after World's Richest.
        const dynasty = makeNode('DynastyButton', sheet, rel(DYNASTY_BUTTON, this.box));
        dynasty.active = false;
        onTap(dynasty, () => {
            this.host.feedback('button');
            this.host.openDynasty();
        });
        this.dynastyButton = dynasty;
        tap('start', () => this.onAction());
        tap('help', () => this.showHelp());
        tap('close', () => this.close());
        // A bottom menu page leaves by the menu (producer 2026-12-01).
        const close = this.nodes.get('close');
        if (page && close) close.active = false;
        heritageView(this.game.state).columns.forEach((col, i) => {
            this.text(`branchLabel${i}`, col.title);
            tap(`branch${i}`, () => this.selectBranch(i));
        });

        const viewRect = rel({ ...V, h: V.h + grow }, this.box);
        const viewport = makeNode('Tree', sheet, viewRect);
        viewport.addComponent(Mask);
        this.treeViewH = viewRect.h;
        this.treeContent = makeNode('Content', viewport, { x: 0, y: 0, w: viewRect.w, h: viewRect.h });
        viewport.on(Node.EventType.TOUCH_START, (e: EventTouch) => {
            this.dragStartY = e.getUILocation().y;
            this.dragStartOffset = this.treeOffset;
            this.dragged = false;
        });
        viewport.on(Node.EventType.TOUCH_MOVE, (e: EventTouch) => {
            const dy = e.getUILocation().y - this.dragStartY;
            if (Math.abs(dy) > 8) this.dragged = true;
            this.scrollTreeTo(this.dragStartOffset + dy);
        });
        this.thumb = this.place(sheet, LEGACY_LIST.thumb, this.box);
    }

    // A page element at its mock-up place, relative to `origin`.
    private place(parent: Node, e: PageElement, origin: LocalRect, dx = 0, dy = 0): Node {
        const r = rel(e.rect, origin);
        const n = makeNode(e.id, parent, { ...r, x: r.x + dx, y: r.y + dy });
        if (e.kind === 'text') addLabel(n, '', e.style, e.align);
        else {
            const sprite = addSprite(n, e.sprite);
            if (e.sliced) sprite.type = Sprite.Type.SLICED;
        }
        return n;
    }

    private text(id: string, value: string): void {
        const label = this.nodes.get(id)?.getComponent(Label);
        if (label) label.string = value;
    }

    private selectBranch(i: number): void {
        if (i === this.branch) return;
        this.branch = i;
        this.rebuildTree();
        this.refresh();
    }

    // The chosen branch's perks as cards, linked top to bottom, scrolling.
    private rebuildTree(): void {
        this.treeContent.removeAllChildren();
        this.perks.clear();
        const L = LEGACY_LIST;
        const perks = heritageView(this.game.state).columns[this.branch]?.perks ?? [];
        const first = L.card.y - L.viewport.y;
        const contentH = Math.max(this.treeViewH, first + perks.length * L.pitch);
        const w = this.treeContent.getComponent(UITransform)!.width;
        placeNode(this.treeContent, { x: 0, y: 0, w, h: contentH });
        const zero = { x: 0, y: 0, w: 0, h: 0 };
        perks.forEach((p, i) => {
            const dx = L.card.x - L.viewport.x;
            const dy = first + i * L.pitch;
            if (i > 0) {
                const link = makeNode(`Link_${p.id}`, this.treeContent, { x: dx + L.link.x, y: dy - L.pitch + L.link.y, w: L.link.w, h: L.link.h });
                addSprite(link, 'popups/rule_popup_vertical').color = hex(LEGACY_STYLE.link);
            }
            const parts = new Map<string, Node>();
            for (const e of LEGACY_NODE) parts.set(e.id, this.place(this.treeContent, e, zero, dx, dy));
            const icon = parts.get('nodeIcon')!.getComponentInChildren(Sprite)!;
            setSprite(icon, perkTile(p.id));
            parts.get('nodeName')!.getComponent(Label)!.string = p.name;
            const card = parts.get('node')!;
            onTap(card, () => {
                if (!this.dragged) this.onPerkTap(p.id);
            });
            const rectOf = (id: string) => {
                const n = parts.get(id)!;
                const t = n.getComponent(UITransform)!;
                const e = LEGACY_NODE.find(x => x.id === id)!.rect;
                return { x: dx + e.x, y: dy + e.y, w: t.width, h: t.height };
            };
            this.perks.set(p.id, {
                node: card, icon, level: parts.get('nodeLevel')!.getComponent(Label)!,
                cost: parts.get('nodeCost')!.getComponent(Label)!, currency: parts.get('nodeCurrency')!,
                costRect: rectOf('nodeCost'), ownedRect: { ...LEGACY_LIST.owned, x: dx + LEGACY_LIST.owned.x, y: dy + LEGACY_LIST.owned.y },
            });
        });
        this.scrollTreeTo(0);
    }

    // Content is top-aligned at offset 0; positive offsets reveal lower rows.
    private scrollTreeTo(offset: number): void {
        const contentH = this.treeContent.getComponent(UITransform)!.height;
        const max = Math.max(0, contentH - this.treeViewH);
        this.treeOffset = Math.min(max, Math.max(0, offset));
        this.treeContent.setPosition(0, (this.treeViewH - contentH) / 2 + this.treeOffset);
        // The thumb runs down the track as the list scrolls.
        const t = LEGACY_LIST.thumb.rect;
        const track = this.nodes.get('scrollTrack');
        if (!track) return;
        const tr = rel(this.trackRect, this.box);
        const y = tr.y + (max > 0 ? (this.treeOffset / max) * (tr.h - t.h) : 0);
        placeNode(this.thumb, { x: tr.x + (tr.w - t.w) / 2, y, w: t.w, h: t.h });
        this.thumb.active = max > 0;
    }

    // ---- State ----

    private refresh(): void {
        const v = heritageView(this.game.state);
        const T = HERITAGE_TEXT;
        const button = this.dynastyButton;
        if (button && !button.active && featureOpen(this.game.state, 'dynasty')) {
            void this.host.loadDynasty().then(ok => {
                if (!ok || button.active) return;
                addSprite(button, `${DYNASTY_BUNDLE}/icon_medal`);
                button.active = true;
            });
        }
        this.text('points', formatNumber(v.points));
        this.text('bonus', T.bonusLine(v.bonusPct));
        this.text('restartPoints', `+${formatNumber(v.gain)}`);
        this.text('nextPoint', T.nextPointShort(formatNumber(v.nextPointNeed)));
        const start = this.nodes.get('start')?.getComponentInChildren(Sprite);
        if (start) start.grayscale = !v.canPrestige;
        this.setFill(v.nextPointProgress);
        for (let i = 0; i < 3; i++) {
            const tab = this.nodes.get(`branch${i}`)?.getComponentInChildren(Sprite);
            if (!tab) continue;
            setSprite(tab, i === this.branch ? LEGACY_TABS.onSprite : LEGACY_TABS.offSprite);
            const label = this.nodes.get(`branchLabel${i}`)?.getComponent(Label);
            if (label) styleLabel(label, i === this.branch ? LEGACY_TABS.on : LEGACY_TABS.off);
        }
        for (const p of v.columns[this.branch]?.perks ?? []) {
            const view = this.perks.get(p.id);
            if (!view) continue;
            const maxed = p.state === 'maxed';
            view.icon.grayscale = p.state === 'locked';
            view.level.string = T.perkLevel(p.level, p.maxLevel);
            view.currency.active = !maxed;
            view.cost.string = maxed ? T.perkMax : formatNumber(p.cost);
            placeNode(view.cost.node, maxed ? view.ownedRect : view.costRect);
            view.cost.horizontalAlign = Label.HorizontalAlign.CENTER;
            view.cost.color = hex(maxed ? LEGACY_STYLE.owned : LEGACY_STYLE.cost);
        }
    }

    private setFill(progress: number): void {
        const fill = this.nodes.get('progressFill');
        const el = LEGACY_PAGE.find(e => e.id === 'progressFill');
        const track = LEGACY_PAGE.find(e => e.id === 'progressTrack');
        if (!fill || !el || !track) return;
        const r = rel(el.rect, this.box);
        const full = track.rect.w - 2 * (el.rect.x - track.rect.x);
        const w = Math.round(full * Math.max(0, Math.min(1, progress)));
        // The fill cannot be narrower than its rounded ends.
        fill.active = w >= r.h;
        if (!fill.active) return;
        placeNode(fill, { ...r, w });
        resizeSprite(fill, w, r.h);
    }

    // ---- Input ----

    // Every recipe opens a dialog with its level, what it does now and after
    // the next level; a buyable one asks before spending points.
    private onPerkTap(id: string): void {
        const p = heritageView(this.game.state).columns.flatMap(c => c.perks).find(n => n.id === id);
        if (!p) return;
        const T = HERITAGE_TEXT;
        const points = this.game.state.perm.prestigePoints;
        const first = p.level === 0;
        const status = p.state === 'maxed' ? colored(T.perkMax, HERITAGE_COLORS.bodyKeep)
            : p.state === 'locked' ? T.perkLocked(p.requiresName ?? '')
            : p.state === 'short' ? colored(T.perkShort(formatNumber(p.cost), formatNumber(p.cost - points)), HERITAGE_COLORS.bodyReset)
            : T.perkAsk(formatNumber(p.cost), formatNumber(points), first);
        const lines = [T.perkLevel(p.level, p.maxLevel), ...(p.now ? [T.perkNow(p.now)] : []), ...(p.next ? [T.perkNext(p.next, first)] : [])];
        const buttons = p.state === 'buyable'
            ? [{ text: T.cancel }, { text: T.perkBuy(first), primary: true, onTap: () => this.buy(p) }]
            : [{ text: T.ok, primary: true }];
        this.host.dialogs.show({
            title: p.name,
            bodyHeight: DIALOG_FRAME.bodyHeights.perk,
            content: (sheet, at) => {
                const F = DIALOG_FRAME;
                const w = Math.round(100 * PERK_TILE_ASPECT);
                addSprite(makeNode('PerkIcon', sheet, at({ x: 360 - w / 2, y: F.body.y + 6, w, h: 100 })), perkTile(p.id)).grayscale = p.state === 'locked';
                const body = addRichText(makeNode('PerkBody', sheet, at({ ...F.body, y: F.body.y + 120, h: F.bodyHeights.perk - 120 })), HERITAGE_TEXT_STYLE.body, 'center');
                body.string = bold(`${lines.join('\n')}\n\n${status}`);
            },
            buttons,
        });
    }

    // One level; the dialog opens again for the next one.
    private buy(p: PerkNode): void {
        if (!this.game.buyPerk(p.id)) return;
        Platform.track(EVENT.perkBuy, { id: p.id, level: p.level + 1 });
        const node = this.perks.get(p.id)?.node;
        this.host.toast(HERITAGE_TEXT.perkBought(p.name, p.level + 1, p.next), 'now');
        if (node) tween(node).to(0.12, { scale: new Vec3(1.2, 1.2, 1) }).to(0.15, { scale: ONE }).start();
        this.host.feedback('perk');
        this.host.save();
        this.refresh();
        if (p.level + 1 < p.maxLevel) this.onPerkTap(p.id);
    }

    private showHelp(): void {
        this.host.dialogs.show({
            title: HERITAGE_TEXT.helpTitle,
            body: HERITAGE_TEXT.helpBody(Math.round(PRESTIGE.cpsPerPoint * 100)),
            bodyHeight: DIALOG_FRAME.bodyHeights.help,
            buttons: [{ text: HERITAGE_TEXT.ok, primary: true }],
        });
    }

    private onAction(): void {
        const v = heritageView(this.game.state);
        if (!v.canPrestige) {
            this.host.toast(v.advice, 'now');
            return;
        }
        this.openDialog(v);
    }

    // ---- Start-over dialog ----

    // Approved R8: the points, then the three route cards (from the second
    // start-over on) or what resets and what stays.
    private openDialog(v: HeritageView): void {
        this.route = null;
        const T = HERITAGE_TEXT;
        const routes = routeOptions();
        const texts: Record<string, string> = {
            title: T.dialogTitle, points: T.pointsGain(formatNumber(v.gain)), pick: T.pickRoute, laterText: T.cancel, confirmText: T.confirm,
            resetKeep: `${colored(T.resetTitle, HERITAGE_COLORS.bodyReset)}${v.resets.join('、')}\n\n${colored(T.keepTitle, HERITAGE_COLORS.bodyKeep)}${v.keeps.join('、')}`,
        };
        // Long English names take two lines, as on R8.
        routes.forEach((r, i) => {
            texts[`name${i}`] = r.name.length > 9 ? r.name.replace(' ', '\n') : r.name;
            texts[`effect${i}`] = r.card;
        });
        let nodes = new Map<string, Node>();
        const select = (id: RouteId) => {
            this.route = id;
            routes.forEach((r, i) => {
                const card = nodes.get(`card${i}`)!;
                const sprite = card.getComponentInChildren(Sprite)!;
                setSprite(sprite, r.id === id ? ROUTE_CARD.on : ROUTE_CARD.off);
                sprite.type = Sprite.Type.SLICED;
                const k = r.id === id ? ROUTE_CARD.onScale : 1;
                card.setScale(k, k, 1);
            });
            return false;
        };
        const taps: Record<string, () => boolean | void> = { later: () => undefined, confirm: () => this.confirm() };
        if (v.choosesRoute) routes.forEach((r, i) => {
            taps[`card${i}`] = () => select(r.id);
            taps[`art${i}`] = () => select(r.id);
        });
        const cardIds = routes.flatMap((_, i) => [`card${i}`, `name${i}`, `art${i}`, `rule${i}`, `effect${i}`]);
        this.host.dialogs.show({
            elements: V4_PAGES.reopen,
            texts,
            hide: v.choosesRoute ? ['resetKeep'] : [...cardIds, 'pick'],
            taps,
            decorate: n => {
                nodes = n;
                routes.forEach((r, i) => {
                    const art = n.get(`art${i}`)?.getComponentInChildren(Sprite);
                    if (art) setSprite(art, ROUTE_ART[r.id]);
                });
            },
        });
    }

    // Returns false to keep the dialog open.
    private confirm(): boolean {
        const v = heritageView(this.game.state);
        if (v.choosesRoute && this.route === null) {
            this.host.toast(HERITAGE_TEXT.pickRouteFirst, 'now');
            return false;
        }
        const route = v.choosesRoute ? this.route : null;
        if (!this.game.prestige(Platform.now(), route)) return true;
        Platform.track(EVENT.prestige, { count: this.game.state.perm.prestigeCount, gain: v.gain, route: route ?? 'none' });
        this.host.toast(HERITAGE_TEXT.done(v.gain, v.bonusAfterPct), 'now');
        this.host.feedback('prestige');
        this.host.onRestarted();
        this.host.save();
        this.refresh();
        return true;
    }
}
