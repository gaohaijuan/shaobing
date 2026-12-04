import { EventTouch, Label, Mask, Node, RichText, Sprite, Tween, tween, TweenEasing, UIOpacity, UITransform, Vec2, Vec3 } from 'cc';
import { ANIM, SPEND_STYLE } from '../config/anim';
import { ADS, BOOST } from '../config/ads';
import { AD_RESULT_EVENT, AdPlacement, EVENT } from '../config/analytics';
import { DRONE_FX } from '../config/drone';
import { ACHIEVEMENT_LIST_TEXT, ACHIEVEMENTS } from '../config/achievements';
import { CHOICE_BODY, POPUP_FX, POPUP_STYLE } from '../config/popups';
import { CHOICE, OFFLINE, RANKS, TYCOON_AT, TYCOON_REWARD } from '../config/balance';
import { COLLECTION_BUNDLE, COLLECTION_FRAMES, COLLECTION_TEXT, SHAOBING_KINDS } from '../config/collection';
import { BLAZE, isSkillId, skillDef, SKILL_ICON } from '../config/craft';
import { AGE_LAYOUT, DIALOG_FRAME, DIM, HERITAGE_TEXT_STYLE, LEGAL_LAYOUT, LEGAL_STYLE, SETTINGS_LAYOUT } from '../config/heritageLayout';
import { itemDef, TAP } from '../config/items';
import { LOCALE, LOCALE_KEY, LOCALE_NAMES, LOCALES, t } from '../config/locale';
import { BACKGROUND, DISABLED_TINT, EFFECT_COLORS, GUIDE_HAND, LayoutRect, LOCKED_TINT, MAIN_LAYOUT, MENU, MENU_STYLE, MenuId, NEWS_LAYOUT, ROUND_LAYOUT, ROW_LAYOUT, SEG_LAYOUT, skillSlot, STALL_ART, stallTop, TABS, TEXT_STYLE } from '../config/mainLayout';
import { BUY_MODE_BUTTON, BUY_MODE_KEY, BUY_MODE_TEXT, SKILL_BAR, TECH_TEXT } from '../config/tech';
import {
    ACHIEVEMENT_TEXT, BLAZE_TEXT, BOOST_TEXT, CHOICE_TEXT, DAILY_TEXT, DRONE_TEXT, SHOP_TEXT, ENTRY_LOCKED, GOAL_DONE, GOAL_TITLE, NEWS_BY_RANK, NEWS_EVENTS, NEWS_ROTATE_SEC, OFFLINE_TEXT, ROW_TEXT, SETTINGS_TEXT,
    TUTORIAL_TEXT, TYCOON_TEXT,
    SPEND_CONFIRM, SPEND_CONFIRM_TEXT, AGE_TEXT, LEGAL_TEXT,
} from '../config/news';
import { APP, legalUrl, supportMail } from '../config/app';
import { AGE_BANDS, AgeBand, eligibility, shouldAskAge } from '../core/consent';
import { BLAZE_NO_TRIAL, BOOST_NO_AD, dailyTextPage, GIFTBOX_FOOT, BOSS_AVATARS, SETTINGS_BOTTOM, BREAKTHROUGH_FX, DAILY_CLAIM, CHOICE_SCALE, PAGE_SCALE, KIT_BUTTON, KIT_PAGES, KIT_RESTYLE, KIT_REWARD, EVENT_BADGE, PageElement, POPUP_BUNDLE, POPUP_FRAMES, POPUP_PAGES, SETTINGS_SWITCH, V3_PAGES, V4_PAGES } from '../config/popupPages';
import { GEM_SHOP, IAP, PRODUCTS, SHOP_NO_IAP, WEEKLY } from '../config/shop';
import { SceneStage, STAGES } from '../config/scene';
import { CARD_ICON, EXTRA_POPUP_FRAMES, ITEM_ICON, LOCKED_ICON, PERK_TILE_FRAMES } from '../config/slices';
import { collectionCards, kindById, kindPrice } from '../core/collection';
import { formatClock, formatCountdown, formatDuration, formatHms, formatNumber, unitMeaning } from '../core/format';
import { AdReward, BlazeStatus, ChoiceId, ChoiceOutcome, DroneBox, Game, GameEvent, GoldenOutcome, OfflineReport, TapResult } from '../core/game';
import { offlineReturnEvent, stageEvents, trackedEvent, tutorialEvents, tutorialProgress } from '../core/analytics';
import { currentGoal, currentTask } from '../core/goal';
import { sceneStage, stageFrames, stageSprite } from '../core/scene';
import { kitFramePage, lockBadge, scalePage } from '../core/kitFrame';
import { backgroundTop, listWindowH, mainLifts, menuShown, resolveRect, ScreenMetrics } from '../core/layout';
import { breakthroughsCrossed, buildPanel, Panel, PanelRow, PanelTab, TechFamily, techFamilies } from '../core/panel';
import { affordableLevels, BUY_MODES, BuyMode, buyQty, currentLevel, levelCost, nextBreakthrough, rankProgress, rushMult, storyRank, Target, tapTraits } from '../core/rules';
import { Buff } from '../core/state';
import { tutorialDone, tutorialStep, TutorialStep } from '../core/tutorial';
import { addRewardTile, bold, Dialogs } from './Dialog';
import { appear, fadeIn, opacityOf, press, punch, release, sheen } from './anim';
import { Feedback } from './Feedback';
import { AchievementsPanel } from './AchievementsPanel';
import { PantryPanel } from './PantryPanel';
import { CollectionPanel } from './CollectionPanel';
import { WorldPanel } from './WorldPanel';
import { LabPanel } from './LabPanel';
import { PassPanel, rewardText } from './PassPanel';
import { FestivalPanel, festivalEndsIn } from './FestivalPanel';
import { DynastyPanel } from './DynastyPanel';
import { DYNASTY_TEXT } from '../config/dynasty';
import { HeritagePanel } from './HeritagePanel';
import { placeCost } from './rowCost';
import { TechPanel } from './TechPanel';
import { StallScene } from './StallScene';
import { SpendAsk } from './confirm';
import { addLabel, addRichText, addSprite, bundleFramesLoaded, richBold, colored, cropFrame, fitRect, frame, hex, loadBundleFrames, makeNode, ONE, onTap, placeNode, Rect, resizeSprite, setSprite, setSpriteFitted, styleLabel } from './ui';
import { Platform } from '../platform/Platform';
import { INGREDIENTS, PANTRY, PANTRY_TEXT } from '../config/pantry';
import { levelUpCost } from '../core/pantry';
import { CITIES, cityDef, WORLD, WORLD_TEXT } from '../config/world';
import { cityStatus } from '../core/world';
import { LAB, LAB_TEXT, RESEARCH, researchDef } from '../config/lab';
import { studyStatus } from '../core/lab';
import { PASS, PASS_TEXT } from '../config/pass';
import { FEATURE_INTRO, FEATURE_INTRO_OK, FEATURE_NEWS, FeatureId } from '../config/featureQueue';
import { featureOpen, featureToShow } from '../core/featureQueue';
import { passClaimable, seasonDef } from '../core/pass';
import { FESTIVAL_TEXT } from '../config/festival';
import { RANK_UP_BOSS, RANK_UP_CONFETTI_TURN, RANK_UP_PAGE, RANK_UP_TEXT } from '../config/rankUp';
import { festivalDef } from '../core/festival';

// Taps shorter than this are single taps; longer presses start "hold to bake".
const HOLD_AFTER_MS = 400;
const TOAST_SEC = 4;
const MAX_QUEUED_TOASTS = 4;
const FLOAT_W = 260;
const FLOAT_CRIT_W = 440;
type FloatKind = 'plain' | 'double' | 'crit';
// Holding an upgrade button repeats after this delay, then every interval.
const REPEAT_AFTER_MS = 400;
const REPEAT_EVERY_MS = 110;
const ROWS_REFRESH_MS = 200;

function loadBuyMode(): BuyMode {
    const saved = Platform.load(BUY_MODE_KEY) as BuyMode | null;
    return saved && BUY_MODES.indexOf(saved) >= 0 ? saved : 'one';
}
// The HUD backing starts this far above the screen, hiding its top border.
// The skill bar works out its families again this often.
const TECH_REFRESH_MS = 250;
const PANEL_TABS: readonly PanelTab[] = ['craft', 'tools', 'staff'];
// Floats name the combo once it is worth noticing.
const COMBO_SHOWN_FROM = 3;

function iconOf(target: Target): string {
    if (isSkillId(target)) return SKILL_ICON[target];
    return ITEM_ICON[target] ?? LOCKED_ICON;
}

const BADGE_TEXT_ANGLE = 10;

interface Row {
    target: Target;
    node: Node;
    level: Label;
    // The thin bar beside the level and how wide it was last drawn.
    fill: Node;
    fillW?: number;
    badge: Node;
    effect: RichText;
    note: Label;
    cost: Label;
    // "MAX", in place of the coin and the price.
    title: Label;
    coin: Node;
    button: Sprite;
    affordable?: boolean;
    shown?: string;
}

// One button of the entry column: what it opens and when it shows.
// A system opened from the bottom menu or a round button.
interface Entry {
    id: string;
    unlockNews: string;
    // How it opens, said when its locked button is tapped.
    lockedHint: () => string;
    unlocked: () => boolean;
    // Something to collect or do inside: the red dot.
    alert: () => boolean;
    open: () => void;
}

// A bottom menu button.
interface MenuButton {
    id: MenuId;
    node: Node;
    back: Sprite;
    icon: Sprite;
    dot: Node;
    label: Label;
}

// A round button at the street's top left.
interface RoundButton {
    id: 'daily' | 'pass' | 'festival';
    node: Node;
    dot: Node;
}

// The upgrade-card tile beside the pizza.
interface SkillTile {
    node: Node;
    icon: Node;
    price: Label;
    dot: Node;
    // The family it shows now, or '' (hidden).
    shown: string;
}

export class MainScreen {
    private readonly root: Node;
    private readonly m: ScreenMetrics;
    // Bottom-anchored parts above the upgrade list sit lower than in L3 (the
    // list rests shorter); the street, measured on M1, moves with them, rises
    // by SCENE_LIFT for L3 and, on tall screens, stands a little further back
    // (core/layout mainLifts).
    private readonly mUpper: ScreenMetrics;
    private readonly mScene: ScreenMetrics;

    private coinLabel!: Label;
    private rateLabel!: Label;
    private rankLabel!: Label;
    private scene!: StallScene;
    private blazeButton!: Node;
    private blazeGroup!: Node;
    private blazeGlow!: Node;
    private blazeRing!: Sprite;
    private blazeRunMax = 0;
    private blazeLabel!: Label;
    private blazeShown = '';
    private frameDt = 0;
    private shaobing!: Node;
    private shaobingSprite!: Sprite;
    private background!: Sprite;
    // The sky above the background picture on screens it does not reach the top of.
    private sky: Sprite | null = null;
    // Below it, where the picture ends above the screen's bottom (the street
    // lifted on a tall screen): its lowest rows again, mirrored, so the
    // paving runs on under the menu. `groundH`: that strip's height.
    private ground: Sprite | null = null;
    private groundH = 0;
    private stageWanted: SceneStage | null = null;
    // Popup art (a subpackage); until it is in, popups use the R2 frame.
    private popupsLoad!: Promise<boolean>;
    private popupsReady = false;
    // The popups bundle has finished loading, whether or not all of it came.
    private popupsSettled = false;
    private collectionLoad: Promise<void> | null = null;
    private goalText!: Label;
    private goalLevel!: Label;
    private goalTrack!: Node;
    // The tutorial step last reported to analytics.
    private trackedStep: TutorialStep | null = null;
    private goalProgressLabel!: Label;
    private goalFill!: Node;
    private listContent!: Node;
    private listHeight = 0;
    private listViewport!: Node;
    private listFrame!: Node;
    private listHeader!: Node;
    private listChevron!: Node;
    // The upgrade list: resting, open to MAIN_LAYOUT.listRows.mid rows, or
    // open to the whole height under the entry bar.
    private listOpen: 0 | 1 | 2 = 0;
    private rows: Row[] = [];
    private skill!: SkillTile;
    private tech!: TechPanel;
    private techList: TechFamily[] = [];
    private techAt = 0;
    private rowsKey = '';
    // The upgrade list's page (TABS) and the switch on its header strip.
    private tab = 0;
    private segLabels: Label[] = [];
    private segBacks: Sprite[] = [];
    private shownTab = -1;
    // The bottom menu and which of its buttons shows as picked.
    private menu: MenuButton[] = [];
    private shownMenu = '';
    private round: RoundButton[] = [];
    private roundShown = '';
    private heritage!: HeritagePanel;
    private dynasty!: DynastyPanel;
    private achievements!: AchievementsPanel;
    private pantry!: PantryPanel;
    private collection!: CollectionPanel;
    private world!: WorldPanel;
    private lab!: LabPanel;
    private pass!: PassPanel;
    private festival!: FestivalPanel;
    // The festival's time left, under its round button.
    private festivalTime!: Label;
    private entries: Entry[] = [];
    private entriesShown: string | null = null;
    private repeatTarget: Target | null = null;
    private repeatAt = 0;
    // How many levels one press of a row's button buys (remembered on the device).
    private buyMode: BuyMode = loadBuyMode();
    private buyModeLabel!: Label;
    // The gift drone (approved D1) with the box it carries.
    private golden!: Node;
    private goldenBody!: Node;
    private goldenBox!: Node;
    private boostBadge!: Sprite;
    private boostOn: boolean | null = null;
    private hudFirst!: Node;
    private gemLabel!: Label;
    private rankFill!: Node;
    private goalCard!: Node;
    // What stands over the street but under the upgrade frame when that
    // opens: the task block and the round buttons on their rail.
    private streetLayer!: Node;
    // The row the task block was tapped for, until it is shown.
    private focusTarget: Target | null = null;
    private sparks: Node[] = [];
    private floatLayer!: Node;
    private floats: Node[] = [];
    private critFloats: Node[] = [];
    private crumbs: Node[] = [];
    private autoTaps = 0;
    private frenzyRing!: Node;
    private frenzyWisps!: Node;
    private frenzyEdge!: Node;
    private frenzyOn = false;
    private frenzyShown = '';
    private wispTimer = 0;
    private floatSeq = 0;
    private critAt = 0;
    private shaobingRest = new Vec3();
    // Where the player's finger last pressed the pizza (float layer space).
    private tapAt: Vec3 | null = null;
    private lastSpendAt = 0;
    // The coin count as shown, rolling toward the real amount (config/anim).
    private coinShown: number | null = null;
    private coinText = '';
    private lastCoins = 0;
    private coinPunchAt = 0;
    private lastPerSec = 0;
    // The upgrade list's top edge while it grows or shrinks.
    private listTop: number | null = null;
    private listTween: Tween<{ top: number }> | null = null;
    // What the list showed last, so new cards and rows can pop in.
    private listShownTab = -1;
    private shownRows = new Set<string>();
    private fadeRows = false;
    private notice!: Node;
    // The news line the bar goes back to after a toast.
    private newsLine = '';
    private noticeLabel!: Label;
    private noticePos!: Vec3;
    private newsTextPos: Vec3 | null = null;
    // Seconds the pill keeps its text (Infinity: until replaced or cleared);
    // whether it floats over dialogs and panels.
    private pillLeft = 0;
    private pillOnTop = false;

    private pressAt: number | null = null;
    private holding = false;
    private dragStartY = 0;
    private dragStartOffset = 0;
    private listOffset = 0;
    private dragged = false;
    private newsIndex = 0;
    private newsTimer = 0;
    private toastTimer = 0;
    // A welcome back is waiting for an answer.
    private welcomeOpen = false;
    // The age question is on screen.
    private askingAge = false;
    // When the rows' figures were last worked out.
    private rowsAt = 0;
    // Starting over is worth it: a dot on the Legacy tab, and news once.
    private legacyDot!: Node;
    private legacyToldAt = -1;
    private toastQueue: string[] = [];
    private wasMorning = false;
    private dialogs!: Dialogs;
    private readonly fx: Feedback;
    private guideKey = '';
    private guideText: string | null = null;
    private guideNode: Node | null = null;
    // The guide hand: placed on the point it presses every frame; `guideMover`
    // runs the approach and press inside it.
    private guideHand!: Node;
    private guideMover!: Node;
    private guideUp!: Node;
    private guideRing!: Node;
    private guidePoint: Node | null = null;

    constructor(parent: Node, private readonly game: Game, metrics: ScreenMetrics, private readonly save: () => void) {
        this.m = metrics;
        const lifts = mainLifts(metrics);
        this.mUpper = { ...metrics, lift: lifts.upper };
        this.mScene = { ...metrics, lift: lifts.scene };
        this.root = makeNode('MainScreen', parent, { x: 0, y: 0, w: 720, h: metrics.visibleHeight });
        this.root.setPosition(0, 0);
        this.fx = new Feedback(this.root);
        this.build();
        this.refresh(Platform.now());
        if (tutorialStep(this.game.state)?.kind === 'tap') {
            this.showToast(TUTORIAL_TEXT.intro);
            this.toast(TUTORIAL_TEXT.tap);
        }
    }

    // Takes the whole screen down (the window changed shape and a new one is
    // built for it): every tween on its nodes and their components stops
    // first, so none runs on into destroyed objects.
    destroy(): void {
        this.listTween?.stop();
        this.listTween = null;
        const stop = (n: Node) => {
            Tween.stopAllByTarget(n);
            for (const c of n.components) Tween.stopAllByTarget(c);
            for (const child of n.children) stop(child);
        };
        stop(this.root);
        this.root.destroy();
    }

    private at(r: LayoutRect): Rect {
        return resolveRect(r, this.m);
    }

    // Bottom-anchored parts above the upgrade list.
    private up(r: LayoutRect): Rect {
        return resolveRect(r, this.mUpper);
    }

    // The list's resting viewport: from under the "next" bar (lifted) down to
    // the tab bar (not lifted).
    private listBase(): Rect {
        const top = this.up(MAIN_LAYOUT.list);
        const bottom = this.at(MAIN_LAYOUT.list);
        return { ...top, h: bottom.y + bottom.h - top.y };
    }

    // ---- Build ----

