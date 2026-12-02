import { BlockInputEvents, Mask, Node, Tween, tween, TweenEasing, UIOpacity, UITransform, Vec3 } from 'cc';
import { ANIM } from '../config/anim';
import { DIM } from '../config/heritageLayout';
import { addSprite, makeNode } from './ui';

// Shared interface motion (config/anim): dialogs and panels coming and going,
// presses, punches and pop-ins. Every helper animates away from a node's
// resting scale and position and back to them, so a node interrupted half
// way (tapped again, reopened while closing) never keeps a wrong size.

interface Rest {
    scale: Vec3;
    pos: Vec3;
}

// Resting scale and position, held only while a node is away from them.
const rests = new WeakMap<Node, Rest>();

function rest(n: Node): Rest {
    let r = rests.get(n);
    if (!r) {
        r = { scale: n.scale.clone(), pos: n.position.clone() };
        rests.set(n, r);
    }
    return r;
}

// Stops the node's tweens and puts it back at rest.
function settle(n: Node): void {
    Tween.stopAllByTarget(n);
    const r = rests.get(n);
    if (!r) return;
    n.setScale(r.scale);
    n.setPosition(r.pos);
    rests.delete(n);
}

function scaled(v: Vec3, k: number): Vec3 {
    return new Vec3(v.x * k, v.y * k, v.z);
}

function ease(name: string): { easing: TweenEasing } {
    return { easing: name as TweenEasing };
}

export function opacityOf(n: Node): UIOpacity {
    return n.getComponent(UIOpacity) ?? n.addComponent(UIOpacity);
}

export function fadeIn(n: Node, sec: number): void {
    const op = opacityOf(n);
    Tween.stopAllByTarget(op);
    op.opacity = 0;
    tween(op).to(sec, { opacity: 255 }).start();
}

// ---- Dialogs and panels ----
// An overlay is a full-screen node holding a 'Dim' (Dialog.addDim) and the
// sheet(s) above it.

const BLOCKER = 'AnimBlocker';
// Overlays playing their closing animation.
const closing = new WeakSet<Node>();

export function isClosing(overlay: Node): boolean {
    return closing.has(overlay);
}

// Each dim's own darkness (Dialog.addDim sets it; the age question goes
// darker than the rest), so fading in and settling keep it.
const dimTarget = new WeakMap<Node, number>();
function dimOpacity(dim: Node): number {
    let v = dimTarget.get(dim);
    if (v === undefined) {
        v = dim.getComponent(UIOpacity)?.opacity ?? DIM.opacity;
        dimTarget.set(dim, v);
    }
    return v;
}

function parts(overlay: Node): { dim: Node | null; body: Node[] } {
    const dim = overlay.getChildByName('Dim');
    return { dim, body: overlay.children.filter(c => c !== dim && c.name !== BLOCKER) };
}

export function overlayIn(overlay: Node, kind: 'dialog' | 'panel'): void {
    Tween.stopAllByTarget(overlay);
    closing.delete(overlay);
    overlay.getChildByName(BLOCKER)?.destroy();
    const { dim, body } = parts(overlay);
    if (dim) {
        const target = dimOpacity(dim);
        const op = opacityOf(dim);
        Tween.stopAllByTarget(op);
        op.opacity = 0;
        tween(op).to(ANIM.dimInSec, { opacity: target }).start();
    }
    const A = kind === 'dialog' ? ANIM.dialogIn : ANIM.panelIn;
    for (const n of body) {
        const r = rest(n);
        Tween.stopAllByTarget(n);
        fadeIn(n, A.sec * A.fadeShare);
        if (kind === 'dialog') {
            n.setPosition(r.pos);
            n.setScale(scaled(r.scale, ANIM.dialogIn.fromScale));
            tween(n).to(A.sec, { scale: r.scale.clone() }, ease(A.easing)).call(() => settle(n)).start();
        } else {
            n.setScale(r.scale);
            n.setPosition(r.pos.x, r.pos.y - ANIM.panelIn.rise, r.pos.z);
            tween(n).to(A.sec, { position: r.pos.clone() }, ease(A.easing)).call(() => settle(n)).start();
        }
    }
}

