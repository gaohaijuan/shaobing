// News ticker lines. Rank lines rotate while the player is at that story rank
// or later (never earlier, so space jokes do not show up at the street stall).
import { t } from './locale';
import { AD_BOX } from './ads';

// Gift box wording follows config/ads, so the offer never promises more than
// the box pays (1.1 cut coins 2 h -> 30 min while the text still said 2 h).
const adReward = <K extends string>(kind: K) => AD_BOX.rewards.find(r => r.kind === kind)!;
const AD_COINS_SEC = (adReward('coins') as { cpsSec: number }).cpsSec;
const AD_RUSH = adReward('rush') as { mult: number; durationSec: number };
const AD_GEMS = (adReward('gems') as { amount: number }).amount;
// A count of one reads singular ("1 dynasty medals" showed in UI round 6).
const one = (n: string | number, word: string): string => `${n} ${String(n) === '1' ? word : word + 's'}`;
const span = (sec: number, zh: boolean): string => sec >= 3600 && sec % 3600 === 0
    ? (zh ? `${sec / 3600} 小时` : `${sec / 3600} h`)
    : (zh ? `${Math.round(sec / 60)} 分钟` : `${Math.round(sec / 60)} min`);

export const NEWS_BY_RANK: readonly string[][] = t([
    // 路边小摊
    ['你有一辆披萨车，和一个不太现实的目标。', '第一位顾客说：还挺香。', '表弟答应来帮忙，前提是披萨管够。'],
    // 街区披萨王
    ['隔壁咖啡馆开始研究你的烤炉。', '午饭高峰的队伍排到了公交站。', '有人问你收不收徒弟。'],
    // 主街大老板
    ['本地美食协会发现，你的产量已经不太像一家小店了。', '外卖小哥开始专门绕路经过你的店。'],
    // 城市人气王
    ['城市美食榜把你排在第一，第二名点了一份来研究。', '本市的出租车司机都知道你家怎么走。'],
    // 连锁餐饮大亨
    ['财经记者连问三次：您确定主业只有披萨？', '芝士供应商给你寄了感谢信。'],
    // 全国品牌
    ['全国的机场都在问：你们什么时候来开店？', '你的披萨盒上了热门电视剧，导演坚称不是广告。'],
    // 全球食品巨头
    ['专家宣布披萨不是新能源，电厂暂未回应。', '多国午饭时间开始向你看齐。'],
    // 世界首富
    ['宇航员申请增加一个窗口：取披萨窗口。', '记者问你有什么秘诀。你说：趁热卖。'],
], [
    ['You have one pizza cart and a slightly unrealistic goal.', 'Your first customer says: "Not bad, actually."', 'Your cousin agrees to help, as long as the pizza is free.'],
    ['The café next door is studying your oven.', 'The lunch rush now reaches the bus stop.', 'Someone asks if you take apprentices.'],
    ['The local food guild says your output no longer looks like a small shop.', 'Delivery riders now take the long way just to pass your shop.'],
    ['The city food guide ranks you first. Second place ordered a pizza to investigate.', 'Every taxi driver in town knows the way to your shop.'],
    ['A finance reporter asks three times: "Pizza is really your only business?"', 'Your cheese supplier sent you a thank-you card.'],
    ['Airports across the country ask when you are opening a branch.', 'Your pizza box appeared in a hit TV show. The director insists it was not an ad.'],
    ['Experts confirm pizza is not a renewable energy source. Power plants decline to comment.', 'Lunchtime around the world is starting to follow your schedule.'],
    ['Astronauts request one more hatch: a pizza pickup hatch.', 'Asked for your secret, you say: "Sell it hot."'],
]);

