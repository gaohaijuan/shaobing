import { describe, expect, it } from 'vitest';
import { existsSync } from 'fs';
import { BREAKTHROUGH_FX, POPUP_FRAMES, POPUP_PAGES } from '../../assets/scripts/config/popupPages';
import { ACHIEVEMENTS, STORY_ACHIEVEMENTS } from '../../assets/scripts/config/achievements';
import { CARDS, REVIEWS } from '../../assets/scripts/config/upgrades';
import { achievementsView, badgeOf } from '../../assets/scripts/core/achievements';
import { CHOICE, RANKS, TYCOON_AT, TYCOON_REWARD } from '../../assets/scripts/config/balance';
import { ChoiceId, Game, Rng } from '../../assets/scripts/core/game';
import { reviewStars } from '../../assets/scripts/core/cards';
import { tutorialStep } from '../../assets/scripts/core/tutorial';
import { deserialize, serialize } from '../../assets/scripts/core/save';

const T0 = 1_000_000;
const seq = (...values: number[]): Rng => {
    let i = 0;
    return { next: () => values[Math.min(i++, values.length - 1)] };
};
const game = (rng: Rng = seq(0.5)) => new Game({ now: T0, rng, hourOf: () => 10 });
// Ticks forward in steps short enough to be credited as online play.
const play = (g: Game, fromMs: number, seconds: number) => {
    let t = fromMs;
    for (let s = 0; s < seconds; s += 5) {
        t += 5000;
        g.tick(t);
    }
    return t;
};
const ids = (g: Game) => g.drainEvents().flatMap(e => (e.type === 'achievement' ? [e.id] : []));

describe('achievements', () => {
    it('records the first sale and first automation once each', () => {
        const g = game();
        // Story achievements only; level milestones (lv_*) count as stars.
        const story = (list: string[]) => list.filter(id => !id.startsWith('lv_'));
        g.tap(T0);
        g.tick(T0 + 1500);
        expect(story(ids(g))).toEqual(['firstSale']);
        g.state.run.coins = 1e6;
        g.buyLevels('apprentice');
        g.tick(T0 + 3000);
        expect(story(ids(g))).toEqual(['firstAuto']);
        g.tick(T0 + 4500);
        expect(ids(g)).toEqual([]);
        expect(story(g.state.perm.achievements)).toEqual(['firstSale', 'firstAuto']);
        expect(g.state.perm.achievements).toContain('lv_apprentice_1');
    });

    it('awards the heritage and tycoon achievements', () => {
        const g = game();
        g.state.perm.lifetimeEarned = TYCOON_AT;
        g.state.perm.tycoonAt = T0;
        g.state.perm.prestigeCount = 1;
        g.tick(T0 + 1500);
        expect(ids(g)).toEqual(expect.arrayContaining(['heritage', 'tycoon', 'lifetime']));
    });
});

