"""Synthesizes the game's sound effects as WAV files.

Everything is generated from oscillators, noise and plucked-string models
(no samples). Encode to mp3 afterwards (tools/audio/encode.ps1 on the
Windows machine, which has ffmpeg).

The background music is no longer made here: the pentatonic guzheng tune
below (`music`, kept for reference) dated from the game's street-food days
and did not suit the pizza theme (producer 2026-11-29: "现在游戏的背景音乐太
难听了"). The music is tools/audio/bgm/compose.py, played on sampled
instruments.

Usage: python3 tools/audio/synth.py <out_dir>
"""
import sys
import wave
from pathlib import Path

import numpy as np

SR = 32000
rng = np.random.default_rng(20261119)


# ---- Building blocks ----

def t_axis(seconds):
    return np.arange(int(SR * seconds)) / SR


def env(n, attack=0.005, decay=0.2, curve=1.0):
    """Linear attack, exponential decay (time constant `decay` s)."""
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-6), 0, 1)
    return a * np.exp(-t / decay) ** curve


def sine(freq, seconds, phase=0.0):
    return np.sin(2 * np.pi * freq * t_axis(seconds) + phase)


def lowpass(x, cutoff):
    """One-pole low-pass, vectorised through cumulative filtering in blocks."""
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return y


def highpass(x, cutoff):
    return x - lowpass(x, cutoff)


def noise(seconds):
    return rng.uniform(-1, 1, int(SR * seconds))


def pluck(freq, seconds, brightness=0.5, decay=0.996):
    """Karplus-Strong string, computed one period at a time."""
    n = int(SR * seconds)
    period = max(2, int(round(SR / freq)))
    buf = lowpass(rng.uniform(-1, 1, period), 2000 + 8000 * brightness)
    # A string excitation with a DC offset would leave the output offset too.
    buf -= buf.mean()
    out = np.empty(n + period)
    out[:period] = buf
    pos = period
    while pos < n + period:
        end = min(pos + period, n + period)
        prev = out[pos - period:end - period]
        prev2 = np.concatenate(([out[pos - period - 1] if pos - period - 1 >= 0 else 0.0], prev[:-1]))
        out[pos:end] = decay * 0.5 * (prev + prev2)
        pos = end
    y = out[period:period + n]
    # A short attack keeps the onset from clicking.
    y[: int(0.002 * SR)] *= np.linspace(0, 1, int(0.002 * SR))
    return y / (np.max(np.abs(y)) + 1e-9)


def bell(freq, seconds, decay=0.6):
    """Small bell: inharmonic partials."""
    partials = [(1.0, 1.0), (2.76, 0.45), (5.40, 0.25), (8.93, 0.12)]
    t = t_axis(seconds)
    y = sum(a * np.sin(2 * np.pi * freq * r * t) * np.exp(-t * r / (decay * 1.5)) for r, a in partials)
    return y * np.clip(t / 0.002, 0, 1)


def gong(freq, seconds):
    partials = [(1.0, 1.0), (1.47, 0.6), (2.09, 0.5), (2.56, 0.35), (3.01, 0.3), (4.12, 0.2)]
    t = t_axis(seconds)
    y = np.zeros_like(t)
    for r, a in partials:
        wobble = 1 + 0.004 * np.sin(2 * np.pi * 3.1 * r * t)
        y += a * np.sin(2 * np.pi * freq * r * wobble * t) * np.exp(-t / (seconds * 0.35 / r ** 0.5))
    y += 0.3 * lowpass(noise(seconds), 1500) * np.exp(-t / 0.08)
    return y * np.clip(t / 0.004, 0, 1)


def woodblock(seconds=0.12, freq=900):
    t = t_axis(seconds)
    body = np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.025)
    click = highpass(noise(seconds), 2500) * np.exp(-t / 0.004)
    return 0.8 * body + 0.4 * click


def sizzle(seconds, density=0.03, cutoff=4000):
    """Oil sizzle: high noise with random crackles."""
    n = int(SR * seconds)
    base = highpass(noise(seconds), cutoff) * 0.25
    crackle = (rng.random(n) < density) * rng.uniform(-1, 1, n)
    crackle = highpass(crackle, 2000)
    # Keep the top end soft: real sizzle is bright, not piercing.
    return lowpass(base + 0.9 * crackle, 9000)


def place(dst, src, at_sec, gain=1.0):
    i = int(at_sec * SR)
    j = min(len(dst), i + len(src))
    if j > i:
        dst[i:j] += gain * src[: j - i]


def fade_out(x, seconds):
    n = min(len(x), int(seconds * SR))
    x[-n:] *= np.linspace(1, 0, n)
    return x


def normalize(x, peak=0.89):
    return x * (peak / (np.max(np.abs(x)) + 1e-9))