export const NEWS_EVENTS = t({
    firstOven: '你终于腾出了双手，可以认真研究怎么赚更多钱。',
    // The multiplier counts the rush recipes (it used to say ×2 whatever they added).
    morningRush: (mult: number) => `饭点高峰到了！顾客排起长队，全部产量×${+mult.toFixed(2)}。`,
    newUnit: (unit: string, meaning: string) => `财务第一次见到「${unit}」这个单位：${meaning}。`,
    rankUp: (name: string) => `恭喜晋升：${name}！`,
    offline: (duration: string, amount: string) => `你离开的${duration}里，店里卖出了${amount}张披萨。`,
    tycoon: '你成为了世界首富。记者问你有什么秘诀，你说：趁热卖。',
    goldenSpawn: '礼物无人机来了！快点它！',
    goldenCalled: '金手指！你把礼物无人机叫来了！',
    combo: (n: number) => `连击${n}`,
    burst: '一气呵成！',
    critTag: (mult: number) => `暴击 ×${mult}`,
    doubleTag: '双饼 ×2',
    frenzy: (mult: number) => `大家突然决定，今天午饭只吃披萨。全部产量×${mult}！`,
    livestream: (mult: number) => `直播间一致要求：再来一张！点击产量×${mult}！`,
    bulkOrder: (amount: string) => `神秘团购大单：先来一车！进账${amount}。`,
    // Starting over has become worth it (core/rules prestigeWorthwhile).
    legacyReady: (points: string) => `可以传承了！现在重新开张能领${points}点秘方，产量永久提高。点下方“传承”看看。`,
}, {
    firstOven: 'Your hands are finally free to work out how to make more money.',
    morningRush: (mult: number) => `Rush hour! Customers line up. All production ×${+mult.toFixed(2)}.`,
    newUnit: (unit: string, meaning: string) => `Accounting just met a new unit: ${meaning}.`,
    rankUp: (name: string) => `Promoted: ${name}!`,
    offline: (duration: string, amount: string) => `While you were away for ${duration}, the shop sold ${amount} pizzas.`,
    tycoon: 'You are the richest person in the world. Asked for your secret, you say: "Sell it hot."',
    goldenSpawn: 'A gift drone is here! Tap it, quick!',
    goldenCalled: 'Golden Touch! You called a gift drone!',
    combo: (n: number) => `Combo ${n}`,
    burst: 'In one breath!',
    critTag: (mult: number) => `CRIT ×${mult}`,
    doubleTag: 'Double ×2',
    frenzy: (mult: number) => `Everyone suddenly decides it is pizza for lunch today. All production ×${mult}!`,
    livestream: (mult: number) => `The livestream chat demands: one more! Tap output ×${mult}!`,
    bulkOrder: (amount: string) => `Mystery bulk order: a whole truckload! +${amount}.`,
    legacyReady: (points: string) => `Time to pass on! Start over now for ${one(points, 'recipe point')} and a permanent boost. Tap Legacy below.`,
});

// Gift drone ad boxes and the business boost (monetization.md 1-2).
export const DRONE_TEXT = t({
    title: '礼物盒！',
    reward: { coins: `${span(AD_COINS_SEC, true)}的营业额`, rush: `全部产量 ×${AD_RUSH.mult}\n${span(AD_RUSH.durationSec, true)}`, blazeReady: '火力全开立刻冷却', gems: `${AD_GEMS} 颗钻石` } as Record<string, string>,
    watch: '看广告领取',
    decline: '算了',
    consolation: `（不看也有 ${span(AD_BOX.consolationCpsSec, true)}营业额）`,
    got: { coins: (n: string) => `礼物盒：进账 ${n}！`, rush: `礼物盒：全部产量 ×${AD_RUSH.mult}，持续 ${span(AD_RUSH.durationSec, true)}！`, blazeReady: '礼物盒：火力全开可以再开了！', gems: (n: number) => `礼物盒：获得 ${n} 颗钻石！`, consolation: (n: string) => `礼物盒：进账 ${n}。` },
    noAds: '今天的广告次数用完了，明天再来。',
}, {
    title: 'Gift Box!',
    reward: { coins: `+${span(AD_COINS_SEC, false)} of sales`, rush: `All production ×${AD_RUSH.mult}\nfor ${span(AD_RUSH.durationSec, false)}`, blazeReady: 'Full Blast ready now', gems: `+${AD_GEMS} gems` } as Record<string, string>,
    watch: 'Watch ad',
    decline: 'No thanks',
    consolation: `(+${span(AD_BOX.consolationCpsSec, false)} of sales)`,
    got: { coins: (n: string) => `Gift box: +${n}!`, rush: `Gift box: all production ×${AD_RUSH.mult} for ${span(AD_RUSH.durationSec, false)}!`, blazeReady: 'Gift box: Full Blast is ready again!', gems: (n: number) => `Gift box: +${n} gems!`, consolation: (n: string) => `Gift box: +${n}.` },
    noAds: 'No more ads today. Come back tomorrow.',
});

export const BOOST_TEXT = t({
    title: '营业加速',
    body: (left: string, max: string) => `全部产量 ×2，离线也算。\n剩余 ${left}（最多 ${max}）`,
    watch: '看广告 +2 小时',
    full: '营业加速已经满了。',
    added: (left: string) => `营业加速！全部产量 ×2，剩余 ${left}`,
    close: '关闭',
    badge: '×2',
    effect: '全部产量 ×2',
}, {
    title: 'Business Boost',
    body: (left: string, max: string) => `All production ×2, even while away.\n${left} left (up to ${max})`,
    watch: 'Watch ad +2 h',
    full: 'The boost is full.',
    added: (left: string) => `Business boost! All production ×2, ${left} left`,
    close: 'Close',
    badge: '×2',
    effect: 'All production ×2',
});

