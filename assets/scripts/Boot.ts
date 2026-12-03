import { _decorator, Camera, Component, EventKeyboard, Input, input, KeyCode, Node } from 'cc';
import { LOCALE } from './config/locale';
import { SCREEN_FIT } from './config/mainLayout';
import { DISPLAY_FONT, FRAMES, LETTERBOX_COLOR, TEXT_FONT } from './config/slices';
import { Game } from './core/game';
import { eligibility } from './core/consent';
import { recoverSave, SAVE_KEYS, serialize } from './core/save';
import { Platform } from './platform/Platform';
import { loadSettings } from './platform/Settings';
import { MainScreen } from './view/MainScreen';
import { hex, loadBundleFrames, loadDisplayFont, loadFrames, loadTextFont } from './view/ui';
import { sceneStage, stageFrames } from './core/scene';

const { ccclass } = _decorator;

const AUTOSAVE_SEC = 5;

// 全解锁测试包的钩子（tools/unlock/UnlockDebug.ts，只有 build_unlock.ps1 打的包里有）：
// 正式包和 QA 包里没人注册，这里取到的是 undefined，什么也不做。
interface DebugHook {
    seed(now: number): void;
    attach(ctx: { root: Node; game: Game; save: () => void; open: (id: string) => boolean }): void;
}
const debugHook = (): DebugHook | undefined => (globalThis as unknown as { __pizzaDebug?: DebugHook }).__pizzaDebug;

// The only component placed in the scene. Everything else is built from code,
// so the scene file stays trivial and all UI changes happen in scripts.
@ccclass('Boot')
export class Boot extends Component {
    private game: Game | null = null;
    private screen: MainScreen | null = null;
    private sinceSave = 0;
    // Seconds until the screen is laid out again after the window changed.
    private refitIn = 0;
    private builtFor = '';

    async start() {
        const camera = this.node.parent?.getComponentInChildren(Camera);
        if (camera) camera.clearColor = hex(LETTERBOX_COLOR);

        Platform.init();
        // Ads and analytics start only on an answer that allows them; a new
        // player is asked after the tutorial (MainScreen, core/consent).
        const settings = loadSettings();
        if (settings.age !== null) Platform.applyEligibility(eligibility(settings.age, settings.analytics));
        Platform.fitScreen();
        const now = Platform.now();
        debugHook()?.seed(now);
        const saved = recoverSave(Platform, now);
        const game = new Game({ state: saved ?? undefined, now });
        const offline = saved ? game.settleOffline(now) : null;
        this.game = game;

        const missing = await loadFrames(FRAMES);
        // 存档所在阶段的图在建主界面之前载好（老存档直接进它的阶段，不先闪路边摊）。
        const stage = sceneStage(game.state);
        if (stage.bundle) {
            const sf = stageFrames(stage);
            await Promise.all(Object.keys(sf).map(b => loadBundleFrames(b, sf[b])));
        }
        if (missing.length > 0) console.warn(`MISSING_FRAMES ${missing.join(',')}`);
        if (DISPLAY_FONT.locales.includes(LOCALE) && !(await loadDisplayFont(DISPLAY_FONT.path))) console.warn(`MISSING_FONT ${DISPLAY_FONT.path}`);
        if (TEXT_FONT.locales.includes(LOCALE) && !(await loadTextFont(TEXT_FONT.path))) console.warn(`MISSING_FONT ${TEXT_FONT.path}`);

        this.buildScreen();
        debugHook()?.attach({ root: this.node, game, save: () => this.save(), open: id => this.screen?.debugOpen(id) ?? false });
        if (offline) this.screen!.showOfflineReport(offline);
        input.on(Input.EventType.KEY_DOWN, this.onKey, this);
        Platform.onResize(() => {
            this.refitIn = SCREEN_FIT.settleSec;
        });

        Platform.onHide(() => this.save());
        Platform.onShow(() => {
            if (!this.game || !this.screen) return;
            this.screen.showOfflineReport(this.game.settleOffline(Platform.now()));
        });
        console.log('BOOT_OK');
    }

    // Lays the main screen out for the window as it is now; a screen already
    // up is replaced when the window's shape or safe area changed.
    private buildScreen(): void {
        if (!this.game) return;
        Platform.fitScreen();
        const insets = Platform.safeInsets();
        const key = `${insets.visibleHeight}|${insets.top}|${insets.bottom}`;
        if (this.screen && key === this.builtFor) return;
        this.builtFor = key;
        if (this.screen) {
            this.save();
            this.screen.destroy();
        }
        this.screen = new MainScreen(this.node, this.game, {
            visibleHeight: insets.visibleHeight,
            safeTop: insets.top,
            safeBottom: insets.bottom,
        }, () => this.save());
    }

    update(dt: number) {
        if (!this.screen) return;
        if (this.refitIn > 0) {
            this.refitIn -= dt;
            if (this.refitIn <= 0) this.buildScreen();
        }
        this.screen.update(dt);
        this.sinceSave += dt;
        if (this.sinceSave >= AUTOSAVE_SEC) this.save();
    }

    onDestroy() {
        input.off(Input.EventType.KEY_DOWN, this.onKey, this);
    }

    // Android's back button.
    private onKey(e: EventKeyboard): void {
        if (e.keyCode === KeyCode.MOBILE_BACK) this.screen?.back();
    }

    private save(): void {
        this.sinceSave = 0;
        if (this.game) Platform.save(SAVE_KEYS.save, serialize(this.game.state));
    }
}