// Plays the closing animation, then runs `done` (hide or destroy). Taps are
// blocked meanwhile; opening the overlay again cancels it.
export function overlayOut(overlay: Node, kind: 'dialog' | 'panel', done: () => void): void {
    if (closing.has(overlay)) return;
    closing.add(overlay);
    const t = overlay.getComponent(UITransform)!;
    makeNode(BLOCKER, overlay, { x: 0, y: 0, w: t.width, h: t.height }).addComponent(BlockInputEvents);
    const { dim, body } = parts(overlay);
    if (dim) {
        const op = opacityOf(dim);
        Tween.stopAllByTarget(op);
        tween(op).to(ANIM.dimOutSec, { opacity: 0 }).start();
    }
    const A = kind === 'dialog' ? ANIM.dialogOut : ANIM.panelOut;
    for (const n of body) {
        const r = rest(n);
        Tween.stopAllByTarget(n);
        const op = opacityOf(n);
        Tween.stopAllByTarget(op);
        tween(op).to(A.sec, { opacity: 0 }).start();
        if (kind === 'dialog') tween(n).to(A.sec, { scale: scaled(r.scale, ANIM.dialogOut.toScale) }, ease(A.easing)).start();
        else tween(n).to(A.sec, { position: new Vec3(r.pos.x, r.pos.y - ANIM.panelOut.sink, r.pos.z) }, ease(A.easing)).start();
    }
    tween(overlay).delay(A.sec).call(() => {
        closing.delete(overlay);
        done();
        // At rest again for the next opening.
        overlay.getChildByName(BLOCKER)?.destroy();
        const p = parts(overlay);
        if (p.dim) opacityOf(p.dim).opacity = dimOpacity(p.dim);
        for (const n of p.body) {
            settle(n);
            const op = opacityOf(n);
            Tween.stopAllByTarget(op);
            op.opacity = 255;
        }
    }).start();
}

// For the full-screen panels: hide with the closing animation (no-op when hidden).
// A bottom menu page: shown in place with a short fade (no rise, no dim).
export function pageIn(root: Node): void {
    Tween.stopAllByTarget(root);
    closing.delete(root);
    root.getChildByName(BLOCKER)?.destroy();
    for (const n of root.children) {
        settle(n);
        fadeIn(n, ANIM.pageInSec);
    }
}

// Leaves at once: another page or the stall takes its place.
export function pageOut(root: Node): void {
    Tween.stopAllByTarget(root);
    closing.delete(root);
    root.active = false;
}

export function closePanel(root: Node): void {
    if (!root.active) return;
    overlayOut(root, 'panel', () => {
        root.active = false;
    });
}

// ---- Feedback ----

type PunchSpec = { upSec: number; downSec: number; scale: number };

// Grows the node a little and settles it back.
export function punch(n: Node, spec: PunchSpec = ANIM.punch): void {
    const r = rest(n);
    Tween.stopAllByTarget(n);
    n.setScale(r.scale);
    tween(n)
        .to(spec.upSec, { scale: scaled(r.scale, spec.scale) }, ease('quadOut'))
        .to(spec.downSec, { scale: r.scale.clone() }, ease('quadIn'))
        .call(() => settle(n))
        .start();
}

// A button held down sinks; release() springs it back.
export function press(n: Node): void {
    const r = rest(n);
    Tween.stopAllByTarget(n);
    tween(n).to(ANIM.press.sec, { scale: scaled(r.scale, ANIM.press.scale) }, ease('quadOut')).start();
}

export function release(n: Node): void {
    const r = rests.get(n);
    if (!r) return;
    Tween.stopAllByTarget(n);
    tween(n).to(ANIM.release.sec, { scale: r.scale.clone() }, ease(ANIM.release.easing)).call(() => settle(n)).start();
}

// A streak of light crosses the button once (it has just become affordable),
// clipped to the button's face.
export function sheen(button: Node): void {
    const S = ANIM.sheen;
    const t = button.getComponent(UITransform)!;
    button.getChildByName('Sheen')?.destroy();
    const w = t.width - 2 * S.inset;
    const h = t.height - 2 * S.inset;
    const face = makeNode('Sheen', button, { x: S.inset, y: S.inset, w, h });
    face.addComponent(Mask);
    const streakH = Math.max(S.h, h * 1.25);
    const streak = makeNode('Streak', face, { x: 0, y: 0, w: S.w, h: streakH });
    addSprite(streak, 'fx/sheen');
    const from = -(w + S.w) / 2;
    streak.setPosition(from, 0);
    tween(streak).to(S.sec, { position: new Vec3(-from, 0, 0) }, ease(S.easing)).call(() => face.destroy()).start();
}

// A new card or row pops in.
export function appear(n: Node): void {
    const r = rest(n);
    Tween.stopAllByTarget(n);
    n.setScale(scaled(r.scale, ANIM.appear.fromScale));
    tween(n).to(ANIM.appear.sec, { scale: r.scale.clone() }, ease(ANIM.appear.easing)).call(() => settle(n)).start();
    fadeIn(n, ANIM.appear.sec * 0.6);
}