describe('choice events', () => {
    const ready = (rng: Rng) => {
        const g = game(rng);
        g.state.perm.lifetimeEarned = RANKS[CHOICE.minRank].at;
        g.state.choiceInSec = 1;
        return g;
    };

    it('counts down online play only, then asks once', () => {
        const g = ready(seq(0));
        g.tick(T0 + 500);
        expect(g.choicePending).toBeNull();
        g.tick(T0 + 1500);
        expect(g.choicePending).toBe('influencer');
        expect(g.drainEvents().filter(e => e.type === 'choice')).toHaveLength(1);
        g.tick(T0 + 9000);
        expect(g.drainEvents().filter(e => e.type === 'choice')).toHaveLength(0);
    });

    it('waits for the first story rank', () => {
        const g = game();
        g.state.choiceInSec = 1;
        g.tick(T0 + 2000);
        expect(g.choicePending).toBeNull();
        expect(g.state.choiceInSec).toBe(CHOICE.minIntervalSec);
    });

    it('influencer: pays the fee, keeps producing, then a rush when it works', () => {
        // pick influencer, then succeed, then schedule the next one
        const g = ready(seq(0, 0, 0.5));
        g.state.run.levels.oven = 10;
        g.tick(T0 + 1500);
        const t = T0 + 1500;
        const fee = g.choicePrice(t, 'influencer');
        g.state.run.coins = fee + 7;
        expect(g.answerChoice(t, 'accept')).toEqual({ kind: 'shoot', fee, seconds: CHOICE.influencer.shootSec });
        expect(g.state.run.coins).toBe(7);
        // Production never stops for the shoot.
        expect(g.rates(t + 1000).cps).toBeCloseTo(g.rates(t + 1000).baseCps);
        const after = play(g, t, CHOICE.influencer.shootSec + 5);
        const ended = g.drainEvents().find(e => e.type === 'buffEnded');
        expect(ended && ended.type === 'buffEnded' && ended.buff.then?.mult).toBe(CHOICE.influencer.rushMult);
        expect(g.rates(after).cps).toBeCloseTo(g.rates(after).baseCps * CHOICE.influencer.rushMult);
        expect(g.choicePending).toBeNull();
        expect(g.state.choiceInSec).toBeGreaterThanOrEqual(CHOICE.minIntervalSec - 60);
    });

    it('influencer: a flop only costs the fee; no coins, no shoot', () => {
        const g = ready(seq(0, 0.99, 0.5));
        g.state.run.levels.oven = 10;
        g.tick(T0 + 1500);
        g.state.run.coins = 0;
        expect(g.answerChoice(T0 + 1500, 'accept')?.kind).toBe('cannotAfford');
        g.state.run.coins = 1e9;
        g.answerChoice(T0 + 1500, 'accept');
        const after = play(g, T0 + 1500, CHOICE.influencer.shootSec + 5);
        expect(g.rates(after).cps).toBeCloseTo(g.rates(after).baseCps);
    });

    it('poach: keeping costs coins, letting go halves staff output for a while and refunds', () => {
        const g = ready(seq(0.99));
        g.state.run.levels.apprentice = 20;
        g.state.run.levels.oven = 20;
        g.tick(T0 + 1500);
        expect(g.choicePending).toBe('poach');
        const t = T0 + 1500;
        const cost = g.choicePrice(t, 'poach');
        g.state.run.coins = cost - 1;
        expect(g.answerChoice(t, 'accept')).toEqual({ kind: 'cannotAfford', cost });
        expect(g.choicePending).toBe('poach');

        const before = g.rates(t);
        const coins = g.state.run.coins;
        const out = g.answerChoice(t, 'decline');
        expect(out?.kind).toBe('letGo');
        expect(g.state.run.coins).toBeCloseTo(coins + before.baseCps * CHOICE.poach.refundCpsSec);
        // The refund is not a sale.
        const during = g.rates(t + 1000);
        expect(during.perItem.apprentice).toBeCloseTo(before.perItem.apprentice * CHOICE.poach.cutMult);
        expect(during.perItem.oven).toBeCloseTo(before.perItem.oven);
        expect(g.rates(t + CHOICE.poach.cutSec * 1000 + 1).perItem.apprentice).toBeCloseTo(before.perItem.apprentice);
    });

    it('poach: keeping the staff pays the quoted price', () => {
        const g = ready(seq(0.99));
        g.state.run.levels.apprentice = 20;
        g.tick(T0 + 1500);
        const cost = g.choicePrice(T0 + 1500, 'poach');
        g.state.run.coins = cost + 5;
        expect(g.answerChoice(T0 + 1500, 'accept')).toEqual({ kind: 'kept', cost });
        expect(g.state.run.coins).toBe(5);
    });

    // A choice on the table, whatever the dice say.
    const pending = (g: Game, choice: ChoiceId) => {
        (g as unknown as { pendingChoice: ChoiceId }).pendingChoice = choice;
    };
    const offered = (g: Game) => (g as unknown as { availableChoices(): ChoiceId[] }).availableChoices();

    it('offers the newer events when they make sense', () => {
        const g = ready(seq(0));
        expect(offered(g)).toEqual(['influencer', 'gamenight', 'streetfest']);
        g.state.run.levels.rider = 1;
        expect(offered(g)).toContain('poach');
        expect(offered(g)).toContain('rain');
        expect(offered(g)).not.toContain('critic');
        g.state.perm.lifetimeEarned = RANKS[CHOICE.critic.minRank].at;
        expect(offered(g)).toContain('critic');
    });

    it('critic: hosting adds a review star and a rush; turning away does nothing', () => {
        const g = ready(seq(0.5));
        g.state.run.levels.oven = 10;
        const t = T0 + 1000;
        pending(g, 'critic');
        const cost = g.choicePrice(t, 'critic');
        g.state.run.coins = cost;
        const stars = reviewStars(g.state);
        expect(g.answerChoice(t, 'accept')).toEqual({ kind: 'reviewed', cost, stars: CHOICE.critic.stars, mult: CHOICE.critic.mult, seconds: CHOICE.critic.sec });
        expect(reviewStars(g.state)).toBe(stars + CHOICE.critic.stars);
        expect(g.rates(t + 1000).cps).toBeCloseTo(g.rates(t + 1000).baseCps * CHOICE.critic.mult);
        expect(deserialize(serialize(g.state), t)!.perm.bonusStars).toBe(CHOICE.critic.stars);
        pending(g, 'critic');
        expect(g.answerChoice(t, 'decline')).toEqual({ kind: 'declined' });
        expect(reviewStars(g.state)).toBe(stars + CHOICE.critic.stars);
    });

    it('rain: riders sell more either way, more with extra hands', () => {
        const g = ready(seq(0.5));
        g.state.run.levels.rider = 10;
        g.state.run.levels.oven = 10;
        const t = T0 + 1000;
        const before = g.rates(t).perItem;
        pending(g, 'rain');
        const coins = g.state.run.coins;
        expect(g.answerChoice(t, 'decline')).toEqual({ kind: 'riders', cost: 0, mult: CHOICE.rain.declineMult, seconds: CHOICE.rain.sec });
        expect(g.state.run.coins).toBe(coins);
        expect(g.rates(t + 1).perItem.rider).toBeCloseTo(before.rider * CHOICE.rain.declineMult);
        expect(g.rates(t + 1).perItem.oven).toBeCloseTo(before.oven);
        expect(g.rates(t + CHOICE.rain.sec * 1000 + 1).perItem.rider).toBeCloseTo(before.rider);
        // The boost survives a save.
        const loaded = deserialize(serialize(g.state), t + 1)!;
        expect(loaded.buffs.find(b => b.kind === 'itemBoost')?.item).toBe('rider');

        const h = ready(seq(0.5));
        h.state.run.levels.rider = 10;
        pending(h, 'rain');
        h.state.run.coins = 1e12;
        expect(h.answerChoice(t, 'accept')?.kind).toBe('riders');
        expect(h.rates(t + 1).perItem.rider).toBeCloseTo(before.rider * CHOICE.rain.acceptMult);
    });

    it('game night: a short big rush or a longer small one', () => {
        const g = ready(seq(0.5));
        g.state.run.levels.oven = 10;
        const t = T0 + 1000;
        pending(g, 'gamenight');
        g.state.run.coins = 1e12;
        const A = CHOICE.gamenight.accept;
        expect(g.answerChoice(t, 'accept')).toEqual({ kind: 'rush', cost: g.choicePrice(t, 'gamenight'), mult: A.mult, seconds: A.sec });
        expect(g.rates(t + 1).cps).toBeCloseTo(g.rates(t + 1).baseCps * A.mult);
        const h = ready(seq(0.5));
        h.state.run.levels.oven = 10;
        pending(h, 'gamenight');
        const D = CHOICE.gamenight.decline;
        expect(h.answerChoice(t, 'decline')).toEqual({ kind: 'rush', cost: 0, mult: D.mult, seconds: D.sec });
    });

    it('street fair: the stall pays back more than it costs, as sales', () => {
        const g = ready(seq(0.5));
        g.state.run.levels.oven = 10;
        const t = T0 + 1000;
        pending(g, 'streetfest');
        const cost = g.choicePrice(t, 'streetfest');
        g.state.run.coins = cost;
        const earned = g.state.perm.lifetimeEarned;
        const out = g.answerChoice(t, 'accept');
        expect(out?.kind).toBe('stall');
        const coins = out && out.kind === 'stall' ? out.coins : 0;
        expect(coins).toBeGreaterThan(cost);
        expect(g.state.run.coins).toBeCloseTo(coins);
        expect(g.state.perm.lifetimeEarned).toBeCloseTo(earned + coins);
        pending(g, 'streetfest');
        expect(g.answerChoice(t, 'decline')).toEqual({ kind: 'declined' });
    });

    it('saves the countdown and new buff kinds', () => {
        const g = ready(seq(0, 0, 0.5));
        g.tick(T0 + 1500);
        g.state.run.coins = 1e9;
        g.answerChoice(T0 + 1500, 'accept');
        const loaded = deserialize(serialize(g.state), T0 + 2000)!;
        expect(loaded.buffs.map(b => b.kind)).toEqual(['shoot']);
        expect(loaded.buffs[0].then?.mult).toBe(CHOICE.influencer.rushMult);
        expect(loaded.choiceInSec).toBeCloseTo(g.state.choiceInSec);
    });
});

