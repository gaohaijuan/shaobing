import { describe, expect, it } from "vitest";


describe('save safety', () => {
    const store = (init: Record<string, string>) => {
        const data: Record<string, string> = { ...init };
        return { data, load: (k: string) => data[k] ?? null, save: (k: string, v: string) => { data[k] = v; } };
    };
    it('copies a good save to the backup, and keeps an unreadable one aside while the backup is used', async () => {
        const { recoverSave, SAVE_KEYS, serialize } = await import('../../assets/scripts/core/save');
        const { newGame } = await import('../../assets/scripts/core/state');
        const good = newGame(0, 1000);
        good.run.coins = 1234;
        const s1 = store({ [SAVE_KEYS.save]: serialize(good) });
        expect(recoverSave(s1, 0)!.run.coins).toBe(1234);
        expect(s1.data[SAVE_KEYS.backup]).toBe(serialize(good));
        // The save is damaged: it is kept as it was, and the backup comes back.
        const s2 = store({ [SAVE_KEYS.save]: '{"version": 2, "run": {', [SAVE_KEYS.backup]: serialize(good) });
        expect(recoverSave(s2, 0)!.run.coins).toBe(1234);
        expect(s2.data[SAVE_KEYS.unreadable]).toBe('{"version": 2, "run": {');
        // Nothing at all: a new game, and nothing written.
        const s3 = store({});
        expect(recoverSave(s3, 0)).toBeNull();
        expect(Object.keys(s3.data)).toEqual([]);
    });
});
