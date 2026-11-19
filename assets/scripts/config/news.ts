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
    burnt: '烤糊了！火太旺，歇口气再点。',
    newUnit: (unit: string) => `财务第一次见到「${unit}」这个字。`,
    rankUp: (name: string) => `恭喜晋升：${name}！`,
    offline: (duration: string, amount: string) => `你离开的${duration}里，店里卖出了${amount}个烧饼。`,
    tycoon: '你成为了世界首富。记者问你有什么秘诀，你说：趁热卖。',
    goldenSpawn: '金烧饼出现了！快点它！',
    frenzy: '大家突然决定，今天早餐只吃烧饼。全部产量×5！',
    livestream: '直播间一致要求：再来一铲！点击产量×20！',
    bulkOrder: (amount: string) => `神秘团购大单：先来一车！进账${amount}。`,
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
    perkLabel: (name: string, cost: number) => `${name} · ${cost}点`,
    perkOwned: (name: string, desc: string) => `「${name}」已点亮：${desc}`,
    perkAsk: (name: string, cost: number, desc: string) => `「${name}」${cost}点：${desc}。再点一次点亮`,
    perkShort: (name: string, short: number) => `「${name}」还差${short}点秘方`,
    perkLocked: (name: string, requires: string) => `先点亮「${requires}」，才能学「${name}」`,
    perkBought: (name: string, desc: string) => `点亮秘方「${name}」！${desc}`,
    dialogTitle: '重新开张',
    chooseRoute: (n: string) => `本轮获得 ${n} 秘方点。选一条路线开新店：`,
    confirmFirst: (n: string) => `本轮获得 ${n} 秘方点。确定重新开张吗？`,
    pickRouteFirst: '先选一条路线，再开新店',
    cancel: '再想想',
    confirm: '就这么干',
    done: (n: number, pct: number) => `重新开张！带着${n}点秘方从头再来，全部产量+${pct}%`,
};

export const NEWS_ROTATE_SEC = 8;