    private build(): void {
        const L = MAIN_LAYOUT;
        const bgRect = resolveRect({ x: 0, y: -BACKGROUND.mockupOffsetY, w: BACKGROUND.w, h: BACKGROUND.h, anchor: 'bottom' }, this.mScene);
        const below = Math.min(BACKGROUND.h / 4, this.m.visibleHeight - (bgRect.y + bgRect.h));
        if (below > 0) {
            this.groundH = below + BACKGROUND.skyOverlap;
            const n = makeNode('Ground', this.root, { x: 0, y: bgRect.y + bgRect.h - BACKGROUND.skyOverlap, w: 720, h: this.groundH });
            this.ground = addSprite(n, STAGES[0].background);
            this.ground.node.setScale(this.ground.node.scale.x, -this.ground.node.scale.y, 1);
        }
        this.background = addSprite(makeNode('Background', this.root, bgRect), STAGES[0].background);
        // Where the picture ends short of the screen's top, its top rows of
        // sky run on up to the edge.
        const skyTop = backgroundTop(this.m, this.mScene.lift ?? 0);
        if (skyTop > 0) this.sky = addSprite(makeNode('Sky', this.root, { x: 0, y: 0, w: 720, h: skyTop + BACKGROUND.skyOverlap }), STAGES[0].background);
        this.showSky(STAGES[0].background);

        this.popupsLoad = loadBundleFrames(POPUP_BUNDLE, [...POPUP_FRAMES, ...PERK_TILE_FRAMES, ...EXTRA_POPUP_FRAMES]).then(missing => {
            if (missing.length > 0) console.warn(`MISSING_FRAMES ${missing.join(',')}`);
            this.popupsReady = missing.length === 0;
            this.popupsSettled = true;
            if (this.popupsReady && this.game.loginAvailable(Platform.now())) this.toast(DAILY_TEXT.ready);
            return this.popupsReady;
        });

        const bar = this.at(NEWS_LAYOUT.bar);
        this.scene = new StallScene(this.root, this.mScene, bar.y + bar.h);
        this.scene.sync(this.game.state, false);
        this.applyStage();

        // Steam rises from behind the shaobing, so it is added first.
        L.steams.forEach((r, i) => this.addSteam(this.up(r), i));
        addSprite(makeNode('PizzaBoard', this.root, this.up(L.pizzaBoard)), 'stage-stall/pizza_board');
        this.shaobing = makeNode('Shaobing', this.root, this.up(L.shaobing));
        this.shaobingRest = this.shaobing.position.clone();
        this.shaobingSprite = addSprite(this.shaobing, 'stage-stall/shaobing_main');
        // Frenzy: the ring round the pizza and the heat rising from it.
        this.frenzyRing = makeNode('FrenzyRing', this.root, this.up(L.frenzyRing));
        addSprite(this.frenzyRing, 'fx/frenzy_ring');
        this.frenzyRing.addComponent(UIOpacity).opacity = 0;
        this.frenzyRing.active = false;
        this.frenzyWisps = makeNode('FrenzyWisps', this.root, { x: 0, y: 0, w: 720, h: this.m.visibleHeight });
        this.showKind();
        this.sparks = [L.sparkLeft, L.sparkRight].map((r, i) => {
            const n = makeNode(`Spark${i}`, this.root, this.up(r));
            addSprite(n, 'fx/spark');
            n.addComponent(UIOpacity).opacity = 0;
            return n;
        });
        this.buildGolden();
        this.shaobing.on(Node.EventType.TOUCH_START, (e: EventTouch) => this.onPress(e));
        this.shaobing.on(Node.EventType.TOUCH_END, () => this.onRelease());
        this.shaobing.on(Node.EventType.TOUCH_CANCEL, () => this.onRelease());
        this.buildBlaze();

        this.streetLayer = makeNode('StreetUi', this.root, { x: 0, y: 0, w: 720, h: this.m.visibleHeight });
        this.buildLower();
        this.buildHud();

        // Frenzy: the warm glow round the screen's edges, over the HUD.
        this.frenzyEdge = makeNode('FrenzyEdge', this.root, { x: 0, y: 0, w: 720, h: this.m.visibleHeight });
        addSprite(this.frenzyEdge, 'fx/frenzy_edge');
        this.frenzyEdge.addComponent(UIOpacity).opacity = 0;
        this.frenzyEdge.active = false;
        this.floatLayer = makeNode('Floats', this.root, { x: 0, y: 0, w: 720, h: this.m.visibleHeight });
        const screen = this;
        this.heritage = new HeritagePanel(this.root, this.game, this.m, {
            page: this.pageArea(),
            toast: (text, mode) => this.toast(text, mode),
            onRestarted: () => this.onRestarted(),
            save: this.save,
            get dialogs() {
                return screen.dialogs;
            },
            feedback: id => this.fx.on(id),
            loadDynasty: () => this.dynasty.load(this.popupsLoad),
            openDynasty: () => {
                this.dynasty.open(this.popupsLoad);
                this.introduce('dynasty');
            },
        });
        this.dynasty = new DynastyPanel(this.root, this.game, this.m, {
            toast: (text, mode) => this.toast(text, mode),
            confirm: (ask, then) => this.confirmSpend(ask, then),
            feedback: id => this.fx.on(id),
            save: this.save,
            onRestarted: () => this.onRestarted(),
            get dialogs() {
                return screen.dialogs;
            },
        });
        this.achievements = new AchievementsPanel(this.root, () => this.game.state, this.m, id => this.fx.on(id));
        this.collection = new CollectionPanel(this.root, this.m, {
            state: () => this.game.state,
            sprite: kind => this.kindSprite(kind),
            wear: kind => this.wearKind(kind),
            buy: (kind, done) => this.buyKind(kind, done),
            openAchievements: () => this.openAchievements(),
            feedback: id => this.fx.on(id),
        });
        this.world = new WorldPanel(this.root, this.game, this.m, {
            page: this.pageArea(),
            toast: (text, mode) => this.toast(text, mode),
            confirm: (ask, then) => this.confirmSpend(ask, then),
            feedback: id => this.fx.on(id),
            save: this.save,
            watchAd: (placement, then) => this.watchAd(placement, then),
            adReady: () => this.adReady(),
            sprite: kind => this.kindSprite(kind),
        });
        this.lab = new LabPanel(this.root, this.game, this.m, {
            page: this.pageArea(),
            toast: (text, mode) => this.toast(text, mode),
            confirm: (ask, then) => this.confirmSpend(ask, then),
            feedback: id => this.fx.on(id),
            save: this.save,
        });
        this.pass = new PassPanel(this.root, this.game, this.m, {
            toast: (text, mode) => this.toast(text, mode),
            confirm: (ask, then) => this.confirmSpend(ask, then),
            feedback: id => this.fx.on(id),
            save: this.save,
        });
        this.festival = new FestivalPanel(this.root, this.game, this.m, {
            toast: (text, mode) => this.toast(text, mode),
            confirm: (ask, then) => this.confirmSpend(ask, then),
            feedback: id => this.fx.on(id),
            save: this.save,
        });
        this.pantry = new PantryPanel(this.root, this.game, this.m, {
            page: this.pageArea(),
            toast: (text, mode) => this.toast(text, mode),
            confirm: (ask, then) => this.confirmSpend(ask, then),
            feedback: id => this.fx.on(id),
            save: this.save,
        });
        this.tech = new TechPanel(this.root, this.game, this.m, {
            toast: (text, mode) => this.toast(text, mode),
            feedback: id => this.fx.on(id),
            save: this.save,
            families: () => {
                // Just bought or not, the window shows what is on offer now.
                this.techAt = 0;
                return this.families(Platform.now());
            },
            addIcon: (parent, slot, icon) => this.addCardIcon(parent, slot, icon),
        });
        this.buildEntries();
        // Added last so dialogs cover everything, the heritage panel included.
        this.buildGuideHand();
        this.dialogs = new Dialogs(this.root, this.m, id => this.fx.on(id));
        // The news bar under the HUD (M1's, restored): always up; over the
        // dialogs while a toast shows on them.
        const N = NEWS_LAYOUT;
        const news = this.at(N.bar);
        this.notice = makeNode('Notice', this.root, news);
        addSprite(this.notice, STALL_ART.news);
        const icon = this.at(N.icon);
        addSprite(makeNode('Megaphone', this.notice, fitRect(STALL_ART.megaphone, { ...icon, x: icon.x - news.x, y: icon.y - news.y })), STALL_ART.megaphone);
        const text = this.at(N.text);
        this.noticeLabel = addLabel(makeNode('Text', this.notice, { x: text.x - news.x, y: text.y - news.y, w: text.w, h: text.h }), '', N.style, 'left');
        this.noticePos = this.notice.position.clone();
        this.newsLine = this.rotatingNews();
        this.noticeLabel.string = this.newsLine;
        this.notice.setSiblingIndex(this.floatLayer.getSiblingIndex() + 1);
        // Tapping it puts it away (not the tutorial step, which stays).
        onTap(this.notice, () => {
            if (this.noticeLabel.string !== this.guideText) this.hidePill();
        });
    }

    // The HUD (V3): no panel, each item on its own soft
    // plate over the street's sky — coins with production under them and
    // the business boost badge beside them; the crown, the title and its
    // progress (opens the collection); the gems (open the shop); the
    // settings. Under the news bar: the task block at the top right.
    private buildHud(): void {
        const L = MAIN_LAYOUT;
        const A = STALL_ART;
        const tap = (n: Node, f: () => void) => onTap(n, () => {
            this.fx.on('button');
            f();
        });
        const sprite = (name: string, rect: LayoutRect, path: string) => {
            const n = makeNode(name, this.root, this.at(rect));
            addSprite(n, path);
            return n;
        };
        // A picture keeps its shape inside its slot.
        const icon = (name: string, rect: LayoutRect, path: string) => addSprite(makeNode(name, this.root, fitRect(path, this.at(rect))), path);
        // The first HUD node: the gift drone flies under everything from here on.
        this.hudFirst = sprite('CoinPill', L.coinPill, A.plate);
        icon('IconCoin', L.iconCoinHud, A.coin);
        this.coinLabel = addLabel(makeNode('Coins', this.root, this.at(L.coinText)), '0', TEXT_STYLE.coin, 'left');
        this.rateLabel = addLabel(makeNode('Rate', this.root, this.at(L.rateText)), '', TEXT_STYLE.rate, 'left');
        // The business boost: lit while one runs; a tap shows the time left
        // or how to get one.
        const boost = sprite('BoostPill', L.boostPill, A.boost);
        this.boostBadge = boost.getComponentInChildren(Sprite)!;
        tap(boost, () => this.showBoost());
        icon('BoostIcon', L.boostIcon, A.bolt);
        addLabel(makeNode('BoostText', this.root, this.at(L.boostText)), BOOST_TEXT.badge, TEXT_STYLE.boost);

        const badge = sprite('BadgeRank', L.badgeRank, A.plate);
        tap(badge, () => this.openCollection());
        icon('RankIcon', L.rankIcon, A.crown);
        this.rankLabel = addLabel(makeNode('Rank', this.root, this.at(L.rankText)), '', TEXT_STYLE.rank, 'left');
        sprite('RankTrack', L.rankTrack, A.track);
        this.rankFill = sprite('RankFill', L.rankFill, A.fill);

        // The gems; the shop is behind them.
        const gems = sprite('GemPill', L.gemPill, A.plate);
        tap(gems, () => this.showShop());
        icon('GemIcon', L.gemIcon, A.gem);
        this.gemLabel = addLabel(makeNode('Gems', this.root, this.at(L.gemText)), '0', TEXT_STYLE.tileValue, 'left');
        const plus = sprite('GemPlus', L.gemPlus, A.plus);
        tap(plus, () => this.showShop());
        const settings = sprite('SettingsFace', L.settingsFace, A.plate);
        tap(settings, () => this.openSettings());
        icon('SettingsIcon', L.settingsIcon, A.gear);

        // The task block: what to do next and how far along. A tap leads to
        // its row in the list; buying happens there.
        const under = (name: string, rect: LayoutRect) => makeNode(name, this.streetLayer, this.at(rect));
        const card = under('GoalCard', L.goalCard);
        addSprite(card, A.task);
        this.goalCard = card;
        addSprite(under('GoalHead', L.goalHead), A.taskHead);
        addSprite(makeNode('GoalIcon', this.streetLayer, fitRect(A.target, this.at(L.goalIcon))), A.target);
        addLabel(under('GoalTitle', L.goalTitle), GOAL_TITLE, TEXT_STYLE.goalTitle);
        this.goalText = addLabel(under('GoalText', L.goalText), '', TEXT_STYLE.goal);
        this.goalLevel = addLabel(under('GoalLevel', L.goalLevel), '', TEXT_STYLE.goalLevel);
        this.goalTrack = under('GoalTrack', L.goalTrack);
        addSprite(this.goalTrack, A.track);
        this.goalFill = under('GoalFill', L.goalFill);
        addSprite(this.goalFill, A.fill);
        this.goalProgressLabel = addLabel(under('GoalLabel', L.goalLabel), '', TEXT_STYLE.progress);
        onTap(card, () => this.onGoalTap());
    }

    // Below the street: the upgrade frame with its rail and rows, and the
    // bottom menu; the street's ground shows round them.
    private buildLower(): void {
        const L = MAIN_LAYOUT;
        const A = STALL_ART;

        // Upgrade list
        const base = this.listBase();
        const listRect = this.listRows(base);
        this.listHeight = listRect.h;
        this.listTop = base.y;
        // The frame: opaque, so an open list covers the street.
        this.listFrame = makeNode('ListFrame', this.root, base);
        addSprite(this.listFrame, A.frame);
        const viewport = makeNode('List', this.root, listRect);
        this.listViewport = viewport;
        viewport.addComponent(Mask);
        this.listContent = makeNode('Content', viewport, { x: 0, y: 0, w: listRect.w, h: listRect.h });
        viewport.on(Node.EventType.TOUCH_START, (e: EventTouch) => {
            this.dragStartY = e.getUILocation().y;
            this.dragStartOffset = this.listOffset;
            this.dragged = false;
        });
        viewport.on(Node.EventType.TOUCH_MOVE, (e: EventTouch) => {
            const dy = e.getUILocation().y - this.dragStartY;
            if (Math.abs(dy) > 8) this.dragged = true;
            this.scrollListTo(this.dragStartOffset + dy);
        });

        // The rail is the frame's top edge: tapping it outside its buttons
        // (the chevron's place above all) opens the list a step or folds
        // it. On it, three buttons of their own (producer 2026-11-29: "直接
        // 把3个按钮画好，点击后高亮即可"): the chosen one a raised cream
        // button, the others grooves in the rail.
        const H = L.listHeader;
        const G = SEG_LAYOUT;
        this.listHeader = makeNode('ListHeader', this.root, { x: 0, y: 0, w: base.w, h: H.h });
        TABS.forEach((name, i) => {
            const r = { ...G.first, x: G.first.x + i * (G.first.w + G.gap) };
            const seg = makeNode(`Seg${i}`, this.listHeader, r);
            const back = makeNode('Back', seg, G.button);
            this.segBacks.push(addSprite(back, i === this.tab ? G.onSprite : G.offSprite));
            this.segLabels.push(addLabel(makeNode('Text', seg, { ...G.button, x: G.button.x + 6, w: G.button.w - 12 }), name, i === this.tab ? G.on : G.off));
            seg.on(Node.EventType.TOUCH_START, (e: EventTouch) => {
                e.propagationStopped = true;
                press(seg);
            });
            seg.on(Node.EventType.TOUCH_CANCEL, (e: EventTouch) => {
                e.propagationStopped = true;
                release(seg);
            });
            seg.on(Node.EventType.TOUCH_END, (e: EventTouch) => {
                e.propagationStopped = true;
                release(seg);
                this.selectTab(i);
            });
        });
        // The arrow sits on a tab rising out of the frame's edge (producer
        // 2026-11-29: the loose arrow looked odd, fuse it with the frame).
        // It reaches above the rail, so it takes its own taps.
        const handle = makeNode('Chevron', this.listHeader, G.chevron);
        addSprite(handle, A.handleTab);
        const c = G.chevron;
        this.listChevron = makeNode('Arrow', handle, { x: c.arrow.x - c.x, y: c.arrow.y - c.y, w: c.arrow.w, h: c.arrow.h });
        addSprite(this.listChevron, A.handleArrow);
        this.listHeader.on(Node.EventType.TOUCH_START, () => press(handle));
        this.listHeader.on(Node.EventType.TOUCH_CANCEL, () => release(handle));
        this.listHeader.on(Node.EventType.TOUCH_END, () => {
            release(handle);
            this.toggleList();
        });
        handle.on(Node.EventType.TOUCH_START, (e: EventTouch) => {
            e.propagationStopped = true;
            press(handle);
        });
        handle.on(Node.EventType.TOUCH_CANCEL, (e: EventTouch) => {
            e.propagationStopped = true;
            release(handle);
        });
        handle.on(Node.EventType.TOUCH_END, (e: EventTouch) => {
            e.propagationStopped = true;
            release(handle);
            this.toggleList();
        });
        // The buying step above the price column: a tap moves to the next.
        const B = BUY_MODE_BUTTON;
        const mode = makeNode('BuyMode', this.listHeader, { x: B.x, y: B.y, w: B.w, h: B.h });
        addSprite(mode, B.sprite);
        this.buyModeLabel = addLabel(makeNode('Text', mode, { x: 6, y: 0, w: B.w - 12, h: B.h }), BUY_MODE_TEXT[this.buyMode], TEXT_STYLE.buyMode);
        mode.on(Node.EventType.TOUCH_START, (e: EventTouch) => {
            e.propagationStopped = true;
            press(mode);
        });
        mode.on(Node.EventType.TOUCH_CANCEL, (e: EventTouch) => {
            e.propagationStopped = true;
            release(mode);
        });
        mode.on(Node.EventType.TOUCH_END, (e: EventTouch) => {
            e.propagationStopped = true;
            release(mode);
            this.nextBuyMode();
        });
        this.placeListFrame(base);

        this.buildMenu();
    }

    // The bottom menu (producer 2026-11-29: "底部菜单只留图标，把底部的大背景
    // 框和分割线去掉，每一个按钮都是独立的按钮"): five buttons of their own
    // with an icon each — the stall (the main screen), Lab, Pantry, World
    // and Legacy, which open as pages between the news bar and the menu.
    // The open one's button is the lit one.
    private buildMenu(): void {
        const L = MAIN_LAYOUT;
        MENU.forEach((m, i) => {
            const t = L.tabs[i];
            const node = makeNode(`Menu_${m.id}`, this.root, this.at(t.button));
            const back = addSprite(node, MENU_STYLE.off);
            const icon = addSprite(makeNode(`MenuIcon_${m.id}`, this.root, fitRect(m.icon, this.at(t.icon))), m.icon);
            const b = this.at(t.button);
            const dot = makeNode(`MenuDot_${m.id}`, this.root, { ...this.at(L.legacyDot), x: b.x + b.w - 24 });
            addSprite(dot, STALL_ART.dot);
            dot.active = false;
            const label = addLabel(makeNode(`MenuLabel_${m.id}`, this.root, this.at(t.label)), m.label, MENU_STYLE.label);
            label.overflow = Label.Overflow.SHRINK;
            onTap(node, () => this.selectMenu(m.id));
            this.menu.push({ id: m.id, back, icon, node, dot, label });
        });
        this.legacyDot = this.menu.find(b => b.id === 'legacy')!.dot;
    }

    // Gift drone (D1): the airframe, the box hanging from its straps.
    private buildGolden(): void {
        const D = DRONE_FX;
        const w = D.airframe.w * D.scale;
        const h = (D.boxTop.y + D.box.ad.h) * D.scale;
        this.golden = makeNode('Drone', this.root, { x: 0, y: 0, w, h });
        this.goldenBody = makeNode('Body', this.golden, { x: 0, y: 0, w, h });
        addSprite(makeNode('Airframe', this.goldenBody, { x: 0, y: 0, w, h: D.airframe.h * D.scale }), 'fx/drone');
        this.goldenBox = makeNode('Box', this.goldenBody, { x: 0, y: 0, w: 1, h: 1 });
        addSprite(this.goldenBox, 'fx/box_plain');
        this.golden.active = false;
        onTap(this.golden, () => this.onGoldenTap());
    }

    private addSteam(r: Rect, i: number): void {
        const s = makeNode(`Steam${i}`, this.root, r);
        addSprite(s, 'fx/steam');
        const op = s.addComponent(UIOpacity);
        const base = s.position.clone();
        const loop = () => {
            s.setPosition(base);
            op.opacity = 0;
            tween(op).to(0.6, { opacity: 200 }).to(1.2, { opacity: 0 }).start();
            tween(s).by(1.8, { position: new Vec3(0, 70, 0) }).call(loop).start();
        };
        // Stagger the wisps so they do not pulse in unison.
        tween(s).delay(i * 0.6).call(loop).start();
    }

    // ---- Input ----

    private onPress(e: EventTouch): void {
        const now = Platform.now();
        this.pressAt = now;
        this.fx.unlock();
        const at = e.getUILocation();
        this.tapAt = this.floatLayer.getComponent(UITransform)!.convertToNodeSpaceAR(new Vec3(at.x, at.y, 0));
        this.doTap(now);
        this.tapAt = null;
    }

    private onRelease(): void {
        this.pressAt = null;
        this.holding = false;
        this.game.endHold();
    }

    private doTap(now: number): void {
        this.showTap(this.game.tap(now), false);
    }

    // Where a tap's numbers come from: the finger, or for automatic taps
    // (holding, 火力全开) somewhere over the pizza. Float-layer coordinates.
    private tapOrigin(): Vec3 {
        if (this.tapAt) return this.tapAt.clone();
        const layer = this.floatLayer.getComponent(UITransform)!;
        const pizza = this.up(MAIN_LAYOUT.shaobing);
        return new Vec3(pizza.x + pizza.w * (0.2 + Math.random() * 0.6) - layer.width / 2, layer.height / 2 - (pizza.y + pizza.h * (0.25 + Math.random() * 0.4)), 0);
    }

    // Numbers, sound and squish for a tap. A ten-fold tap or a finished combo
    // is a moment of its own: a ring of light, coins thrown out, the pizza
    // shaken and the number slammed in big. Automatic taps stay quiet (no
    // vibration several times a second) and show that moment now and then.
    private showTap(r: TapResult, auto: boolean): void {
        const now = Platform.now();
        const at = this.tapOrigin();
        const lucky = r.crit || r.burst > 0;
        const big = lucky && (!auto || now - this.critAt >= ANIM.critFx.autoGapSec * 1000);
        if (big) {
            this.critAt = now;
            this.critFx(at);
        }
        // One number for the whole tap; what made it special goes on the
        // line above (the multiplier, the finished combo, the combo count).
        const tags = [
            r.crit ? NEWS_EVENTS.critTag(r.double ? 20 : 10) : r.double ? NEWS_EVENTS.doubleTag : '',
            r.burst > 0 ? NEWS_EVENTS.burst : '',
            // A lucky tap's line is long enough without the combo count.
            !lucky && r.combo >= COMBO_SHOWN_FROM ? NEWS_EVENTS.combo(r.combo) : '',
        ].filter(x => x);
        const kind: FloatKind = big ? 'crit' : lucky || r.double ? 'double' : 'plain';
        const K = ANIM.crumbs;
        if (big) this.spawnCrumbs(at, K.critCount);
        else if (!auto) this.spawnCrumbs(at, K.count[0] + Math.floor(Math.random() * (K.count[1] - K.count[0] + 1)));
        else if (++this.autoTaps % K.autoEvery === 0) this.spawnCrumbs(at, 1);
        this.spawnFloat(at, `+${formatNumber(r.gain)}`, kind, tags.join('  '));
        if (auto) this.fx.on('tap');
        else if (lucky) {
            this.fx.on('crit');
            this.flashSparks();
        } else if (r.double) {
            this.fx.on('double');
            this.flashSparks();
        } else this.fx.on('handTap');
        if (r.calledGolden) this.toast(NEWS_EVENTS.goldenCalled, 'now');
        this.squash(big ? 'crit' : auto ? 'auto' : 'tap');
    }

    // The pizza gives under the tap and springs back; a lucky tap squashes it
    // hard and shakes it.
    private squash(kind: 'tap' | 'auto' | 'crit'): void {
        const n = this.shaobing;
        const rest = this.shaobingRest;
        Tween.stopAllByTarget(n);
        n.setScale(ONE);
        n.setPosition(rest);
        if (kind === 'auto') {
            const Q = ANIM.autoSquash;
            tween(n).to(Q.downSec, { scale: new Vec3(Q.x, Q.y, 1) }).to(Q.upSec, { scale: ONE }, { easing: Q.upEasing as TweenEasing }).start();
            return;
        }
        if (kind === 'tap') {
            const Q = ANIM.tapSquash;
            tween(n).to(Q.downSec, { scale: new Vec3(Q.x, Q.y, 1) }, { easing: Q.downEasing as TweenEasing }).to(Q.upSec, { scale: ONE }, { easing: Q.upEasing as TweenEasing }).start();
            return;
        }
        const Q = ANIM.critFx.squash;
        const K = ANIM.critFx.shake;
        tween(n).to(Q.downSec, { scale: new Vec3(Q.x, Q.y, 1) }, { easing: 'quadOut' }).to(Q.upSec, { scale: ONE }, { easing: Q.upEasing as TweenEasing }).start();
        // Side to side, less each time, then back where it belongs.
        const shake = tween(n);
        for (let i = 0; i < K.steps; i++) {
            const amp = K.amp * (1 - i / K.steps);
            shake.to(K.stepSec, { position: new Vec3(rest.x + (i % 2 ? -amp : amp), rest.y + (Math.random() - 0.5) * amp, rest.z) });
        }
        shake.to(K.stepSec, { position: rest.clone() }).start();
    }

