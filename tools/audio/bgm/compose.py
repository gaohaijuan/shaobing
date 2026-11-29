"""The game's background music: an original Italian street tune in 6/8.

A mandolin sings over a nylon guitar, a double bass and a tambourine; an
accordion answers in the middle and thickens the last pass. 56 bars in G
major, about 67 seconds, looping without a seam (the last notes' tails are
folded back onto the start).

The notes are written here; the sound comes from sampled instruments in the
FluidR3 GM SoundFont (MIT licence, Frank Wen; not in the repository: Debian
package fluid-soundfont-gm 3.1-6, FluidR3_GM.sf2, sha256 74594e8f...), played
by render.c (TinySoundFont, MIT). GM has no mandolin: a steel-string guitar
in the mandolin's register stands in, doubled a few cents apart like the
instrument's paired strings, with a tremolo on long notes.

Usage:
  gcc -O2 -o render tools/audio/bgm/render.c -lm
  python3 tools/audio/bgm/compose.py <render> <FluidR3_GM.sf2> <out.wav>
Then encode to mp3 (ffmpeg, stereo, 112 kb/s) as assets/bundles/audio/bgm_street.mp3.
"""
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

RATE = 44100
E = 0.2                 # one eighth note, seconds (dotted quarter = 100 a minute)
BAR = 6                 # eighths in a bar
rng = np.random.default_rng(20261129)

NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def key(name):
    """'F#5' -> MIDI key."""
    step = NAMES[name[0]]
    rest = name[1:]
    if rest[0] == '#':
        step += 1
        rest = rest[1:]
    elif rest[0] == 'b':
        step -= 1
        rest = rest[1:]
    return 12 * (int(rest) + 1) + step


# ---- The tune (note, eighths); None rests ----

A1 = [
    [('D5', 1), ('E5', 1), ('D5', 1), ('B4', 2), ('D5', 1)],
    [('G5', 2), ('F#5', 1), ('E5', 2), ('D5', 1)],
    [('C5', 1), ('D5', 1), ('C5', 1), ('A4', 2), ('C5', 1)],
    [('F#5', 2), ('E5', 1), ('D5', 3)],
    [('D5', 1), ('E5', 1), ('D5', 1), ('B4', 2), ('D5', 1)],
    [('G5', 2), ('A5', 1), ('G5', 2), ('E5', 1)],
    [('D5', 1), ('E5', 1), ('F#5', 1), ('A5', 2), ('F#5', 1)],
    [('G5', 3), ('G5', 2), (None, 1)],
]
A2 = A1[:4] + [
    [('B5', 2), ('A5', 1), ('G5', 2), ('D5', 1)],
    [('E5', 2), ('G5', 1), ('C6', 2), ('B5', 1)],
    [('A5', 2), ('F#5', 1), ('D5', 2), ('F#5', 1)],
    [('G5', 3), ('D5', 1), ('B4', 1), ('G4', 1)],
]
A_CHORDS = ['G', 'G', 'Am', 'D7', 'G', 'C', 'D7', 'G']

# The accordion's answer, in the relative minor.
B1 = [
    [('B4', 3), ('E5', 2), ('G5', 1)],
    [('F#5', 3), ('E5', 3)],
    [('A4', 3), ('C5', 2), ('E5', 1)],
    [('D5', 3), ('C5', 3)],
    [('F#5', 2), ('E5', 1), ('D5', 2), ('C5', 1)],
    [('A4', 2), ('C5', 1), ('F#5', 3)],
    [('G5', 3), ('B5', 2), ('G5', 1)],
    [('F#5', 3), ('D#5', 3)],
]
B2 = [
    [('E5', 3), ('G5', 2), ('B5', 1)],
    [('A5', 3), ('G5', 3)],
    [('E5', 3), ('A5', 2), ('C6', 1)],
    [('B5', 3), ('A5', 3)],
    [('F#5', 1), ('G5', 1), ('A5', 1), ('C6', 2), ('A5', 1)],
    [('F#5', 2), ('A5', 1), ('D5', 3)],
    [('B5', 2), ('G5', 1), ('D5', 2), ('B4', 1)],
    [('A4', 2), ('D5', 1), ('F#5', 2), ('A5', 1)],
]
B1_CHORDS = ['Em', 'Em', 'Am', 'Am', 'D7', 'D7', 'G', 'B7']
B2_CHORDS = ['Em', 'Em', 'Am', 'Am', 'D7', 'D7', 'G', 'D7']

# A quiet middle: long tremolo notes, the rhythm section resting.
C1 = [
    [('E5', 6)], [('G5', 3), ('E5', 3)], [('D5', 6)], [('B4', 3), ('D5', 3)],
    [('C5', 6)], [('A4', 3), ('F#5', 3)], [('G5', 6)], [('F#5', 3), ('A5', 3)],
]
C_CHORDS = ['C', 'C', 'G', 'G', 'Am', 'D7', 'G', 'D7']

