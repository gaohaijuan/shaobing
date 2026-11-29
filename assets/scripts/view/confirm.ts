// Spending gems or medals asks first (audit P1: 500-gem licences, the
// 600-gem pass, speed-ups and dynasty medals all went at a single tap). The
// panels get this from the main screen, which shows the question.
export interface SpendAsk {
    gems?: number;
    medals?: number;
    // Coins always ask (only used for big one-off spends, like a branch).
    coins?: number;
    // What the spending buys, as a short phrase ("Speed up the build").
    what: string;
}

export type ConfirmSpend = (ask: SpendAsk, then: () => void) => void;
