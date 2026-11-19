import { EventTouch, Label, Mask, Node, RichText, Sprite, tween, UITransform, Vec3 } from 'cc';
import {
    DIALOG_FRAME, DIALOG_LAYOUT, HERITAGE_COLORS, HERITAGE_LAYOUT, HERITAGE_SHEET, HERITAGE_SPRITES,
    HERITAGE_TEXT_STYLE, PERK_GRID, PERK_SLOTS, PERK_STATE_SPRITES,
} from '../config/heritageLayout';
import { LocalRect, MAIN_LAYOUT } from '../config/mainLayout';
import { HERITAGE_TEXT } from '../config/news';
import { RouteId } from '../config/routes';
import { perkIcon, routeIcon } from '../config/slices';
import { PRESTIGE } from '../config/balance';
import { formatNumber } from '../core/format';
import { Game } from '../core/game';
import { heritageView, HeritageView, PerkNode, PerkState, routeOptions } from '../core/heritage';
import { resolveRect, ScreenMetrics } from '../core/layout';
import { Platform } from '../platform/Platform';
import { FeedbackId } from '../config/audio';
import { addDim, addSheet, bold, Dialogs, rel } from './Dialog';
import { addLabel, addRichText, addSprite, colored, makeNode, ONE, onTap, placeNode, Rect, resizeSprite, setSprite } from './ui';

// The heritage (传承) tab: recipe points, starting over, and the perk tree
// (approved H3), plus the start-over dialog with the route choice (R2).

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
    frame: Sprite;
    icon: Sprite;
    badge: Node;
    badgeSprite: Sprite;
    state?: PerkState;
}

export class HeritagePanel {
    private readonly root: Node;
    private gainText!: RichText;
    private pointsLabel!: Label;
    private bonusText!: RichText;
    private nextText!: RichText;
    private afterText!: RichText;
    private treeContent!: Node;
    private treeViewH = 0;
    private treeOffset = 0;
    private dragStartY = 0;
    private dragStartOffset = 0;
    private dragged = false;
    private fill!: Node;
    private actionButton!: Sprite;
    private perks = new Map<string, PerkView>();
    private route: RouteId | null = null;

    constructor(parent: Node, private readonly game: Game, private readonly m: ScreenMetrics, private readonly host: HeritageHost) {
        this.root = makeNode('Heritage', parent, { x: 0, y: 0, w: 720, h: m.visibleHeight });
        this.build();
        this.root.active = false;
    }

    get isOpen(): boolean {
        return this.root.active;
    }

    open(): void {
        this.root.active = true;
        this.refresh();
        this.host.toast(heritageView(this.game.state).advice, 'now');
    }

    close(): void {
        this.root.active = false;
    }

    update(): void {
        if (this.root.active) this.refresh();
    }

    // ---- Build ----

