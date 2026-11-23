import { EventTouch, Label, Mask, Node, Sprite, tween, UITransform, Vec3 } from 'cc';
import { DIALOG_FRAME, DIALOG_LAYOUT, HERITAGE_COLORS, HERITAGE_SPRITES, HERITAGE_TEXT_STYLE, LEGACY_STYLE } from '../config/heritageLayout';
import { LocalRect } from '../config/mainLayout';
import { HERITAGE_TEXT } from '../config/news';
import { LEGACY_LIST, LEGACY_NODE, LEGACY_PAGE, PageElement } from '../config/popupPages';
import { RouteId } from '../config/routes';
import { PERK_TILE_ASPECT, perkTile, routeIcon } from '../config/slices';
import { PRESTIGE } from '../config/balance';
import { formatNumber } from '../core/format';
import { Game } from '../core/game';
import { heritageView, HeritageView, PerkNode, routeOptions } from '../core/heritage';
import { ScreenMetrics } from '../core/layout';
import { Platform } from '../platform/Platform';
import { FeedbackId } from '../config/audio';
import { addDim, addSheet, bold, Dialogs, rel } from './Dialog';
import { addLabel, addRichText, addSprite, colored, hex, makeNode, ONE, onTap, placeNode, Rect, resizeSprite, setSprite } from './ui';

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
}

interface PerkView {
    node: Node;
    icon: Sprite;
    cost: Label;
    currency: Node;
    // The cost's own slot, and the whole badge for an owned perk's word.
    costRect: Rect;
    badgeRect: Rect;
}

// Branch tabs: the chosen one is green (H4).
const TAB_SPRITES = { on: 'popups/button_gem', off: 'popups/button_restore' };