// Gem shop and daily page (approved G1 / T1).
export const SHOP_TEXT = t({
    title: '商店',
    warp: (h: number) => `时间跳跃 ${h} 小时`,
    refill: '火力全开冷却',
    licence: (n: string) => `营业执照 ${n}`,
    licenceBonus: (pct: number) => `全部产量 +${pct}%`,
    owned: '已拥有',
    vip: '免广告 VIP',
    starter: '新手礼包',
    restore: '恢复购买',
    noGems: '钻石不够。',
    noWarps: '今天的时间跳跃次数用完了。',
    notNow: '现在用不上。',
    warped: (coins: string) => `时间跳跃！进账 ${coins}`,
    bought: '购买成功！',
    failed: '购买没有完成。',
    restored: '已恢复购买。',
}, {
    title: 'Shop',
    warp: (h: number) => `Time Warp ${h} h`,
    refill: 'Full Blast Refill',
    licence: (n: string) => `Business License ${n}`,
    licenceBonus: (pct: number) => `+${pct}% production`,
    owned: 'Owned',
    vip: 'No Ads VIP',
    starter: 'Starter Pack',
    restore: 'Restore Purchases',
    noGems: 'Not enough gems.',
    noWarps: 'No more time warps today.',
    notNow: 'Nothing to refill right now.',
    warped: (coins: string) => `Time warp! +${coins}`,
    bought: 'Purchase complete!',
    failed: 'The purchase did not go through.',
    restored: 'Purchases restored.',
});

export const DAILY_TEXT = t({
    title: '每日任务',
    // The round button's name plate.
    button: '每日',
    day: (n: number) => `第 ${n} 天`,
    task: {
        taps: (n: string) => `点大披萨 ${n} 次`,
        levels: (n: string) => `升级 ${n} 次`,
        drones: (n: string) => `点中 ${n} 架礼物无人机`,
        cards: (n: string) => `买 ${n} 张升级卡`,
        earned: (n: string) => `今天赚 ${n}`,
    },
    claim: '领取',
    weekly: (n: number, of: number) => `每周 ${n}/${of}`,
    login: (gems: number, coins: string) => [gems > 0 ? `${gems} 颗钻石` : '', coins ? `进账 ${coins}` : ''].filter(Boolean).join('，'),
    got: (what: string) => `每日奖励：${what}！`,
    gems: (n: number) => `+${n} 钻石`,
    ready: '今天的登录奖励可以领了！',
}, {
    title: 'Daily Tasks',
    button: 'Daily',
    day: (n: number) => `Day ${n}`,
    task: {
        taps: (n: string) => `Tap the pizza ${n} times`,
        levels: (n: string) => `Buy ${n} upgrades`,
        drones: (n: string) => `Catch ${n} gift drones`,
        cards: (n: string) => `Buy ${n} upgrade cards`,
        earned: (n: string) => `Earn ${n}`,
    },
    claim: 'Claim',
    weekly: (n: number, of: number) => `Weekly ${n}/${of}`,
    login: (gems: number, coins: string) => [gems > 0 ? `${gems} gems` : '', coins ? `+${coins}` : ''].filter(Boolean).join(', '),
    got: (what: string) => `Daily reward: ${what}!`,
    gems: (n: number) => `+${n} gems`,
    ready: "Today's login reward is ready!",
});

// 火力全开 button and its dialog.
export const BLAZE_TEXT = t({
    name: '火力全开',
    running: (sec: number) => `${sec}秒`,
    started: '火力全开！披萨自己往外飞！',
    trialStarted: (sec: number) => `满级火力全开${sec}秒，开烤！`,
    ended: '火力全开结束，炉子歇一歇。',
    title: '火力全开',
    learn: '在「手艺」里学会它。',
    cooling: (time: string) => `炉子降温中，${time}后可再开。`,
    trialOffer: (sec: number) => `看段视频，免费体验${sec}秒。`,
    trialWait: (time: string) => `视频体验${time}后可再看。`,
    watch: '看视频',
    ok: '知道了',
    adFailed: '视频没看完，这次不算。',
}, {
    name: 'Full Blast',
    running: (sec: number) => `${sec}s`,
    started: 'Full Blast! Pizzas fly out on their own!',
    trialStarted: (sec: number) => `Max-level Full Blast for ${sec} seconds. Fire it up!`,
    ended: 'Full Blast is over. The oven needs a break.',
    title: 'Full Blast',
    learn: 'Learn it under Craft.',
    cooling: (time: string) => `Cooling down. Ready in ${time}.`,
    trialOffer: (sec: number) => `A video gives a ${sec}-second trial.`,
    trialWait: (time: string) => `Video trial again in ${time}.`,
    watch: 'Watch',
    ok: 'OK',
    adFailed: 'The video did not finish, so it does not count.',
});

