import { Label, Node, RichText, Sprite, tween, Vec3 } from 'cc';
import {
    DIALOG_FRAME, DIALOG_LAYOUT, HERITAGE_COLORS, HERITAGE_LAYOUT, HERITAGE_SHEET, HERITAGE_SPRITES,
    HERITAGE_TEXT_STYLE, PERK_CONFIRM_SEC, PERK_SLOTS, PERK_STATE_SPRITES,
} from '../config/heritageLayout';
import { LocalRect, MAIN_LAYOUT } from '../config/mainLayout';
import { HERITAGE_TEXT } from '../config/news';
import { RouteId } from '../config/routes';
import { perkIcon, routeIcon } from '../config/slices';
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
    private fill!: Node;
    private actionButton!: Sprite;
    private perks = new Map<string, PerkView>();
    private route: RouteId | null = null;
    private armed: string | null = null;
    private armedUntil = 0;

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
        this.armed = null;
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
        const view = heritageView(this.game.state);
        this.addList(sheet, at(L.boxKeep), at(L.keepTitle), at(L.keepLines), S.boxKeep, HERITAGE_TEXT.keepTitle, T.keepTitle, view.keeps);
        this.addList(sheet, at(L.boxReset), at(L.resetTitle), at(L.resetLines), S.boxReset, HERITAGE_TEXT.resetTitle, T.resetTitle, view.resets);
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
            // Extra height is shared by the gaps above each row and below the last.
            const step = extra / (col.perks.length + 1);
            col.perks.forEach((p, row) => this.addPerk(sheet, p, row, step, at));
        });
    }

    // Two short lines, wrapped after the second item as in H3.
    private addList(sheet: Node, boxRect: Rect, titleRect: Rect, linesRect: Rect, sprite: string, title: string,
        titleStyle: (typeof HERITAGE_TEXT_STYLE)['keepTitle'], items: string[]): void {
        addSprite(makeNode('Box', sheet, boxRect), sprite);
        addLabel(makeNode('BoxTitle', sheet, titleRect), title, titleStyle, 'left');
        const lines = addRichText(makeNode('BoxLines', sheet, linesRect), HERITAGE_TEXT_STYLE.listLines);
        lines.string = bold(`${items.slice(0, 2).join('、')}、\n${items.slice(2).join('、')}`);
    }

    private addPerk(sheet: Node, p: PerkNode, row: number, step: number, place: (r: LocalRect) => Rect): void {
        const slot = PERK_SLOTS[p.id];
        if (!slot) return;
        const shift = step * (row + 1);
        const at = (r: LocalRect) => ({ ...place(r), y: place(r).y + shift });
        const link = place(slot.link);
        addSprite(makeNode(`Link_${p.id}`, sheet, { ...link, y: link.y + shift - step, h: link.h + step }), HERITAGE_SPRITES.link);
        const node = makeNode(`Perk_${p.id}`, sheet, at(slot.node));
        const frame = addSprite(node, PERK_STATE_SPRITES.owned.node);
        const nodeRect = at(slot.node);
        const iconRect = at(slot.icon);
        const icon = addSprite(makeNode('Icon', node, { ...iconRect, x: iconRect.x - nodeRect.x, y: iconRect.y - nodeRect.y }), perkIcon(p.id));
        const badge = makeNode(`Badge_${p.id}`, sheet, at(slot.badge));
        const badgeSprite = addSprite(badge, PERK_STATE_SPRITES.owned.badge);
        addLabel(makeNode(`Label_${p.id}`, sheet, at(slot.label)), HERITAGE_TEXT.perkLabel(p.name, p.cost), HERITAGE_TEXT_STYLE.perk);
        onTap(node, () => this.onPerkTap(p.id));
        this.perks.set(p.id, { node, frame, icon, badge, badgeSprite });
    }

    // ---- State ----

    private refresh(): void {
        const v = heritageView(this.game.state);
        this.pointsLabel.string = HERITAGE_TEXT.points(formatNumber(v.points));
        this.bonusText.string = bold(HERITAGE_TEXT.bonus(formatNumber(v.claimed), colored(`+${v.bonusPct}%`, HERITAGE_COLORS.bonus)));
        this.gainText.string = bold(HERITAGE_TEXT.gain(colored(`+${formatNumber(v.gain)}`, HERITAGE_COLORS.gain)));
        this.nextText.string = bold(HERITAGE_TEXT.nextPoint(colored(formatNumber(v.nextPointNeed), HERITAGE_COLORS.need)));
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

    private onPerkTap(id: string): void {
        const p = heritageView(this.game.state).columns.flatMap(c => c.perks).find(n => n.id === id);
        if (!p) return;
        const T = HERITAGE_TEXT;
        if (p.state === 'owned') this.host.toast(T.perkOwned(p.name, p.desc), 'now');
        else if (p.state === 'locked') this.host.toast(T.perkLocked(p.name, p.requiresName ?? ''), 'now');
        else if (p.state === 'short') this.host.toast(T.perkShort(p.name, p.cost - this.game.state.perm.prestigePoints), 'now');
        else this.tryBuy(p);
    }

    // A buyable perk asks first; the second tap within PERK_CONFIRM_SEC buys it.
    private tryBuy(p: PerkNode): void {
        const now = Platform.now();
        const node = this.perks.get(p.id)!.node;
        if (this.armed !== p.id || now > this.armedUntil) {
            this.armed = p.id;
            this.armedUntil = now + PERK_CONFIRM_SEC * 1000;
            this.host.toast(HERITAGE_TEXT.perkAsk(p.name, p.cost, p.desc), 'now');
            tween(node).to(0.08, { scale: new Vec3(1.08, 1.08, 1) }).to(0.1, { scale: ONE }).start();
            return;
        }
        this.armed = null;
        if (!this.game.buyPerk(p.id)) return;
        this.host.toast(HERITAGE_TEXT.perkBought(p.name, p.desc), 'now');
        tween(node).to(0.12, { scale: new Vec3(1.2, 1.2, 1) }).to(0.15, { scale: ONE }).start();
        this.host.feedback('perk');
        this.host.save();
        this.refresh();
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