    // A lucky tap's burst at the finger: a ring of light growing and fading,
    // and coins thrown out all round that drop as they fade.
    private critFx(at: Vec3): void {
        const C = ANIM.critFx;
        const ring = makeNode('CritRing', this.floatLayer, { x: 0, y: 0, w: C.ring.size, h: C.ring.size });
        ring.setPosition(at);
        addSprite(ring, 'fx/golden_halo');
        ring.setScale(C.ring.fromScale, C.ring.fromScale, 1);
        const ringOp = ring.addComponent(UIOpacity);
        ringOp.opacity = C.ring.opacity;
        tween(ring).to(C.ring.sec, { scale: new Vec3(C.ring.toScale, C.ring.toScale, 1) }, { easing: C.ring.easing as TweenEasing }).call(() => ring.destroy()).start();
        tween(ringOp).to(C.ring.sec, { opacity: 0 }, { easing: 'quadIn' }).start();

        const K = C.coins;
        for (let i = 0; i < K.count; i++) {
            const coin = makeNode('CritCoin', this.floatLayer, { x: 0, y: 0, w: K.size, h: K.size });
            coin.setPosition(at);
            addSprite(coin, 'ui/icon_coin');
            const op = coin.addComponent(UIOpacity);
            const rad = ((i + Math.random() * 0.7) / K.count) * Math.PI * 2;
            const dist = K.dist[0] + Math.random() * (K.dist[1] - K.dist[0]);
            const dx = Math.cos(rad) * dist;
            const dy = Math.sin(rad) * dist;
            const spin = (Math.random() < 0.5 ? -1 : 1) * K.spinDeg;
            const p = { t: 0 };
            tween(p).to(K.sec, { t: 1 }, {
                onUpdate: () => {
                    if (!coin.isValid) return;
                    const e = 1 - (1 - p.t) * (1 - p.t);
                    coin.setPosition(at.x + dx * e, at.y + dy * e - K.fall * p.t * p.t, 0);
                    coin.angle = spin * p.t;
                },
            }).call(() => coin.destroy()).start();
            tween(op).delay(K.sec * K.fadeFrom).to(K.sec * (1 - K.fadeFrom), { opacity: 0 }).start();
        }
    }

    // Crumbs thrown up from a tap: out over a fan above the finger, spinning,
    // dropping as they fade. Older ones give way past the cap.
    private spawnCrumbs(at: Vec3, count: number): void {
        const K = ANIM.crumbs;
        for (let i = 0; i < count; i++) {
            while (this.crumbs.length >= K.max) this.crumbs.shift()!.destroy();
            const path = K.sprites[Math.floor(Math.random() * K.sprites.length)];
            const box = fitRect(path, { x: 0, y: 0, w: K.size, h: K.size });
            const bit = makeNode('Crumb', this.floatLayer, { x: 0, y: 0, w: box.w, h: box.h });
            bit.setPosition(at);
            addSprite(bit, path);
            const op = bit.addComponent(UIOpacity);
            this.crumbs.push(bit);
            const rad = ((Math.random() * 2 - 1) * K.fanDeg * Math.PI) / 180;
            const dist = K.dist[0] + Math.random() * (K.dist[1] - K.dist[0]);
            const dx = Math.sin(rad) * dist;
            const dy = Math.cos(rad) * dist;
            const spin = (Math.random() < 0.5 ? -1 : 1) * K.spinDeg * (0.6 + Math.random() * 0.4);
            const p = { t: 0 };
            tween(p).to(K.sec, { t: 1 }, {
                onUpdate: () => {
                    if (!bit.isValid) return;
                    const e = 1 - (1 - p.t) * (1 - p.t);
                    bit.setPosition(at.x + dx * e, at.y + dy * e - K.fall * p.t * p.t, 0);
                    bit.angle = spin * p.t;
                },
            }).start();
            tween(op).delay(K.sec * K.fadeFrom).to(K.sec * (1 - K.fadeFrom), { opacity: 0 }).call(() => {
                const j = this.crumbs.indexOf(bit);
                if (j >= 0) this.crumbs.splice(j, 1);
                if (bit.isValid) bit.destroy();
            }).start();
        }
    }

    // ---- Frenzy ----

    // While a gift drone's frenzy lasts (approved K5B): a gold ring breathes
    // round the pizza, heat rises from it, the screen's edges glow, and the
    // rate pill turns orange with the multiplier and the time left.
    private refreshFrenzy(now: number, dt: number): void {
        const F = ANIM.frenzy;
        const buff = this.game.state.buffs.find(b => b.kind === 'frenzy' && b.endsAt > now);
        const on = !!buff;
        if (on !== this.frenzyOn) {
            this.frenzyOn = on;
            this.rateLabel.color = hex(on ? TEXT_STYLE.rateFrenzy : TEXT_STYLE.rate.color);
            punch(this.rateLabel.node);
            const parts: [Node, number, number, number][] = [
                [this.frenzyRing, F.ring.dim, F.ring.breatheSec, F.ring.scale],
                [this.frenzyEdge, F.edge.dim, F.edge.breatheSec, 1],
            ];
            for (const [n, dim, sec, scale] of parts) {
                const op = n.getComponent(UIOpacity)!;
                Tween.stopAllByTarget(op);
                Tween.stopAllByTarget(n);
                n.setScale(ONE);
                if (on) {
                    n.active = true;
                    // Fades in, then breathes between dim and full.
                    tween(op).to(F.inSec, { opacity: 255 }).call(() => {
                        tween(op).to(sec, { opacity: dim }, { easing: 'sineInOut' }).to(sec, { opacity: 255 }, { easing: 'sineInOut' }).union().repeatForever().start();
                    }).start();
                    if (scale !== 1) tween(n).to(sec, { scale: new Vec3(scale, scale, 1) }, { easing: 'sineInOut' }).to(sec, { scale: ONE }, { easing: 'sineInOut' }).union().repeatForever().start();
                } else tween(op).to(F.outSec, { opacity: 0 }).call(() => (n.active = false)).start();
            }
        }
        if (!buff) {
            this.frenzyShown = '';
            return;
        }
        const text = `×${buff.mult} ${formatClock(Math.ceil((buff.endsAt - now) / 1000))}`;
        if (text !== this.frenzyShown) {
            this.frenzyShown = text;
            this.rateLabel.string = text;
        }
        this.wispTimer -= dt;
        if (this.wispTimer > 0 || this.frenzyWisps.children.length >= F.wisp.max) return;
        this.wispTimer = F.wisp.everySec;
        // From somewhere along the pizza's rim, rising and thinning out.
        const W = F.wisp;
        const pizza = this.up(MAIN_LAYOUT.shaobing);
        const a = Math.random() * Math.PI;
        const x = pizza.x + pizza.w / 2 + Math.cos(a) * pizza.w * 0.46;
        const y = pizza.y + pizza.h / 2 - Math.sin(a) * pizza.h * 0.42;
        const wisp = makeNode('Wisp', this.frenzyWisps, { x: x - W.w / 2, y: y - W.h, w: W.w, h: W.h });
        addSprite(wisp, 'fx/frenzy_wisp');
        const op = wisp.addComponent(UIOpacity);
        op.opacity = 0;
        const rise = W.rise[0] + Math.random() * (W.rise[1] - W.rise[0]);
        tween(wisp).by(W.sec, { position: new Vec3((Math.random() - 0.5) * 2 * W.drift, rise, 0) }, { easing: 'quadOut' }).call(() => wisp.destroy()).start();
        tween(op).to(W.sec * 0.25, { opacity: 255 }).to(W.sec * 0.75, { opacity: 0 }).start();
    }

    // ---- 火力全开 ----

    // 火力全开 (L3): a glow while it is ready, the base, the cooldown track
    // with the gold ring filling clockwise from twelve o'clock (refilling
    // while it cools down, draining while it runs), the flame, the name plate.
    private buildBlaze(): void {
        const L = MAIN_LAYOUT;
        const group = makeNode('Blaze', this.root, { x: 0, y: 0, w: 720, h: this.m.visibleHeight });
        this.blazeGroup = group;
        const part = (name: string, rect: (typeof L)['blazeButton'], path: string) => {
            const n = makeNode(name, group, this.up(rect));
            return { node: n, sprite: addSprite(n, path) };
        };
        this.blazeGlow = part('BlazeGlow', L.blazeGlow, 'ui/blaze_glow').node;
        this.blazeGlow.addComponent(UIOpacity);
        this.blazeButton = part('BlazeButton', L.blazeButton, STALL_ART.blazeBase).node;
        part('BlazeTrack', L.blazeRing, STALL_ART.blazeTrack);
        const ring = part('BlazeRing', L.blazeRing, STALL_ART.blazeRing).sprite;
        ring.type = Sprite.Type.FILLED;
        ring.fillType = Sprite.FillType.RADIAL;
        ring.fillCenter = new Vec2(0.5, 0.5);
        ring.fillStart = 0.25;
        ring.fillRange = -1;
        this.blazeRing = ring;
        part('BlazeFlame', L.blazeFlame, 'ui/blaze_flame');
        part('BlazePlate', L.blazePlate, STALL_ART.nameplate);
        this.blazeLabel = addLabel(makeNode('BlazeLabel', group, this.up(L.blazeLabel)), '', TEXT_STYLE.blazeName);
        onTap(this.blazeButton, () => this.onBlazeTap());
        this.buildSkillBar();
    }

    // The upgrade-card tile right of the pizza (config/tech): hidden until
    // a card is on offer; a tap opens every family on offer. It is not part
    // of the 火力全开 group, which hides until that is learned.
    private buildSkillBar(): void {
        const B = SKILL_BAR;
        const node = makeNode('Skill', this.root, this.up(skillSlot(B.slot)));
        addSprite(node, B.tile);
        const icon = makeNode('Icon', node, B.icon);
        addSprite(makeNode('Coin', node, B.coin), STALL_ART.coin);
        const price = addLabel(makeNode('Price', node, B.price), '', B.priceStyle, 'left');
        const dot = makeNode('Dot', node, B.dot);
        addSprite(dot, STALL_ART.dot);
        addSprite(makeNode('Plate', node, B.plate), B.plateSprite);
        addLabel(makeNode('Name', node, B.plateText), TECH_TEXT.tile, TEXT_STYLE.blazeName);
        this.skill = { node, icon, price, dot, shown: '' };
        node.active = false;
        node.on(Node.EventType.TOUCH_START, () => press(node));
        node.on(Node.EventType.TOUCH_CANCEL, () => release(node));
        node.on(Node.EventType.TOUCH_END, () => {
            release(node);
            this.fx.on('button');
            void this.popupsLoad.then(ok => {
                if (ok) this.tech.open(null);
            });
        });
    }

    // Families of upgrade cards with something on offer. Working out what
    // each card would add is not free, so it is redone a few times a second.
    private families(now: number): TechFamily[] {
        if (now - this.techAt >= TECH_REFRESH_MS || now < this.techAt) {
            const d = new Date(now);
            this.techList = techFamilies(this.game.state, { now, hour: d.getHours() + d.getMinutes() / 60 });
            this.techAt = now;
        }
        return this.techList;
    }

    // Draws a card's or a family's picture inside `slot`, keeping its shape.
    private addCardIcon(parent: Node, slot: Rect, icon: string): void {
        const sprite = CARD_ICON[icon] ?? iconOf(icon as Target);
        addSprite(makeNode('Icon', parent, fitRect(sprite, slot)), sprite);
    }

    // The tile shows the family the window lists first (one the coins
    // cover, else the cheapest) with its price; the dot says some card is
    // affordable.
    private refreshSkillBar(now: number): void {
        const B = SKILL_BAR;
        const tile = this.skill;
        const family = this.families(now)[0] ?? null;
        const shown = family ? family.id : '';
        if (shown !== tile.shown) {
            const was = tile.shown;
            tile.shown = shown;
            tile.node.active = shown !== '';
            tile.icon.destroyAllChildren();
            if (family) {
                const t = tile.icon.getComponent(UITransform)!;
                this.addCardIcon(tile.icon, { x: 0, y: 0, w: t.width, h: t.height }, family.icon);
            }
            if (shown !== '' && was === '') appear(tile.node);
        }
        if (!family) return;
        const text = formatNumber(family.cost);
        if (tile.price.string !== text) tile.price.string = text;
        tile.price.color = hex(family.affordable ? B.priceStyle.color : B.priceDim);
        if (tile.dot.active !== family.affordable) {
            tile.dot.active = family.affordable;
            if (family.affordable) punch(tile.node, ANIM.punchSoft);
        }
    }

    private refreshBlaze(now: number): void {
        const st = this.game.blazeStatus(now);
        const ready = st.level > 0 && st.runningSec === 0 && st.cooldownSec === 0;
        // Running: the longest run seen stands for the full ring (a trial
        // runs longer than a cast).
        this.blazeRunMax = st.runningSec > 0 ? Math.max(this.blazeRunMax, st.runningSec) : 0;
        const fill = st.runningSec > 0 ? st.runningSec / this.blazeRunMax
            : st.level > 0 ? 1 - st.cooldownSec / BLAZE.cooldownSec : 0;
        this.blazeRing.fillRange = -Math.max(0, Math.min(1, fill));
        const label = st.runningSec > 0 ? BLAZE_TEXT.running(Math.ceil(st.runningSec))
            : st.level > 0 && st.cooldownSec > 0 ? formatHms(st.cooldownSec) : BLAZE_TEXT.name;
        const key = `${st.visible}|${ready}|${st.runningSec > 0}|${label}`;
        if (key === this.blazeShown) return;
        this.blazeShown = key;
        this.blazeGroup.active = st.visible;
        this.blazeLabel.string = label;
        // The glow breathes while it is ready to cast.
        const glow = this.blazeGlow.getComponent(UIOpacity)!;
        Tween.stopAllByTarget(glow);
        this.blazeGlow.active = ready;
        if (ready) {
            glow.opacity = 255;
            tween(glow).to(0.9, { opacity: 110 }, { easing: 'sineInOut' }).to(0.9, { opacity: 255 }, { easing: 'sineInOut' }).union().repeatForever().start();
        }
    }

    private onBlazeTap(): void {
        const now = Platform.now();
        const st = this.game.blazeStatus(now);
        if (st.runningSec > 0) return;
        if (this.game.castBlaze(now)) {
            this.toast(BLAZE_TEXT.started, 'now');
            this.fx.on('rush');
            this.save();
            return;
        }
        this.showBlazeDialog(st);
    }

    // Full blast not castable: why, and the video trial when one is free.
    private showBlazeDialog(st: BlazeStatus): void {
        const T = BLAZE_TEXT;
        const lines = [st.level > 0 ? T.cooling(formatHms(st.cooldownSec)) : T.learn];
        const canTrial = this.adReady() && st.trialCooldownSec === 0;
        if (canTrial) this.adOffered('blaze_trial');
        if (this.adReady()) {
            lines.push(canTrial ? T.trialOffer(BLAZE.trialSec) : T.trialWait(formatHms(st.trialCooldownSec)));
        }
        if (this.popupsReady) {
            // Approved R7; with no video to offer, the panel ends under the words.
            const page = canTrial ? V4_PAGES.blaze : V4_PAGES.blaze.map(e => (e.id === KIT_PAGES.blaze.panel ? { ...e, rect: { ...e.rect, h: BLAZE_NO_TRIAL.panelBottom - e.rect.y } } : e));
            this.dialogs.show({
                elements: scalePage(kitFramePage(page, { ...KIT_PAGES.blaze, restyle: KIT_RESTYLE.blaze }), PAGE_SCALE.blaze, 360, KIT_PAGES.blaze.panel),
                texts: { title: T.title, body: lines.join('\n'), watchText: T.watch },
                hide: canTrial ? [] : ['watch', 'adIcon', 'watchText'],
                taps: { dismiss: () => undefined, ...(canTrial ? { watch: () => this.watchBlazeTrial() } : {}) },
            });
            return;
        }
        const buttons = [{ text: T.ok, primary: !canTrial }];
        if (canTrial) buttons.push({ text: T.watch, primary: true, onTap: () => this.watchBlazeTrial() } as typeof buttons[0]);
        this.dialogs.show({ title: T.title, body: lines.join('\n\n'), bodyHeight: DIALOG_FRAME.bodyHeights.blaze, buttons });
    }

    private watchBlazeTrial(): void {
        this.playAd('blaze_trial').then(ok => {
            if (!ok) {
                this.toast(BLAZE_TEXT.adFailed, 'now');
                return;
            }
            if (this.game.startBlazeTrial(Platform.now())) {
                this.adGranted('blaze_trial', 'blaze');
                this.toast(BLAZE_TEXT.trialStarted(BLAZE.trialSec), 'now');
                this.fx.on('rush');
                this.save();
            }
        });
    }

    // The upgrade list's page, from the switch on its header strip.
    private selectTab(i: number): void {
        if (i === this.tab) return;
        this.fx.on('button');
        punch(this.segLabels[i].node.parent!, ANIM.tabPunch);
        this.tab = i;
        this.listOffset = 0;
        this.rowsKey = '';
        this.rowsAt = 0;
        this.fadeRows = true;
    }

    // Where the bottom menu's pages sit: from under the news bar to the menu.
    private pageArea(): Rect {
        const news = this.at(NEWS_LAYOUT.bar);
        const top = news.y + news.h + NEWS_LAYOUT.pageGap;
        return { x: 0, y: top, w: 720, h: this.at(MAIN_LAYOUT.tabbar).y - NEWS_LAYOUT.pageGapBottom - top };
    }

    // The pages the bottom menu opens, between the news bar and the menu.
    private pages(): { id: MenuId; panel: { readonly isOpen: boolean; close(): void } }[] {
        return [
            { id: 'lab', panel: this.lab },
            { id: 'pantry', panel: this.pantry },
            { id: 'world', panel: this.world },
            { id: 'legacy', panel: this.heritage },
        ];
    }

    private openPage(): MenuId {
        return this.pages().find(p => p.panel.isOpen)?.id ?? 'stall';
    }

    // A bottom menu button: back to the stall, or a system's page (one at a
    // time); a locked system says how it opens instead.
    private selectMenu(id: MenuId): void {
        this.fx.on('button');
        const button = this.menu.find(b => b.id === id);
        if (button) {
            punch(button.node, ANIM.tabPunch);
            punch(button.icon.node.parent!, ANIM.tabPunch);
        }
        const entry = this.entries.find(e => e.id === id);
        if (entry && !entry.unlocked()) {
            this.toast(entry.lockedHint(), 'now');
            return;
        }
        for (const p of this.pages()) if (p.id !== id && p.panel.isOpen) p.panel.close();
        if (id === 'stall' || this.openPage() === id) return;
        Platform.track(EVENT.panelOpen, { panel: id });
        if (id === 'legacy') {
            // The page's art comes with the popups bundle.
            void this.popupsLoad.then(() => {
                if (!this.heritage.isOpen) this.heritage.open();
            });
            this.introduce('legacy');
            return;
        }
        entry?.open();
        this.introduce(id);
    }

    // The first look at a system's page: what it is for, once, over the
    // page (docs/design/unlock-pacing.md); the unlock queue may move on.
    private introduce(id: FeatureId): void {
        if (!this.game.seeFeature(id)) return;
        Platform.track(EVENT.panelOpen, { panel: `intro_${id}` });
        this.save();
        // Its news line goes now; the next system's guide comes back on the
        // stall (refreshGuide waits while a page is open).
        if (this.guideText === FEATURE_NEWS[id]) {
            this.guideText = null;
            this.guideKey = '';
            this.hidePill();
        }
        this.showIntro(id);
    }

    private showIntro(id: FeatureId): void {
        const T = FEATURE_INTRO[id];
        void this.popupsLoad.then(() => this.dialogs.show({
            title: T.title,
            body: T.body,
            bodyHeight: DIALOG_FRAME.bodyHeights.intro,
            buttons: [{ text: FEATURE_INTRO_OK, primary: true }],
        }));
    }

    // A newly opened system the player has not looked at: its button, for
    // the guide hand, and the news line (config/featureQueue FEATURE_NEWS).
    private featureGuide(): { key: string; text: string; node: Node | null } | null {
        const id = featureToShow(this.game.state);
        if (!id) return null;
        const node = id === 'pass' || id === 'festival'
            ? this.round.find(r => r.id === id)?.node
            : this.menu.find(b => b.id === (id === 'dynasty' ? 'legacy' : id))?.node;
        return { key: `feature:${id}`, text: FEATURE_NEWS[id], node: node?.active ? node : null };
    }

    // The next buying step; the rows show its prices at once.
    private nextBuyMode(): void {
        this.fx.on('button');
        this.buyMode = BUY_MODES[(BUY_MODES.indexOf(this.buyMode) + 1) % BUY_MODES.length];
        this.buyModeLabel.string = BUY_MODE_TEXT[this.buyMode];
        punch(this.buyModeLabel.node.parent!, ANIM.tabPunch);
        Platform.save(BUY_MODE_KEY, this.buyMode);
        this.refreshRows();
    }

    // A row's button: the levels of the buying step, all of them or none
    // (×10 and up to the next breakthrough), or as many as the coins cover.
    private buyStep(target: Target): number {
        const s = this.game.state;
        const qty = buyQty(s, target, this.buyMode);
        if (qty < 1) return 0;
        if (this.buyMode === 'ten' || this.buyMode === 'next') return levelCost(s, target, qty) <= s.run.coins ? this.upgrade(target, qty) : 0;
        return this.upgrade(target, qty);
    }

    // Buys up to `qty` levels (fewer if coins run out) and celebrates any
    // breakthrough crossed. Returns how many levels were bought.
    private upgrade(target: Target, qty: number): number {
        const n = affordableLevels(this.game.state, target, qty);
        if (n === 0) return 0;
        const before = currentLevel(this.game.state, target);
        const coins = this.game.state.run.coins;
        this.game.buyLevels(target, n);
        this.rowsAt = 0;
        this.fx.on('buy');
        this.showBought(target, coins - this.game.state.run.coins);
        this.scene.sync(this.game.state, true);
        this.applyStage();
        if (target === 'oven' && before === 0) this.toast(NEWS_EVENTS.firstOven, 'now');
        if (isSkillId(target)) return n;
        if (breakthroughsCrossed(before, before + n) > 0) {
            // Look the name up directly: the goal card can level an item from
            // a tab that is not showing.
            const name = target === 'tap' ? TAP.name : itemDef(target).name;
            const mult = nextBreakthrough(before).mult;
            const what = target === 'tap' ? t('点击产量', 'tap output') : t('产量', 'output');
            this.toast(t(`${name}突破到Lv.${before + n}！${what}×${mult}`, `${name} broke through at Lv.${before + n}! ${what} ×${mult}`), 'now');
            this.flashSparks();
            this.showBreakthrough(target);
            this.fx.on('breakthrough');
        }
        return n;
    }