describe('tycoon reward', () => {
    it('raises all production permanently', () => {
        const g = game();
        g.state.run.levels.oven = 10;
        const before = g.rates(T0).baseCps;
        g.state.perm.tycoonAt = T0;
        expect(g.rates(T0).baseCps).toBeCloseTo(before * TYCOON_REWARD.globalMult);
    });
});

describe('first-session guide', () => {
    it('walks tap, first craft upgrade, first hire, then stops', () => {
        const g = game();
        expect(tutorialStep(g.state)).toEqual({ kind: 'tap' });
        g.tap(T0);
        expect(tutorialStep(g.state)).toBeNull();
        g.state.run.coins = 10;
        expect(tutorialStep(g.state)).toEqual({ kind: 'upgrade', target: 'tap' });
        g.buyLevels('tap');
        g.state.run.coins = 200;
        expect(tutorialStep(g.state)).toEqual({ kind: 'hire', target: 'apprentice' });
        g.buyLevels('apprentice');
        g.state.run.coins = 1e9;
        expect(tutorialStep(g.state)).toBeNull();
    });

    it('never shows after a start-over', () => {
        const g = game();
        g.state.perm.prestigeCount = 1;
        expect(tutorialStep(g.state)).toBeNull();
    });
});

describe('audio wiring', () => {
    it('has an mp3 in the audio bundle for every sound and the music', async () => {
        const { existsSync } = await import('node:fs');
        const { resolve } = await import('node:path');
        const { AUDIO, FEEDBACK } = await import('../../assets/scripts/config/audio');
        const dir = resolve(__dirname, '../../assets/bundles/audio');
        const sounds = new Set([AUDIO.music, ...Object.values(FEEDBACK).flatMap(f => (f.sound ? [f.sound] : []))]);
        for (const s of sounds) expect(existsSync(`${dir}/${s}.mp3`), s).toBe(true);
    });
});

