// News ticker lines. Rank lines rotate while the player is at that story rank
// or later (never earlier, so space jokes do not show up at the street stall).

export const NEWS_BY_RANK: readonly string[][] = [
    // 路边小摊
    ['你有一口炉子，和一个不太现实的目标。', '第一位顾客说：还挺香。', '表弟答应来帮忙，前提是烧饼管够。'],
    // 隔壁烧饼王
    ['隔壁摊主开始研究你的烟囱。', '早高峰的队伍排到了公交站。', '有人问你收不收徒弟。'],
    // 早餐街大老板
    ['本地早餐协会发现，你的产量已经不太像早餐了。', '外卖小哥开始专门绕路来取饼。'],
    // 连锁餐饮大亨
    ['财经记者连问三次：您确定主业只有烧饼？', '芝麻供应商给你寄了感谢信。'],
    // 全球食品巨头
    ['专家宣布烧饼不是新能源，电厂暂未回应。', '多国早餐时间开始向你看齐。'],
    // 世界首富
    ['宇航员申请增加一个窗口：买饼窗口。', '记者问你有什么秘诀。你说：趁热卖。'],
];

export const NEWS_EVENTS = {
    firstOven: '你终于腾出了双手，可以认真研究怎么赚更多钱。',
    morningRush: '早高峰到了！上班族排起长队，全部产量×2。',
    newUnit: (unit: string) => `财务第一次见到「${unit}」这个字。`,
    rankUp: (name: string) => `恭喜晋升：${name}！`,
    offline: (duration: string, amount: string) => `你离开的${duration}里，店里卖出了${amount}个烧饼。`,
    tycoon: '你成为了世界首富。记者问你有什么秘诀，你说：趁热卖。',
    goldenSpawn: '金烧饼出现了！快点它！',
    goldenCalled: '金手指！金烧饼被你点出来了！',
    combo: (n: number) => `连击${n}`,
    burst: (amount: string) => `一气呵成！+${amount}`,
    frenzy: '大家突然决定，今天早餐只吃烧饼。全部产量×5！',
    livestream: '直播间一致要求：再来一铲！点击产量×20！',
    bulkOrder: (amount: string) => `神秘团购大单：先来一车！进账${amount}。`,
};

// 火力全开 button and its dialog.
export const BLAZE_TEXT = {
    name: '火力全开',
    running: (sec: number) => `${sec}秒`,
    started: '火力全开！烧饼自己往外飞！',
    trialStarted: (min: number) => `满级火力全开${min}分钟，开烤！`,
    ended: '火力全开结束，炉子歇一歇。',
    title: '火力全开',
    learn: '在「手艺」里学会火力全开，就能自动连点一阵。',
    cooling: (time: string) => `炉子还在降温，${time}后可以再开。`,
    trialOffer: (min: number) => `看一段视频，立刻体验${min}分钟满级火力全开。`,
    trialWait: (time: string) => `视频体验${time}后可以再看。`,
    watch: '看视频',
    ok: '知道了',
    adFailed: '视频没看完，这次不算。',
};

// Heritage (传承) panel and start-over dialog.
export const HERITAGE_TEXT = {
    title: '祖传秘方',
    points: (n: string) => `秘方点 ${n}`,
    bonus: (claimed: string, pct: string) => `已领取 ${claimed} 点 · 全部产量 ${pct}`,
    restartTitle: '重新创业',
    gain: (n: string) => `现在传承可得 ${n} 秘方点`,
    nextPoint: (need: string) => `距下一点还差 ${need} 经营额`,
    keepTitle: '保留：',
    resetTitle: '重置：',
    action: '传承并重新开张',
    after: (now: string, next: string) => `传承后：全部产量 ${now} → ${next}`,
    help: '?',
    helpTitle: '传承说明',
    helpBody: (pct: number) => `传承就是带着秘方重新开张。\n\n<color=#E22418>重置：</color>金币、手艺、设备、员工\n<color=#0C750B>保留：</color>秘方点、秘方、成就、生涯成绩\n\n每领 1 点秘方，全部产量永久 +${pct}%，\n花掉的也算。`,
    perkLabel: (name: string, cost: number) => `${name} · ${cost}点`,
    perkOwned: '已点亮',
    perkAsk: (cost: number, points: number) => `点亮要用 ${cost} 点秘方（现有 ${points} 点）`,
    perkShort: (cost: number, short: number) => `需要 ${cost} 点秘方，还差 ${short} 点`,
    perkLocked: (requires: string) => `先点亮「${requires}」才能学`,
    perkBought: (name: string, desc: string) => `点亮秘方「${name}」！${desc}`,
    perkBuy: '点亮',
    ok: '好的',
    dialogTitle: '重新开张',
    chooseRoute: (n: string) => `本轮获得 ${n} 秘方点。选一条路线开新店：`,
    confirmFirst: (n: string) => `本轮获得 ${n} 秘方点。确定重新开张吗？`,
    pickRouteFirst: '先选一条路线，再开新店',
    cancel: '再想想',
    confirm: '就这么干',
    done: (n: number, pct: number) => `重新开张！带着${n}点秘方从头再来，全部产量+${pct}%`,
};