    private onUpgradePress(target: Target): void {
        this.repeatTarget = target;
        this.repeatAt = Platform.now() + REPEAT_AFTER_MS;
    }

    private onUpgradeRelease(target: Target, cancelled: boolean): void {
        const wasRepeating = this.repeatTarget === target && Platform.now() >= this.repeatAt;
        this.repeatTarget = null;
        // A plain tap buys one level; a hold already bought while held.
        if (!cancelled && !wasRepeating && !this.dragged) this.buyStep(target);
    }

    // Coins burst out at `from` (world space; null: the screen centre) and fly
    // into the coin counter, which punches as the last one lands.
    private flyCoins(from: Vec3 | null): void {
        const F = ANIM.coinFly;
        const layer = this.floatLayer.getComponent(UITransform)!;
        const icon = this.root.getChildByName('IconCoin');
        if (!icon) return;
        const start = from ? layer.convertToNodeSpaceAR(from) : new Vec3(0, 0, 0);
        const end = layer.convertToNodeSpaceAR(icon.worldPosition);
        for (let i = 0; i < F.count; i++) {
            const coin = makeNode('FlyCoin', this.floatLayer, { x: 0, y: 0, w: F.size, h: F.size });
            addSprite(coin, 'ui/icon_coin');
            coin.setPosition(start);
            const a = Math.random() * Math.PI * 2;
            const r = F.spread * (0.5 + Math.random() * 0.5);
            const burst = new Vec3(start.x + Math.cos(a) * r, start.y + Math.sin(a) * r, 0);
            const last = i === F.count - 1;
            tween(coin)
                .to(F.burstSec, { position: burst }, { easing: 'quadOut' })
                .delay(i * F.stagger)
                .to(F.flySec, { position: end }, { easing: 'quadIn' })
                .call(() => {
                    coin.destroy();
                    if (last) punch(this.coinLabel.node);
                })
                .start();
        }
    }

    // The bought row's level grows and settles; the price floats up from its
    // button (not on every step of a held button).
    private showBought(target: Target, spent: number): void {
        const row = this.rows.find(r => r.target === target);
        if (!row) return;
        const held = this.repeatTarget === target;
        punch(row.level.node, held ? ANIM.punchSoft : ANIM.punch);
        const now = Platform.now();
        if (spent <= 0 || now - this.lastSpendAt < ANIM.spend.gapSec * 1000) return;
        const button = row.node.getChildByName('Upgrade');
        if (!button) return;
        const world = button.worldPosition;
        // Only while the button shows inside the list.
        if (!this.listViewport.getComponent(UITransform)!.getBoundingBoxToWorld().contains(new Vec2(world.x, world.y))) return;
        this.lastSpendAt = now;
        const P = ANIM.spend;
        const node = makeNode('Spend', this.floatLayer, { x: 0, y: 0, w: FLOAT_W, h: 60 });
        node.setPosition(this.floatLayer.getComponent(UITransform)!.convertToNodeSpaceAR(world));
        addLabel(node, `-${formatNumber(spent)}`, SPEND_STYLE);
        const op = node.addComponent(UIOpacity);
        tween(node).by(P.riseSec, { position: new Vec3(0, P.rise, 0) }, { easing: P.easing as TweenEasing }).start();
        tween(op).delay(P.riseSec * P.fadeFrom).to(P.riseSec * (1 - P.fadeFrom), { opacity: 0 }).call(() => node.destroy()).start();
    }

    // The list's page a target's row is on.
    private tabOf(target: Target): number {
        const item = target === 'tap' || isSkillId(target) ? null : itemDef(target);
        return item ? PANEL_TABS.indexOf(item.line === 'tool' ? 'tools' : 'staff') : 0;
    }

    // The task block leads to the task's row: back to the stall, the list on
    // its page, the row scrolled into sight and nudged.
    private onGoalTap(): void {
        const task = currentTask(this.game.state);
        if (!task) return;
        this.fx.on('button');
        punch(this.goalCard, ANIM.tabPunch);
        for (const p of this.pages()) if (p.panel.isOpen) p.panel.close();
        // Saving up for the first level: nothing to buy yet, so it says to
        // tap the pizza and nudges it once.
        if (task.earn) {
            this.toast(TUTORIAL_TEXT.tap, 'now');
            punch(this.shaobing, ANIM.tabPunch);
            return;
        }
        const tab = this.tabOf(task.target);
        this.focusTarget = task.target;
        if (tab !== this.tab) {
            this.tab = tab;
            this.listOffset = 0;
            this.rowsKey = '';
            this.rowsAt = 0;
            this.fadeRows = true;
        } else this.showFocus();
    }

    // Brings the row the task block asked for into the list's window.
    private showFocus(): void {
        const i = this.rows.findIndex(r => r.target === this.focusTarget);
        if (this.focusTarget === null || i < 0) return;
        this.focusTarget = null;
        const pitch = MAIN_LAYOUT.rowHeight + MAIN_LAYOUT.rowGap;
        this.scrollListTo(i * pitch - (this.listHeight - pitch) / 2);
        punch(this.rows[i].node, ANIM.punchSoft);
    }

    // The heritage panel covers the list tabs, so its tab shows selected
    // while it is open and the list tab comes back when it closes.
    // The picked look follows whichever page is open, and the list's page.
    // Which bottom menu buttons are up: Lab, Pantry and World once they
    // unlock, Legacy once a restart pays or one is done, the stall's button
    // with them.
    private menuIds(): MenuId[] {
        const s = this.game.state;
        const open = (id: MenuId) => id === 'legacy'
            ? featureOpen(s, 'legacy')
            : this.entries.find(e => e.id === id)?.unlocked() ?? false;
        return menuShown(MENU.map(m => m.id), open, 'stall');
    }

    private refreshMenu(): void {
        const shown = this.openPage();
        const up = this.menuIds();
        const key = `${shown}|${up.join(',')}`;
        if (key !== this.shownMenu) {
            this.shownMenu = key;
            // The open page's button is lit and larger, its icon higher;
            // locked systems' buttons are not shown.
            this.menu.forEach((b, i) => {
                const j = up.indexOf(b.id);
                const visible = j >= 0;
                b.node.active = visible;
                b.icon.node.parent!.active = visible;
                b.label.node.active = visible;
                if (!visible) {
                    b.dot.active = false;
                    return;
                }
                const on = b.id === shown;
                const t = MAIN_LAYOUT.tabs[i];
                const r = this.at(on ? t.buttonOn : t.button);
                setSprite(b.back, on ? MENU_STYLE.on : MENU_STYLE.off);
                styleLabel(b.label, on ? MENU_STYLE.labelOn : MENU_STYLE.label);
                placeNode(b.node, r);
                resizeSprite(b.node, r.w, r.h);
                const slot = this.at(t.icon);
                // The sprite sits on a child of the node that is placed.
                const icon = fitRect(MENU[i].icon, { ...slot, y: slot.y - (on ? MAIN_LAYOUT.menuLift : 0) });
                placeNode(b.icon.node.parent!, icon);

            });
        }
        if (this.shownTab !== this.tab) {
            this.shownTab = this.tab;
            this.segBacks.forEach((b, k) => setSprite(b, k === this.tab ? SEG_LAYOUT.onSprite : SEG_LAYOUT.offSprite));
            this.segLabels.forEach((l, k) => styleLabel(l, k === this.tab ? SEG_LAYOUT.on : SEG_LAYOUT.off));
        }
    }

    private onRestarted(): void {
        this.scene.sync(this.game.state, false);
        this.applyStage();
        this.listOffset = 0;
        this.rowsKey = '';
        this.rowsAt = 0;
    }

    private onGoldenTap(): void {
        const out = this.game.clickGolden(Platform.now());
        this.burstBox();
        this.hideGolden();
        if (!out) return;
        this.fx.on('goldenClick');
        if (out.kind === 'adBox') this.showAdBox(out.reward);
        else {
            this.toast(this.goldenText(out), 'now');
            this.flyCoins(this.golden.worldPosition);
        }
    }

    private goldenText(out: Exclude<GoldenOutcome, { kind: 'adBox' }>): string {
        if (out.kind === 'frenzy') return NEWS_EVENTS.frenzy(out.mult);
        if (out.kind === 'livestream') return NEWS_EVENTS.livestream(out.mult);
        return NEWS_EVENTS.bulkOrder(formatNumber(out.coins));
    }

    // The opened box bursting where the drone was.
    private burstBox(): void {
        const D = DRONE_FX.open;
        const at = this.golden.position;
        const n = makeNode('BoxOpen', this.root, { x: 0, y: 0, w: D.w * DRONE_FX.scale, h: D.h * DRONE_FX.scale });
        addSprite(n, 'fx/box_open');
        n.setPosition(at.x, at.y);
        n.setScale(0.4, 0.4, 1);
        const fade = n.addComponent(UIOpacity);
        tween(n).to(D.sec * 0.4, { scale: ONE }).start();
        tween(fade).delay(D.sec * 0.5).to(D.sec * 0.5, { opacity: 0 }).call(() => n.destroy()).start();
    }

    // Counts toward the daily ad cap; `then` hears whether it was watched.
    private watchAd(placement: AdPlacement, then: (ok: boolean) => void): void {
        if (this.game.adsLeft(Platform.now()) <= 0) {
            Platform.track(EVENT.adClick, { placement });
            Platform.track(EVENT.adCapped, { placement });
            this.toast(DRONE_TEXT.noAds, 'now');
            then(false);
            return;
        }
        this.playAd(placement).then(ok => {
            if (ok) this.game.recordAd(Platform.now());
            then(ok);
            this.save();
        });
    }

    // Plays one rewarded video and reports it. No-ads VIP (monetization.md
    // 3) gets the reward at once, with no video.
    private playAd(placement: AdPlacement): Promise<boolean> {
        Platform.track(EVENT.adClick, { placement });
        if (this.game.state.perm.vip) {
            return Promise.resolve(true);
        }
        return Platform.showRewardedAd(placement).then(result => {
            Platform.track(AD_RESULT_EVENT[result], { placement });
            return result === 'earned';
        });
    }

    // The reward for a video has actually been credited (reported apart
    // from the video's end: a full boost or an expired box can still say no).
    private adGranted(placement: AdPlacement, reward: string): void {
        Platform.track(EVENT.rewardGranted, { placement, reward, vip: this.game.state.perm.vip ? '1' : '0' });
    }

    // A rewarded offer can be shown: a video is ready, or the player is VIP.
    private adReady(): boolean {
        if (this.debugNoAds) return false;
        return this.game.state.perm.vip || Platform.rewardedAdAvailable();
    }

    // A rewarded video's button is on screen.
    private adOffered(placement: AdPlacement): void {
        Platform.track(EVENT.adOffer, { placement });
    }

    // An ad box's offer (approved A1).
    private showAdBox(reward: AdReward): void {
        const T = DRONE_TEXT;
        const claim = (watched: boolean) => {
            const out = this.game.claimAdBox(Platform.now(), watched);
            if (!out) return;
            if (watched && out.kind !== 'consolation') this.adGranted('ad_box', out.kind);
            this.fx.on('buy');
            if (out.kind === 'coins' || out.kind === 'consolation') this.flyCoins(null);
            if (out.kind === 'coins') this.toast(T.got.coins(formatNumber(out.coins)), 'now');
            else if (out.kind === 'rush') this.toast(T.got.rush, 'now');
            else if (out.kind === 'blazeReady') this.toast(T.got.blazeReady, 'now');
            else if (out.kind === 'gems') this.toast(T.got.gems(out.amount), 'now');
            else this.toast(T.got.consolation(formatNumber(out.coins)), 'now');
        };
        const watch = () => this.watchAd('ad_box', ok => claim(ok));
        const ad = this.adReady();
        // The box's prize is for watching a video. With no video to show
        // (none loaded, none left today, or a browser) it offered a prize
        // that could not be had, over a lone "No thanks" (producer
        // 2026-11-29): the box just pays its consolation instead.
        if (!ad) {
            claim(false);
            return;
        }
        this.adOffered('ad_box');
        if (!this.popupsReady) {
            const buttons = [{ text: T.decline, primary: false, onTap: () => claim(false) }, { text: T.watch, primary: true, onTap: watch }];
            this.dialogs.show({ title: T.title, body: `${T.reward[reward]}\n${T.consolation}`, bodyHeight: DIALOG_FRAME.bodyHeights.offline, buttons });
            return;
        }
        // Approved A1.
        this.dialogs.show({
            elements: scalePage(kitFramePage(V3_PAGES.giftbox.map(e => (e.id === KIT_PAGES.giftbox.panel ? { ...e, rect: { ...e.rect, h: GIFTBOX_FOOT.panelBottom - e.rect.y } } : e)), { ...KIT_PAGES.giftbox, restyle: KIT_RESTYLE.giftbox }), PAGE_SCALE.giftbox, 360, KIT_PAGES.giftbox.panel),
            texts: { title: T.title, reward: T.reward[reward], watchLabel: T.watch, declineLabel: T.decline, fallbackIncome: T.consolation },
            taps: { decline: () => claim(false), watch },
        });
    }

    // Business boost (approved B1): each ad adds time, up to the cap.
    private showBoost(): void {
        const T = BOOST_TEXT;
        const left = this.game.boostLeftSec(Platform.now());
        const add = () => {
            if (this.game.boostLeftSec(Platform.now()) + BOOST.perAdSec > BOOST.maxSec) {
                this.toast(T.full, 'now');
                return;
            }
            this.watchAd('boost', ok => {
                if (!ok || !this.game.addBoost(Platform.now())) return;
                this.adGranted('boost', 'boost');
                this.toast(T.added(formatHms(this.game.boostLeftSec(Platform.now()))), 'now');
            });
        };
        if (this.adReady()) this.adOffered('boost');
        if (!this.popupsReady) {
            const buttons = [{ text: T.close }];
            if (this.adReady()) buttons.push({ text: T.watch, primary: true, onTap: add } as never);
            this.dialogs.show({ title: T.title, body: T.body(formatHms(left), formatHms(BOOST.maxSec)), bodyHeight: DIALOG_FRAME.bodyHeights.offline, buttons });
            return;
        }
        const ad = this.adReady();
        const page = ad ? V3_PAGES.boost : V3_PAGES.boost.map(e => (e.id === KIT_PAGES.boost.panel ? { ...e, rect: { ...e.rect, h: BOOST_NO_AD.panelBottom - e.rect.y } } : e));
        this.dialogs.show({
            elements: scalePage(kitFramePage(page, { ...KIT_PAGES.boost, restyle: KIT_RESTYLE.boost }), PAGE_SCALE.boost, 360, KIT_PAGES.boost.panel),
            texts: { boostTitle: T.title, boostEffect: T.effect, time: `${formatHms(left)} / ${formatHms(BOOST.maxSec)}`, boostWatchLabel: T.watch },
            hide: [...(left > 0 ? [] : ['bar_boost_fill']), ...(ad ? [] : ['boostWatch', 'boostTV', 'boostWatchLabel'])],
            widths: { bar_boost_fill: left / BOOST.maxSec },
            raise: ad ? 0 : BOOST_NO_AD.raise,
            taps: { button_close: () => undefined, boostWatch: add },
        });
    }

    // ---- Side buttons, gems, shop and daily (approved B1, G1, T1) ----

    // Replaces the placeholder settings and boost buttons with B1's column.
    // Asks before gems or medals go (view/confirm). Small gem amounts, and
    // ones the player cannot cover (the caller says so), go straight on.
    private confirmSpend(ask: SpendAsk, then: () => void): void {
        const gems = ask.gems ?? 0;
        const medals = ask.medals ?? 0;
        const coins = ask.coins ?? 0;
        if (medals <= 0 && coins <= 0 && (gems < SPEND_CONFIRM.fromGems || gems > this.game.state.perm.gems)) {
            then();
            return;
        }
        const T = SPEND_CONFIRM_TEXT;
        this.dialogs.show({
            title: T.title,
            body: medals > 0 ? T.medals(formatNumber(medals), ask.what) : coins > 0 ? T.coins(formatNumber(coins), ask.what) : T.gems(formatNumber(gems), ask.what),
            bodyHeight: DIALOG_FRAME.bodyHeights.confirm,
            buttons: [{ text: T.no }, { text: T.yes, primary: true, onTap: () => then() }],
        });
    }

    private gemsOk(gems: number): boolean {
        if (this.game.state.perm.gems >= gems) return true;
        this.toast(SHOP_TEXT.noGems, 'now');
        return false;
    }

    // Shop (approved G1). Every action re-opens the page with the new state.
    private showShop(): void {
        if (!this.popupsReady) return;
        const T = SHOP_TEXT;
        const g = this.game;
        const perm = g.state.perm;
        const again = () => this.showShop();
        const texts: Record<string, string> = {
            title: T.title, balance: formatNumber(perm.gems),
            consumable3Name: T.refill, consumable3Price: String(GEM_SHOP.blazeRefillGems),
            vipTitle: T.vip, vipPrice: perm.vip ? T.owned : PRODUCTS.displayPrice[PRODUCTS.vip.id],
            starterTitle: T.starter, starterPrice: perm.starter ? T.owned : PRODUCTS.displayPrice[PRODUCTS.starter.id],
            restoreLabel: T.restore,
        };
        const tint: Record<string, string> = {};
        const taps: Record<string, () => boolean | void> = {};
        GEM_SHOP.warps.forEach((w, i) => {
            texts[`consumable${i + 1}Name`] = T.warp(w.seconds / 3600);
            texts[`consumable${i + 1}Price`] = formatNumber(w.gems);
            taps[`consumable${i + 1}Buy`] = () => {
                const now = Platform.now();
                if (g.warpsLeft(now) <= 0) this.toast(T.noWarps, 'now');
                else if (this.gemsOk(w.gems)) {
                    this.confirmSpend({ gems: w.gems, what: SPEND_CONFIRM_TEXT.what.warp(w.seconds / 3600) }, () => {
                        const coins = g.buyWarp(Platform.now(), w.id);
                        if (coins > 0) this.toast(T.warped(formatNumber(coins)), 'now');
                        again();
                    });
                    return;
                }
                again();
            };
        });
        taps.consumable3Buy = () => {
            if (this.gemsOk(GEM_SHOP.blazeRefillGems)) {
                this.confirmSpend({ gems: GEM_SHOP.blazeRefillGems, what: SPEND_CONFIRM_TEXT.what.blazeRefill }, () => {
                    if (!g.refillBlaze(Platform.now())) this.toast(T.notNow, 'now');
                    again();
                });
                return;
            }
            again();
        };
        const roman = ['I', 'II', 'III'];
        const locked: string[] = [];
        const ownedGems: string[] = [];
        GEM_SHOP.licences.forEach((l, i) => {
            const id = `license${i + 1}`;
            texts[`${id}Name`] = T.licence(roman[i]);
            texts[`${id}Bonus`] = T.licenceBonus(Math.round((l.mult - 1) * 100));
            const owned = i < perm.licences;
            texts[`${id}Price`] = owned ? T.owned : formatNumber(l.gems);
            if (owned) {
                tint[`${id}Buy`] = DISABLED_TINT;
                // "Owned" takes the whole button; the gem ran into it.
                ownedGems.push(`${id}Gem`);
            }
            // Not yet buyable (the one before it first): the row greys out
            // and the lock badge takes the gem's place.
            if (i > perm.licences) locked.push(id);
            if (i === perm.licences) taps[`${id}Buy`] = () => {
                if (this.gemsOk(l.gems)) {
                    this.confirmSpend({ gems: l.gems, what: SPEND_CONFIRM_TEXT.what.licence(T.licence(roman[i])) }, () => {
                        if (g.buyLicence()) this.toast(T.bought, 'now');
                        again();
                    });
                    return;
                }
                again();
            };
        });
        const buy = (productId: string) => () => {
            Platform.track(EVENT.iapClick, { product: productId });
            Platform.purchase(productId).then(ok => {
                Platform.track(EVENT.iapResult, { product: productId, ok: ok ? 1 : 0 });
                this.toast(ok && g.applyPurchase(productId) ? T.bought : T.failed, 'now');
                this.save();
            });
        };
        if (!perm.vip) taps.vipBuy = buy(PRODUCTS.vip.id);
        else tint.vipBuy = DISABLED_TINT;
        if (!perm.starter) taps.starterBuy = buy(PRODUCTS.starter.id);
        else tint.starterBuy = DISABLED_TINT;
        PRODUCTS.gemPacks.forEach((p, i) => {
            texts[`gemPack${i + 1}Quantity`] = formatNumber(p.gems);
            texts[`gemPack${i + 1}Price`] = PRODUCTS.displayPrice[p.id];
            taps[`gemPack${i + 1}Buy`] = buy(p.id);
        });
        taps.button_restore = () => {
            this.restorePurchases();
            return false;
        };
        // Only the X closes the page (audit P1: a stray tap on the frame shut it).
        taps.close = () => undefined;
        // 首版不带内购：付费区整块不显示，面板收到执照下方，页面自动居中。
        const base = kitFramePage(V3_PAGES.shop, { ...KIT_PAGES.shop, restyle: KIT_RESTYLE.shop });
        const lockBadges = locked.map(id => lockBadge(`${id}Lock`, base.find(e => e.id === `${id}Gem`)!.rect));
        // A locked row's button is the grey kit button, its badge where the gem was.
        const lockedBuy = new Set(locked.map(id => `${id}Buy`));
        const shown = [...base.map(e => (lockedBuy.has(e.id) && e.kind === 'sprite' ? { ...e, sprite: KIT_BUTTON.disabled } : e)), ...lockBadges];
        const elements = IAP.enabled ? shown : shown
            .filter(e => !SHOP_NO_IAP.hidden.some(h => e.id.startsWith(h)))
            .map(e => e.id === SHOP_NO_IAP.panelId ? { ...e, rect: { ...e.rect, h: SHOP_NO_IAP.panelBottom - e.rect.y } } : e);
        const greyIds = locked.flatMap(id => ['Card', 'Icon', 'Divider'].map(part => id + part));
        this.dialogs.show({ elements, texts, tint, taps, grey: greyIds, hide: [...locked.map(id => `${id}Gem`), ...ownedGems] });
    }