describe('achievements page', () => {
    it('shows every achievement as a badge, with the review stars', () => {
        const g = game();
        g.state.perm.achievements = ['firstSale', 'heritage'];
        const v = achievementsView(g.state);
        expect(v.badges.map(b => b.def.id)).toEqual(ACHIEVEMENTS.map(a => a.id));
        expect(v.badges.filter(b => b.done).map(b => b.def.id)).toEqual(['firstSale', 'heritage']);
        expect(v.stars).toBe(2);
        expect(v.total).toBe(ACHIEVEMENTS.length);
        expect(v.nextReview).toEqual({ at: REVIEWS[0].stars, from: 0 });
        expect(v.reviewBonusPct).toBe(0);
    });

    it('gives every achievement one of the eight badges', () => {
        const kinds = new Set(ACHIEVEMENTS.map(badgeOf));
        expect([...kinds].sort()).toEqual(['drone', 'globe', 'legacy', 'money', 'oven', 'pizza', 'staff', 'tap']);
    });

    it('counts what bought review cards add', () => {
        const g = game();
        g.state.perm.achievements = ACHIEVEMENTS.slice(0, 20).map(a => a.id);
        const first = CARDS.find(c => c.effect.kind === 'reviews')!;
        g.state.run.cards.push(first.id);
        const per = (first.effect as { perStar: number }).perStar;
        expect(achievementsView(g.state).reviewBonusPct).toBe(Math.round(20 * per * 100));
    });
});

describe('popup art wiring', () => {
    it('draws only sprites that exist in the popups bundle', () => {
        const all = [...Object.values(POPUP_PAGES).flat(), ...BREAKTHROUGH_FX.row, ...BREAKTHROUGH_FX.bread.map(g => ({ kind: 'sprite' as const, sprite: g.sprite }))];
        for (const e of all) {
            if (e.kind !== 'sprite') continue;
            // Shared kit parts (ui/...) ship in resources and are always loaded.
            if (e.sprite.startsWith('ui/')) {
                expect(existsSync(`../../assets/resources/${e.sprite}.png`)).toBe(true);
                continue;
            }
            const name = e.sprite.replace(/^popups\//, '');
            expect(POPUP_FRAMES).toContain(name);
            expect(existsSync(`../../assets/bundles/popups/${name}.png`)).toBe(true);
        }
    });

    it('has a name, line, badge, row and tick for every achievement', () => {
        const ids = new Set(POPUP_PAGES.achievements.map(e => e.id));
        for (const a of STORY_ACHIEVEMENTS) for (const k of ['name', 'desc', 'badge', 'row', 'done']) expect(ids.has(`${k}_${a.id}`)).toBe(true);
    });
});