    private build(): void {
        const L = HERITAGE_LAYOUT;
        const S = HERITAGE_SPRITES;
        const T = HERITAGE_TEXT_STYLE;
        const news = resolveRect(MAIN_LAYOUT.barNews, this.m);
        const top = news.y + news.h;
        const bottom = resolveRect(MAIN_LAYOUT.tabbar, this.m).y;
        addDim(this.root, { x: 0, y: top, w: 720, h: bottom - top });

        const box = HERITAGE_SHEET.panel;
        const areaTop = top + HERITAGE_SHEET.gapTop;
        const area = bottom - HERITAGE_SHEET.gapBottom - areaTop;
        const scale = Math.min(1, area / box.h);
        const extra = Math.min(HERITAGE_SHEET.maxStretch, Math.max(0, area - box.h));
        const sheet = addSheet(this.root, 'Sheet', { ...box, h: box.h + extra }, box.x + box.w / 2, areaTop + area / 2, scale);
        const at = (r: LocalRect) => rel(r, box);
        const grown = (r: LocalRect) => ({ ...at(r), h: r.h + extra });

        addSprite(makeNode('Panel', sheet, grown(L.panel)), S.panel);
        addSprite(makeNode('Ribbon', sheet, at(L.ribbon)), S.ribbon);
        addSprite(makeNode('RibbonScroll', sheet, at(L.ribbonScroll)), S.scroll);
        addLabel(makeNode('Title', sheet, at(L.title)), HERITAGE_TEXT.title, T.title);
        const close = makeNode('Close', sheet, at(L.close));
        addSprite(close, S.close);
        onTap(close, () => this.close());

        addSprite(makeNode('PillPoints', sheet, at(L.pillPoints)), S.pillPoints);
        addSprite(makeNode('PointsScroll', sheet, at(L.pointsScroll)), S.scroll);
        this.pointsLabel = addLabel(makeNode('Points', sheet, at(L.points)), '', T.points);
        addSprite(makeNode('PillBonus', sheet, at(L.pillBonus)), S.pillBonus);
        this.bonusText = addRichText(makeNode('Bonus', sheet, at(L.bonus)), T.bonus, 'center');

        // Start-over card
        addSprite(makeNode('CardRestart', sheet, at(L.cardRestart)), S.cardRestart);
        addLabel(makeNode('RestartTitle', sheet, at(L.restartTitle)), HERITAGE_TEXT.restartTitle, T.restartTitle);
        addSprite(makeNode('RestartDivider', sheet, at(L.restartDivider)), S.divider);
        this.gainText = addRichText(makeNode('Gain', sheet, at(L.gain)), T.gain, 'center');
        addSprite(makeNode('ProgressTrack', sheet, at(L.progressTrack)), 'ui/progress_track');
        this.fill = makeNode('ProgressFill', sheet, at(L.progressFill));
        addSprite(this.fill, 'ui/progress_fill');
        this.nextText = addRichText(makeNode('NextPoint', sheet, at(L.nextPoint)), T.nextPoint, 'center');
        this.afterText = addRichText(makeNode('After', sheet, at(L.after)), T.after, 'center');
        const help = makeNode('Help', sheet, at(L.help));
        addSprite(help, S.pillBonus);
        addLabel(makeNode('HelpText', sheet, at(L.help)), HERITAGE_TEXT.help, T.help);
        onTap(help, () => this.showHelp());
        const view = heritageView(this.game.state);
        const action = makeNode('Action', sheet, at(L.buttonPrimary));
        this.actionButton = addSprite(action, S.buttonPrimary);
        addLabel(makeNode('ActionText', sheet, at(L.restartAction)), HERITAGE_TEXT.action, T.action);
        onTap(action, () => this.onAction());

        // Perk tree
        addSprite(makeNode('Tree', sheet, grown(L.tree)), S.tree);
        L.treeDividers.forEach((r, i) => addSprite(makeNode(`TreeDivider${i}`, sheet, grown(r)), S.divider));
        view.columns.forEach((col, i) => {
            const c = L.columns[i];
            addSprite(makeNode(`Chip${i}`, sheet, at(c.chip)), S.chip);
            addSprite(makeNode(`ChipIcon${i}`, sheet, at(c.icon)), S.columnIcons[i]);
            addLabel(makeNode(`ChipTitle${i}`, sheet, at(c.title)), col.title, T.column);
        });
        this.buildTree(sheet, grown(L.treeView), view);
    }