    // Daily login and tasks (approved T1).
    // `inPlace`: the page is already open and shows its new state at once
    // (after a claim), without opening again.
    private showDaily(inPlace = false): void {
        if (!this.popupsReady) return;
        const T = DAILY_TEXT;
        const g = this.game;
        const now = Platform.now();
        const d = g.state.daily;
        const canLogin = g.loginAvailable(now);
        const again = () => {
            this.showDaily(true);
            return false;
        };
        const texts: Record<string, string> = { title: T.title, claimLabel: T.claim };
        const hide: string[] = [];
        const widths: Record<string, number> = {};
        const taps: Record<string, () => boolean | void> = {};
        const shift: Record<string, { x: number; y: number }> = {};
        const rect = (id: string) => V3_PAGES.daily.find(e => e.id === id)!.rect;
        for (let i = 1; i <= 7; i++) {
            texts[`day${i}Title`] = T.day(i);
            const slot = i - 1;
            if (!(canLogin && slot === d.loginIndex)) hide.push(`day${i}Today`);
            else taps[`day${i}Today`] = () => {
                const got = g.claimLogin(Platform.now());
                if (got) this.toast(T.got(T.login(got.gems, got.coins > 0 ? formatNumber(got.coins) : '')), 'now');
                return again();
            };
            if (slot >= d.loginIndex) hide.push(`day${i}Check`);
        }
        g.dailyTasks(now).forEach((task, k) => {
            const i = k + 1;
            const target = task.kind === 'earned' ? formatNumber(task.target) : formatNumber(task.target);
            texts[`task${i}Title`] = T.task[task.kind](target);
            texts[`task${i}Progress`] = `${formatNumber(Math.min(task.progress, task.target))}/${target}`;
            texts[`task${i}Reward`] = `+${task.gems}`;
            texts[`claim${i}Label`] = T.claim;
            const share = Math.min(1, task.progress / task.target);
            if (share <= 0) hide.push(`task${i}Fill`);
            widths[`task${i}Fill`] = share;
            const ready = share >= 1 && !task.claimed;
            if (ready) {
                const row = rect(`task${i}Row`);
                const gem = rect(`task${i}Gem`);
                const up = row.y + DAILY_CLAIM.rewardMid - (gem.y + gem.h / 2);
                const down = row.y + DAILY_CLAIM.buttonTop - rect(`claim${i}`).y;
                for (const id of [`task${i}Gem`, `task${i}Reward`]) shift[id] = { x: 0, y: up };
                for (const id of [`claim${i}`, `claim${i}Label`]) shift[id] = { x: 0, y: down };
            }
            if (!ready) hide.push(`claim${i}`, `claim${i}Label`);
            else taps[`claim${i}`] = () => {
                const gems = g.claimTask(Platform.now(), task.kind);
                if (gems > 0) this.toast(T.got(T.gems(gems)), 'now');
                return again();
            };
            if (!task.claimed) hide.push(`done${i}`);
        });
        texts.weeklyProgress = T.weekly(Math.min(d.weekDays, WEEKLY.days), WEEKLY.days);
        const week = Math.min(1, d.weekDays / WEEKLY.days);
        if (week <= 0) hide.push('weeklyFill');
        widths.weeklyFill = week;
        taps.chest_weekly = () => {
            const gems = g.claimWeekly(Platform.now());
            if (gems > 0) this.toast(T.got(T.gems(gems)), 'now');
            return gems > 0 ? again() : false;
        };
        taps.close = () => undefined;
        const page = { elements: kitFramePage(dailyTextPage(V3_PAGES.daily), KIT_PAGES.daily), texts, hide, widths, taps, shift };
        if (inPlace) this.dialogs.replace(page);
        else this.dialogs.show(page);
    }

    // ---- Per frame ----

    update(dt: number): void {
        const now = Platform.now();
        this.frameDt = dt;
        if (this.pressAt !== null && !this.holding && now - this.pressAt >= HOLD_AFTER_MS) this.holding = true;
        if (this.holding) for (const r of this.game.hold(now, dt)) this.showTap(r, true);
        if (this.repeatTarget !== null && now >= this.repeatAt) {
            if (this.dragged || this.buyStep(this.repeatTarget) === 0) this.repeatTarget = null;
            this.repeatAt = now + REPEAT_EVERY_MS;
        }
        this.game.tick(now);
        for (const e of this.game.drainEvents()) this.onEvent(e);
        this.heritage.update();
        this.refreshMenu();
        // Nothing of the guide over a popup or a page (狗腿子 2026-12-01): the
        // hand was drawn above the full panels, which are made before it.
        const covered = this.overlayOpen();
        this.refreshGuide(covered);
        if (covered) {
            if (this.guideHand.active) this.guideHand.active = false;
        } else if (this.guidePoint) this.followGuideHand();

        if (this.toastTimer > 0) this.toastTimer -= dt;
        this.newsTimer += dt;
        if (this.pillLeft > 0) {
            this.pillLeft -= dt;
            if (this.pillLeft <= 0) this.hidePill();
        }
        if (this.toastTimer <= 0 && !this.newsCovered()) {
            const next = this.toastQueue.shift();
            if (next !== undefined) this.showToast(next);
            // The tutorial step stays up while it lasts; news lines now and then.
            else if (this.guideText && !covered) this.showPill(this.guideText, Infinity, false);
            else if (this.guideText && covered && this.noticeLabel.string === this.guideText) this.hidePill();
            else if (this.pillLeft === Infinity) this.hidePill();
            else if (this.pillLeft <= 0 && this.newsTimer >= NEWS_ROTATE_SEC && !this.newsCovered()) {
                // The next news line stays until something else comes.
                this.newsTimer = 0;
                this.newsLine = this.rotatingNews();
                this.showPill(this.newsLine, 0, false);
            }
        }
        this.refresh(now);
        this.refreshBlaze(now);
        this.refreshSkillBar(now);
        this.refreshFrenzy(now, dt);
        this.tech.update();
    }

    // Android back: closes the top full-screen panel. Dialogs keep waiting
    // for their own buttons, since some must be answered (choices, gift box).
    // Created in this order, so a later one draws above an earlier one.
    private panels(): { readonly isOpen: boolean; close(): void }[] {
        return [this.heritage, this.dynasty, this.achievements, this.collection, this.world, this.lab, this.pass, this.festival, this.pantry, this.tech];
    }

    // A popup, a full panel or a page over the stall.
    private overlayOpen(): boolean {
        return this.dialogs.isOpen || this.panels().some(p => p.isOpen);
    }

    back(): void {
        if (this.dialogs.isOpen) {
            this.dialogs.back();
            return;
        }
        const top = this.panels().filter(p => p.isOpen).pop();
        if (!top) return;
        this.fx.on('button');
        top.close();
    }

    showOfflineReport(r: OfflineReport): void {
        // A reload or a quick app switch is not "being away"; nor is coming
        // back to a welcome still open (its extra now covers both spans).
        if (r.seconds < OFFLINE.reportMinSec || r.coins <= 0 || this.welcomeOpen) {
            if (!this.welcomeOpen) this.game.dropOfflineBonus();
            return;
        }
        this.welcomeOpen = true;
        const ev = offlineReturnEvent(r, this.game.rates(Platform.now()).baseCps);
        Platform.track(ev.name, ev.params);
        // Wait for the popup art, which loads at start.
        void this.popupsLoad.then(ready => (ready ? this.showWelcome(r) : this.showOfflineFallback(r)));
    }

    private watchOfflineAd(): void {
        this.watchAd('offline_double', ok => {
            // A video that fails or is skipped still settles the welcome like
            // Collect, and says why there is no double (it used to end silently,
            // leaving the bonus pending; UI audit A#28).
            if (!ok) {
                // Settle first: its "you can afford…" hint would cover this one.
                this.afterOffline();
                if (this.game.adsLeft(Platform.now()) > 0) this.toast(BLAZE_TEXT.adFailed, 'now');
                return;
            }
            this.toast(OFFLINE_TEXT.adBonus(formatNumber(this.game.claimOfflineBonus(ADS.offlineBonusMult))), 'now');
            this.adGranted('offline_double', 'coins');
            this.flyCoins(null);
        });
    }

    // Approved P1.
    private showWelcome(r: OfflineReport): void {
        const T = OFFLINE_TEXT;
        const [away, sold] = T.body(formatDuration(r.seconds), formatNumber(r.coins)).split('\n');
        const ad = this.adReady();
        if (ad) this.adOffered('offline_double');
        // Without an ad the one button moves to the middle.
        const button = KIT_RESTYLE.welcomeAlone.button_welcome_collect.rect!;
        const centre = { x: 360 - (button.x + button.w / 2), y: 0 };
        this.dialogs.show({
            elements: kitFramePage(POPUP_PAGES.welcome, { ...KIT_PAGES.welcome, restyle: ad ? KIT_RESTYLE.welcomeAd : KIT_RESTYLE.welcomeAlone }),
            texts: { title: T.title, offlineDuration: away, offlineSales: sold, collect: T.collect, adCopy: T.watchAd },
            hide: ad ? [] : ['button_welcome_ad', 'icon_ad', 'adCopy'],
            shift: ad ? {} : { button_welcome_collect: centre, collect: centre },
            taps: {
                button_welcome_collect: () => this.afterOffline(),
                button_welcome_ad: () => {
                    this.welcomeOpen = false;
                    this.watchOfflineAd();
                },
            },
        });
        this.toast(r.capped ? `${T.rate(Math.round(r.rate * 100))} ${T.capped(Math.round(r.seconds / 3600))}` : T.rate(Math.round(r.rate * 100)));
    }

    private showOfflineFallback(r: OfflineReport): void {
        const T = OFFLINE_TEXT;
        let body = T.body(formatDuration(r.seconds), colored(formatNumber(r.coins), EFFECT_COLORS.next));
        body += `\n${T.rate(Math.round(r.rate * 100))}`;
        if (r.capped) body += `\n${T.capped(Math.round(r.seconds / 3600))}`;
        const collect = { text: T.collect, primary: !this.adReady(), onTap: () => this.afterOffline() };
        const buttons = [collect];
        if (this.adReady()) {
            buttons.push({
                text: T.watchAd, primary: true,
                onTap: () => {
                    this.welcomeOpen = false;
                    this.watchOfflineAd();
                },
            });
        }
        // What was earned, as a reward tile over the words (no empty card).
        const F = DIALOG_FRAME;
        const above = KIT_REWARD.h + KIT_REWARD.gap;
        const tileAt = { x: F.body.x + (F.body.w - KIT_REWARD.w) / 2, y: F.body.y };
        this.dialogs.show({
            title: T.title, body, bodyHeight: above + F.bodyHeights.offline, bodyTop: above, buttons,
            content: (sheet, at) => {
                const box = at({ ...tileAt, w: KIT_REWARD.w, h: KIT_REWARD.h });
                addRewardTile(sheet, 'Reward', box, STALL_ART.coin, formatNumber(r.coins));
            },
        });
    }

    // Back from offline: point at something worth buying now (gameplay.md 11.1).
    private afterOffline(): void {
        this.welcomeOpen = false;
        this.game.dropOfflineBonus();
        this.flyCoins(null);
        const goal = currentGoal(this.game.state);
        if (goal && levelCost(this.game.state, goal.target) <= this.game.state.run.coins) this.toast(OFFLINE_TEXT.canAfford(goal.text), 'now');
    }

    private onEvent(e: GameEvent): void {
        const tracked = trackedEvent(e, this.game.state);
        if (tracked) Platform.track(tracked.name, tracked.params);
        if (e.type === 'rankUp') {
            this.toast(NEWS_EVENTS.rankUp(RANKS[e.rank].name), 'front');
            this.fx.on('rankUp');
            // The title badge and name grow and settle, then the celebration.
            const badge = this.root.getChildByName('BadgeRank');
            if (badge) punch(badge);
            punch(this.rankLabel.node);
            this.flashSparks();
            const name = RANKS[e.rank].name;
            void this.popupsLoad.then(ok => {
                if (ok) this.showRankUp(name);
            });
        }
        else if (e.type === 'newUnit') this.toast(NEWS_EVENTS.newUnit(e.unit, unitMeaning(e.unit)));
        else if (e.type === 'tycoon') {
            this.showTycoon();
            this.toast(DYNASTY_TEXT.unlocked);
        }
        else if (e.type === 'tycoonWaiting') this.toast(WORLD_TEXT.waiting(e.branchesLeft), 'front');
        else if (e.type === 'studyDone') {
            const r = researchDef(e.id);
            if (r) this.toast(LAB_TEXT.done(r.name, r.desc));
            this.fx.on('achievement');
        } else if (e.type === 'passLevel') this.toast(PASS_TEXT.levelUp(e.level));
        else if (e.type === 'newSeason') this.toast(PASS_TEXT.newSeason(seasonDef(e.season).name));
        else if (e.type === 'festivalStarted') {
            this.toast(FESTIVAL_TEXT.started(cityDef(festivalDef(this.game.state.perm.festival.id).city)?.name ?? ''));
        } else if (e.type === 'festivalStage') {
            this.toast(`${FESTIVAL_TEXT.stage(e.stage)} ${e.grants.map(rewardText).join(' ')}`);
            this.fx.on('achievement');
        }
        else if (e.type === 'branchOpened') {
            this.toast(WORLD_TEXT.opened(cityDef(e.city)?.name ?? ''));
            this.fx.on('rankUp');
        }
        else if (e.type === 'collected') {
            const k = kindById(e.kind);
            this.toast(COLLECTION_TEXT.unlocked(k.name, k.intro));
            this.fx.on('achievement');
        }
        else if (e.type === 'goldenSpawn') {
            this.spawnGolden(e.box, e.until);
            this.fx.on('goldenSpawn');
        }
        else if (e.type === 'goldenMissed') this.hideGolden();
        else if (e.type === 'achievement') {
            const a = ACHIEVEMENTS.find(x => x.id === e.id);
            if (a) this.toast(ACHIEVEMENT_TEXT.unlocked(a.name, a.desc));
            this.fx.on('achievement');
        } else if (e.type === 'choice') this.showChoice(e.choice);
        else if (e.type === 'buffEnded') this.onBuffEnded(e.buff);
        else if (e.type === 'autoTap') this.showTap(e.tap, true);
    }

    // The new-title celebration (approved K6B): the boss in the gold frame
    // with the crown, the ribbon, the title won, confetti; Continue closes it.
    private showRankUp(name: string): void {
        const boss = this.rowIcon('tap');
        const elements = scalePage(kitFramePage(RANK_UP_PAGE, KIT_PAGES.rankUp), PAGE_SCALE.rankUp, 360, KIT_PAGES.rankUp.panel).map(e => (e.id === RANK_UP_BOSS && e.kind === 'sprite' ? { ...e, sprite: boss, rect: fitRect(boss, e.rect) } : e));
        this.dialogs.show({
            elements,
            texts: { title: RANK_UP_TEXT.title, rank: name, continue: RANK_UP_TEXT.ok },
            taps: { confirm: () => undefined },
            backTap: 'confirm',
            decorate: nodes => this.celebrateRank(nodes),
        });
    }

    private celebrateRank(nodes: Map<string, Node>): void {
        const R = ANIM.rankUp;
        const get = (id: string) => nodes.get(id)!;
        const popIn = (n: Node, delay: number, sec: number, from: Vec3) => {
            const to = n.scale.clone();
            n.setScale(from);
            tween(n).delay(delay).to(sec, { scale: to }, { easing: 'backOut' }).start();
        };
        const rays = get('rays');
        popIn(rays, 0, R.raysSec, new Vec3(R.raysFrom, R.raysFrom, 1));
        tween(rays).by(R.raysTurnSec, { angle: -360 }).repeatForever().start();
        const centre = get('portrait').position.clone();
        for (const id of ['portrait', RANK_UP_BOSS]) popIn(get(id), R.portraitDelay, R.portraitSec, new Vec3(R.portraitFrom, R.portraitFrom, 1));
        // The crown drops onto the frame.
        const crown = get('crown');
        const crownAt = crown.position.clone();
        const crownOp = opacityOf(crown);
        crownOp.opacity = 0;
        crown.setPosition(crownAt.x, crownAt.y + R.crownDrop, 0);
        tween(crownOp).delay(R.crownDelay).to(0.1, { opacity: 255 }).start();
        tween(crown).delay(R.crownDelay).to(R.crownSec, { position: crownAt }, { easing: 'bounceOut' }).start();
        // The title on the rail unrolls from its middle (the old ribbon is
        // gone with the kit frame; kept optional in case a page still has it).
        const ribbon = nodes.get('ribbon');
        if (ribbon) popIn(ribbon, R.ribbonDelay, R.ribbonSec, new Vec3(R.ribbonFrom, 1, 1));
        popIn(get('title'), R.ribbonDelay, R.ribbonSec, new Vec3(R.ribbonFrom, 1, 1));
        // Confetti bursts from the portrait to where it lies, then sways.
        for (const [id, turn] of Object.entries(RANK_UP_CONFETTI_TURN)) {
            const n = nodes.get(id);
            if (!n) continue;
            const at = n.position.clone();
            const op = opacityOf(n);
            op.opacity = 0;
            n.setPosition(centre);
            n.angle = turn - R.confettiSpinDeg;
            const delay = R.confettiDelay + Math.random() * 0.12;
            tween(op).delay(delay).to(0.08, { opacity: 255 }).start();
            tween(n).delay(delay).to(R.confettiSec, { position: at, angle: turn }, { easing: 'quadOut' })
                .call(() => tween(n).to(R.swaySec, { angle: turn + R.swayDeg }, { easing: 'sineInOut' }).to(R.swaySec, { angle: turn - R.swayDeg }, { easing: 'sineInOut' }).union().repeatForever().start())
                .start();
        }
        // Then the title won and the button.
        for (const [id, delay] of [['rank', R.nameDelay], ['confirm', R.buttonDelay], ['continue', R.buttonDelay]] as const) {
            const n = get(id);
            const op = opacityOf(n);
            op.opacity = 0;
            tween(op).delay(delay).to(R.nameSec, { opacity: 255 }).start();
            popIn(n, delay, R.nameSec, new Vec3(0.7, 0.7, 1));
        }
    }

    private showTycoon(): void {
        // Wait for the popup art, which may still be loading this early.
        void this.popupsLoad.then(() => this.showTycoonDialog());
        this.flashSparks();
        this.fx.on('tycoon');
        // The post-tycoon item joins the list.
        this.rowsKey = '';
        this.rowsAt = 0;
    }

    private showTycoonDialog(): void {
        const T = TYCOON_TEXT;
        const pct = Math.round((TYCOON_REWARD.globalMult - 1) * 100);
        if (this.popupsReady) {
            const [reward, bonus] = T.rewards(pct).split('\n');
            this.dialogs.show({
                elements: POPUP_PAGES.tycoon,
                texts: { title: T.title, narrative: T.body, reward, bonus, continue: T.ok },
                taps: { button_tycoon: () => this.toast(T.next.replace('\n', ''), 'now') },
                decorate: nodes => this.celebrate(nodes),
            });
        } else {
            const body = `${T.body}\n\n${colored(T.rewards(pct), EFFECT_COLORS.next)}\n\n${T.next}`;
            this.dialogs.show({ title: T.title, body, bodyHeight: DIALOG_FRAME.bodyHeights.tycoon, buttons: [{ text: T.ok, primary: true }] });
        }
    }

    private showChoice(choice: ChoiceId): void {
        void this.popupsLoad.then(() => this.showChoiceDialog(choice));
    }

    private showChoiceDialog(choice: ChoiceId): void {
        const T = CHOICE_TEXT[choice];
        const price = formatNumber(this.game.choicePrice(Platform.now(), choice));
        const answer = (a: 'accept' | 'decline') => () => {
            const out = this.game.answerChoice(Platform.now(), a);
            if (!out) return true;
            if (out.kind === 'cannotAfford') {
                this.toast(T.cannotAfford(formatNumber(out.cost)), 'now');
                return false;
            }
            this.toast(this.choiceResult(choice, out), 'now');
            this.save();
            return true;
        };
        if (this.popupsReady) {
            const body = this.choiceBody(choice, colored(price, POPUP_STYLE.price));
            // P2 holds two pictures; the newer events draw theirs in the first.
            const art = `popups/art_${choice}`;
            const elements = scalePage(kitFramePage(POPUP_PAGES.news, { ...KIT_PAGES.choice, restyle: KIT_RESTYLE.choice }), CHOICE_SCALE, 360, KIT_PAGES.choice.panel);
            // The surprise-event badge pinned over the frame's top-right corner.
            const f = elements.find(e => e.id === KIT_PAGES.choice.panel)!.rect;
            const B = EVENT_BADGE;
            elements.push({ kind: 'sprite', id: 'event_badge', sprite: B.sprite, rect: { x: f.x + f.w + B.out.x - B.w, y: f.y - B.out.y, w: B.w, h: B.h } });
            this.dialogs.show({
                elements,
                texts: { title: T.title, intro: '', accept: T.accept(price), decline: T.decline },
                hide: [choice === 'poach' ? 'art_influencer' : 'art_poach', 'fee', 'consequence'],
                taps: { button_news_accept: answer('accept'), button_news_decline: answer('decline') },
                decorate: nodes => {
                    const picture = nodes.get('art_influencer')?.getComponentInChildren(Sprite);
                    if (picture && choice !== 'influencer' && choice !== 'poach' && frame(art)) setSprite(picture, art);
                    const intro = nodes.get('intro');
                    if (intro) addRichText(makeNode('Body', intro, CHOICE_BODY.rect), CHOICE_BODY.style).string = richBold(CHOICE_BODY.style, body);
                },
            });
            return;
        }
        this.dialogs.show({
            title: T.title, body: this.choiceBody(choice, price), bodyHeight: DIALOG_FRAME.bodyHeights.influencer,
            buttons: [{ text: T.decline, onTap: answer('decline') }, { text: T.accept(price), primary: true, onTap: answer('accept') }],
        });
    }