// Heritage (传承) panel and start-over dialog.
export const HERITAGE_TEXT = t({
    title: '祖传秘方',
    pointsLabel: '秘方点',
    bonusLine: (pct: number) => `全部产量 +${pct}%`,
    restartWhat: '现在重新开张',
    restartWhen: '可得秘方点',
    nextPointShort: (need: string) => `下一点还差 ${need}`,
    start: '重新开张',
    close: '关闭',
    points: (n: string) => `秘方点 ${n}`,
    bonus: (claimed: string, pct: string) => `已领取 ${claimed} 点 · 全部产量 ${pct}`,
    restartTitle: '重新创业',
    gain: (n: string) => `现在传承可得 ${n} 秘方点`,
    nextPoint: (need: string) => `距下一点还差 ${need} 经营额`,
    keepTitle: '保留：',
    resetTitle: '重置：',
    listSep: '、',
    action: '传承并重新开张',
    after: (now: string, next: string) => `传承后：全部产量 ${now} → ${next}`,
    help: '?',
    helpTitle: '传承说明',
    helpBody: (pct: number) => `传承就是带着秘方重新开张。\n\n<color=#E22418>重置：</color>金币、手艺、设备、员工\n<color=#0C750B>保留：</color>秘方点、秘方、成就、生涯成绩\n\n每领 1 点秘方，全部产量\n永久提高 ${pct}%，花掉的也算。\n秘方可以一级一级往上升，\n越往上越贵。`,
    perkLabel: (name: string, cost: number) => `${name} · ${cost}点`,
    perkLevel: (level: number, max: number) => `Lv.${level}/${max}`,
    perkMax: '满级',
    perkNow: (text: string) => `现在：${text}`,
    perkNext: (text: string, first: boolean) => `${first ? '学会后' : '下一级'}：${text}`,
    perkAsk: (cost: string, points: string, first: boolean) => `${first ? '学会' : '升一级'}要用 ${cost} 点秘方（现有 ${points} 点）`,
    perkShort: (cost: string, short: string) => `需要 ${cost} 点秘方，还差 ${short} 点`,
    perkLocked: (u?: { need: number; have: number; branch: string }) => u ? `${u.branch}秘方共${u.need}级解锁（${u.have}/${u.need}）` : '',
    perkBought: (name: string, level: number, now: string) => `秘方「${name}」升到 ${level} 级！${now}`,
    perkBuy: (first: boolean) => (first ? '学会' : '升级'),
    ok: '好的',
    dialogTitle: '重新开张',
    chooseRoute: (n: string) => `本轮获得 ${n} 秘方点。选一条路线开新店：`,
    confirmFirst: (n: string) => `本轮获得 ${n} 秘方点。确定重新开张吗？`,
    pickRouteFirst: '先选一条路线，再开新店',
    pointsGain: (n: string) => `+${n} 秘方点`,
    pickRoute: '选一条路线开新店',
    cancel: '再想想',
    confirm: '就这么干',
    done: (n: number, pct: number) => `重新开张！带着${n}点秘方从头再来，全部产量+${pct}%`,
}, {
    title: 'Legacy',
    pointsLabel: 'Recipe points',
    bonusLine: (pct: number) => `All production +${pct}%`,
    restartWhat: 'points if you start',
    restartWhen: 'over now',
    nextPointShort: (need: string) => `Next point: ${need}`,
    start: 'Start Over',
    close: 'Close',
    points: (n: string) => `Recipe points ${n}`,
    bonus: (claimed: string, pct: string) => `${claimed} claimed · All production ${pct}`,
    restartTitle: 'Start Over',
    gain: (n: string) => `Claim now: +${n} pts`,
    nextPoint: (need: string) => `${need} more to next pt`,
    keepTitle: 'Keep: ',
    resetTitle: 'Reset: ',
    // Joins what resets and what stays (the Chinese 、 showed in English).
    listSep: ', ',
    action: 'Pass On & Reopen',
    after: (now: string, next: string) => `After: all production ${now} → ${next}`,
    help: '?',
    helpTitle: 'About Legacy',
    helpBody: (pct: number) => `Pass on your legacy to reopen with your family recipe.\n\n<color=#E22418>Reset:</color> coins, craft, ovens, staff\n<color=#0C750B>Keep:</color> recipe points, recipes, achievements, career stats\n\nEach recipe point claimed\nadds +${pct}% to all production\nfor good, even once spent.\nRecipes level up again and\nagain, each one dearer.`,
    perkLabel: (name: string, cost: number) => `${name} · ${cost} pts`,
    perkLevel: (level: number, max: number) => `Lv.${level}/${max}`,
    perkMax: 'MAX',
    perkNow: (text: string) => `Now: ${text}`,
    perkNext: (text: string, first: boolean) => `${first ? 'Once learned' : 'Next level'}: ${text}`,
    perkAsk: (cost: string, points: string, first: boolean) => `${first ? 'Learn' : 'Level up'} for ${one(cost, 'recipe point')} (you have ${points})`,
    perkShort: (cost: string, short: string) => `Needs ${one(cost, 'recipe point')}, ${short} short`,
    perkLocked: (u?: { need: number; have: number; branch: string }) => u ? `Opens at ${u.need} ${u.branch} levels (${u.have}/${u.need})` : '',
    perkBought: (name: string, level: number, now: string) => `${name} is now Lv.${level}! ${now}`,
    perkBuy: (first: boolean) => (first ? 'Learn' : 'Level up'),
    ok: 'OK',
    dialogTitle: 'Grand Reopening',
    chooseRoute: (n: string) => `You earned ${one(n, 'recipe point')}. Pick a route for the new shop:`,
    confirmFirst: (n: string) => `You earned ${one(n, 'recipe point')}. Reopen now?`,
    pickRouteFirst: 'Pick a route first, then reopen',
    pointsGain: (n: string) => `+${one(n, 'recipe point')}`,
    pickRoute: 'Pick a route for the new shop',
    cancel: 'Not yet',
    confirm: "Let's do it",
    done: (n: number, pct: number) => `Grand reopening! Starting over with ${one(n, 'recipe point')}, all production +${pct}%`,
});

