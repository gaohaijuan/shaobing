import { Label, Node, Sprite } from 'cc';
import { SPEND_CONFIRM_TEXT } from '../config/news';
import { ConfirmSpend } from './confirm';
import { FeedbackId } from '../config/audio';
import { DYNASTY_BUNDLE, DYNASTY_FRAMES, DYNASTY_PAGE, DYNASTY_PERKS, DYNASTY_STYLE, DYNASTY_TEXT, DynastyPerkDef } from '../config/dynasty';
import { DIALOG_FRAME } from '../config/heritageLayout';
import { LocalRect } from '../config/mainLayout';
import { HERITAGE_TEXT } from '../config/news';
import { formatNumber } from '../core/format';
import { dynastyNodeState, pointsForMedals } from '../core/dynasty';
import { Game } from '../core/game';
import { ScreenMetrics } from '../core/layout';
import { EVENT } from '../config/analytics';
import { Platform } from '../platform/Platform';
import { addDim, addKitFrame, addSheet, Dialogs, rel } from './Dialog';
import { kitFrameRects } from '../core/kitFrame';
import { KIT_BUTTON, KIT_LOCK } from '../config/popupPages';
import { closePanel, isClosing, overlayIn } from './anim';
import { addLabel, addSprite, hex, loadBundleFrames, makeNode, onTap } from './ui';

export interface DynastyHost {
    toast(text: string, mode?: 'now' | 'front' | 'queue'): void;
    // Asks before gems or medals are spent (view/confirm).
    confirm: ConfirmSpend;
    feedback(id: FeedbackId): void;
    save(): void;
    // The shop started over: the main screen rebuilds what depends on it.
    onRestarted(): void;
    readonly dialogs: Dialogs;
}

interface TileView {
    tile: Sprite;
    badge: Node;
    check: Node;
    lock: Node;
}

// The dynasty page (approved D3): medals, founding a dynasty, and the eight
// bonuses in four rows. Built on first open, once its bundle is in.
export class DynastyPanel {
    private readonly root: Node;
    private built = false;
    private loading: Promise<boolean> | null = null;
    private box: LocalRect = { x: 0, y: 0, w: 720, h: 0 };
    private count!: Label;
    private next!: Label;
    private found!: Sprite;
    private tiles = new Map<string, TileView>();

    constructor(parent: Node, private readonly game: Game, private readonly m: ScreenMetrics, private readonly host: DynastyHost) {
        this.root = makeNode('Dynasty', parent, { x: 0, y: 0, w: 720, h: m.visibleHeight });
        this.root.active = false;
    }

    get isOpen(): boolean {
        return this.root.active && !isClosing(this.root);
    }

    // The bundle, for the medal button on the legacy page.
    load(popups: Promise<boolean>): Promise<boolean> {
        this.loading ??= Promise.all([popups, loadBundleFrames(DYNASTY_BUNDLE, DYNASTY_FRAMES)]).then(([ok, missing]) => {
            if (missing.length > 0) console.warn(`MISSING_FRAMES ${missing.join(',')}`);
            return ok && missing.length === 0;
        });
        return this.loading;
    }

    open(popups: Promise<boolean>): void {
        void this.load(popups).then(ok => {
            if (!ok) {
                this.loading = null;
                return;
            }
            if (!this.built) {
                this.build();
                this.built = true;
            }
            this.root.active = true;
            overlayIn(this.root, 'panel');
            this.host.feedback('dialog');
            this.refresh();
        });
    }

    close(): void {
        closePanel(this.root);
    }

    update(): void {
        if (this.root.active) this.refresh();
    }