    // The three lines of a choice: what happens, the price, the stakes.
    private choiceBody(choice: ChoiceId, price: string): string {
        const T = CHOICE_TEXT;
        switch (choice) {
            case 'influencer': return T.influencer.body(price, CHOICE.influencer.shootSec);
            case 'poach': return T.poach.body(price, CHOICE.poach.cutSec);
            default: return T[choice].body(price);
        }
    }

    // The news line after an answer.
    private choiceResult(choice: ChoiceId, out: ChoiceOutcome): string {
        const T = CHOICE_TEXT;
        const minutes = (sec: number) => Math.round(sec / 60);
        switch (out.kind) {
            case 'shoot': return T.influencer.shooting(out.seconds);
            case 'kept': return T.poach.kept;
            case 'letGo': return T.poach.letGo(formatNumber(out.refund), out.seconds);
            case 'reviewed': return T.critic.reviewed(out.stars, out.mult, minutes(out.seconds));
            case 'riders': return T.rain.riders(out.mult, minutes(out.seconds));
            case 'rush': return T.gamenight.rush(out.mult, out.seconds);
            case 'stall': return T.streetfest.stall(formatNumber(out.coins));
            default: return choice === 'critic' ? T.critic.declined : choice === 'streetfest' ? T.streetfest.declined : T.influencer.declined;
        }
    }

    private onBuffEnded(b: Buff): void {
        if (b.kind === 'shoot') {
            const I = CHOICE_TEXT.influencer;
            this.toast(b.then ? I.boom(b.then.mult, b.then.seconds) : I.flop, 'now');
            if (b.then) this.fx.on('rush');
        } else if (b.kind === 'staffCut') this.toast(CHOICE_TEXT.poach.cutEnded);
        else if (b.kind === 'blaze') this.toast(BLAZE_TEXT.ended);
    }

    // ---- Stage ----

    // Moves the business into the building its sales have reached. A later
    // stage's art is fetched from its subpackage first; the street stays if
    // that fails.
    private applyStage(): void {
        const stage = sceneStage(this.game.state);
        if (stage === this.stageWanted) return;
        for (const e of stageEvents(this.stageWanted?.id ?? null, stage.id, this.game.state.perm.prestigeCount)) Platform.track(e.name, e.params);
        this.stageWanted = stage;
        const show = () => {
            if (this.stageWanted !== stage) return;
            const picture = stageSprite(stage, stage.background);
            setSprite(this.background, picture);
            this.showSky(picture);
            this.scene.setStage(stage, this.game.state);
        };
        if (!stage.bundle) {
            show();
            return;
        }
        // Everything the stage shows, from each subpackage it draws on.
        const frames = stageFrames(stage);
        // 启动时 Boot 已把存档所在阶段的图预载好：直接同步换上，第一帧就是该阶段，
        // 不会先画路边摊再跳过去（制作人 2026-11-30：全解锁版先显示商铺再跳月球）。
        if (Object.keys(frames).every(b => bundleFramesLoaded(b, frames[b]))) {
            show();
            return;
        }
        void Promise.all(Object.keys(frames).map(b => loadBundleFrames(b, frames[b]))).then(lists => {
            const missing = lists.reduce((all, l) => all.concat(l), [] as string[]);
            if (missing.length === 0) {
                show();
                return;
            }
            console.warn(`MISSING_FRAMES ${missing.join(',')}`);
            // Try again on the next rank-up or restart.
            if (this.stageWanted === stage) this.stageWanted = null;
        });
    }

    private showSky(picture: string): void {
        if (this.sky) this.sky.spriteFrame = cropFrame(picture, BACKGROUND.sky, BACKGROUND.w);
        const h = this.groundH;
        if (this.ground) this.ground.spriteFrame = cropFrame(picture, { x: 0, y: BACKGROUND.h - h, w: BACKGROUND.w, h }, BACKGROUND.w);
    }

    // ---- Collection ----

    // The kinds' art is in a subpackage, fetched the first time it is needed.
    private loadCollection(): Promise<void> {
        this.collectionLoad ??= loadBundleFrames(COLLECTION_BUNDLE, COLLECTION_FRAMES).then(missing => {
            if (missing.length > 0) console.warn(`MISSING_FRAMES ${missing.join(',')}`);
        });
        return this.collectionLoad;
    }

    // A kind's picture, or the plain shaobing while (or if) it cannot load.
    private kindSprite(id: string): string {
        const k = kindById(id);
        return frame(k.sprite) ? k.sprite : SHAOBING_KINDS[0].sprite;
    }

    private showKind(): void {
        const skin = this.game.state.perm.skin;
        setSprite(this.shaobingSprite, this.kindSprite(skin));
        if (!frame(kindById(skin).sprite)) void this.loadCollection().then(() => setSprite(this.shaobingSprite, this.kindSprite(this.game.state.perm.skin)));
    }

    // Approved R6; its art comes with the popups and collection bundles.
    private openCollection(): void {
        void Promise.all([this.popupsLoad, this.loadCollection()]).then(([ready]) => {
            if (ready) this.collection.open();
        });
    }

    // Approved U2; its art comes with the popups bundle.
    private openAchievements(): void {
        void this.popupsLoad.then(ready => {
            if (ready) this.achievements.open();
        });
    }

    // A pizza look sold for gems: asks, spends, puts it on.
    private buyKind(id: string, done: () => void): void {
        const k = kindById(id);
        const price = kindPrice(k);
        if (price === null || !this.gemsOk(price)) return;
        this.confirmSpend({ gems: price, what: COLLECTION_TEXT.buyWhat(k.name) }, () => {
            if (!this.game.buyKind(id)) return;
            this.fx.on('buy');
            this.showKind();
            this.save();
            this.toast(COLLECTION_TEXT.worn(k.name), 'now');
            done();
        });
    }

    private wearKind(id: string): void {
        if (!this.game.wear(id)) return;
        this.showKind();
        this.toast(COLLECTION_TEXT.worn(kindById(id).name), 'now');
    }

    // ---- Settings ----

    // Settings (approved R5): the three switches flip in place, the language
    // restarts the game in the next one, the portrait shows the next boss.
    // The unlock build's debug API (tools/unlock/UnlockDebug.ts, ?debug=1 only;
    // studio baseline 01 5.2): opens a page by id without tapping through.
    // Set by debugOpen('noads'): video buttons hidden, for the 优化稿 no-ad
    // states (28, 30, 50) without changing consent.
    private debugNoAds = false;

    debugOpen(id: string): boolean {
        const menu = MENU.find(m => m.id === id);
        if (menu) {
            this.selectMenu(menu.id);
            return true;
        }
        // The festival panel opens only while one runs; say so instead of
        // returning true over the stall (UI round 6 counted it as opened).
        if (id === 'festival' && this.game.festivalState(Platform.now()) === null) return false;
        const others: Record<string, () => void> = {
            pass: () => this.pass.open(this.popupsLoad),
            festival: () => this.festival.open(this.popupsLoad),
            dynasty: () => this.dynasty.open(this.popupsLoad),
            collection: () => this.openCollection(),
            achievements: () => this.openAchievements(),
            settings: () => this.openSettings(),
            age: () => this.askAge(),
            // Popups for the 优化稿 checks (unlock build, ?debug=1 only).
            tycoon: () => void this.popupsLoad.then(() => this.showTycoonDialog()),
            rankup: () => void this.popupsLoad.then(() => this.showRankUp(RANKS[RANKS.length - 1].name)),
            boost: () => this.showBoost(),
            // The Lv.10 flash on the third visible row (优化稿 47 is hard to catch).
            breakthrough: () => { const r = this.rows[2] ?? this.rows[0]; if (r) this.showBreakthrough(r.target); },
            shop: () => this.showShop(),
            daily: () => this.showDaily(),
            reset: () => this.askReset(),
            legal: () => this.openLegal(),
            basic: () => this.openBasicSettings(),
            // 优化稿 50/59/64: full blast cooling (level 1, 3 min left).
            blaze: () => this.showBlazeDialog({ ...this.game.blazeStatus(Platform.now()), level: Math.max(1, this.game.blazeStatus(Platform.now()).level), runningSec: 0, cooldownSec: 180 }),
            tech: () => this.tech.open(null),
            offline: () => this.showOfflineFallback({ seconds: 7200, coins: 1.5e9, capped: false, rate: 0.5 }),
            spend: () => this.confirmSpend({ gems: 500, what: '24 h of sales' }, () => undefined),
            // The basic dialogs (优化稿 24, 31, 60–64), as when the popup bundle failed to load.
            nopopups: () => { this.popupsReady = false; },
            welcome: () => void this.popupsLoad.then(() => this.showWelcome({ seconds: 7200, coins: 1.5e9, capped: false, rate: 0.5 })),
            noads: () => { this.debugNoAds = !this.debugNoAds; },
        };
        // intro:<id> shows that system's first-look guide (优化稿 51–57).
        if (id.startsWith('intro:') && id.slice(6) in FEATURE_INTRO) {
            this.showIntro(id.slice(6) as FeatureId);
            return true;
        }
        // heritage:<help|perk|restart|first>, dynasty:<help|found> (优化稿 42–46, 58).
        if (id.startsWith('heritage:')) return this.heritage.debugOpen(id.slice(9));
        if (id.startsWith('dynasty:')) return this.dynasty.debugOpen(id.slice(8));
        // giftbox:<reward> shows the gift box offer (优化稿 40) for coins, rush,
        // blazeReady or gems, for looking only (no box is waiting to be claimed).
        if (id.startsWith('giftbox:')) {
            void this.popupsLoad.then(() => this.showAdBox(id.slice(8) as AdReward));
            return true;
        }
        // choice:<id> shows that business choice (优化稿 33–38).
        if (id.startsWith('choice:')) {
            void this.popupsLoad.then(() => this.showChoiceDialog(id.slice(7) as ChoiceId));
            return true;
        }
        const open = others[id];
        if (!open) return false;
        open();
        return true;
    }

    private openSettings(): void {
        if (!this.popupsReady) {
            this.openBasicSettings();
            return;
        }
        const T = SETTINGS_TEXT;
        const keys = [['music', 'music'], ['sound', 'sfx'], ['vibration', 'vibration']] as const;
        let nodes: Map<string, Node> | null = null;
        const show = () => {
            if (!nodes) return;
            for (const [id, key] of keys) {
                const on = this.fx.settings[key];
                setSprite(nodes.get(`${id}Switch`)!.getComponentInChildren(Sprite)!, on ? SETTINGS_SWITCH.on : SETTINGS_SWITCH.off);
                const state = nodes.get(`${id}State`)!;
                state.getComponent(Label)!.string = on ? T.on : T.off;
                // The word sits beside the knob: left when on, right when off.
                const home = nodes.get(`${id}Switch`)!.position.x + SETTINGS_SWITCH.textFromCentre;
                state.setPosition(home + (on ? 0 : SETTINGS_SWITCH.offShift), state.position.y);
            }
            const avatar = this.game.state.perm.avatar % BOSS_AVATARS.length;
            setSpriteFitted(nodes.get('portrait')!, BOSS_AVATARS[avatar]);
        };
        const toggle = (key: 'music' | 'sfx' | 'vibration') => () => {
            this.fx.toggle(key);
            show();
            return false;
        };
        const language = () => {
            const next = LOCALES[(LOCALES.indexOf(LOCALE) + 1) % LOCALES.length];
            Platform.save(LOCALE_KEY, next);
            this.save();
            Platform.reload();
            return false;
        };
        const avatar = () => {
            const perm = this.game.state.perm;
            perm.avatar = (perm.avatar + 1) % BOSS_AVATARS.length;
            this.rowsKey = '';
            this.rowsAt = 0;
            this.save();
            show();
            return false;
        };
        this.dialogs.show({
            elements: kitFramePage(V4_PAGES.settings.map(e => (e.id === KIT_PAGES.settings.panel ? { ...e, rect: { ...e.rect, h: SETTINGS_BOTTOM - e.rect.y } } : e)), KIT_PAGES.settings),
            texts: {
                title: T.title, musicTitle: T.names.music, soundTitle: T.names.sfx, vibrationTitle: T.names.vibration,
                languageTitle: T.languageTitle, locale: LOCALE_NAMES[LOCALE], avatarTitle: T.avatar, confirmText: T.done,
                privacyTitle: LEGAL_TEXT.entry,
            },
            taps: {
                musicRow: toggle('music'), musicSwitch: toggle('music'),
                soundRow: toggle('sfx'), soundSwitch: toggle('sfx'),
                vibrationRow: toggle('vibration'), vibrationSwitch: toggle('vibration'),
                languageRow: language, localeArrow: language,
                avatarRow: avatar, portrait: avatar, portraitArrow: avatar,
                confirm: () => undefined,
                privacyRow: () => this.openLegal(),
                privacyArrow: () => this.openLegal(),
            },
            backTap: 'confirm',
            decorate: n => {
                nodes = n;
                show();
            },
        });
    }

    // The neutral age question (core/consent): five alike answers, OK once one
    // is picked; it cannot be dismissed. The answer starts ads and analytics,
    // or leaves them off.
    private askAge(): void {
        this.askingAge = true;
        const T = AGE_TEXT;
        const A = AGE_LAYOUT;
        let chosen: AgeBand | null = null;
        const rows: { band: AgeBand; sprite: Sprite }[] = [];
        let ok: Sprite | null = null;
        const art = this.popupsReady;
        const rowSprite = art ? A.rowSprite : 'ui/button_secondary';
        this.dialogs.show({
            title: T.title,
            bodyHeight: DIALOG_FRAME.bodyHeights.age,
            dim: DIM.age,
            noBack: true,
            content: (sheet, at) => {
                addLabel(makeNode('Intro', sheet, at(A.intro)), T.intro, A.introStyle).enableWrapText = true;
                AGE_BANDS.forEach((band, i) => {
                    const r = at({ ...A.row, y: A.row.y + i * A.rowStep });
                    const node = makeNode(`Age_${band}`, sheet, r);
                    const sprite = addSprite(node, rowSprite);
                    rows.push({ band, sprite });
                    addLabel(makeNode('Text', node, { x: 24, y: 4, w: r.w - 48, h: r.h - 8 }), T.options[i], HERITAGE_TEXT_STYLE.cancel);
                    onTap(node, () => {
                        this.fx.on('button');
                        chosen = band;
                        if (art) {
                            for (const x of rows) setSprite(x.sprite, x.band === band ? A.rowPicked : A.rowSprite);
                            if (ok) setSprite(ok, A.confirmOn);
                        } else for (const x of rows) x.sprite.color = hex(x.band === band ? A.pickedTint : '#FFFFFF');
                    });
                });
            },
            buttons: [{
                text: T.confirm,
                primary: true,
                sprite: art ? A.confirmOff : undefined,
                built: s => {
                    ok = s;
                },
                onTap: () => {
                    if (chosen === null) {
                        this.toast(T.pick, 'now');
                        return false;
                    }
                    this.fx.setAge(chosen);
                    Platform.applyEligibility(eligibility(chosen, this.fx.settings.analytics));
                    this.askingAge = false;
                    return undefined;
                },
            }],
        });
    }

    // Privacy and help (store requirements), from the settings: the consent
    // choices where the form asked for them, the policy, terms, contact,
    // restoring purchases, deleting the save, and the version.
    private openLegal(): void {
        const T = LEGAL_TEXT;
        const L = LEGAL_LAYOUT;
        const items: { text: string; icon: string; danger?: boolean; tap: (label: Label) => void }[] = [];
        if (Platform.privacyOptionsRequired()) items.push({ text: T.privacyOptions, icon: 'legal_options', tap: () => Platform.openPrivacyOptions() });
        // Analytics, for the players it may count: a switch to withdraw (and
        // give again) at any time (studio baseline item 33).
        const age = this.fx.settings.age;
        if (eligibility(age).analytics) {
            items.push({
                text: T.analytics(this.fx.settings.analytics), icon: 'legal_options',
                tap: label => {
                    const on = this.fx.toggle('analytics');
                    Platform.applyEligibility(eligibility(age, on));
                    label.string = T.analytics(on);
                    this.toast(T.analyticsNote, 'now');
                },
            });
        }
        items.push(
            { text: T.privacy, icon: 'legal_policy', tap: () => Platform.openURL(legalUrl('privacy')) },
            { text: T.terms, icon: 'legal_terms', tap: () => Platform.openURL(legalUrl('terms')) },
            { text: T.contact, icon: 'legal_contact', tap: () => Platform.openURL(supportMail()) },
            // 没有内购时不放“恢复购买”（首版 IAP 关闭；审核看到一个点了没用的入口会算占位按钮）。
            ...(IAP.enabled ? [{ text: T.restore, icon: 'legal_restore', tap: () => this.restorePurchases() }] : []),
            {
                text: T.delete, icon: 'legal_delete', danger: true,
                tap: () => {
                    this.dialogs.close();
                    this.askReset();
                },
            },
        );
        this.dialogs.show({
            title: T.title,
            // As tall as its rows (privacy options show only where required).
            bodyHeight: Math.min(DIALOG_FRAME.bodyHeights.legal, items.length * L.rowStep + L.bottom),
            content: (sheet, at) => {
                items.forEach((item, i) => {
                    const r = at({ ...L.row, y: L.row.y + i * L.rowStep });
                    const node = makeNode(`Legal${i}`, sheet, r);
                    addSprite(node, L.rowSprite);
                    const icon = `popups/${item.icon}`;
                    addSprite(makeNode('Icon', node, fitRect(icon, L.icon)), icon);
                    addSprite(makeNode('Rule', node, L.rule), 'popups/setting_divider');
                    const label = addLabel(makeNode('Text', node, L.text), item.text, L.textStyle, 'left');
                    if (item.danger) label.color = hex(LEGAL_STYLE.danger);
                    addSprite(makeNode('Arrow', node, L.arrow), 'ui/arrow_right');
                    onTap(node, () => {
                        this.fx.on('button');
                        item.tap(label);
                    });
                });
                const y = L.row.y + items.length * L.rowStep + 6;
                addLabel(makeNode('Version', sheet, at({ ...L.version, y })), T.version(APP.version), L.versionStyle);
            },
            buttons: [{ text: T.back, primary: true }],
        });
    }

    // Grants again the one-time products the store says are owned.
    private restorePurchases(): void {
        void Platform.restorePurchases().then(ids => {
            if (ids === null) {
                this.toast(LEGAL_TEXT.restoreFailed, 'now');
                return;
            }
            const granted = ids.filter(id => this.game.restorePurchase(id)).length;
            if (granted > 0) this.save();
            this.toast(LEGAL_TEXT.restored(granted), 'now');
        });
    }

    // Playtest reset: asks first, then starts a new game and reloads. The
    // live state is replaced before saving, so no later autosave can write
    // the old progress back.
    private askReset(): void {
        const T = SETTINGS_TEXT;
        this.dialogs.show({
            title: T.resetTitle,
            body: T.resetBody,
            bodyHeight: DIALOG_FRAME.bodyHeights.reset,
            cloth: 'green',
            buttons: [
                { text: T.resetNo },
                {
                    text: T.resetYes,
                    danger: true,
                    primary: true,
                    onTap: () => {
                        Object.assign(this.game.state, new Game({ now: Platform.now() }).state);
                        this.save();
                        Platform.reload();
                    },
                },
            ],
        });
    }

    // The settings before the popups bundle is in.
    private openBasicSettings(): void {
        const T = SETTINGS_TEXT;
        const keys = ['music', 'sfx', 'vibration'] as const;
        this.dialogs.show({
            title: T.title,
            bodyHeight: DIALOG_FRAME.bodyHeights.settings,
            content: (sheet, at) => {
                keys.forEach((key, i) => {
                    const r = at({ ...SETTINGS_LAYOUT.row, y: SETTINGS_LAYOUT.row.y + i * SETTINGS_LAYOUT.rowStep });
                    const node = makeNode(`Setting_${key}`, sheet, r);
                    const sprite = addSprite(node, 'ui/button_secondary');
                    const label = addLabel(makeNode('Text', node, { x: 24, y: 6, w: r.w - 48, h: r.h - 18 }), '', HERITAGE_TEXT_STYLE.row);
                    const show = () => {
                        const on = this.fx.settings[key];
                        label.string = T.row(T.names[key], on);
                        sprite.color = hex(on ? '#FFFFFF' : '#B8B0A8');
                    };
                    show();
                    onTap(node, () => {
                        this.fx.toggle(key);
                        this.fx.on('button');
                        show();
                    });
                });
                // Language: saved, then the game restarts in it.
                const r = at({ ...SETTINGS_LAYOUT.row, y: SETTINGS_LAYOUT.row.y + keys.length * SETTINGS_LAYOUT.rowStep });
                const node = makeNode('Setting_language', sheet, r);
                addSprite(node, 'ui/button_secondary');
                addLabel(makeNode('Text', node, { x: 24, y: 6, w: r.w - 48, h: r.h - 18 }), T.language(LOCALE_NAMES[LOCALE]), HERITAGE_TEXT_STYLE.row);
                onTap(node, () => {
                    this.fx.on('button');
                    const next = LOCALES[(LOCALES.indexOf(LOCALE) + 1) % LOCALES.length];
                    Platform.save(LOCALE_KEY, next);
                    this.save();
                    Platform.reload();
                });
            },
            buttons: [{ text: T.done, primary: true }],
        });
    }

    // ---- First-session guide ----

    private buildGuideHand(): void {
        const G = GUIDE_HAND;
        this.guideHand = makeNode('GuideHand', this.root, { x: 0, y: 0, w: 0, h: 0 });
        this.guideMover = makeNode('Mover', this.guideHand, { x: 0, y: 0, w: 0, h: 0 });
        // Children of a 0-size node: rects are relative to the fingertip.
        this.guideRing = makeNode('Ring', this.guideMover, { x: -G.ringSize.w / 2, y: -G.ringSize.h / 2, w: G.ringSize.w, h: G.ringSize.h });
        addSprite(this.guideRing, G.ring);
        this.guideRing.addComponent(UIOpacity).opacity = 0;
        // The hand is drawn inside a node at the fingertip, so pressing
        // (scaling that node) squashes it toward the tip.
        this.guideUp = makeNode('Hand', this.guideMover, { x: 0, y: 0, w: 0, h: 0 });
        const r = G.upRect;
        addSprite(makeNode('Picture', this.guideUp, { x: -r.tip.x, y: -r.tip.y, w: r.w, h: r.h }), G.up);
        this.guideHand.active = false;
    }