    // The perk rows scroll inside the tree (drag), with room between rows.
    private buildTree(sheet: Node, viewRect: Rect, view: HeritageView): void {
        const G = PERK_GRID;
        const viewport = makeNode('TreeView', sheet, viewRect);
        viewport.addComponent(Mask);
        this.treeViewH = viewRect.h;
        const rows = Math.max(...view.columns.map(c => c.perks.length));
        const contentH = Math.max(viewRect.h, G.firstTop + rows * G.pitch);
        this.treeContent = makeNode('Content', viewport, { x: 0, y: 0, w: viewRect.w, h: contentH });
        const left = HERITAGE_LAYOUT.treeView.x;
        for (const col of view.columns) {
            col.perks.forEach((p, row) => {
                const slot = PERK_SLOTS[p.id];
                if (!slot) return;
                const top = G.firstTop + row * G.pitch;
                const node = { x: slot.node.x - left, y: top, w: slot.node.w, h: slot.node.h };
                const cx = node.x + node.w / 2;
                if (row > 0) {
                    // Link from the label above down to this node.
                    const from = top - G.pitch + node.h + G.labelGap + G.labelH;
                    addSprite(makeNode(`Link_${p.id}`, this.treeContent, { x: cx - slot.link.w / 2, y: from, w: slot.link.w, h: top - from }), HERITAGE_SPRITES.link);
                }
                const nodeNode = makeNode(`Perk_${p.id}`, this.treeContent, node);
                const frame = addSprite(nodeNode, PERK_STATE_SPRITES.owned.node);
                const icon = addSprite(makeNode('Icon', nodeNode, { ...slot.icon, x: slot.icon.x - slot.node.x, y: slot.icon.y - slot.node.y }), perkIcon(p.id));
                const badge = makeNode(`Badge_${p.id}`, this.treeContent, { ...slot.badge, x: slot.badge.x - left, y: top + slot.badge.y - slot.node.y });
                const badgeSprite = addSprite(badge, PERK_STATE_SPRITES.owned.badge);
                const label = { x: cx - slot.label.w / 2, y: top + node.h + G.labelGap, w: slot.label.w, h: G.labelH };
                addLabel(makeNode(`Label_${p.id}`, this.treeContent, label), HERITAGE_TEXT.perkLabel(p.name, p.cost), HERITAGE_TEXT_STYLE.perk);
                onTap(nodeNode, () => {
                    if (!this.dragged) this.onPerkTap(p.id);
                });
                this.perks.set(p.id, { node: nodeNode, frame, icon, badge, badgeSprite });
            });
        }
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
        this.scrollTreeTo(0);
    }

    // Content is top-aligned at offset 0; positive offsets reveal lower rows.
    private scrollTreeTo(offset: number): void {
        const contentH = this.treeContent.getComponent(UITransform)!.height;
        this.treeOffset = Math.min(Math.max(0, contentH - this.treeViewH), Math.max(0, offset));
        this.treeContent.setPosition(0, (this.treeViewH - contentH) / 2 + this.treeOffset);
    }

    // ---- State ----

    private refresh(): void {
        const v = heritageView(this.game.state);
        this.pointsLabel.string = HERITAGE_TEXT.points(formatNumber(v.points));
        this.bonusText.string = bold(HERITAGE_TEXT.bonus(formatNumber(v.claimed), colored(`+${v.bonusPct}%`, HERITAGE_COLORS.bonus)));
        this.gainText.string = bold(HERITAGE_TEXT.gain(colored(`+${formatNumber(v.gain)}`, HERITAGE_COLORS.gain)));
        this.nextText.string = bold(HERITAGE_TEXT.nextPoint(colored(formatNumber(v.nextPointNeed), HERITAGE_COLORS.need)));
        this.afterText.string = bold(HERITAGE_TEXT.after(`+${v.bonusPct}%`, colored(`+${v.bonusAfterPct}%`, HERITAGE_COLORS.gain)));
        this.actionButton.grayscale = !v.canPrestige;
        this.setFill(v.nextPointProgress);
        for (const col of v.columns) {
            for (const p of col.perks) this.showPerk(p);
        }
    }

    private setFill(progress: number): void {
        const track = rel(HERITAGE_LAYOUT.progressFill, HERITAGE_SHEET.panel);
        // The fill cannot be narrower than its rounded ends.
        const w = Math.round(track.w * progress);
        this.fill.active = w >= track.h;
        if (this.fill.active) {
            resizeSprite(this.fill, w, track.h);
            placeNode(this.fill, { x: track.x, y: track.y, w, h: track.h });
        }
    }

    private showPerk(p: PerkNode): void {
        const v = this.perks.get(p.id);
        if (!v || v.state === p.state) return;
        v.state = p.state;
        const look = PERK_STATE_SPRITES[p.state];
        setSprite(v.frame, look.node);
        v.icon.grayscale = p.state === 'locked';
        v.badge.active = look.badge !== null;
        if (look.badge) setSprite(v.badgeSprite, look.badge);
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
                addSprite(makeNode('PerkIcon', sheet, at({ x: 310, y: F.body.y + 6, w: 100, h: 100 })), perkIcon(p.id)).grayscale = p.state === 'locked';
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
