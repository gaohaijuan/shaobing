import { describe, expect, it } from 'vitest';
import { HOLD } from '../../assets/scripts/config/balance';
import { AROMA, BLAZE, CRIT, skillDef, SKILLS, SkillId } from '../../assets/scripts/config/craft';
import { Game, Rng } from '../../assets/scripts/core/game';
import { blazeRate, blazeSeconds, holdTapsPerSec, tapTraits } from '../../assets/scripts/core/rules';
import { buildPanel } from '../../assets/scripts/core/panel';
import { deserialize, serialize } from '../../assets/scripts/core/save';

const T0 = 1_000_000;
const seq = (...values: number[]): Rng => {
    let i = 0;
    return { next: () => values[Math.min(i++, values.length - 1)] };
};
const game = (rng: Rng = seq(0.5)) => new Game({ now: T0, rng, hourOf: () => 10 });
const autoTaps = (g: Game) => g.drainEvents().filter(e => e.type === 'autoTap').length;

describe('holding the shaobing', () => {
    it('taps once a second at first and faster with each craft breakthrough, up to the cap', () => {
        const g = game();
        expect(holdTapsPerSec(g.state)).toBe(HOLD.baseTapsPerSec);
        g.state.run.tapLevel = 10;
        expect(holdTapsPerSec(g.state)).toBeCloseTo(HOLD.baseTapsPerSec + HOLD.perBreakthrough);
        g.state.run.tapLevel = 1000;
        expect(holdTapsPerSec(g.state)).toBe(HOLD.maxTapsPerSec);
    });

    it('turns held time into whole taps', () => {
        const g = game();
        expect(g.hold(T0, 0.6)).toHaveLength(0);
        expect(g.hold(T0, 0.6)).toHaveLength(1);
        g.endHold();
        expect(g.hold(T0, 0.6)).toHaveLength(0);
        expect(g.state.run.clicks).toBe(1);
    });
});

describe('火力全开', () => {
    it('lasts longer per level and taps faster at its breakthroughs', () => {
        expect(blazeSeconds(1)).toBe(BLAZE.baseSec);
        expect(blazeSeconds(3)).toBe(BLAZE.baseSec + 2 * skillDef('blaze').per);
        expect(blazeRate(1)).toBe(5);
        expect(blazeRate(4)).toBe(5);
        expect(blazeRate(5)).toBe(6);
        expect(blazeRate(20)).toBe(10);
    });

    it('needs learning, then taps automatically and cools down', () => {
        const g = game();
        g.state.run.tapLevel = 15;
        expect(g.blazeStatus(T0).visible).toBe(true);
        expect(g.castBlaze(T0)).toBe(false);
        g.state.run.skills.blaze = 1;
        expect(g.castBlaze(T0)).toBe(true);
        g.tick(T0 + 2000);
        expect(autoTaps(g)).toBe(10);
        expect(g.blazeStatus(T0 + 2000).runningSec).toBeCloseTo(13);
        expect(g.castBlaze(T0 + 2000)).toBe(false);
        let t = T0 + 2000;
        while (t < T0 + 20_000) g.tick((t += 1000));
        expect(g.blazeStatus(t).runningSec).toBe(0);
        expect(g.blazeStatus(t).cooldownSec).toBeCloseTo(BLAZE.cooldownSec - 20);
        expect(g.drainEvents().some(e => e.type === 'buffEnded' && e.buff.kind === 'blaze')).toBe(true);
        g.tick(t + 1000);
        expect(autoTaps(g)).toBe(0);
        expect(g.castBlaze(T0 + BLAZE.cooldownSec * 1000)).toBe(true);
    });

    it('gives a video trial at the top level, even before learning it', () => {
        const g = game();
        g.state.run.tapLevel = 15;
        expect(g.startBlazeTrial(T0)).toBe(true);
        expect(g.blazeStatus(T0).runningSec).toBe(BLAZE.trialSec);
        g.tick(T0 + 1000);
        expect(autoTaps(g)).toBe(blazeRate(skillDef('blaze').maxLevel));
        expect(g.startBlazeTrial(T0 + 1000)).toBe(false);
        expect(g.blazeStatus(T0 + 1000).trialCooldownSec).toBeCloseTo(BLAZE.trialCooldownSec - 1);
    });

    it('keeps its cooldowns in the save', () => {
        const g = game();
        g.state.run.tapLevel = 15;
        g.state.run.skills.blaze = 2;
        g.castBlaze(T0);
        const back = deserialize(serialize(g.state), T0 + 1000)!;
        expect(back.blaze.readyAt).toBe(T0 + BLAZE.cooldownSec * 1000);
        expect(back.buffs.find(b => b.kind === 'blaze')?.mult).toBe(blazeRate(2));
    });
});