    // Shows the hand pressing `target` (its centre), or puts it away.
    private pointGuideHand(target: Node | null): void {
        const G = GUIDE_HAND;
        Tween.stopAllByTarget(this.guideMover);
        Tween.stopAllByTarget(this.guideRing);
        this.guidePoint = target;
        this.guideHand.active = !!target;
        if (!target) return;
        this.followGuideHand();
        const mirror = this.guideHand.position.x + 360 > G.mirrorFromX;
        const flip = this.guideHand.position.y + this.m.visibleHeight / 2 < G.flipBottom;
        this.guideHand.setScale(mirror ? -1 : 1, flip ? -1 : 1, 1);
        const away = new Vec3(G.away.x, -G.away.y, 0);
        const ringOp = this.guideRing.getComponent(UIOpacity)!;
        const lift = (up: boolean) => {
            const k = up ? 1 : G.pressScale;
            this.guideUp.setScale(k, k, 1);
        };
        this.guideMover.setPosition(away);
        lift(true);
        tween(this.guideMover)
            .to(G.moveSec, { position: Vec3.ZERO }, { easing: 'sineOut' })
            .call(() => {
                lift(false);
                this.guideRing.setScale(G.ringFrom, G.ringFrom, 1);
                ringOp.opacity = 255;
                tween(this.guideRing).to(G.ringSec, { scale: new Vec3(G.ringTo, G.ringTo, 1) }, { easing: 'quadOut' }).start();
                tween(ringOp).to(G.ringSec, { opacity: 0 }).start();
            })
            .delay(G.holdSec)
            .call(() => lift(true))
            .to(G.moveSec, { position: away }, { easing: 'sineIn' })
            .delay(G.pauseSec)
            .union().repeatForever().start();
    }

    // Keeps the hand on its point while the list scrolls or the screen moves.
    private followGuideHand(): void {
        const t = this.guidePoint;
        if (!t?.isValid || !t.activeInHierarchy) {
            if (this.guideHand.active && t) this.guideHand.active = false;
            return;
        }
        this.guideHand.active = true;
        const p = this.root.getComponent(UITransform)!.convertToNodeSpaceAR(t.worldPosition);
        this.guideHand.setPosition(p.x, p.y, 0);
    }

    private guideFor(step: TutorialStep): { text: string; node: Node | null } {
        // The pizza itself does not pulse (producer 2026-11-30: it moves only
        // when tapped): the guide hand presses it.
        if (step.kind === 'tap') return { text: TUTORIAL_TEXT.tap, node: this.shaobing };
        const target = step.target;
        const item = target === 'tap' || isSkillId(target) ? null : itemDef(target);
        const text = item ? TUTORIAL_TEXT.hire(item.name) : TUTORIAL_TEXT.upgrade;
        // The row is not in sight (another page of the list, or a page over
        // it): the task block leads there, so the guide teaches tapping it.
        if (this.openPage() !== 'stall' || this.tabOf(target) !== this.tab) return { text, node: this.goalCard };
        const row = this.rows.find(r => r.target === step.target);
        return { text, node: row ? row.button.node.parent : null };
    }

    // Shows the step's hint once in the news bar (and instead of rotating
    // news while it lasts), and pulses what to tap next.
    private refreshGuide(covered = false): void {
        const step = tutorialStep(this.game.state);
        const progress = tutorialProgress(this.trackedStep, step, this.game.state);
        if (progress) {
            Platform.track(EVENT.tutorialStep, { step: progress });
            for (const e of tutorialEvents(progress, this.game.state)) Platform.track(e.name, e.params);
        }
        this.trackedStep = step;
        // Under a popup the guide waits; it picks up again once it closes.
        if (covered) return;
        // After the first-session steps: a newly opened system's button.
        const feature = step ? null : this.featureGuide();
        const guide = step ? this.guideFor(step) : feature;
        // Rows are rebuilt when the list changes, so key on the node itself.
        const key = guide ? `${step ? step.kind : feature!.key}|${guide.node?.uuid ?? ''}` : '';
        if (key === this.guideKey) return;
        this.guideKey = key;
        this.guideNode = guide?.node ?? null;
        const changedText = (guide?.text ?? null) !== this.guideText;
        this.guideText = guide?.text ?? null;
        if (guide && changedText && step?.kind !== 'tap') this.toast(guide.text, 'now');
        // Nothing pulses any more: the guide hand presses what to tap.
        this.pointGuideHand(this.guideNode);
    }

    // Flies across the street from one side to the other while catchable.
    private spawnGolden(box: DroneBox, until: number): void {
        const D = DRONE_FX;
        const size = D.box[box];
        const bw = size.w * D.scale;
        const bh = size.h * D.scale;
        placeNode(this.goldenBox, { x: D.boxTop.x * D.scale - bw / 2, y: D.boxTop.y * D.scale, w: bw, h: bh });
        resizeSprite(this.goldenBox, bw, bh);
        setSprite(this.goldenBox.getComponentInChildren(Sprite)!, box === 'ad' ? 'fx/box_ad' : 'fx/box_plain');
        const w = D.airframe.w * D.scale;
        const h = (D.boxTop.y + D.box.ad.h) * D.scale;
        const top = resolveRect({ x: 0, y: D.topY, w: 1, h: 1, anchor: 'top' }, this.m).y;
        // Down to just above the pizza's board.
        const bottom = this.up(MAIN_LAYOUT.pizzaBoard).y - h;
        const y = top + Math.random() * Math.max(0, bottom - top);
        const fromLeft = Math.random() < 0.5;
        const start = fromLeft ? -w : 720;
        const end = fromLeft ? 720 : -w;
        placeNode(this.golden, { x: start, y, w, h });
        this.golden.setScale(fromLeft ? 1 : -1, 1, 1);
        // It belongs to the street: it passes behind the side buttons, the
        // entry column and the goal block instead of over them (content-v4
        // §0.2 #9).
        const hud = this.hudFirst;
        if (this.golden.getSiblingIndex() > hud.getSiblingIndex()) this.golden.setSiblingIndex(hud.getSiblingIndex());
        this.golden.active = true;
        const to = this.golden.position.clone();
        to.x += end - start;
        const sec = Math.max(1, (until - Platform.now()) / 1000);
        tween(this.golden).to(sec, { position: to }).start();
        tween(this.goldenBody)
            .by(D.bobSec, { position: new Vec3(0, D.bobPx, 0) }, { easing: 'sineInOut' })
            .by(D.bobSec, { position: new Vec3(0, -D.bobPx, 0) }, { easing: 'sineInOut' })
            .union().repeatForever().start();
        this.toast(NEWS_EVENTS.goldenSpawn);
    }

    private hideGolden(): void {
        this.golden.active = false;
        Tween.stopAllByTarget(this.golden);
        Tween.stopAllByTarget(this.goldenBody);
        this.goldenBody.setPosition(0, 0);
    }

    private refresh(now: number): void {
        const s = this.game.state;
        const rates = this.game.rates(now);
        this.refreshCoins(s.run.coins, now);
        // The apprentice's taps count as production per second too.
        const rate = rates.cps + rates.click * tapTraits(s).autoTapsPerSec;
        if (this.lastPerSec > 0 && rate >= this.lastPerSec * ANIM.rateJump) punch(this.rateLabel.node);
        this.lastPerSec = rate;
        const perSec = formatNumber(rate);
        // During a frenzy the pill shows the multiplier and the time left.
        if (!this.frenzyOn) this.rateLabel.string = t(`每秒 ${perSec}`, `${perSec}/sec`);
        this.rankLabel.string = RANKS[storyRank(s.perm)].name;
        this.refreshRankBar();
        const boostLeft = this.game.boostLeftSec(now);
        if (boostLeft > 0 !== this.boostOn) {
            this.boostOn = boostLeft > 0;
            this.boostBadge.color = hex(this.boostOn ? '#FFFFFF' : DISABLED_TINT);
        }
        this.gemLabel.string = formatNumber(s.perm.gems);
        this.scene.update(this.frameDt, s, now, rates.cps);
        if (rates.rush && !this.wasMorning) this.toast(NEWS_EVENTS.morningRush(rushMult(s)));
        this.wasMorning = rates.rush;

        this.refreshGoal();
        this.refreshLegacy();
        // Asked once the popups' art has loaded (or failed to: plain buttons then).
        if (!this.askingAge && this.popupsSettled && shouldAskAge(this.fx.settings.age, tutorialDone(this.game.state))) this.askAge();
        // The rows' figures (each row previews its next levels against every
        // modifier) a few times a second, not every frame (audit P2,
        // performance); at once after a purchase.
        if (now - this.rowsAt >= ROWS_REFRESH_MS) {
            this.rowsAt = now;
            this.refreshRows();
        }
        this.refreshEntries();
        this.world.update();
        this.lab.update();
        this.pass.update();
        this.festival.update();
        this.dynasty.update();
    }

    // The count rolls toward the real amount; a big gain punches it.
    private refreshCoins(coins: number, now: number): void {
        const C = ANIM.coinRoll;
        if (this.coinShown === null || !Number.isFinite(this.coinShown)) {
            this.coinShown = coins;
            this.lastCoins = coins;
        }
        this.coinShown += (coins - this.coinShown) * (1 - Math.exp(-this.frameDt / C.tau));
        if (Math.abs(coins - this.coinShown) <= Math.max(0.5, Math.abs(coins) * C.snapShare)) this.coinShown = coins;
        // In-between amounts below 1000 would show decimals (1.3, 4.4) the
        // real count never has; whole numbers while rolling.
        const rolling = this.coinShown !== coins && Math.abs(coins) < 1000;
        const text = formatNumber(rolling ? Math.round(this.coinShown) : this.coinShown);
        if (text !== this.coinText) {
            this.coinText = text;
            this.coinLabel.string = text;
        }
        const gain = coins - this.lastCoins;
        this.lastCoins = coins;
        if (gain > 0 && gain >= Math.max(1, (coins - gain) * ANIM.coinPunchShare) && now - this.coinPunchAt >= ANIM.coinPunchGapSec * 1000) {
            this.coinPunchAt = now;
            punch(this.coinLabel.node, ANIM.punchSoft);
        }
    }

    // ---- Entry column (approved M2) ----

    // The systems: World, Lab and Pantry open as pages from the bottom menu,
    // the pass from a round button at the street's top left.
    private buildEntries(): void {
        const s = this.game.state;
        const now = () => Platform.now();
        this.entries = [
            {
                id: 'world', unlockNews: WORLD_TEXT.unlocked,
                lockedHint: () => ENTRY_LOCKED.rank(RANKS[WORLD.unlockRank].name),
                unlocked: () => featureOpen(s, 'world'),
                // Something to build, or an order to hand to a branch.
                alert: () => (!s.perm.world.building && CITIES.some(c => cityStatus(s, c) === 'available'))
                    || (Object.keys(s.perm.world.built).length > 0 && this.game.cityOrders(now()).some(o => !o.claimed && o.have >= o.target)),
                open: () => this.world.open(Promise.all([this.popupsLoad, this.loadCollection()]).then(([ok]) => ok)),
            },
            {
                id: 'lab', unlockNews: LAB_TEXT.unlocked,
                lockedHint: () => ENTRY_LOCKED.item(itemDef(LAB.unlockTool).name),
                unlocked: () => featureOpen(s, 'lab'),
                // Nothing under way and a study to start.
                alert: () => !s.run.study && RESEARCH.some(r => studyStatus(s, r) === 'available'),
                open: () => this.lab.open(this.popupsLoad),
            },
            {
                id: 'pantry', unlockNews: PANTRY_TEXT.unlocked,
                lockedHint: () => ENTRY_LOCKED.restarts(PANTRY.unlockRestarts),
                unlocked: () => featureOpen(s, 'pantry'),
                alert: () => this.game.crateReady(now()) || INGREDIENTS.some(i => {
                    const cost = levelUpCost(s, i.id);
                    return cost !== null && (s.perm.pantry.shards[i.id] ?? 0) >= cost;
                }),
                open: () => this.pantry.open(this.popupsLoad),
            },
            {
                id: 'pass', unlockNews: PASS_TEXT.unlocked,
                lockedHint: () => ENTRY_LOCKED.restarts(PASS.unlockRestarts),
                unlocked: () => featureOpen(s, 'pass'),
                alert: () => {
                    this.game.passState(now());
                    return passClaimable(s) > 0;
                },
                open: () => this.pass.open(this.popupsLoad),
            },
        ];
        this.buildRound();
    }

    // Round buttons on their rail at the street's top left: daily, the pass
    // once open, the food festival while one is on. Over the street, under
    // the upgrade frame.
    private buildRound(): void {
        const R = ROUND_LAYOUT;
        const A = STALL_ART;
        const layer = this.streetLayer;
        const button = (id: RoundButton['id'], icon: string, onOpen: () => void): RoundButton => {
            const node = makeNode(`Round_${id}`, layer, { x: 0, y: 0, w: R.size, h: R.size });
            addSprite(node, A.round);
            addSprite(makeNode('Icon', node, fitRect(icon, R.icon)), icon);
            const dot = makeNode('Dot', node, R.dot);
            addSprite(dot, A.dot);
            dot.active = false;
            node.active = false;
            onTap(node, () => {
                this.fx.on('button');
                onOpen();
            });
            return { id, node, dot };
        };
        const pass = this.entries.find(e => e.id === 'pass')!;
        this.round = [
            button('daily', A.daily, () => this.showDaily()),
            button('pass', A.pass, () => {
                Platform.track(EVENT.panelOpen, { panel: 'pass' });
                pass.open();
                this.introduce('pass');
            }),
            button('festival', A.festival, () => {
                Platform.track(EVENT.panelOpen, { panel: 'festival' });
                this.festival.open(this.popupsLoad);
                this.introduce('festival');
            }),
        ];
        // The festival's time left, on a small plate under its button.
        const festival = this.round[2].node;
        addSprite(makeNode('Timer', festival, R.timer), A.timer);
        this.festivalTime = addLabel(makeNode('Time', festival, R.time), '', R.timeStyle);
        // The daily and pass buttons carry their names on the same plate.
        for (const [i, name] of [[0, DAILY_TEXT.button], [1, PASS_TEXT.entry]] as const) {
            const node = this.round[i].node;
            addSprite(makeNode('NamePlate', node, R.timer), A.timer);
            addLabel(makeNode('Name', node, R.time), name, R.nameStyle);
        }
    }

    // Locked systems are dimmed in the menu; a newly opened one says so and
    // pops. The round buttons stack from the top, the pass joining once open
    // and the festival while one is on. Red dots: something to do inside.
    private refreshEntries(): void {
        const now = Platform.now();
        const festival = this.game.festivalState(now) !== null && featureOpen(this.game.state, 'festival');
        const open = this.entries.filter(e => e.unlocked()).map(e => e.id);
        const key = `${open.join(',')}|${festival}`;
        if (key !== this.entriesShown) {
            const before = this.entriesShown === null ? null : this.entriesShown.split('|')[0].split(',');
            this.entriesShown = key;
            for (const b of this.menu) {
                if (b.id === 'stall' || b.id === 'legacy') continue;
                const on = open.includes(b.id);
                const tint = hex(on ? '#FFFFFF' : MENU_STYLE.lockedTint);
                b.icon.color = tint;
                b.back.color = tint;
            }
            for (const e of this.entries) {
                if (open.includes(e.id) && before !== null && !before.includes(e.id)) {
                    Platform.track(EVENT.systemUnlock, { system: e.id });
                    // The guide says it in the news bar and points at the
                    // button until the page is opened (refreshGuide).
                    const b = this.menu.find(x => x.id === e.id)?.node ?? this.round.find(x => x.id === e.id)?.node;
                    if (b) appear(b);
                }
            }
            const R = ROUND_LAYOUT;
            const shown = this.round.filter(r => r.id === 'daily' || (r.id === 'pass' && open.includes('pass')) || (r.id === 'festival' && festival));
            for (const r of this.round) r.node.active = shown.includes(r);
            shown.forEach((r, i) => placeNode(r.node, this.at(stallTop(R.x, R.y + i * (R.size + R.gap), R.size, R.size))));
        }
        for (const b of this.menu) {
            const e = this.entries.find(x => x.id === b.id);
            if (e) b.dot.active = open.includes(e.id) && e.alert();
        }
        const pass = this.entries.find(e => e.id === 'pass')!;
        this.round[0].dot.active = this.game.loginAvailable(now);
        this.round[1].dot.active = open.includes('pass') && pass.alert();
        if (festival) this.festivalTime.string = formatCountdown(festivalEndsIn(this.game, now) / 1000);
    }

    // The task block: the task's name, the level to reach, its progress.
    private refreshGoal(): void {
        const L = MAIN_LAYOUT;
        const task = currentTask(this.game.state);
        const track = this.at(L.goalFill);
        this.goalTrack.active = !!task;
        this.goalText.enableWrapText = !task;
        if (!task) {
            // Nothing left to aim at: one line of cheer over the whole block.
            const name = this.at(L.goalText);
            const bar = this.at(L.goalTrack);
            placeNode(this.goalText.node, { ...name, h: bar.y + bar.h - name.y });
            this.goalText.string = GOAL_DONE;
            this.goalLevel.string = '';
            this.goalFill.active = false;
            this.goalProgressLabel.string = '';
            return;
        }
        placeNode(this.goalText.node, this.at(L.goalText));
        this.goalText.string = task.name;
        this.goalLevel.string = task.heading;
        this.goalProgressLabel.string = task.label;
        // The fill cannot be narrower than its rounded ends.
        const w = Math.round(track.w * task.progress);
        this.goalFill.active = w >= L.fillMin;
        if (this.goalFill.active) {
            resizeSprite(this.goalFill, w, track.h);
            placeNode(this.goalFill, { x: track.x, y: track.y, w, h: track.h });
        }
    }

    // Starting over pays (audit P0 8: players did not find it): the Legacy tab
    // gets a dot and the news says so once for each restart it becomes worth
    // it at; the dot stays until they start over.
    private refreshLegacy(): void {
        const p = this.game.prestigePreview();
        // Not before its button is up (the unlock queue may hold it a while).
        this.legacyDot.active = p.worthwhile && featureOpen(this.game.state, 'legacy');
        if (!this.legacyDot.active) return;
        const restarts = this.game.state.perm.prestigeCount;
        if (!p.worthwhile || this.legacyToldAt === restarts) return;
        this.legacyToldAt = restarts;
        this.toast(NEWS_EVENTS.legacyReady(formatNumber(p.gain)));
    }

    // The title's progress toward the next one, under its name.
    private refreshRankBar(): void {
        const track = this.at(MAIN_LAYOUT.rankFill);
        const w = Math.round(track.w * rankProgress(this.game.state.perm));
        this.rankFill.active = w >= MAIN_LAYOUT.fillMin;
        if (this.rankFill.active) {
            resizeSprite(this.rankFill, w, track.h);
            placeNode(this.rankFill, { x: track.x, y: track.y, w, h: track.h });
        }
    }

    private panel(): Panel {
        const now = Platform.now();
        const d = new Date(now);
        return buildPanel(this.game.state, { now, hour: d.getHours() + d.getMinutes() / 60 }, PANEL_TABS[this.tab], this.game.rates(now), this.buyMode);
    }

    // The craft row shows the boss avatar chosen in the settings.
    private rowIcon(target: Target): string {
        const avatar = this.game.state.perm.avatar % BOSS_AVATARS.length;
        return target === 'tap' && avatar > 0 ? BOSS_AVATARS[avatar] : iconOf(target);
    }

    private refreshRows(): void {
        const panel = this.panel();
        const key = `${this.tab}|${panel.rows.map(r => r.target).join(',')}|${panel.locked?.hint ?? ''}`;
        if (key !== this.rowsKey) this.rebuildRows(panel, key);
        this.showFocus();

        panel.rows.forEach((r, i) => {
            const row = this.rows[i];
            row.level.string = this.levelText(r);
            // The button holds a coin and the price, or "MAX".
            row.title.node.active = r.maxed;
            row.coin.active = !r.maxed;
            row.cost.node.active = !r.maxed;
            placeCost(row.coin, row.cost, r.maxed ? '' : formatNumber(r.cost));
            // Several levels at once: the orange value says it.
            row.badge.active = r.breakthrough && r.qty === 1;
            if (row.note.string !== r.extra) row.note.string = r.extra;
            const F = ROW_LAYOUT.levelFill;
            const w = Math.round(F.w * r.progress);
            if (w !== row.fillW) {
                row.fillW = w;
                // The fill cannot be narrower than its rounded ends.
                row.fill.active = w >= F.h;
                if (row.fill.active) {
                    resizeSprite(row.fill, w, F.h);
                    placeNode(row.fill, { ...F, w });
                }
            }
            const text = this.effectText(r);
            if (text !== row.shown) {
                row.shown = text;
                row.effect.string = text;
                // One line: a long one is drawn smaller rather than wrapped.
                const width = row.effect.node.getComponent(UITransform)!.width;
                const k = width > 0 ? Math.min(1, ROW_LAYOUT.effect.w / width) : 1;
                row.effect.node.setScale(k, k, 1);
            }
            if (r.affordable !== row.affordable) {
                // The coins have just come to cover it: a streak of light.
                const became = row.affordable === false && r.affordable;
                row.affordable = r.affordable;
                setSprite(row.button, r.affordable ? STALL_ART.priceOn : STALL_ART.priceOff);
                if (became) sheen(row.button.node.parent!);
            }
        });
    }

    // The level, with the levels one press buys when that is more than one.
    private levelText(r: PanelRow): string {
        const more = r.qty > 1 && !r.maxed ? ` ${ROW_TEXT.levels(r.qty)}` : '';
        if (!isSkillId(r.target)) return r.level > 0 ? `Lv.${r.level}${more}` : ROW_TEXT.notOwned;
        return r.level > 0 ? `Lv.${r.level}/${skillDef(r.target).maxLevel}${more}` : ROW_TEXT.notLearned;
    }

    // The value now with the next level's value after a green arrow, on one
    // line; the detail is the grey note under it.
    private effectText(r: PanelRow): string {
        const next = r.next ? ` ${colored(`→ ${r.next}`, r.breakthrough ? EFFECT_COLORS.breakthrough : EFFECT_COLORS.next)}` : '';
        return bold(`${r.now}${next}`);
    }