// First-session guidance (core/tutorial).
export const TUTORIAL_TEXT = t({
    intro: '你有一辆披萨车，和一个不太现实的目标。',
    tap: '点一下大披萨，先卖出第一张披萨。',
    upgrade: '金币够了！点「升级」，让老板的手艺更熟练。',
    hire: (name: string) => `钱够请人了！点右上角的任务，带你去请个${name}，松手也能卖披萨。`,
}, {
    intro: 'You have one pizza cart and a slightly unrealistic goal.',
    tap: 'Tap the big pizza to make your first sale.',
    upgrade: 'Enough coins! Tap Upgrade to sharpen your craft.',
    hire: (name: string) => `You can afford help! Tap the task at the top right: it takes you to hire a ${name}.`,
});

export const ACHIEVEMENT_TEXT = t({
    unlocked: (name: string, desc: string) => `解锁成就「${name}」：${desc}`,
}, {
    unlocked: (name: string) => `Achievement: ${name}!`,
});

// Return-from-offline dialog (gameplay.md 11.1).
export const OFFLINE_TEXT = t({
    title: '欢迎回来',
    body: (duration: string, amount: string) => `你离开的${duration}里，\n店里卖出了 ${amount} 张披萨。`,
    capped: (hours: number) => `（离线最多按 ${hours} 小时结算）`,
    rate: (pct: number) => `离线时按 ${pct}% 的产量营业`,
    collect: '收下',
    watchAd: '双倍领取',
    adBonus: (amount: string) => `广告看完了，又多卖出 ${amount} 张披萨！`,
    canAfford: (goal: string) => `钱够了：${goal}`,
}, {
    title: 'Welcome Back',
    body: (duration: string, amount: string) => `While you were away for ${duration},\nthe shop sold ${amount} pizzas.`,
    capped: (hours: number) => `(Offline earnings count up to ${hours} h)`,
    rate: (pct: number) => `While away the shop runs at ${pct}% output`,
    collect: 'Collect',
    watchAd: 'Collect ×2',
    adBonus: (amount: string) => `Thanks for watching! ${amount} more pizzas sold!`,
    canAfford: (goal: string) => `You can afford: ${goal}`,
});

