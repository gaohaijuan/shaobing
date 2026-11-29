import { AgeBand, parseAge } from '../core/consent';
import { Platform } from './Platform';

// Player preferences, kept per device apart from the game save.

export interface Settings {
    music: boolean;
    sfx: boolean;
    vibration: boolean;
    // The age question's answer (core/consent); null until answered.
    age: AgeBand | null;
}

const KEY = 'shaobing.settings';
const DEFAULTS: Settings = { music: true, sfx: true, vibration: true, age: null };

export function loadSettings(): Settings {
    try {
        const raw = JSON.parse(Platform.load(KEY) ?? '{}');
        return {
            music: typeof raw.music === 'boolean' ? raw.music : DEFAULTS.music,
            sfx: typeof raw.sfx === 'boolean' ? raw.sfx : DEFAULTS.sfx,
            vibration: typeof raw.vibration === 'boolean' ? raw.vibration : DEFAULTS.vibration,
            age: parseAge(raw.age),
        };
    } catch {
        return { ...DEFAULTS };
    }
}

export function saveSettings(s: Settings): void {
    Platform.save(KEY, JSON.stringify(s));
}