def finish(x, loop=False):
    """Removes DC and rumble; one-shots also get click-free edges."""
    if loop:
        # Filter two copies and keep the second, so the filter has settled
        # and the end runs straight into the start.
        return highpass(np.tile(x, 2), 25)[len(x):]
    x = highpass(x, 25)
    n_in, n_out = int(0.003 * SR), min(len(x) // 4, int(0.015 * SR))
    x[:n_in] *= np.linspace(0, 1, n_in)
    x[-n_out:] *= np.linspace(1, 0, n_out)
    return x


def write(path, x):
    pcm = (np.clip(x, -1, 1) * 32767).astype('<i2')
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


# ---- Pitches: D major pentatonic (gong mode on D) ----

def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


D4 = 62
PENTA = [0, 2, 4, 7, 9]  # do re mi sol la


def deg(step, base=D4):
    """Scale degree -> MIDI note (step may run past one octave)."""
    octave, i = divmod(step, 5)
    return base + 12 * octave + PENTA[i]


# ---- Sound effects ----

def sfx_tap():
    s = 0.16
    t = t_axis(s)
    thock = np.sin(2 * np.pi * (170 + 90 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.035)
    slap = lowpass(noise(s), 2500) * np.exp(-t / 0.012)
    return normalize(0.9 * thock + 0.5 * slap + 0.15 * sizzle(s, 0.01) * np.exp(-t / 0.05), 0.7)


def sfx_crit():
    s = 0.6
    t = t_axis(s)
    x = 0.55 * sizzle(s, 0.06, 3500) * np.exp(-t / 0.18)
    place(x, sfx_tap(), 0, 0.8)
    place(x, bell(midi(deg(7)), 0.5, 0.25), 0.02, 0.35)
    place(x, bell(midi(deg(9)), 0.45, 0.25), 0.08, 0.3)
    return normalize(x, 0.85)


def sfx_burnt():
    s = 0.7
    t = t_axis(s)
    hiss = lowpass(highpass(noise(s), 1200), 4500) * np.exp(-t / 0.25)
    sweep = np.sin(2 * np.pi * (300 * np.exp(-t / 0.3) + 80) * t) * np.exp(-t / 0.2)
    return normalize(0.7 * hiss + 0.6 * sweep, 0.75)


def sfx_buy():
    s = 0.45
    t = t_axis(s)
    x = np.zeros(int(SR * s))
    place(x, bell(1568, 0.35, 0.18), 0.0, 0.6)
    place(x, bell(2093, 0.4, 0.2), 0.06, 0.6)
    x += 0.15 * highpass(noise(s), 5000) * np.exp(-t / 0.03)
    return normalize(x, 0.75)


def sfx_breakthrough():
    s = 1.3
    x = np.zeros(int(SR * s))
    for i, step in enumerate([5, 6, 7, 8, 10]):
        place(x, pluck(midi(deg(step)), 0.9, 0.8, 0.997), i * 0.07, 0.8)
    place(x, bell(midi(deg(12)), 0.9, 0.5), 0.36, 0.5)
    place(x, sizzle(0.5, 0.02, 6000) * np.linspace(1, 0, int(0.5 * SR)), 0.36, 0.25)
    return normalize(fade_out(x, 0.2), 0.85)


def sfx_golden_spawn():
    s = 1.2
    x = np.zeros(int(SR * s))
    for i, step in enumerate([10, 12, 11, 13, 14]):
        place(x, bell(midi(deg(step)), 0.7, 0.35), i * 0.09, 0.5)
    return normalize(fade_out(x, 0.3), 0.75)


def sfx_golden_click():
    s = 1.4
    x = np.zeros(int(SR * s))
    for step in [5, 7, 9]:
        place(x, pluck(midi(deg(step)), 1.2, 0.9, 0.998), 0, 0.6)
    for i in range(10):
        place(x, bell(1800 + rng.uniform(-200, 600), 0.3, 0.12), 0.05 + i * 0.06 + rng.uniform(0, 0.03), 0.25)
    place(x, bell(midi(deg(12)), 1.0, 0.5), 0.15, 0.4)
    return normalize(fade_out(x, 0.3), 0.85)


def sfx_jingle(steps, gap, tail=0.9):
    s = gap * len(steps) + tail
    x = np.zeros(int(SR * s))
    for i, step in enumerate(steps):
        place(x, pluck(midi(deg(step)), tail + 0.2, 0.7, 0.997), i * gap, 0.8)
        place(x, bell(midi(deg(step + 5)), 0.5, 0.25), i * gap, 0.15)
    return normalize(fade_out(x, 0.25), 0.8)


def sfx_prestige():
    s = 2.6
    x = np.zeros(int(SR * s))
    place(x, gong(110, 2.6), 0, 0.9)
    for i, step in enumerate([5, 7, 8, 10]):
        place(x, pluck(midi(deg(step)), 1.6, 0.6, 0.998), 0.25 + i * 0.12, 0.45)
    return normalize(fade_out(x, 0.6), 0.85)


def sfx_tycoon():
    s = 3.6
    x = np.zeros(int(SR * s))
    place(x, gong(98, 3.4), 0, 0.8)
    melody = [(5, 0.0), (7, 0.18), (8, 0.36), (10, 0.54), (9, 0.80), (10, 0.98), (12, 1.20)]
    for step, at in melody:
        place(x, pluck(midi(deg(step)), 1.8, 0.8, 0.998), 0.2 + at, 0.6)
        place(x, bell(midi(deg(step + 5)), 0.6, 0.3), 0.2 + at, 0.18)
    for step in [5, 7, 10]:
        place(x, pluck(midi(deg(step)), 2.0, 0.6, 0.9985), 1.4, 0.4)
    return normalize(fade_out(x, 0.8), 0.88)


def sfx_pop():
    s = 0.18
    t = t_axis(s)
    x = np.sin(2 * np.pi * (500 + 700 * (1 - np.exp(-t / 0.03))) * t) * np.exp(-t / 0.05)
    return normalize(x, 0.6)


def sfx_click():
    return normalize(woodblock(0.09, 1300), 0.55)


# ---- Music: 16 bars at 104 bpm, loops seamlessly ----

BPM = 104
BEAT = 60 / BPM

# Two 8-bar phrases (A, B) as (scale step, beats); 32 beats each.
PHRASE_A = [(5, 1), (7, 0.5), (8, 0.5), (7, 1), (5, 1),
            (4, 1), (5, 0.5), (4, 0.5), (2, 2),
            (3, 1), (4, 1), (5, 1), (7, 1),
            (5, 3), (None, 1),
            (7, 1), (8, 0.5), (9, 0.5), (8, 1), (7, 1),
            (5, 1), (7, 0.5), (5, 0.5), (4, 2),
            (2, 1), (3, 1), (4, 0.5), (3, 0.5), (2, 1),
            (0, 3), (None, 1)]
PHRASE_B = [(10, 1.5), (9, 0.5), (8, 1), (7, 1),
            (8, 1), (7, 0.5), (5, 0.5), (4, 2),
            (5, 1), (7, 1), (8, 1), (9, 1),
            (10, 3), (None, 1),
            (9, 1), (8, 0.5), (7, 0.5), (5, 1), (4, 1),
            (5, 1), (4, 0.5), (2, 0.5), (3, 2),
            (4, 1), (5, 1), (3, 0.5), (2, 0.5), (1, 1),
            (0, 3), (None, 1)]
# Bass roots per bar (scale step, an octave and a half down).
BASS = [0, 3, 1, 0, 3, 2, 1, 0, 3, 2, 3, 4, 3, 2, 1, 0]


def music():
    beats = 64
    total = beats * BEAT
    x = np.zeros(int(SR * (total + 3)))
    t = 0.0
    for step, length in PHRASE_A + PHRASE_B:
        if step is not None:
            # Light swing and velocity variation keep it from sounding mechanical.
            place(x, pluck(midi(deg(step)), length * BEAT + 1.0, 0.65, 0.9975), t, 0.55 + rng.uniform(-0.05, 0.05))
            if length >= 1:
                place(x, pluck(midi(deg(step)) * 2, length * BEAT * 0.6 + 0.5, 0.4, 0.995), t + 0.012, 0.12)
        t += length * BEAT
    for bar, root in enumerate(BASS):
        for beat in (0, 2):
            f = midi(deg(root, D4 - 24))
            tone = pluck(f, BEAT * 2 + 0.4, 0.25, 0.9985)
            place(x, lowpass(tone, 900), (bar * 4 + beat) * BEAT, 0.45)
        # Off-beat chord pluck (root and fifth) on beats 1 and 3.
        for beat in (1, 3):
            for s in (root + 5, root + 8):
                place(x, pluck(midi(deg(s, D4 - 12)), BEAT, 0.5, 0.993), (bar * 4 + beat) * BEAT, 0.13)
    for b in range(beats):
        place(x, woodblock(0.12, 950 if b % 2 == 0 else 1250), b * BEAT, 0.16 if b % 4 == 0 else 0.1)
        if b % 2 == 1:
            place(x, woodblock(0.08, 1500), (b + 0.5) * BEAT, 0.05)
    # Wrap the tails past the loop point back to the start for a seamless loop.
    n = int(SR * total)
    loop = x[:n].copy()
    loop[: len(x) - n] += x[n:]
    return normalize(loop, 0.8)


SOUNDS = {
    'tap': sfx_tap, 'crit': sfx_crit, 'burnt': sfx_burnt, 'buy': sfx_buy,
    'breakthrough': sfx_breakthrough, 'golden_spawn': sfx_golden_spawn, 'golden_click': sfx_golden_click,
    'rank_up': lambda: sfx_jingle([5, 7, 10], 0.11), 'achievement': lambda: sfx_jingle([7, 9, 12], 0.09),
    'prestige': sfx_prestige, 'tycoon': sfx_tycoon, 'pop': sfx_pop, 'click': sfx_click,
}

if __name__ == '__main__':
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    for name, make in SOUNDS.items():
        x = make()
        peak = np.max(np.abs(x))
        x = finish(x, loop=name.startswith('bgm'))
        x *= peak / (np.max(np.abs(x)) + 1e-9)
        write(out / f'{name}.wav', x)
        print(f'{name}: {len(x) / SR:.2f}s peak={np.max(np.abs(x)):.2f} rms={np.sqrt(np.mean(x ** 2)):.3f}')
