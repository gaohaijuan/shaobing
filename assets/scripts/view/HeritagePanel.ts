import { Label, Node, Sprite, tween, UIOpacity, UITransform, Vec3 } from 'cc';
import { DIALOG_FRAME, PERK_DETAIL, HERITAGE_COLORS, HERITAGE_TEXT_STYLE, KIT_DIALOG, LEGACY_FULL, LEGACY_STYLE, LEGACY_TEXT } from '../config/heritageLayout';
import { HERITAGE_TEXT } from '../config/news';
import { KIT_PAGES, KIT_SECTION, LEGACY_TABS, ROUTE_ART, reopenFirstPage, ROUTE_CARD, V4_PAGES } from '../config/popupPages';
import { kitFramePage } from '../core/kitFrame';
import { FULL_PAGE, PAGE_ART } from '../config/fullPage';
import { RouteId } from '../config/routes';
import { PERK_TILE_ASPECT, perkTile } from '../config/slices';
import { PRESTIGE } from '../config/balance';
import { DYNASTY_BUNDLE } from '../config/dynasty';
import { featureOpen } from '../core/featureQueue';
import { formatNumber } from '../core/format';
import { Game } from '../core/game';
import { heritageView, HeritageView, PerkNode, routeOptions } from '../core/heritage';
import { ScreenMetrics } from '../core/layout';
import { EVENT } from '../config/analytics';
import { Platform } from '../platform/Platform';
import { FeedbackId } from '../config/audio';
import { Dialogs } from './Dialog';
import { buildFullPage, FullPageFrame, label, loadPageArt, ScrollList } from './FullPage';
import { isClosing, pageIn, pageOut } from './anim';
import { addRichText, addSprite, colored, hex, makeNode, ONE, onTap, placeNode, Rect, resizeSprite, richBold, setSprite, styleLabel } from './ui';

// The legacy (传承) page full screen (docs/design/nav-pages-full.md 2b, 2c):
// a tight hero card says what starting over gives now and draws the loop
// (start over, get points, buy recipes, next run faster); the three branch
// tabs and the recipe tree take the rest. Plus the start-over dialog with
// the route choice (R2).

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
    // The page area between the news bar and the bottom menu.
    page?: Rect | null;
}

interface PerkView {
    icon: Sprite;
    node: Node;
    effect: Label;
    level: Label;
    price: Sprite;
    priceIcon: Node;
    cost: Label;
    lock: Node;
}

interface TabView {
    sprite: Sprite;
    label: Label;
}