export class HeritagePanel {
    private readonly root: Node;
    private nodes = new Map<string, Node>();
    private box!: LocalRect;
    private treeContent!: Node;
    private treeViewH = 0;
    private treeOffset = 0;
    private thumb!: Node;
    private dragStartY = 0;
    private dragStartOffset = 0;
    private dragged = false;
    private branch = 0;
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
        return this.root.active;
    }

    open(): void {
        if (!this.built) {
            this.build();
            this.built = true;
        }
        this.root.active = true;
        this.rebuildTree();
        this.refresh();
        this.host.toast(heritageView(this.game.state).advice, 'now');
    }

    close(): void {
        this.root.active = false;
    }

    update(): void {
        if (this.root.active && this.built) this.refresh();
    }

    // ---- Build ----

    private build(): void {
        addDim(this.root, { x: 0, y: 0, w: 720, h: this.m.visibleHeight });
        const top = Math.min(...LEGACY_PAGE.map(e => e.rect.y));
        const bottom = Math.max(...LEGACY_PAGE.map(e => e.rect.y + e.rect.h));
        this.box = { x: 0, y: top, w: 720, h: bottom - top };
        const usable = this.m.visibleHeight - this.m.safeTop - this.m.safeBottom;
        const scale = Math.min(1, usable / this.box.h);
        const cy = this.m.safeTop + usable / 2;
        const sheet = addSheet(this.root, 'Sheet', this.box, 360, cy, scale);
        for (const e of LEGACY_PAGE) this.nodes.set(e.id, this.place(sheet, e, this.box));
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
        tap('start', () => this.onAction());
        tap('help', () => this.showHelp());
        tap('close', () => this.close());
        heritageView(this.game.state).columns.forEach((col, i) => {
            this.text(`branchLabel${i}`, col.title);
            tap(`branch${i}`, () => this.selectBranch(i));
        });

        const viewRect = rel(LEGACY_LIST.viewport, this.box);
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
                node: card, icon, cost: parts.get('nodeCost')!.getComponent(Label)!, currency: parts.get('nodeCurrency')!,
                costRect: rectOf('nodeCost'), badgeRect: rectOf('nodePrice'),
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
        const tr = rel(LEGACY_PAGE.find(e => e.id === 'scrollTrack')!.rect, this.box);
        const y = tr.y + (max > 0 ? (this.treeOffset / max) * (tr.h - t.h) : 0);
        placeNode(this.thumb, { x: tr.x + (tr.w - t.w) / 2, y, w: t.w, h: t.h });
        this.thumb.active = max > 0;
    }

    // ---- State ----

    private refresh(): void {
        const v = heritageView(this.game.state);
        const T = HERITAGE_TEXT;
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
            setSprite(tab, i === this.branch ? TAB_SPRITES.on : TAB_SPRITES.off);
            // Bundle sprites keep their nine-slice borders in the .meta.
            tab.type = Sprite.Type.SLICED;
        }
        for (const p of v.columns[this.branch]?.perks ?? []) {
            const view = this.perks.get(p.id);
            if (!view) continue;
            view.icon.grayscale = p.state === 'locked';
            view.currency.active = p.state !== 'owned';
            view.cost.string = p.state === 'owned' ? T.perkOwned : formatNumber(p.cost);
            placeNode(view.cost.node, p.state === 'owned' ? view.badgeRect : view.costRect);
            view.cost.horizontalAlign = Label.HorizontalAlign.CENTER;
            view.cost.color = hex(p.state === 'owned' ? LEGACY_STYLE.owned : LEGACY_STYLE.cost);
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

    // Every perk opens a dialog that explains it; a buyable one asks before
    // spending points.
    private onPerkTap(id: string): void {
        const p = heritageView(this.game.state).columns.flatMap(c => c.perks).find(n => n.id === id);
        if (!p) return;
        const T = HERITAGE_TEXT;
        const points = this.game.state.perm.prestigePoints;
        const status = p.state === 'owned' ? colored(T.perkOwned, HERITAGE_COLORS.bodyKeep)
            : p.state === 'locked' ? T.perkLocked(p.requiresName ?? '')
            : p.state === 'short' ? colored(T.perkShort(p.cost, p.cost - points), HERITAGE_COLORS.bodyReset)
            : T.perkAsk(p.cost, points);
        const buttons = p.state === 'buyable'
            ? [{ text: T.cancel }, { text: T.perkBuy, primary: true, onTap: () => this.buy(p) }]
            : [{ text: T.ok, primary: true }];
        this.host.dialogs.show({
            title: p.name,
            bodyHeight: DIALOG_FRAME.bodyHeights.perk,
            content: (sheet, at) => {
                const F = DIALOG_FRAME;
                const w = Math.round(100 * PERK_TILE_ASPECT);
                addSprite(makeNode('PerkIcon', sheet, at({ x: 360 - w / 2, y: F.body.y + 6, w, h: 100 })), perkTile(p.id)).grayscale = p.state === 'locked';
                const body = addRichText(makeNode('PerkBody', sheet, at({ ...F.body, y: F.body.y + 120, h: F.bodyHeights.perk - 120 })), HERITAGE_TEXT_STYLE.body, 'center');
                body.string = bold(`${p.desc}\n\n${status}`);
            },
            buttons,
        });
    }

    private buy(p: PerkNode): void {
        if (!this.game.buyPerk(p.id)) return;
        const node = this.perks.get(p.id)?.node;
        this.host.toast(HERITAGE_TEXT.perkBought(p.name, p.desc), 'now');
        if (node) tween(node).to(0.12, { scale: new Vec3(1.2, 1.2, 1) }).to(0.15, { scale: ONE }).start();
        this.host.feedback('perk');
        this.host.save();
        this.refresh();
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

    private openDialog(v: HeritageView): void {
        this.route = null;
        const T = HERITAGE_TEXT_STYLE;
        const gain = `+${formatNumber(v.gain)}`;
        const intro = v.choosesRoute ? HERITAGE_TEXT.chooseRoute(gain) : HERITAGE_TEXT.confirmFirst(gain);
        this.host.dialogs.show({
            title: HERITAGE_TEXT.dialogTitle,
            bodyHeight: DIALOG_FRAME.routeBodyHeight,
            content: (sheet, at) => {
                addLabel(makeNode('Instructions', sheet, at(DIALOG_LAYOUT.instructions)), intro, T.instructions);
                if (v.choosesRoute) this.addRouteCards(sheet, at);
                else {
                    const body = addRichText(makeNode('Body', sheet, at(DIALOG_LAYOUT.body)), T.body, 'center');
                    body.string = bold(`${colored(HERITAGE_TEXT.resetTitle, HERITAGE_COLORS.bodyReset)}${v.resets.join('、')}\n\n`
                        + `${colored(HERITAGE_TEXT.keepTitle, HERITAGE_COLORS.bodyKeep)}${v.keeps.join('、')}`);
                }
            },
            buttons: [
                { text: HERITAGE_TEXT.cancel },
                { text: HERITAGE_TEXT.confirm, primary: true, onTap: () => this.confirm() },
            ],
        });
    }

    private addRouteCards(sheet: Node, at: (r: LocalRect) => Rect): void {
        const D = DIALOG_LAYOUT;
        const S = HERITAGE_SPRITES;
        const T = HERITAGE_TEXT_STYLE;
        const cards: { id: RouteId; card: Sprite; check: Node }[] = [];
        const select = (id: RouteId) => {
            this.route = id;
            for (const c of cards) {
                setSprite(c.card, c.id === id ? S.cardSelected : S.card);
                c.check.active = c.id === id;
            }
        };
        routeOptions().forEach((r, i) => {
            const slot = D.cards[i];
            if (!slot) return;
            const cardRect = at(slot.card);
            const node = makeNode(`Route_${r.id}`, sheet, cardRect);
            const card = addSprite(node, S.card);
            addSprite(makeNode('Icon', sheet, at(slot.icon)), routeIcon(r.id));
            addSprite(makeNode('Pill', sheet, at(slot.pill)), S.pillRouteName);
            addLabel(makeNode('Name', sheet, at(slot.name)), r.name, T.routeName);
            addLabel(makeNode('Effect', sheet, at(slot.effect)), r.card, T.routeEffect);
            const cc = D.cornerCheck;
            const check = makeNode('Check', sheet, { x: cardRect.x + cc.x, y: cardRect.y + cc.y, w: cc.w, h: cc.h });
            addSprite(check, S.cornerCheck);
            check.active = false;
            onTap(node, () => select(r.id));
            cards.push({ id: r.id, card, check });
        });
    }

    // Returns false to keep the dialog open.
    private confirm(): boolean {
        const v = heritageView(this.game.state);
        if (v.choosesRoute && this.route === null) {
            this.host.toast(HERITAGE_TEXT.pickRouteFirst, 'now');
            return false;
        }
        if (!this.game.prestige(Platform.now(), v.choosesRoute ? this.route : null)) return true;
        this.host.toast(HERITAGE_TEXT.done(v.gain, v.bonusAfterPct), 'now');
        this.host.feedback('prestige');
        this.host.onRestarted();
        this.host.save();
        this.refresh();
        return true;
    }
}