# Guitar voicings (low to high) and the bass's root and fifth.
CHORDS = {
    'G': (['G3', 'B3', 'D4'], 'G2', 'D2'),
    'Am': (['A3', 'C4', 'E4'], 'A2', 'E2'),
    'D7': (['F#3', 'C4', 'D4'], 'D2', 'A2'),
    'C': (['G3', 'C4', 'E4'], 'C3', 'G2'),
    'Em': (['G3', 'B3', 'E4'], 'E2', 'B2'),
    'B7': (['F#3', 'A3', 'D#4'], 'B2', 'F#2'),
}

# Channels.
MANDO, MANDO2, ACCORD, GUITAR, BASS, DRUMS = 0, 1, 2, 3, 4, 9
TAMBOURINE, MARACAS = 54, 70

events = []


def ev(t, *rest):
    events.append((max(0.0, t), rest))


def note(ch, name, at, length, vel):
    """One note, `at` and `length` in seconds."""
    k = key(name) if isinstance(name, str) else name
    ev(at, 'on', ch, k, round(float(np.clip(vel, 0.05, 1.0)), 3))
    ev(at + length, 'off', ch, k)


def human(spread=0.006):
    return float(rng.normal(0, spread))


def mandolin(name, at, eighths, vel):
    """A pluck on the paired strings; a tremolo once the note is long."""
    length = eighths * E

    def stroke(t, dur, v):
        note(MANDO, name, t, dur, v)
        note(MANDO2, name, t + 0.007, dur, v * 0.8)

    if eighths < 3:
        stroke(at + human(), length * 0.95, vel + human(0.03))
        return
    # Tremolo: three strokes an eighth, swelling then easing.
    n = int(eighths * 3)
    step = length / n
    for i in range(n):
        shape = 0.78 + 0.22 * np.sin(np.pi * (i + 0.5) / n)
        accent = 1.0 if i == 0 else 0.82
        stroke(at + i * step + human(0.004), step * 1.6, vel * shape * accent + human(0.02))


def strum(chord, at, vel, length=0.9 * E):
    names = CHORDS[chord][0]
    for i, n in enumerate(names):
        note(GUITAR, n, at + i * 0.012 + human(0.003), length, vel * (0.92 + 0.04 * i) + human(0.02))


def bass(chord, bar_at, vel, full=True):
    _, root, fifth = CHORDS[chord]
    note(BASS, root, bar_at + human(0.004), 2.6 * E, vel)
    if full:
        note(BASS, fifth, bar_at + 3 * E + human(0.004), 2.4 * E, vel * 0.88)


def rhythm(chord, bar_at, level, busy):
    """Bass on one and four, the guitar answering; `busy` adds the off strokes."""
    bass(chord, bar_at, 0.80 * level)
    for idx in (2, 5):
        strum(chord, bar_at + idx * E, 0.50 * level)
    if busy:
        for idx in (1, 4):
            strum(chord, bar_at + idx * E, 0.34 * level, 0.6 * E)


def tambourine(bar_at, level, shake):
    note(DRUMS, TAMBOURINE, bar_at + human(0.003), 0.15, 0.50 * level)
    note(DRUMS, TAMBOURINE, bar_at + 3 * E + human(0.003), 0.15, 0.36 * level)
    if shake:
        for idx in (1, 2, 4, 5):
            note(DRUMS, MARACAS, bar_at + idx * E + human(0.003), 0.1, (0.20 if idx in (2, 5) else 0.13) * level)


def line(bars, start_bar, play, vel):
    """Plays a melody (list of bars) with `play(name, at, eighths, vel)`."""
    for b, bar in enumerate(bars):
        at = (start_bar + b) * BAR * E
        pos = 0
        for name, eighths in bar:
            if name is not None:
                # The strong beats (one and four) lean a little.
                accent = 0.06 if pos in (0, 3) else 0.0
                play(name, at + pos * E, eighths, vel + accent)
            pos += eighths


def accordion(name, at, eighths, vel):
    note(ACCORD, name, at + human(0.004), eighths * E * 0.97, vel)


def pad(chord, bar_at, vel):
    """The accordion holding the chord's upper notes under the tune."""
    names = CHORDS[chord][0]
    for n in names[1:]:
        note(ACCORD, key(n) + 12, bar_at, BAR * E * 0.98, vel)


def arpeggio(chord, bar_at, vel):
    """The mandolin rippling through the chord under the accordion."""
    names = CHORDS[chord][0]
    keys = [key(names[0]) + 12, key(names[1]) + 12, key(names[2]) + 12]
    for idx, k in enumerate([keys[0], keys[1], keys[2], keys[1], keys[2], keys[1]]):
        v = vel * (1.0 if idx in (0, 3) else 0.8)
        note(MANDO, k, bar_at + idx * E + human(0.004), E * 0.9, v)


