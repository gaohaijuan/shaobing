import { t } from './locale';

// Which systems open, one at a time (docs/design/unlock-pacing.md; producer
// 2026-12-01: "让玩家熟悉一个玩法后形成肌肉记忆，然后解锁下一项……不要把功能
// 开放拖的太久，也不要一股脑给一堆玩法"). Each system's own condition (config
// lab/world/pantry/pass/festival/dynasty, a restart that pays for Legacy)
// makes it ready; the queue then opens the first ready one in `order` once
// `gapSec` of play has passed since the last opened, and the player has
// looked at that one (or `unseenWaitSec` has passed: a page never opened does
// not hold the rest back for ever).
export type FeatureId = 'lab' | 'world' | 'legacy' | 'pantry' | 'pass' | 'festival' | 'dynasty';

export const UNLOCK = {
    order: ['lab', 'world', 'legacy', 'pantry', 'pass', 'festival', 'dynasty'] as readonly FeatureId[],
    // Seconds of play (the game open; time away does not count).
    gapSec: 480,
    unseenWaitSec: 1200,
};

// The first look at a system's page: what it is for and the one thing to do
// there (shown once, over the page). Chinese lines stay within 16 characters:
// the dialog fits that many per line. The guide hand points at its button
// until then.
// 优化稿 51–57: a picture over the words, the system's own button icon drawn
// large (existing art, nothing new drawn); its place in the body area.
export const FEATURE_ART: Record<FeatureId, string> = {
    lab: 'ui/stall/icon_flask', pantry: 'ui/stall/icon_pantry', world: 'ui/stall/icon_globe', legacy: 'ui/stall/icon_scroll',
    pass: 'ui/stall/icon_pass', festival: 'ui/stall/icon_festival', dynasty: 'ui/stall/icon_crown',
};
export const FEATURE_ART_BOX = { top: 4, h: 140, gap: 16 };

export const FEATURE_INTRO: Record<FeatureId, { title: string; body: string }> = {
    lab: {
        title: t('研发厨房', 'Test Kitchen'),
        body: t(
            '选一项研究，点开始。\n研究自己倒计时，离线也照样进行。\n研究完成后，这一轮披萨卖得更快。',
            'Pick a study and tap Start.\nIt counts down on its own, even while you are away.\nWhen it finishes, pizza sells faster for the rest of this run.',
        ),
    },
    world: {
        title: t('全球分店', 'World Branches'),
        body: t(
            '在地图上选一座城市开分店。\n分店要建好几天，开工后回来看看。\n每家分店永久加成，开满当首富。',
            'Pick a city on the map and build a branch.\nA branch takes days to build: start it and check back.\nEvery branch gives a lasting bonus, and you need them all to become the World\'s Richest.',
        ),
    },
    legacy: {
        title: t('传承', 'Legacy'),
        body: t(
            '重新开张：金币和设备清零，\n换来秘方点，点秘方树永久加成。\n划算的时候，这里会提醒你。',
            'Start over: this run\'s coins and upgrades reset, and you get recipe points.\nSpend them on the recipe tree for lasting bonuses; the next run goes much faster.\nThis page tells you when a restart is worth it.',
        ),
    },
    pantry: {
        title: t('秘制配料', 'Pantry'),
        body: t(
            '每天免费开一次配料箱，得碎片。\n碎片攒够就能给配料升级。\n配料加成永久保留，重开也不丢。',
            'Open a free crate every day for ingredient shards.\nCollect enough shards to level up an ingredient.\nIngredient bonuses are kept for good, even when you start over.',
        ),
    },
    pass: {
        title: t('美食季票', 'Season Pass'),
        body: t(
            '每日任务和登录都能攒季票经验。\n每升一级都有奖励，到这里领取。\n一季四周，结束后开始新一季。',
            'Daily tasks and logging in earn season XP.\nEvery level has a reward: claim it here.\nA season lasts four weeks, then a new one begins.',
        ),
    },
    festival: {
        title: t('美食节', 'Food Festival'),
        body: t(
            '周末美食节开幕了！\n节日小摊自己赚金币，离线也赚。\n升级小摊，过五个阶段领奖励。',
            'The weekend Food Festival is on!\nIts stalls earn festival coins on their own, even while you are away.\nUpgrade the stalls and pass all five stages for rewards.',
        ),
    },
    dynasty: {
        title: t('王朝', 'Dynasty'),
        body: t(
            '你成了世界首富！\n秘方点换奖章，奖章买永久加成。\n入口在传承页右上角。',
            'You are the World\'s Richest!\nDynasty turns recipe points into medals, and medals buy lasting bonuses.\nFind it at the top right of the Legacy page.',
        ),
    },
};

export const FEATURE_INTRO_OK = t('知道了', 'Got it');

// The news bar while the guide hand points at a newly opened system's button
// (until its page is opened).
export const FEATURE_NEWS: Record<FeatureId, string> = {
    lab: t('研发厨房开放了！点下面的“研发”看看。', 'The Test Kitchen is open! Tap Lab below.'),
    world: t('全球分店开放了！点下面的“全球”看看。', 'World Branches are open! Tap World below.'),
    legacy: t('传承开放了！点下面的“传承”看看。', 'Legacy is open! Tap Legacy below.'),
    pantry: t('秘制配料开放了！点下面的“配料”看看。', 'The Pantry is open! Tap Pantry below.'),
    pass: t('美食季票开放了！点左上角的季票看看。', 'The Season Pass is open! Tap the Pass button at the top left.'),
    festival: t('美食节开幕了！点左上角的美食节看看。', 'The Food Festival is on! Tap it at the top left.'),
    dynasty: t('王朝开放了！点“传承”，再点右上角。', 'Dynasty is open! Tap Legacy below, then the top right.'),
};