    private build(): void {
        const P = DYNASTY_PAGE;
        const S = DYNASTY_STYLE;
        const T = DYNASTY_TEXT;
        addDim(this.root, { x: 0, y: 0, w: 720, h: this.m.visibleHeight });
        // Kit frame (公共组件批次 2): the rail is centred on the old plate.
        const kit = kitFrameRects(P.panel, { plate: P.plate });
        const top = Math.min(P.plate.y, kit.frame.y);
        this.box = { x: 0, y: top, w: 720, h: P.panel.y + P.panel.h - top };
        const usable = this.m.visibleHeight - this.m.safeTop - this.m.safeBottom;
        const scale = Math.min(1, usable / this.box.h);
        const sheet = addSheet(this.root, 'Sheet', this.box, 360, this.m.safeTop + usable / 2, scale);
        const at = (r: LocalRect) => rel(r, this.box);
        const sprite = (name: string, r: LocalRect, path: string, sliced = false) => {
            const s = addSprite(makeNode(name, sheet, at(r)), path);
            if (sliced) s.type = Sprite.Type.SLICED;
            return s;
        };
        const label = (name: string, r: LocalRect, style: (typeof S)[keyof typeof S], align: 'left' | 'center' = 'center') =>
            addLabel(makeNode(name, sheet, at(r)), '', style, align);
        const tap = (n: Node, f: () => void) => onTap(n, () => {
            this.host.feedback('button');
            f();
        });

        // One style (狗腿子 2026-11-30): the purple frame and buttons go to the
        // kit; one way out (2026-12-01): the kit close button on the rail.
        const { close } = addKitFrame(sheet, at, kit, T.title, true);
        tap(close, () => this.close());

        sprite('MedalsCard', P.medalsCard, `${DYNASTY_BUNDLE}/card_medals`, true);
        sprite('Medal', P.medal, `${DYNASTY_BUNDLE}/icon_medal`);
        sprite('MedalsDivider', P.medalsDivider, 'popups/setting_divider');
        label('MedalsLabel', P.medalsLabel, S.medalsLabel, 'left').string = T.medals;
        this.count = label('MedalCount', P.medalCount, S.medalCount);
        this.next = label('MedalsNext', P.medalsNext, S.medalsNext, 'left');

        sprite('ActionCard', P.actionCard, `${DYNASTY_BUNDLE}/card_medals`, true);
        sprite('ActionDivider', P.actionDivider, 'popups/setting_divider');
        const desc = label('Description', P.description, S.description);
        desc.enableWrapText = true;
        desc.string = T.description;
        this.found = sprite('Found', P.found, KIT_BUTTON.primary, true);
        label('FoundLabel', P.foundLabel, KIT_BUTTON.text.primary).string = T.found;
        tap(this.found.node.parent!, () => this.onFound());
        const help = sprite('Help', P.help, 'popups/button_help').node.parent!;
        label('HelpLabel', P.helpLabel, S.help).string = T.help;
        tap(help, () => this.showHelp());

        P.links.forEach((r, i) => sprite(`Link${i}`, r, `${DYNASTY_BUNDLE}/link_gold`));
        DYNASTY_PERKS.forEach((def, i) => {
            const x = P.columns[i % 2];
            const y = P.rows[def.row];
            const inner = (r: LocalRect) => ({ ...r, x: x + r.x, y: y + r.y });
            const tile = sprite(`Tile_${def.id}`, { x, y, ...P.tile }, `${DYNASTY_BUNDLE}/dynasty_${def.id}`);
            const badge = makeNode('Badge', sheet, at(inner({ x: P.priceBadge.x, y: P.priceBadge.y, w: P.priceBadge.w, h: P.priceBadge.h })));
            addSprite(badge, `${DYNASTY_BUNDLE}/badge_price`).type = Sprite.Type.SLICED;
            const r = (q: LocalRect) => ({ ...q, x: q.x - P.priceBadge.x, y: q.y - P.priceBadge.y });
            addSprite(makeNode('PriceMedal', badge, r(P.priceMedal)), `${DYNASTY_BUNDLE}/icon_medal`);
            addLabel(makeNode('Price', badge, r(P.price)), String(def.cost), S.price);
            const check = makeNode('Check', sheet, at(inner(P.check)));
            addSprite(check, 'ui/badge_check');
            const lock = makeNode('Lock', sheet, at(inner(P.lock)));
            addSprite(lock, KIT_LOCK.sprite);
            tap(tile.node.parent!, () => this.onTile(def));
            this.tiles.set(def.id, { tile, badge, check, lock });
        });

    }

    private refresh(): void {
        const P = DYNASTY_PAGE;
        const T = DYNASTY_TEXT;
        const s = this.game.state;
        const owed = this.game.medalsOwed();
        this.count.string = formatNumber(s.perm.dynasty.medals);
        this.next.string = owed > 0 ? T.next(owed) : T.notYet(formatNumber(pointsForMedals(1)));
        this.found.color = hex(owed > 0 ? '#FFFFFF' : P.disabledTint);
        for (const def of DYNASTY_PERKS) {
            const v = this.tiles.get(def.id)!;
            const state = dynastyNodeState(s, def);
            v.tile.grayscale = state === 'locked';
            v.tile.color = hex(state === 'locked' ? P.lockedTint : '#FFFFFF');
            v.badge.active = state !== 'owned';
            v.check.active = state === 'owned';
            v.lock.active = state === 'locked';
        }
    }

    private onTile(def: DynastyPerkDef): void {
        const T = DYNASTY_TEXT;
        const s = this.game.state;
        const state = dynastyNodeState(s, def);
        const what = `${def.name}: ${def.desc}`;
        if (state === 'buyable') {
            this.host.confirm({ medals: def.cost, what: `${SPEND_CONFIRM_TEXT.what.dynasty(def.name)}（${def.desc}）` }, () => {
                if (!this.game.buyDynastyPerk(def.id)) return;
                this.host.feedback('buy');
                this.host.toast(`${T.bought(def.name)} ${def.desc}`, 'now');
                this.host.save();
                this.refresh();
            });
            return;
        }
        const why = state === 'owned' ? T.owned : state === 'locked' ? T.lockedRow : T.short(def.cost - s.perm.dynasty.medals);
        this.host.toast(`${what} (${why})`, 'now');
    }

    private showHelp(): void {
        this.host.dialogs.show({
            title: DYNASTY_TEXT.title,
            body: DYNASTY_TEXT.helpText,
            bodyHeight: DIALOG_FRAME.bodyHeights.help,
            buttons: [{ text: HERITAGE_TEXT.ok, primary: true }],
        });
    }

    // Unlock build checks (优化稿 45, 46): the help, and the founding ask
    // as if medals were owed.
    debugOpen(what: string): boolean {
        if (what === 'help') this.showHelp();
        else if (what === 'found') this.askFound(Math.max(1, this.game.medalsOwed()));
        else return false;
        return true;
    }

    private onFound(): void {
        const T = DYNASTY_TEXT;
        const owed = this.game.medalsOwed();
        if (owed < 1) {
            this.host.toast(T.notYet(formatNumber(pointsForMedals(1))), 'now');
            return;
        }
        this.askFound(owed);
    }

    private askFound(owed: number): void {
        const T = DYNASTY_TEXT;
        this.host.dialogs.show({
            title: T.found,
            body: T.confirm(owed),
            bodyHeight: DIALOG_FRAME.bodyHeights.found,
            buttons: [
                { text: T.no },
                {
                    text: T.yes,
                    primary: true,
                    onTap: () => {
                        const medals = this.game.foundDynasty(Platform.now());
                        if (medals > 0) {
                            Platform.track(EVENT.dynastyFound, { medals });
                            this.host.feedback('rankUp');
                            this.host.toast(T.founded(medals), 'now');
                            this.host.onRestarted();
                            this.host.save();
                            this.refresh();
                        }
                    },
                },
            ],
        });
    }
}