// Choice events (decisions.md 8).
export const CHOICE_TEXT = t({
    influencer: {
        title: '网红探店',
        body: (fee: string, seconds: number) => `一位美食网红想来拍你的披萨摊，\n招待费 ${fee} 金币。\n视频 ${seconds} 秒后上线，火了顾客会排长队。`,
        accept: (fee: string) => `欢迎来拍（${fee}）`,
        decline: '婉拒',
        shooting: (seconds: number) => `网红开拍了！视频 ${seconds} 秒后上线……`,
        cannotAfford: (fee: string) => `招待费要 ${fee} 金币，钱不够。`,
        boom: (mult: number, seconds: number) => `视频爆了！顾客排起长队，全部产量×${mult}，持续 ${seconds} 秒！`,
        flop: '视频没火，招待费就当交个朋友。',
        declined: '你婉拒了网红，继续安心烤披萨。',
    },
    poach: {
        title: '竞争对手挖师傅',
        body: (cost: string, seconds: number) => `街对面的披萨店想高薪挖走你的员工。\n花 ${cost} 金币可以留住他们；\n放人走的话，员工产量减半 ${Math.round(seconds / 60)} 分钟，对方会赔你一笔钱。`,
        accept: (cost: string) => `加薪留人（${cost}）`,
        decline: '放人走',
        kept: '你给员工涨了工资，大家干劲十足。',
        letGo: (refund: string, seconds: number) => `员工被挖走了一批，对方赔了 ${refund} 金币。${Math.round(seconds / 60)} 分钟后会招到新人。`,
        cannotAfford: (cost: string) => `金币不够 ${cost}，留不住人。`,
        cutEnded: '新员工到岗，员工产量恢复了。',
    },
    critic: {
        title: '美食评论家到访',
        body: (fee: string) => `一位知名美食评论家走进了店里。\n好好招待要花 ${fee} 金币，\n好评能多一颗好评星，全部产量×2 持续 5 分钟。`,
        accept: (fee: string) => `好好招待（${fee}）`,
        decline: '照常营业',
        reviewed: (stars: number, mult: number, minutes: number) => `评论家给了五星！好评星 +${stars}，全部产量×${mult} 持续 ${minutes} 分钟。`,
        declined: '评论家吃完就走了，没留下评价。',
        cannotAfford: (fee: string) => `招待要 ${fee} 金币，钱不够。`,
    },
    rain: {
        title: '雨天外卖暴增',
        body: (fee: string) => `下大雨了，外卖订单一下子涌进来。\n加派人手要 ${fee} 金币，外卖骑手产量×3；\n不加人也有×1.5，都持续 5 分钟。`,
        accept: (fee: string) => `加派人手（${fee}）`,
        decline: '现有人手',
        riders: (mult: number, minutes: number) => `外卖骑手冒雨出发！骑手产量×${mult}，持续 ${minutes} 分钟。`,
        cannotAfford: (fee: string) => `加派人手要 ${fee} 金币，钱不够。`,
    },
    gamenight: {
        title: '大赛之夜',
        body: (fee: string) => `今晚有场大比赛，大家都要订披萨。\n多备货要 ${fee} 金币：1 分钟内全部产量×5；\n少备货：2 分钟内全部产量×1.5。`,
        accept: (fee: string) => `多备货（${fee}）`,
        decline: '少备货',
        rush: (mult: number, seconds: number) => `订单爆了！全部产量×${mult}，持续 ${seconds} 秒。`,
        cannotAfford: (fee: string) => `备货要 ${fee} 金币，钱不够。`,
    },
    streetfest: {
        title: '街头美食节',
        body: (fee: string) => `街上要办美食节，摊位费 ${fee} 金币。\n摆摊能卖出约 5 分钟的产量，\n还能认识一批新顾客。`,
        accept: (fee: string) => `去摆摊（${fee}）`,
        decline: '这次不去',
        stall: (coins: string) => `美食节大卖！收入 ${coins} 金币。`,
        declined: '你留在店里，美食节下次再去。',
        cannotAfford: (fee: string) => `摊位费要 ${fee} 金币，钱不够。`,
    },
}, {
    influencer: {
        title: 'Food Influencer',
        body: (fee: string, seconds: number) => `A food influencer wants to film your pizza cart.\nHosting costs ${fee} coins.\nThe video goes live in ${seconds}s. If it blows up, the line will be huge.`,
        accept: (fee: string) => `Welcome! (${fee})`,
        decline: 'No thanks',
        shooting: (seconds: number) => `Filming! The video goes live in ${seconds}s...`,
        cannotAfford: (fee: string) => `Hosting costs ${fee} coins. Not enough.`,
        boom: (mult: number, seconds: number) => `The video went viral! All production ×${mult} for ${seconds}s!`,
        flop: 'The video flopped. Call the fee a new friendship.',
        declined: 'You turned down the influencer and kept baking.',
    },
    poach: {
        title: 'Staff Poaching',
        body: (cost: string, seconds: number) => `The pizzeria across the street wants to lure your staff away.\nPay ${cost} coins to keep them,\nor let them go: staff output is halved for ${Math.round(seconds / 60)} min, and the rival pays you off.`,
        accept: (cost: string) => `Give a raise (${cost})`,
        decline: 'Let them go',
        kept: 'You gave everyone a raise. Spirits are high.',
        letGo: (refund: string, seconds: number) => `Some staff left. The rival paid you ${refund} coins. New hires arrive in ${Math.round(seconds / 60)} min.`,
        cannotAfford: (cost: string) => `Not enough coins for ${cost}. They left.`,
        cutEnded: 'New hires are in. Staff output is back to normal.',
    },
    critic: {
        title: 'Food Critic',
        body: (fee: string) => `A famous food critic just walked in.\nTreating them well costs ${fee} coins.\nA rave review: +1 review star and all production ×2 for 5 min.`,
        accept: (fee: string) => `Treat them (${fee})`,
        decline: 'Not today',
        reviewed: (stars: number, mult: number, minutes: number) => `Five stars! Review stars +${stars}, all production ×${mult} for ${minutes} min.`,
        declined: 'The critic ate and left without a word.',
        cannotAfford: (fee: string) => `Treating the critic costs ${fee} coins. Not enough.`,
    },
    rain: {
        title: 'Rainy Day Rush',
        body: (fee: string) => `It's pouring, and delivery orders are flooding in.\nExtra hands cost ${fee} coins: riders ×3.\nWithout them riders still get ×1.5. Either way for 5 min.`,
        accept: (fee: string) => `Extra hands (${fee})`,
        decline: 'No extra',
        riders: (mult: number, minutes: number) => `Riders head out in the rain! Rider output ×${mult} for ${minutes} min.`,
        cannotAfford: (fee: string) => `Extra hands cost ${fee} coins. Not enough.`,
    },
    gamenight: {
        title: 'Big Game Night',
        body: (fee: string) => `There's a big game tonight and everyone wants pizza.\nStock up for ${fee} coins: all production ×5 for 1 min.\nOr stock light: all production ×1.5 for 2 min.`,
        accept: (fee: string) => `Stock up (${fee})`,
        decline: 'Stock light',
        rush: (mult: number, seconds: number) => `Orders are pouring in! All production ×${mult} for ${seconds}s.`,
        cannotAfford: (fee: string) => `Stocking up costs ${fee} coins. Not enough.`,
    },
    streetfest: {
        title: 'Street Food Fair',
        body: (fee: string) => `The street food fair is in town. A stall costs ${fee} coins.\nIt sells about 5 minutes of production\nand brings in new customers.`,
        accept: (fee: string) => `Get a stall (${fee})`,
        decline: 'Skip it',
        stall: (coins: string) => `Sold out at the fair! +${coins} coins.`,
        declined: 'You stayed in the shop. Maybe next time.',
        cannotAfford: (fee: string) => `A stall costs ${fee} coins. Not enough.`,
    },
});

