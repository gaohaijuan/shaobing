import { assetManager, AudioClip, AudioSource, Node } from 'cc';
import { AgeBand } from '../core/consent';
import { AUDIO, FEEDBACK, FeedbackId } from '../config/audio';
import { Platform } from '../platform/Platform';
import { loadSettings, saveSettings, Settings } from '../platform/Settings';

// Sound effects, background music and vibration for game moments, each
// switchable in the settings. Clips load from the audio bundle in the
// background; moments before they arrive are simply silent.

export class Feedback {
    readonly settings: Settings = loadSettings();
    private readonly clips = new Map<string, AudioClip>();
    private readonly sfx: AudioSource;
    private readonly music: AudioSource;
    private lastTapAt = 0;
    private lastTapFeltAt = 0;

    constructor(parent: Node) {
        const node = new Node('Audio');
        parent.addChild(node);
        this.sfx = node.addComponent(AudioSource);
        this.music = node.addComponent(AudioSource);
        this.music.loop = true;
        this.music.volume = AUDIO.musicVolume;
        assetManager.loadBundle(AUDIO.bundle, (err, bundle) => {
            if (err || !bundle) {
                console.warn(`AUDIO_BUNDLE_FAILED ${err?.message ?? ''}`);
                return;
            }
            bundle.loadDir('', AudioClip, (e, clips) => {
                if (e) console.warn(`AUDIO_LOAD_FAILED ${e.message}`);
                for (const c of clips ?? []) this.clips.set(c.name, c);
                this.refreshMusic();
            });
        });
    }

    // Browsers keep audio locked until the first touch; call from input.
    unlock(): void {
        this.refreshMusic();
    }

    on(id: FeedbackId): void {
        const f = FEEDBACK[id];
        const tap = id === 'tap' || id === 'handTap';
        const now = Platform.now();
        if (f.vibrate && this.settings.vibration && !(tap && now - this.lastTapFeltAt < AUDIO.tapVibrateMinMs)) {
            if (tap) this.lastTapFeltAt = now;
            Platform.vibrate(f.vibrate);
        }
        if (!f.sound || !this.settings.sfx) return;
        if (tap) {
            if (now - this.lastTapAt < AUDIO.tapMinIntervalMs) return;
            this.lastTapAt = now;
        }
        const clip = this.clips.get(f.sound);
        if (clip) this.sfx.playOneShot(clip, f.volume ?? 1);
    }

    // The age question's answer, kept with the other settings.
    setAge(age: AgeBand): void {
        this.settings.age = age;
        saveSettings(this.settings);
    }

    toggle(key: 'music' | 'sfx' | 'vibration' | 'analytics'): boolean {
        this.settings[key] = !this.settings[key];
        saveSettings(this.settings);
        if (key === 'music') this.refreshMusic();
        return this.settings[key];
    }

    private refreshMusic(): void {
        const clip = this.clips.get(AUDIO.music);
        if (!this.settings.music) {
            if (this.music.playing) this.music.stop();
            return;
        }
        if (!clip || this.music.playing) return;
        this.music.clip = clip;
        this.music.play();
    }
}