def compose():
    # Levels set by measuring each instrument alone: the tune in front, the
    # accordion close behind it, guitar and bass well under.
    for ch, preset, vol, pan in ((MANDO, 25, 1.0, 0.44), (MANDO2, 25, 0.9, 0.58), (ACCORD, 21, 1.0, 0.36),
                                 (GUITAR, 24, 0.60, 0.66), (BASS, 32, 0.58, 0.5)):
        ev(0, 'prog', ch, preset, 0)
        ev(0, 'vol', ch, vol)
        ev(0, 'pan', ch, pan)
    ev(0, 'prog', DRUMS, 0, 1)
    ev(0, 'vol', DRUMS, 1.0)
    ev(0, 'tune', MANDO2, 0.07)

    bar = 0
    # A, twice: the tune alone, then with the accordion under it.
    for melody, with_pad in ((A1, False), (A2, True)):
        line(melody, bar, mandolin, 0.80)
        for b, chord in enumerate(A_CHORDS):
            at = (bar + b) * BAR * E
            rhythm(chord, at, 1.0, busy=with_pad)
            tambourine(at, 0.9 if with_pad else 0.7, shake=with_pad)
            if with_pad:
                pad(chord, at, 0.44)
        bar += 8
    # B, twice: the accordion leads, the mandolin ripples.
    for melody, chords in ((B1, B1_CHORDS), (B2, B2_CHORDS)):
        line(melody, bar, accordion, 0.92)
        for b, chord in enumerate(chords):
            at = (bar + b) * BAR * E
            rhythm(chord, at, 0.9, busy=False)
            arpeggio(chord, at, 0.42)
            tambourine(at, 0.6, shake=False)
        bar += 8
    # C: a breath. Tremolo over held chords, the bass once a bar.
    line(C1, bar, mandolin, 0.50)
    for b, chord in enumerate(C_CHORDS):
        at = (bar + b) * BAR * E
        bass(chord, at, 0.62, full=False)
        strum(chord, at + human(), 0.40, 2.5 * E)
        pad(chord, at, 0.46)
    bar += 8
    # A, twice again, everyone in.
    for melody in (A1, A2[:7] + [A1[7]]):
        line(melody, bar, mandolin, 0.84)
        for b, chord in enumerate(A_CHORDS):
            at = (bar + b) * BAR * E
            rhythm(chord, at, 1.0, busy=True)
            tambourine(at, 1.0, shake=True)
            pad(chord, at, 0.46)
        bar += 8
    return bar * BAR * E


def reverb(x, seconds=1.1, wet=0.14):
    """A small room: the sound convolved with a decaying burst of noise."""
    n = int(RATE * seconds)
    t = np.arange(n) / RATE
    out = np.empty_like(x)
    for c in range(2):
        ir = rng.normal(0, 1, n) * np.exp(-t / (seconds / 5.5))
        ir[: int(RATE * 0.012)] = 0
        # Darken the tail.
        spec = np.fft.rfft(ir)
        f = np.fft.rfftfreq(n, 1 / RATE)
        ir = np.fft.irfft(spec / (1 + (f / 4500) ** 2), n)
        ir /= np.sqrt(np.sum(ir ** 2))
        size = len(x) + n - 1
        y = np.fft.irfft(np.fft.rfft(x[:, c], size) * np.fft.rfft(ir, size), size)[: len(x)]
        out[:, c] = x[:, c] + wet * y
    return out


def main(render, soundfont, out_path):
    total = compose()
    tail = 3.0
    events.sort(key=lambda e: e[0])
    with tempfile.TemporaryDirectory() as tmp:
        ev_path = Path(tmp) / 'events.txt'
        raw_path = Path(tmp) / 'out.f32'
        ev_path.write_text(''.join(f"{t:.5f} {' '.join(str(v) for v in rest)}\n" for t, rest in events))
        subprocess.run([render, soundfont, str(ev_path), str(raw_path), str(total + tail)], check=True)
        x = np.fromfile(raw_path, dtype=np.float32).reshape(-1, 2).astype(np.float64)
    x = reverb(x)
    # Fold what rings past the end back onto the start: a seamless loop.
    n = int(round(total * RATE))
    loop = x[:n].copy()
    loop[: len(x) - n] += x[n:]
    peak = np.max(np.abs(loop))
    loop *= 0.89 / peak
    pcm = (np.clip(loop, -1, 1) * 32767).astype('<i2')
    with wave.open(out_path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(pcm.tobytes())
    rms = np.sqrt(np.mean(loop ** 2))
    print(f'{out_path}: {n / RATE:.2f}s, {len(events)} events, peak before gain {peak:.3f}, rms {rms:.3f}')
    # Loudness by section, to check the balance without ears.
    for name, a, b in (('A', 0, 16), ('B', 16, 32), ('C', 32, 40), ('A again', 40, 56)):
        seg = loop[int(a * BAR * E * RATE): int(b * BAR * E * RATE)]
        print(f'  {name}: rms {np.sqrt(np.mean(seg ** 2)):.3f}')


if __name__ == '__main__':
    main(*sys.argv[1:4])