// Upgrade row buttons and levels.
export const ROW_TEXT = t({
    upgrade: '升级',
    acquire: '获得',
    learn: '学会',
    maxed: '满级',
    notOwned: '未获得',
    notLearned: '未学会',
    locked: '未解锁',
    buy: '购买',
    // Several levels at one press.
    levels: (n: number) => `+${n}级`,
}, {
    upgrade: 'Upgrade',
    acquire: 'Get',
    learn: 'Learn',
    maxed: 'MAX',
    notOwned: 'Not owned',
    notLearned: 'Not learned',
    locked: 'Locked',
    buy: 'Buy',
    levels: (n: number) => `+${n} Lv`,
});

export const GOAL_DONE = t('生意越做越大，继续加油！', 'Business is booming. Keep it up!');
// The goal block is narrow: its heading, then the item's name with the
// level to reach on its own line.
export const GOAL_TITLE = t('下一步', 'Next');
// A new game's first task, before the first craft level is affordable.
export const TASK_TEXT = t({
    earn: '点披萨赚金币',
    earnGoal: (n: string) => `攒够 ${n} 金币`,
}, {
    earn: 'Tap for Coins',
    earnGoal: (n: string) => `Earn ${n} coins`,
});

export const SETTINGS_TEXT = t({
    title: '设置',
    names: { music: '音乐', sfx: '音效', vibration: '振动' },
    row: (name: string, on: boolean) => `${name}：${on ? '开' : '关'}`,
    language: (name: string) => `语言：${name}`,
    done: '好的',
    on: '开',
    off: '关',
    languageTitle: '语言',
    avatar: '老板头像',
    reset: '删除存档',
    resetTitle: '删除存档',
    // Lines wrap at the dialog's width; only the paragraph break is fixed.
    resetBody: '清空全部进度：金币、设备、员工、秘方、成就、钻石、分店、配料……回到第一次打开游戏的样子。\n\n语言和声音设置保留。这一步不能撤销。',
    resetNo: '取消',
    resetYes: '删除',
}, {
    title: 'Settings',
    names: { music: 'Music', sfx: 'Sound', vibration: 'Vibration' },
    row: (name: string, on: boolean) => `${name}: ${on ? 'On' : 'Off'}`,
    language: (name: string) => `Language: ${name}`,
    done: 'OK',
    on: 'ON',
    off: 'OFF',
    languageTitle: 'Language',
    avatar: 'Boss Avatar',
    reset: 'Delete save',
    resetTitle: 'Delete Save',
    resetBody: 'Clears all progress: coins, ovens, staff, recipes, achievements, gems and more. The game starts as on the first launch.\n\nLanguage and sound settings stay. This cannot be undone.',
    resetNo: 'Cancel',
    resetYes: 'Delete',
});

// Becoming world-richest (gameplay.md 10.2).
export const TYCOON_TEXT = t({
    title: '世界首富',
    body: '你成为了世界首富。\n记者问你有什么秘诀。\n你说：“趁热卖。”',
    rewards: (pct: number) => `获得：首富奖杯 · 称号「世界首富」\n全部产量永久 +${pct}%`,
    next: '地球的披萨市场，已经装不下你了。\n轨道烤炉已开放。',
    ok: '继续经营',
}, {
    title: "World's Richest",
    body: 'You\'re the world\'s richest now.\nA reporter asks for your secret.\nYou say: "Sell it hot."',
    rewards: (pct: number) => `Rewards: Billionaire trophy · title "World's Richest"\nAll production +${pct}% for good`,
    next: "Earth's pizza market can no longer hold you.\nThe Orbital Oven is now available.",
    ok: 'Keep going',
});

// The news pill under the entry bar shows a news line this often, for this
// long, when nothing else (a toast, the tutorial step) is showing.
export const NEWS_ROTATE_SEC = 40;
export const NEWS_SHOW_SEC = 4;

