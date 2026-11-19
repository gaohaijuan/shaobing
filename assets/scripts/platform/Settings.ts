import { Platform } from './Platform';

// Player preferences, kept per device apart from the game save.

export interface Settings {
    music: boolean;
    sfx: boolean;
    vibration: boolean;
}

const KEY = 'shaobing.settings';
const DEFAULTS: Settings = { music: true, sfx: true, vibration: true };

export function loadSettings(): Settings {
    try {
        const raw = JSON.parse(Platform.load(KEY) ?? '{}');
        return {
            music: typeof raw.music === 'boolean' ? raw.music : DEFAULTS.music,
            sfx: typeof raw.sfx === 'boolean' ? raw.sfx : DEFAULTS.sfx,
            vibration: typeof raw.vibration === 'boolean' ? raw.vibration : DEFAULTS.vibration,
        };
    } catch {
        return { ...DEFAULTS };
    }
}

export function saveSettings(s: Settings): void {
    Platform.save(KEY, JSON.stringify(s));
}
