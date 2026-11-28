import { _decorator, Camera, Component, EventKeyboard, Input, input, KeyCode } from 'cc';
import { FRAMES, SKY_COLOR } from './config/slices';
import { Game } from './core/game';
import { deserialize, serialize } from './core/save';
import { Platform } from './platform/Platform';
import { MainScreen } from './view/MainScreen';
import { hex, loadFrames } from './view/ui';

const { ccclass } = _decorator;

const SAVE_KEY = 'shaobing.save';
const AUTOSAVE_SEC = 5;

// The only component placed in the scene. Everything else is built from code,
// so the scene file stays trivial and all UI changes happen in scripts.
@ccclass('Boot')
export class Boot extends Component {
    private game: Game | null = null;
    private screen: MainScreen | null = null;
    private sinceSave = 0;

    async start() {
        const camera = this.node.parent?.getComponentInChildren(Camera);
        if (camera) camera.clearColor = hex(SKY_COLOR);

        Platform.init();
        const now = Platform.now();
        const saved = deserialize(Platform.load(SAVE_KEY), now);
        const game = new Game({ state: saved ?? undefined, now });
        const offline = saved ? game.settleOffline(now) : null;
        this.game = game;

        const missing = await loadFrames(FRAMES);
        if (missing.length > 0) console.warn(`MISSING_FRAMES ${missing.join(',')}`);

        const insets = Platform.safeInsets();
        this.screen = new MainScreen(this.node, game, {
            visibleHeight: insets.visibleHeight,
            safeTop: insets.top,
            safeBottom: insets.bottom,
        }, () => this.save());
        if (offline) this.screen.showOfflineReport(offline);
        input.on(Input.EventType.KEY_DOWN, this.onKey, this);

        Platform.onHide(() => this.save());
        Platform.onShow(() => {
            if (!this.game || !this.screen) return;
            this.screen.showOfflineReport(this.game.settleOffline(Platform.now()));
        });
        console.log('BOOT_OK');
    }

    update(dt: number) {
        if (!this.screen) return;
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
        if (this.game) Platform.save(SAVE_KEY, serialize(this.game.state));
    }
}