export class HeritagePanel {
    private readonly root: Node;
    private page!: FullPageFrame;
    private gain!: Label;
    private bonus!: Label;
    private next!: Label;
    private fill!: Node;
    private start!: Sprite;
    private tabs: TabView[] = [];
    private list!: ScrollList;
    private branch = 0;
    private dynastyButton: Node | null = null;
    private perks = new Map<string, PerkView>();
    private route: RouteId | null = null;
    private built = false;
    private loading: Promise<string[]> | null = null;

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
        this.loading ??= loadPageArt('legacy');
        void this.loading.then(missing => {
            if (missing.length > 0) console.warn(`MISSING_FRAMES ${missing.join(',')}`);
            if (this.isOpen) return;
            if (!this.built) {
                this.build();
                this.built = true;
            }
            this.root.active = true;
            pageIn(this.root);
            this.rebuildTree();
            this.refresh();
            this.host.toast(heritageView(this.game.state).advice, 'now');
        });
    }

    close(): void {
        pageOut(this.root);
    }

    update(): void {
        if (this.root.active && this.built) this.refresh();
    }

    // ---- Build ----

    private build(): void {
        const F = FULL_PAGE;
        const L = LEGACY_FULL;
        const H = L.hero;
        const S = F.style;
        const T = HERITAGE_TEXT;
        const area = this.host.page ?? { x: 0, y: 0, w: 720, h: this.m.visibleHeight };
        this.page = buildFullPage(this.root, area, 'legacy', T.title, 'popups/icon_recipe_price');
        const root = this.page.root;
        const width = area.w - 2 * F.margin;
        const tap = (n: Node, f: () => void) => onTap(n, () => {
            this.host.feedback('button');
            f();
        });

        // After World's Richest: the dynasty medal, beside the points chip.
        const dynasty = makeNode('DynastyButton', root, { ...L.dynasty, x: F.header.x + L.dynasty.x, y: F.header.y + L.dynasty.y });
        dynasty.active = false;
        tap(dynasty, () => this.host.openDynasty());
        this.dynastyButton = dynasty;

        const hero = makeNode('Hero', root, { x: F.margin, y: this.page.top, w: width, h: L.heroH });
        addSprite(hero, PAGE_ART.hero);
        label(hero, 'Kicker', H.kicker, S.heroText, LEGACY_TEXT.kicker, 'left');
        addSprite(makeNode('Icon', hero, H.icon), 'popups/icon_recipe_points');
        this.gain = label(hero, 'Gain', H.gain, L.gainStyle, '', 'left');
        this.bonus = label(hero, 'Bonus', H.bonus, { ...S.heroGood, size: 26 }, '', 'left');
        const track = makeNode('Track', hero, H.track);
        addSprite(track, 'popups/bar_task_track').type = Sprite.Type.SLICED;
        this.fill = makeNode('Fill', hero, H.track);
        addSprite(this.fill, 'popups/bar_task_fill').type = Sprite.Type.SLICED;
        this.next = label(hero, 'Next', H.next, { ...S.rowNote, size: 20 }, '', 'left');
        const help = makeNode('Help', hero, H.help);
        addSprite(help, 'popups/button_help');
        label(help, 'Text', { x: 0, y: 0, w: H.help.w, h: H.help.h }, { size: 30, color: '#41200F', bold: true }, T.help);
        tap(help, () => this.showHelp());
        const start = makeNode('Start', hero, H.start);
        // 优化稿 15: the main green button; the red one stays for deleting.
        this.start = addSprite(start, KIT_DIALOG.primary);
        this.start.type = Sprite.Type.SLICED;
        label(start, 'Text', { x: 10, y: 0, w: H.start.w - 20, h: H.start.h - 6 }, { ...KIT_DIALOG.text.primary, size: 32 }, T.start);
        tap(start, () => this.onAction());

        // The loop, so starting over makes sense at a glance.
        const loop = makeNode('Loop', hero, H.loop);
        addSprite(loop, PAGE_ART.chip).color = hex(F.aboutPlate);
        loop.addComponent(UIOpacity).opacity = F.aboutOpacity;
        const steps = LEGACY_TEXT.loop;
        const pitch = H.step.w + H.step.arrow;
        const x0 = H.loop.x + (H.loop.w - (steps.length * pitch - H.step.arrow)) / 2;
        steps.forEach((text, i) => {
            const x = x0 + i * pitch;
            label(hero, `Step${i}`, { x, y: H.loop.y, w: H.step.w, h: H.loop.h }, L.loopStyle, text);
            if (i < steps.length - 1) label(hero, `Arrow${i}`, { x: x + H.step.w, y: H.loop.y, w: H.step.arrow, h: H.loop.h }, L.loopStyle, '›');
        });

        // The branch tabs on a mint strip, like the stall's.
        const tabsY = this.page.top + L.heroH + F.gap;
        const strip = makeNode('Tabs', root, { x: F.margin, y: tabsY, w: width, h: L.tabsH });
        addSprite(strip, KIT_SECTION.sprite).type = Sprite.Type.SLICED;
        const cols = heritageView(this.game.state).columns;
        const tx0 = (width - (cols.length * (L.tab.w + L.tab.gap) - L.tab.gap)) / 2;
        this.tabs = cols.map((col, i) => {
            const n = makeNode(`Branch${i}`, strip, { x: tx0 + i * (L.tab.w + L.tab.gap), y: L.tab.y, w: L.tab.w, h: L.tab.h });
            const sprite = addSprite(n, LEGACY_TABS.offSprite);
            sprite.type = Sprite.Type.SLICED;
            const l = label(n, 'Text', { x: 6, y: 0, w: L.tab.w - 12, h: L.tab.h }, LEGACY_TABS.off, col.title);
            tap(n, () => this.selectBranch(i));
            return { sprite, label: l };
        });

        const top = tabsY + L.tabsH + L.treeGap;
        this.list = new ScrollList(root, { x: F.margin, y: top, w: width, h: area.h - top - F.bottomPad });
    }

    private selectBranch(i: number): void {
        if (i === this.branch) return;
        this.branch = i;
        this.rebuildTree();
        this.refresh();
    }

    // The chosen branch's recipes as rows, linked top to bottom, scrolling.
    private rebuildTree(): void {
        const L = LEGACY_FULL;
        const R = L.row;
        const S = FULL_PAGE.style;
        this.perks.clear();
        this.list.clear();
        const perks = heritageView(this.game.state).columns[this.branch]?.perks ?? [];
        const pitch = L.rowH + L.rowGap;
        this.list.setHeight(perks.length * pitch - L.rowGap);
        this.list.scrollTo(0);
        const content = this.list.content;
        const width = content.getComponent(UITransform)!.width;
        perks.forEach((p, i) => {
            const y = i * pitch;
            if (i > 0) addSprite(makeNode(`Link_${p.id}`, content, { ...R.link, y: y - pitch + R.link.y }), 'popups/rule_popup_vertical').color = hex(LEGACY_STYLE.link);
            const row = makeNode(`Perk_${p.id}`, content, { x: 0, y, w: width, h: L.rowH });
            addSprite(row, PAGE_ART.row);
            const icon = addSprite(makeNode('Icon', row, R.icon), perkTile(p.id));
            label(row, 'Name', R.name, S.rowName, p.name, 'left');
            const effect = label(row, 'Effect', R.effect, S.rowText, '', 'left');
            const level = label(row, 'Level', R.level, S.rowNote, '', 'left');
            const priceNode = makeNode('Price', row, R.price);
            const price = addSprite(priceNode, PAGE_ART.chip);
            const priceIcon = addSprite(makeNode('Icon', priceNode, R.priceIcon), 'popups/icon_recipe_price').node;
            const cost = label(priceNode, 'Cost', R.priceText, S.chipSmall, '');
            const lock = addSprite(makeNode('Lock', row, { x: R.price.x + (R.price.w - 56) / 2, y: R.price.y + 6, w: 56, h: 56 }), 'ui/kit/lock_badge').node;
            onTap(row, () => {
                if (!this.list.dragged) this.onPerkTap(p.id);
            });
            this.perks.set(p.id, { icon, node: row, effect, level, price, priceIcon, cost, lock });
        });
    }

    // ---- State ----

    private refresh(): void {
        const v = heritageView(this.game.state);
        const T = HERITAGE_TEXT;
        const R = LEGACY_FULL.row;
        const button = this.dynastyButton;
        if (button && !button.active && featureOpen(this.game.state, 'dynasty')) {
            void this.host.loadDynasty().then(ok => {
                if (!ok || button.active) return;
                addSprite(button, `${DYNASTY_BUNDLE}/icon_medal`);
                button.active = true;
            });
        }
        this.page.chipText.string = formatNumber(v.points);
        this.gain.string = LEGACY_TEXT.gain(formatNumber(v.gain));
        this.bonus.string = LEGACY_TEXT.bonus(v.bonusPct, v.bonusAfterPct);
        this.next.string = T.nextPointShort(formatNumber(v.nextPointNeed));
        this.start.grayscale = !v.canPrestige;
        this.setFill(v.nextPointProgress);
        this.tabs.forEach((tab, i) => {
            setSprite(tab.sprite, i === this.branch ? LEGACY_TABS.onSprite : LEGACY_TABS.offSprite);
            styleLabel(tab.label, i === this.branch ? LEGACY_TABS.on : LEGACY_TABS.off);
        });
        for (const p of v.columns[this.branch]?.perks ?? []) {
            const view = this.perks.get(p.id);
            if (!view) continue;
            const maxed = p.state === 'maxed';
            const locked = p.state === 'locked';
            view.icon.grayscale = locked;
            view.level.string = T.perkLevel(p.level, p.maxLevel);
            // What it does, in plain words: what the next level gives, or
            // what it gives now once maxed; a locked one says what comes first.
            view.effect.string = locked ? T.perkLocked(p.unlockAt) : maxed ? T.perkNow(p.now) : T.perkNext(p.next, p.level === 0);
            view.effect.color = hex(locked ? FULL_PAGE.style.rowNote.color : FULL_PAGE.style.rowText.color);
            view.lock.active = locked;
            view.price.node.parent!.active = !locked;
            view.priceIcon.active = !maxed;
            setSprite(view.price, p.state === 'buyable' ? PAGE_ART.button : PAGE_ART.chip);
            view.cost.string = maxed ? T.perkMax : formatNumber(p.cost);
            placeNode(view.cost.node, maxed ? { x: 6, y: R.priceText.y, w: R.price.w - 12, h: R.priceText.h } : R.priceText);
        }
    }

    private setFill(progress: number): void {
        const r = LEGACY_FULL.hero.track;
        const w = Math.round(r.w * Math.max(0, Math.min(1, progress)));
        // The fill cannot be narrower than its rounded ends.
        this.fill.active = w >= r.h;
        if (!this.fill.active) return;
        placeNode(this.fill, { ...r, w });
        resizeSprite(this.fill, w, r.h);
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
            : p.state === 'locked' ? T.perkLocked(p.unlockAt)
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
                const D = PERK_DETAIL;
                const w = Math.round(D.iconH * PERK_TILE_ASPECT);
                addSprite(makeNode('PerkIcon', sheet, at({ x: 360 - w / 2, y: F.body.y + D.iconTop, w, h: D.iconH })), perkTile(p.id)).grayscale = p.state === 'locked';
                const body = addRichText(makeNode('PerkBody', sheet, at({ ...F.body, y: F.body.y + D.bodyTop, h: F.bodyHeights.perk - D.bodyTop })), HERITAGE_TEXT_STYLE.body, 'center');
                body.string = richBold(HERITAGE_TEXT_STYLE.body, `${lines.join('\n')}\n\n${status}`);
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

    // Unlock build checks (优化稿 42–44, 58): help, the first recipe's
    // dialog, and the start-over dialog with routes or (first) the lists.
    debugOpen(what: string): boolean {
        const v = heritageView(this.game.state);
        if (what === 'help') this.showHelp();
        else if (what === 'perk') this.onPerkTap(v.columns[0].perks[0].id);
        else if (what === 'restart' || what === 'first') this.openDialog({ ...v, choosesRoute: what === 'restart' });
        else return false;
        return true;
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
            resetKeep: `${colored(T.resetTitle, HERITAGE_COLORS.bodyReset)}${v.resets.join(T.listSep)}\n\n${colored(T.keepTitle, HERITAGE_COLORS.bodyKeep)}${v.keeps.join(T.listSep)}`,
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
            elements: kitFramePage(v.choosesRoute ? V4_PAGES.reopen : reopenFirstPage(V4_PAGES.reopen), KIT_PAGES.reopen),
            texts,
            hide: v.choosesRoute ? ['resetKeep'] : [...cardIds, 'pick'],
            taps,
            backTap: 'later',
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