describe('new craft skills', () => {
    it('金牌一铲 pays ten times', () => {
        const g = game(seq(0.9, 0.001, 0.9));
        g.state.run.skills.crit = 4;
        const r = g.tap(T0);
        expect(r.crit).toBe(true);
        expect(r.gain).toBeCloseTo(g.rates(T0).click * CRIT.mult);
    });

    it('一气呵成 pays a full combo out and starts it again', () => {
        const g = game(seq(0.9));
        g.state.run.skills.combo = 1;
        g.state.run.skills.burst = 4;
        g.state.run.levels.oven = 10;
        const cps = g.rates(T0).cps;
        g.tap(T0);
        g.tap(T0 + 100);
        const r = g.tap(T0 + 200);
        expect(r.burst).toBeCloseTo(cps * 4 * skillDef('burst').per * 2);
        expect(g.tap(T0 + 300).combo).toBe(1);
    });

    it('饼香四溢 stretches a frenzy, up to its limit', () => {
        const g = game(seq(0.9));
        g.state.run.skills.aroma = 10;
        g.state.buffs.push({ kind: 'frenzy', mult: 5, endsAt: T0 + 30_000 });
        g.tap(T0);
        expect(g.state.buffs[0].endsAt).toBeCloseTo(T0 + 30_000 + 10 * skillDef('aroma').per * 1000);
        for (let i = 0; i < 2000; i++) g.tap(T0 + i);
        expect(g.state.buffs[0].endsAt).toBeCloseTo(T0 + 30_000 + AROMA.maxExtendSec * 1000);
    });

    it('lists every skill in craft-level order with short texts', () => {
        const g = game();
        g.state.run.tapLevel = 200;
        g.state.run.skills.blaze = 4;
        const p = buildPanel(g.state, { now: T0, hour: 10 }, 'craft', g.rates(T0));
        // Craft first, then the skills in the order they are learned.
        expect(p.rows.map(r => r.name)).toEqual(['Your Craft', 'Double Peel', 'Full Blast', 'Street Call', 'Golden Peel', 'Quick Combo', 'Trainee Taps', 'Golden Touch', 'Sweet Aroma', 'In One Breath']);
        const blaze = p.rows.find(r => r.name === 'Full Blast')!;
        expect(blaze.now).toBe('19.5s ×5/s');
        expect(blaze.next).toBe('×6/s');
        expect(blaze.breakthrough).toBe(true);
        expect(p.rows[p.rows.length - 1].next).toBe('0.00625s');
        // Column width in CJK characters; ASCII is about 0.6 of one.
        const width = (t: string) => [...t].reduce((w, c) => w + (c.charCodeAt(0) < 128 ? 0.6 : 1), 0);
        for (const r of p.rows) expect(width(r.now) + width(r.next)).toBeLessThanOrEqual(23.6);
    });
});

describe('every craft skill', () => {
    it('changes what the player gets once learned', () => {
        const probe = (id: SkillId) => {
            const g = new Game({ now: 0, hourOf: () => 10 });
            g.state.run.tapLevel = 200;
            g.state.run.levels.oven = 50;
            const before = { traits: tapTraits(g.state), click: g.rates(0).click };
            g.state.run.skills[id] = 1;
            const after = { traits: tapTraits(g.state), click: g.rates(0).click, blaze: g.blazeStatus(0).level > 0 };
            return { before, after };
        };
        for (const s of SKILLS) {
            const { before, after } = probe(s.id);
            const changed = JSON.stringify(before.traits) !== JSON.stringify(after.traits) || after.click > before.click || after.blaze;
            expect(changed, s.name).toBe(true);
        }
    });
});