    private rebuildRows(panel: Panel, key: string): void {
        // The held button is about to go: its release would never arrive.
        this.repeatTarget = null;
        const grew = this.rowsKey.startsWith(`${this.tab}|`) && panel.rows.length > this.rows.length;
        this.listContent.destroyAllChildren();
        this.rows = [];
        this.rowsKey = key;
        const L = MAIN_LAYOUT;
        const count = panel.rows.length + (panel.locked ? 1 : 0);
        const pitch = L.rowHeight + L.rowGap;
        const contentH = Math.max(this.listHeight, count * pitch);
        const listW = this.listContent.getComponent(UITransform)!.width;
        placeNode(this.listContent, { x: 0, y: 0, w: listW, h: contentH });

        // In the order things were unlocked; the next one to unlock is last.
        const rowRect = (i: number): Rect => ({ x: 0, y: i * pitch, w: listW, h: L.rowHeight });
        const R = ROW_LAYOUT;
        const A = STALL_ART;
        panel.rows.forEach((r, i) => {
            const node = makeNode(`Row_${r.target}`, this.listContent, rowRect(i));
            if (i > 0) addSprite(makeNode('Rule', node, R.rule), A.rowRule);
            addSprite(makeNode('Tile', node, R.iconTile), A.iconTile);
            const icon = this.rowIcon(r.target);
            addSprite(makeNode('Icon', node, fitRect(icon, R.icon)), icon);
            for (const c of R.columnRules) addSprite(makeNode('ColumnRule', node, c), A.railRule);
            addLabel(makeNode('Name', node, R.name), r.name, TEXT_STYLE.rowName, 'left');
            const level = addLabel(makeNode('Level', node, R.level), '', TEXT_STYLE.rowLevel, 'left');
            addSprite(makeNode('LevelTrack', node, R.levelTrack), A.levelTrack);
            const fill = makeNode('LevelFill', node, R.levelFill);
            addSprite(fill, A.levelFill);
            // One line from the text column's left edge, as wide as it says.
            const effectNode = makeNode('Effect', node, R.effect);
            const effect = addRichText(effectNode, TEXT_STYLE.effect);
            effect.maxWidth = 0;
            effectNode.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
            effectNode.setPosition(effectNode.position.x - R.effect.w / 2, effectNode.position.y);
            const note = addLabel(makeNode('Note', node, R.note), '', TEXT_STYLE.note, 'left');
            const buttonNode = makeNode('Upgrade', node, R.button);
            const button = addSprite(buttonNode, A.priceOn);
            const title = addLabel(makeNode('Title', buttonNode, R.buttonTitleMaxed), ROW_TEXT.maxed, TEXT_STYLE.buttonTitle);
            title.node.active = false;
            const coin = makeNode('Coin', buttonNode, R.buttonCoin);
            addSprite(coin, A.coin);
            const cost = addLabel(makeNode('Cost', buttonNode, R.buttonCost), '', TEXT_STYLE.buttonCost, 'left');
            buttonNode.on(Node.EventType.TOUCH_START, () => {
                press(buttonNode);
                this.onUpgradePress(r.target);
            });
            buttonNode.on(Node.EventType.TOUCH_END, () => {
                release(buttonNode);
                this.onUpgradeRelease(r.target, false);
            });
            buttonNode.on(Node.EventType.TOUCH_CANCEL, () => {
                release(buttonNode);
                this.onUpgradeRelease(r.target, true);
            });
            // Added after the button so it draws on top of its corner.
            const badge = makeNode('Badge', node, R.badge);
            addSprite(badge, 'ui/badge_breakthrough');
            const badgeText = makeNode('Text', badge, { x: 0, y: 0, w: R.badge.w, h: R.badge.h });
            addLabel(badgeText, t('突破', 'Break'), TEXT_STYLE.badge);
            // G2 tilts the word 10 degrees counter-clockwise with the badge.
            badgeText.angle = BADGE_TEXT_ANGLE;
            badge.active = false;
            this.rows.push({ target: r.target, node, level, fill, badge, effect, note, cost, title, coin, button });
        });
        if (panel.locked) {
            // The next thing to unlock: its picture as a dark silhouette,
            // how it opens, and a grey button with a lock.
            const node = makeNode('Row_locked', this.listContent, rowRect(panel.rows.length));
            if (panel.rows.length > 0) addSprite(makeNode('Rule', node, R.rule), A.rowRule);
            addSprite(makeNode('Tile', node, R.iconTile), A.iconTile);
            const lockedIcon = iconOf(panel.locked.target);
            addSprite(makeNode('Icon', node, fitRect(lockedIcon, R.lockedIcon)), lockedIcon).color = hex(LOCKED_TINT);
            addLabel(makeNode('Name', node, { ...R.name, w: R.effect.w }), panel.locked.name, TEXT_STYLE.rowName, 'left');
            addLabel(makeNode('Hint', node, R.lockedHint), panel.locked.hint, TEXT_STYLE.rowLocked, 'left');
            const b = makeNode('Locked', node, R.button);
            addSprite(b, A.priceOff);
            addSprite(makeNode('Lock', b, fitRect(A.lock, R.buttonLock)), A.lock);
            addLabel(makeNode('Text', b, R.buttonLocked), ROW_TEXT.locked, TEXT_STYLE.buttonTitle, 'left');
        }
        // A newly revealed item appears at the end: scroll until it shows.
        this.scrollListTo(grew ? Math.max(this.listOffset, panel.rows.length * pitch - this.listHeight) : this.listOffset);
        // New rows pop in; a new tab's list fades in instead.
        if (this.listShownTab === this.tab) {
            for (const r of this.rows) if (!this.shownRows.has(r.target)) appear(r.node);
        }
        this.listShownTab = this.tab;
        this.shownRows = new Set(this.rows.map(r => r.target));
        if (this.fadeRows) fadeIn(this.listContent, ANIM.listFadeSec);
        this.fadeRows = false;
    }

    // Rows sit inside the window: under its header strip, within its border.
    private listRows(window: Rect): Rect {
        const I = MAIN_LAYOUT.listFrame.inset;
        return { x: window.x + I.l, y: window.y + I.t, w: window.w - I.l - I.r, h: window.h - I.t - I.b };
    }

    // The window with the header strip along its top edge; the chevron says
    // which way the list will go (its texture points up).
    private placeListFrame(frame: Rect): void {
        placeNode(this.listFrame, frame);
        resizeSprite(this.listFrame, frame.w, frame.h);
        placeNode(this.listHeader, { x: frame.x, y: frame.y, w: frame.w, h: MAIN_LAYOUT.listHeader.h });
        // Turned, not scaled: pressing the rail scales it.
        this.listChevron.angle = this.listOpen === 2 ? 180 : 0;
    }

    // Opens the upgrade list one step (from resting to `mid` rows over the
    // "next" bar, then to the whole height under the entry bar) or, fully
    // open, folds it back, sliding its top edge; the rows are laid out again
    // for the new height at the end.
    private toggleList(): void {
        this.fx.on('button');
        const base = this.listBase();
        const bar = this.at(NEWS_LAYOUT.bar);
        const full = Math.min(base.y, bar.y + bar.h + MAIN_LAYOUT.listExpandedGap);
        const mid = base.y + base.h - listWindowH(MAIN_LAYOUT.listRows.mid);
        // A screen with no room for the middle step goes straight to full.
        this.listOpen = this.listOpen === 0 && mid > full ? 1 : this.listOpen === 2 ? 0 : 2;
        const to = [base.y, mid, full][this.listOpen];
        const edge = { top: this.listTop ?? base.y };
        this.listTween?.stop();
        this.listTween = tween(edge)
            .to(ANIM.list.sec, { top: to }, { easing: ANIM.list.easing as TweenEasing, onUpdate: () => this.layoutList(edge.top) })
            .call(() => {
                this.listTween = null;
                this.layoutList(to);
                this.rowsKey = '';
                this.rowsAt = 0;
                this.refreshRows();
            })
            .start();
    }

    private layoutList(top: number): void {
        const base = this.listBase();
        const viewport = { ...base, y: top, h: base.y + base.h - top };
        const rect = this.listRows(viewport);
        placeNode(this.listViewport, rect);
        this.placeListFrame(viewport);
        this.listHeight = rect.h;
        this.listTop = top;
        this.scrollListTo(this.listOffset);
    }

    // Content is top-aligned at offset 0; positive offsets reveal lower rows.
    private scrollListTo(offset: number): void {
        const contentH = this.listContent.getComponent(UITransform)!.height;
        const maxOffset = Math.max(0, contentH - this.listHeight);
        this.listOffset = Math.min(maxOffset, Math.max(0, offset));
        this.listContent.setPosition(0, (this.listHeight - contentH) / 2 + this.listOffset);
    }

    // ---- News, toasts, floats ----

    private rotatingNews(): string {
        // Rich enough but branches to go: every third line says so.
        const left = this.game.branchesToTycoon();
        if (left > 0 && this.game.state.perm.lifetimeEarned >= TYCOON_AT && this.newsIndex++ % 3 === 0) return WORLD_TEXT.waiting(left);
        const rank = storyRank(this.game.state.perm);
        const pool: string[] = [];
        for (let r = 0; r <= rank; r++) pool.push(...NEWS_BY_RANK[r]);
        // Prefer the current rank's lines; older ones are filler.
        const current = NEWS_BY_RANK[rank];
        const line = this.newsIndex % 3 === 2 ? pool[this.newsIndex % pool.length] : current[this.newsIndex % current.length];
        this.newsIndex++;
        return line;
    }

    // 'now' answers the player's own action and replaces whatever is showing;
    // 'front' jumps the queue; 'queue' waits so announcements never hide each other.
    toast(text: string, mode: 'now' | 'front' | 'queue' = 'queue'): void {
        if (mode === 'now') {
            this.showToast(text);
            return;
        }
        if (mode === 'front') this.toastQueue.unshift(text);
        else this.toastQueue.push(text);
        if (this.toastQueue.length > MAX_QUEUED_TOASTS) this.toastQueue.length = MAX_QUEUED_TOASTS;
    }

    // A toast while a dialog or popup covers the news bar waits until it is
    // closed (producer 2026-11-30: news jumped over the daily page).
    private showToast(text: string): void {
        if (this.newsCovered()) {
            this.toastQueue.unshift(text);
            if (this.toastQueue.length > MAX_QUEUED_TOASTS) this.toastQueue.length = MAX_QUEUED_TOASTS;
            return;
        }
        this.toastTimer = TOAST_SEC;
        this.showPill(text, TOAST_SEC, false);
    }

    private newsCovered(): boolean {
        // Toasts during start-up come before the dialogs (built last) exist.
        if (!this.dialogs || !this.notice) return false;
        if (this.dialogs.isOpen) return true;
        // The menu's pages sit under the news bar; these popups cover it.
        return [this.dynasty, this.achievements, this.collection, this.pass, this.festival, this.tech].some(p => p.isOpen);
    }

    // The news bar's line: new text slides up into it. While a dialog covers
    // the screen, a toast lifts the bar over it.
    private showPill(text: string, sec: number, onTop: boolean): void {
        if (!this.notice) return;
        const n = this.notice;
        const A = ANIM.notice;
        this.pillLeft = sec;
        if (onTop !== this.pillOnTop || !n.active) {
            this.pillOnTop = onTop;
            n.setSiblingIndex(onTop ? this.root.children.length - 1 : this.floatLayer.getSiblingIndex() + 1);
        }
        const op = opacityOf(n);
        if (n.active && op.opacity > 0 && this.noticeLabel.string === text) return;
        const wasShown = n.active && op.opacity > 0;
        this.noticeLabel.string = text;
        Tween.stopAllByTarget(op);
        n.active = true;
        if (wasShown) {
            // New text slides up into the pill.
            const t = this.noticeLabel.node;
            const N = ANIM.news;
            this.newsTextPos ??= t.position.clone();
            Tween.stopAllByTarget(t);
            t.setPosition(this.newsTextPos.x, this.newsTextPos.y - N.slide, this.newsTextPos.z);
            tween(t).to(N.sec, { position: this.newsTextPos.clone() }, { easing: N.easing as TweenEasing }).start();
            fadeIn(t, N.sec);
            op.opacity = 255;
            return;
        }
        Tween.stopAllByTarget(n);
        n.setPosition(this.noticePos.x, this.noticePos.y - A.rise, this.noticePos.z);
        op.opacity = 0;
        tween(n).to(A.inSec, { position: this.noticePos.clone() }, { easing: 'quadOut' }).start();
        tween(op).to(A.inSec, { opacity: 255 }).start();
    }

    // A toast or the tutorial step is over: back to the news line.
    private hidePill(): void {
        this.pillLeft = 0;
        if (!this.notice) return;
        this.newsTimer = 0;
        this.showPill(this.newsLine, 0, false);
    }

    // ---- Popup animation (approved P3, F1) ----

    // Rays turn slowly, coins drop into place and bob, confetti keeps falling.
    private celebrate(nodes: Map<string, Node>): void {
        const rays = nodes.get('rays_tycoon');
        if (rays) tween(rays).by(POPUP_FX.raysTurnSec, { angle: -360 }).repeatForever().start();
        for (const [id, n] of nodes) {
            if (!id.startsWith('fallCoin')) continue;
            const at = n.position.clone();
            n.setPosition(at.x, at.y + POPUP_FX.coinDrop);
            tween(n).delay(Math.random() * 0.4).to(0.6, { position: at }, { easing: 'bounceOut' })
                .call(() => tween(n).by(0.8, { position: new Vec3(0, 6, 0) }, { easing: 'sineInOut' }).by(0.8, { position: new Vec3(0, -6, 0) }, { easing: 'sineInOut' }).union().repeatForever().start())
                .start();
        }
        const sheet = rays?.parent;
        if (!sheet) return;
        const w = sheet.getComponent(UITransform)!;
        for (let i = 0; i < POPUP_FX.confetti; i++) {
            const piece = makeNode('Confetti', sheet, { x: 0, y: 0, w: 22, h: 16 });
            addSprite(piece, i % 2 ? 'popups/confetti_a' : 'popups/confetti_b');
            const fall = () => {
                const x = (Math.random() - 0.5) * w.width;
                piece.setPosition(x, w.height / 2 + 20);
                piece.angle = Math.random() * 360;
                tween(piece).delay(Math.random() * 1.5)
                    .to(POPUP_FX.confettiSec * (0.8 + Math.random() * 0.4), { position: new Vec3(x + (Math.random() - 0.5) * 120, -w.height / 2 - 20, 0), angle: piece.angle + 540 })
                    .call(fall).start();
            };
            fall();
        }
    }

    // Glow round the row that broke through, rays behind the big shaobing.
    private showBreakthrough(target: Target): void {
        if (!this.popupsReady) return;
        const row = this.rows.find(r => r.target === target);
        const layer = makeNode('Breakthrough', this.root, { x: 0, y: 0, w: 720, h: this.m.visibleHeight });
        const fade = layer.addComponent(UIOpacity);
        const place = (e: PageElement, ox: number, oy: number, parent: Node) => {
            const n = makeNode(e.id, parent, { x: ox + e.rect.x, y: oy + e.rect.y, w: e.rect.w, h: e.rect.h });
            if (e.kind === 'text') {
                addLabel(n, POPUP_FX.breakthroughText, e.style, e.align);
                return n;
            }
            const sprite = addSprite(n, e.sprite);
            if (e.sliced) sprite.type = Sprite.Type.SLICED;
            n.setScale(e.mirrorX ? -1 : 1, e.mirrorY ? -1 : 1, 1);
            return n;
        };
        // Behind the big shaobing: square textures turned inside a squashed parent.
        const bread = this.at(MAIN_LAYOUT.shaobing);
        const back = makeNode('BreakthroughBack', this.root, { x: 0, y: 0, w: 720, h: this.m.visibleHeight });
        back.setSiblingIndex(this.shaobing.getSiblingIndex());
        const backFade = back.addComponent(UIOpacity);
        BREAKTHROUGH_FX.bread.forEach((e, i) => {
            const w = bread.w * e.w;
            const h = bread.h * e.h;
            const holder = makeNode(e.id, back, { x: bread.x + (bread.w - w) / 2, y: bread.y + (bread.h - h) / 2, w, h });
            holder.setScale(1, h / w, 1);
            const spin = makeNode('Spin', holder, { x: 0, y: (h - w) / 2, w, h: w });
            addSprite(spin, e.sprite);
            tween(spin).by(POPUP_FX.breakthroughSec, { angle: i ? 90 : -90 }).start();
        });
        if (row) {
            const card = row.node.getComponent(UITransform)!;
            const p = this.root.getComponent(UITransform)!.convertToNodeSpaceAR(row.node.worldPosition);
            const x = p.x + 360 - card.width / 2;
            const y = this.m.visibleHeight / 2 - p.y - card.height / 2;
            BREAKTHROUGH_FX.row.forEach(e => place(e, x, y, layer));
        }
        for (const f of [fade, backFade]) {
            f.opacity = 0;
            tween(f).to(0.15, { opacity: 255 }).delay(POPUP_FX.breakthroughSec).to(0.4, { opacity: 0 })
                .call(() => f.node.destroy()).start();
        }
    }

    private flashSparks(): void {
        for (const n of this.sparks) {
            const op = n.getComponent(UIOpacity)!;
            Tween.stopAllByTarget(op);
            op.opacity = 255;
            tween(op).delay(0.15).to(0.3, { opacity: 0 }).start();
        }
    }

    // A tap's number. Plain ones and doubles pop just above the finger and
    // are thrown up and to one side, every tap a different way round the fan,
    // dropping a little as they fade, so fast taps on one spot spread out. A
    // lucky one slams in big over the finger, holds, then rises. `tag` is a
    // small line above the number (the multiplier, the combo).
    private spawnFloat(at: Vec3, text: string, kind: FloatKind, tag: string): void {
        const F = ANIM.float;
        const C = ANIM.floatCrit;
        const crit = kind === 'crit';
        const w = crit ? FLOAT_CRIT_W : FLOAT_W;
        const layer = this.floatLayer.getComponent(UITransform)!;
        // Keep the label (shrinking long text) on screen.
        const half = layer.width / 2 - w / 2;
        const clampX = (x: number) => Math.max(-half, Math.min(half, x));
        const list = crit ? this.critFloats : this.floats;
        while (list.length >= (crit ? C.max : F.max)) {
            const gone = list.shift()!;
            Tween.stopAllByTarget(gone);
            const o = gone.getComponent(UIOpacity);
            if (o) Tween.stopAllByTarget(o);
            gone.destroy();
        }
        const style = crit ? TEXT_STYLE.floatCrit : kind === 'double' ? TEXT_STYLE.floatDouble : TEXT_STYLE.float;
        const h = Math.round(style.size * 1.3);
        const node = makeNode('Float', this.floatLayer, { x: 0, y: 0, w, h });
        addLabel(node, text, style);
        if (tag) {
            const tagStyle = crit ? TEXT_STYLE.floatCritTag : TEXT_STYLE.floatTag;
            const th = Math.round(tagStyle.size * 1.3);
            addLabel(makeNode('Tag', node, { x: 0, y: -th + 6, w, h: th }), tag, tagStyle);
        }
        const op = node.addComponent(UIOpacity);
        list.push(node);
        const done = () => {
            const i = list.indexOf(node);
            if (i >= 0) list.splice(i, 1);
            if (node.isValid) node.destroy();
        };

        if (crit) {
            node.setPosition(clampX(at.x), at.y + C.startUp);
            node.angle = (Math.random() < 0.5 ? -1 : 1) * C.tiltDeg;
            node.setScale(C.popFrom, C.popFrom, 1);
            const wait = C.popSec + C.settleSec + C.holdSec;
            tween(node)
                .to(C.popSec, { scale: new Vec3(C.popPeak, C.popPeak, 1) }, { easing: 'quadOut' })
                .to(C.settleSec, { scale: ONE }, { easing: 'quadIn' })
                .delay(C.holdSec)
                .by(C.riseSec, { position: new Vec3(0, C.rise, 0) }, { easing: C.easing as TweenEasing })
                .start();
            tween(op).delay(wait + C.riseSec * C.fadeFrom).to(C.riseSec * (1 - C.fadeFrom), { opacity: 0 }).call(done).start();
            return;
        }

        // Golden-ratio steps round the fan: neighbours in time land far apart.
        const turn = (this.floatSeq++ * 0.618034) % 1;
        const deg = (turn * 2 - 1) * F.fanDeg;
        const rad = (deg * Math.PI) / 180;
        const dist = F.dist[0] + Math.random() * (F.dist[1] - F.dist[0]);
        const x0 = clampX(at.x + (Math.random() - 0.5) * 2 * F.startJitter);
        const y0 = at.y + F.startUp;
        const dx = clampX(x0 + Math.sin(rad) * dist) - x0;
        const dy = Math.cos(rad) * dist;
        const size = (kind === 'double' ? F.doubleScale : 1) * (1 + (Math.random() - 0.5) * 2 * F.sizeJitter);
        const lead = 1 - Math.pow(1 - F.lead, 3);
        node.setPosition(x0 + dx * lead, y0 + dy * lead);
        // Leaning the way it flies.
        node.angle = (-deg / F.fanDeg) * F.tiltDeg;
        node.setScale(size * F.popFrom, size * F.popFrom, 1);
        tween(node)
            .to(F.popSec, { scale: new Vec3(size * F.popPeak, size * F.popPeak, 1) }, { easing: 'quadOut' })
            .to(F.settleSec, { scale: new Vec3(size, size, 1) })
            .start();
        const p = { t: 0 };
        tween(p).to(F.flySec, { t: 1 }, {
            onUpdate: () => {
                if (!node.isValid) return;
                const u = 1 - (F.lead + (1 - F.lead) * p.t);
                const e = 1 - u * u * u;
                node.setPosition(x0 + dx * e, y0 + dy * e - F.fall * p.t * p.t, 0);
            },
        }).start();
        tween(op).delay(F.flySec * F.fadeFrom).to(F.flySec * (1 - F.fadeFrom), { opacity: 0 }).call(done).start();
    }
}
