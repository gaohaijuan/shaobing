import { describe, expect, it } from 'vitest';
import { readFileSync } from 'fs';

// Players who installed 1.0.0(1) update in place (pre-release check
// 2026-12-02): the fixture is a real save written by the submitted source
// (79826af) after about three hours of play. Nothing they earned may be lost.
describe('a 1.0.0 save loads in this version', () => {
    const raw = readFileSync(`${__dirname}/fixtures/save-1.0.0.json`, 'utf8');
    const old = JSON.parse(raw);

    it('keeps coins, levels and permanent progress', async () => {
        const { deserialize } = await import('../../assets/scripts/core/save');
        const s = deserialize(raw, old.lastActiveAt)!;
        expect(s).not.toBeNull();
        expect(s.run.coins).toBeCloseTo(old.run.coins);
        expect(s.run.earned).toBeCloseTo(old.run.earned);
        expect(s.run.clicks).toBe(old.run.clicks);
        expect(s.run.tapLevel).toBe(old.run.tapLevel);
        for (const [id, lv] of Object.entries(old.run.levels)) expect(s.run.levels[id as keyof typeof s.run.levels], id).toBe(lv);
        expect(s.perm.prestigeClaimed).toBe(old.perm.prestigeClaimed);
        expect(s.perm.prestigePoints).toBe(old.perm.prestigePoints);
        expect(s.perm.prestigeCount).toBe(old.perm.prestigeCount);
        expect(s.perm.perkLevels).toEqual(old.perm.perkLevels);
        expect(s.perm.achievements).toEqual(old.perm.achievements);
        expect(s.perm.gems).toBe(old.perm.gems);
        expect(s.perm.lifetimeEarned).toBeCloseTo(old.perm.lifetimeEarned);
    });

    it('plays on after loading, and saves and loads again unchanged', async () => {
        const { deserialize, serialize } = await import('../../assets/scripts/core/save');
        const { Game } = await import('../../assets/scripts/core/game');
        const s = deserialize(raw, old.lastActiveAt)!;
        const g = new Game({ state: s, now: old.lastActiveAt });
        let now = old.lastActiveAt;
        for (let i = 0; i < 120; i++) { now += 1000; g.tap(now); g.tick(now); g.drainEvents(); }
        expect(g.state.run.earned).toBeGreaterThan(old.run.earned);
        // A choice waiting for an answer (timer below zero) is not kept over
        // a restart: the timer starts over, as it always has.
        g.state.choiceInSec = Math.max(0, g.state.choiceInSec);
        const again = serialize(g.state);
        const back = deserialize(again, now)!;
        if (g.state.choiceInSec === 0) back.choiceInSec = 0;
        expect(serialize(back)).toBe(again);
    });
});