// First-session guidance (core/tutorial).
export const TUTORIAL_TEXT = {
    intro: '你有一口炉子，和一个不太现实的目标。',
    tap: '点一下大烧饼，先卖出第一个烧饼。',
    upgrade: '金币够了！点「升级」，让老板的手艺更熟练。',
    hire: (name: string) => `钱够请人了！去「员工」请个${name}，松手也能卖饼。`,
};

export const ACHIEVEMENT_TEXT = {
    unlocked: (name: string, desc: string) => `解锁成就「${name}」：${desc}`,
};

// Return-from-offline dialog (gameplay.md 11.1).
export const OFFLINE_TEXT = {
    title: '欢迎回来',
    body: (duration: string, amount: string) => `你离开的${duration}里，\n店里卖出了 ${amount} 个烧饼。`,
    capped: (hours: number) => `（离线最多按 ${hours} 小时结算）`,
    collect: '收下',
    watchAd: '看广告再领一份',
    adBonus: (amount: string) => `广告看完了，又多卖出 ${amount} 个烧饼！`,
    canAfford: (goal: string) => `钱够了：${goal}`,
};

// Choice events (decisions.md 8).
export const CHOICE_TEXT = {
    influencer: {
        title: '网红探店',
        body: (fee: string, seconds: number) => `一位美食网红想来拍你的烧饼摊，\n招待费 ${fee} 金币。\n视频 ${seconds} 秒后上线，火了顾客会排长队。`,
        accept: (fee: string) => `欢迎来拍（${fee}）`,
        decline: '婉拒',
        shooting: (seconds: number) => `网红开拍了！视频 ${seconds} 秒后上线……`,
        cannotAfford: (fee: string) => `招待费要 ${fee} 金币，钱不够。`,
        boom: (mult: number, seconds: number) => `视频爆了！顾客排起长队，全部产量×${mult}，持续 ${seconds} 秒！`,
        flop: '视频没火，招待费就当交个朋友。',
        declined: '你婉拒了网红，继续安心烤饼。',
    },
    poach: {
        title: '竞争对手挖师傅',
        body: (cost: string, seconds: number) => `隔壁烧饼王想高薪挖走你的员工。\n花 ${cost} 金币可以留住他们；\n放人走的话，员工产量减半 ${Math.round(seconds / 60)} 分钟，对方会赔你一笔钱。`,
        accept: (cost: string) => `加薪留人（${cost}）`,
        decline: '放人走',
        kept: '你给员工涨了工资，大家干劲十足。',
        letGo: (refund: string, seconds: number) => `员工被挖走了一批，对方赔了 ${refund} 金币。${Math.round(seconds / 60)} 分钟后会招到新人。`,
        cannotAfford: (cost: string) => `金币不够 ${cost}，留不住人。`,
        cutEnded: '新员工到岗，员工产量恢复了。',
    },
};

// Upgrade row buttons and levels.
export const ROW_TEXT = {
    upgrade: '升级',
    acquire: '获得',
    learn: '学会',
    maxed: '满级',
    notOwned: '未获得',
    notLearned: '未学会',
};

export const GOAL_TITLE = '目标';
export const GOAL_DONE = '生意越做越大，继续加油！';
// The goal block is narrow: item name, then the breakthrough on its own line.
export const GOAL_LINE = (name: string, level: number, mult: number) => `${name}\n升到Lv.${level} ×${mult}`;

export const SETTINGS_TEXT = {
    title: '设置',
    names: { music: '音乐', sfx: '音效', vibration: '振动' },
    row: (name: string, on: boolean) => `${name}：${on ? '开' : '关'}`,
    done: '好的',
};

// Becoming world-richest (gameplay.md 10.2).
export const TYCOON_TEXT = {
    title: '世界首富',
    body: '你成为了世界首富。\n记者问你有什么秘诀。\n你说：“趁热卖。”',
    rewards: (pct: number) => `获得：金烧饼奖杯 · 称号「世界首富」\n全部产量永久 +${pct}%`,
    next: '地球的早餐市场，已经装不下你了。\n轨道烤炉已开放。',
    ok: '继续经营',
};

export const NEWS_ROTATE_SEC = 8;