// Entry bar pills of systems not open yet say how they open.
export const ENTRY_LOCKED = t({
    rank: (title: string) => `称号达到“${title}”后开放`,
    item: (name: string) => `买下${name}后开放`,
    restarts: (n: number) => `传承重开 ${n} 次后开放`,
}, {
    rank: (title: string) => `Opens at the title ${title}`,
    item: (name: string) => `Opens once you buy the ${name}`,
    restarts: (n: number) => `Opens after you Start Over ${n} time${n === 1 ? '' : 's'}`,
});

// The question before gems or medals are spent (view/confirm). Small gem
// amounts go through without asking; medals always ask.
export const SPEND_CONFIRM = { fromGems: 50 };
export const SPEND_CONFIRM_TEXT = t({
    title: '确认花费',
    gems: (n: string, what: string) => `花 ${n} 颗钻石：${what}？`,
    medals: (n: string, what: string) => `花 ${n} 枚勋章：${what}？`,
    coins: (n: string, what: string) => `花 ${n} 金币：${what}？`,
    yes: '确定',
    no: '取消',
    what: {
        speedBuild: '分店立即建好',
        branch: (city: string, hours: string) => `在${city}开分店（建造 ${hours}，期间不能开别的分店）`,
        speedStudy: '研究立即完成',
        pass: '解锁本季高级通行证',
        festivalWarp: '立即获得美食节收入',
        warp: (hours: number) => `立即获得 ${hours} 小时的营业额`,
        blazeRefill: '火力全开立即冷却',
        licence: (name: string) => `购买${name}`,
        market: (name: string) => `购买${name}`,
        dynasty: (name: string) => `解锁${name}`,
    },
}, {
    title: 'Confirm',
    gems: (n: string, what: string) => `Spend ${n} gems: ${what}?`,
    medals: (n: string, what: string) => `Spend ${one(n, 'medal')}: ${what}?`,
    coins: (n: string, what: string) => `Spend ${n} coins: ${what}?`,
    yes: 'Yes',
    no: 'Cancel',
    what: {
        speedBuild: 'finish the branch now',
        branch: (city: string, hours: string) => `open a branch in ${city} (builds for ${hours}; no other branch meanwhile)`,
        speedStudy: 'finish the study now',
        pass: 'unlock this season\'s premium pass',
        festivalWarp: 'get festival earnings now',
        warp: (hours: number) => `get ${hours} hours of sales now`,
        blazeRefill: 'cool Full Blast down now',
        licence: (name: string) => `buy ${name}`,
        market: (name: string) => `buy ${name}`,
        dynasty: (name: string) => `unlock ${name}`,
    },
});

// The neutral age question (core/consent): three answers alike, none
// preselected, no way round it, nothing hinting that one pays better.
export const AGE_TEXT = t({
    title: '你的年龄',
    intro: '请选择你的年龄段，以便提供适合你的游戏体验。',
    options: ['12 岁及以下', '13–17 岁', '18 岁及以上'],
    confirm: '确定',
    pick: '请先选择一项',
}, {
    title: 'Your Age',
    intro: 'Choose your age group so we can suit the game to you.',
    options: ['12 or under', '13–17', '18 or over'],
    confirm: 'OK',
    pick: 'Choose one first',
});

// Privacy and help, from the settings (store requirements: privacy choices,
// policy, terms, contact, restoring purchases, deleting the save, version).
export const LEGAL_TEXT = t({
    entry: '隐私与帮助',
    title: '隐私与帮助',
    privacyOptions: '隐私选项',
    analytics: (on: boolean) => `数据统计：${on ? '开' : '关'}`,
    analyticsNote: '帮助我们改进游戏的匿名统计，可随时关闭。',
    privacy: '隐私政策',
    terms: '用户协议',
    contact: '联系我们',
    restore: '恢复购买',
    restored: (n: number) => (n > 0 ? `已恢复 ${n} 项购买` : '没有需要恢复的购买'),
    restoreFailed: '暂时无法连接商店，请稍后再试',
    delete: '删除存档',
    version: (v: string) => `版本 ${v}`,
    back: '返回',
}, {
    entry: 'Privacy & Help',
    title: 'Privacy & Help',
    privacyOptions: 'Privacy choices',
    analytics: (on: boolean) => `Analytics: ${on ? 'On' : 'Off'}`,
    analyticsNote: 'Anonymous statistics that help us improve the game. Turn it off any time.',
    privacy: 'Privacy Policy',
    terms: 'Terms of Use',
    contact: 'Contact us',
    restore: 'Restore purchases',
    restored: (n: number) => (n > 0 ? `Restored ${n} purchase${n > 1 ? 's' : ''}` : 'Nothing to restore'),
    restoreFailed: 'The store cannot be reached. Try again later',
    delete: 'Delete save',
    version: (v: string) => `Version ${v}`,
    back: 'Back',
});
