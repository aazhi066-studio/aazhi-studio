"""Inside Out soundtrack: narration + soft procedural sound effects + a quiet music bed, all made here with numpy.
No samples, no AI audio, no downloads.

  python3 tools/mix.py [project=.]          → data/mix.wav (48 kHz stereo)

Reads data/cues.json (node tools/capture.mjs cues), data/narration.wav if it exists (voice.py or words.py --audio),
and script.json "music": "bed" (the procedural score, default) · "none" · "audio/your-track.mp3" (your own royalty-free
track, any format ffmpeg reads). The music ducks under the voice.

Sound rules (STYLE.md): every effect is soft and rounded, nothing above ~5 kHz, no ticks / hats / glitches / beeps.
Cue types: whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock zip alarm  (+ gain, dur)
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

P = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
SR = 48000
rng = np.random.default_rng(11)
cj = json.loads((P / 'data/cues.json').read_text())
script = json.loads((P / 'script.json').read_text())
DUR = float(cj['duration'])
N = int(DUR * SR) + SR // 10


def lp(x, f, o=2): b, a = signal.butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, o=2): b, a = signal.butter(o, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, f0, f1, o=2): b, a = signal.butter(o, [f0 / (SR / 2), f1 / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def db(x): return 10 ** (x / 20)
def tt(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=None):
    """attack a seconds then exponential release over the rest"""
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    rest = n - na; e[na:] = np.exp(-np.linspace(0, r or 5, rest)) if rest > 0 else 1; return e
def sweep(f0, f1, d, shape='exp'):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d) if shape == 'exp' else f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def noise(d): return rng.standard_normal(int(d * SR))


# ---------- the effects ----------
def whoosh(d=0.38, **_):
    n = noise(d); lo, hi = lp(n, 500), lp(n, 2200)
    k = np.sin(np.pi * np.linspace(0, 1, len(n))); x = (lo * (1 - k) + hi * k) * k ** 1.5
    return x / (np.abs(x).max() + 1e-9) * 0.5
def slide(d=1.0, **_):
    n = lp(noise(d), 700); e = np.sin(np.pi * np.linspace(0, 1, len(n))) ** 2
    return n / (np.abs(n).max() + 1e-9) * e * 0.35 + sweep(260, 120, d) * e * 0.08
def pop(**_): x = sweep(560, 240, 0.11) * env(int(0.11 * SR), 0.002, 6); return lp(x, 3000) * 0.7
def plop(**_): x = sweep(700, 180, 0.14) * env(int(0.14 * SR), 0.002, 5); return lp(x, 2500) * 0.6
def gulp(**_):
    a = sweep(320, 140, 0.16) * env(int(0.16 * SR), 0.01, 4); b = sweep(240, 90, 0.2) * env(int(0.2 * SR), 0.01, 4)
    x = np.concatenate([a, np.zeros(int(0.04 * SR)), b]); return lp(x, 1800) * 0.8
def boing(**_):
    d = 0.42; t = tt(d); f = 200 * (1 + 0.6 * t / d) * (1 + 0.08 * np.sin(2 * np.pi * 18 * t))
    return lp(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.004, 4), 2000) * 0.55
def bubbles(d=2.0, **_):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * 7)):
        st = rng.integers(0, max(1, len(x) - int(0.08 * SR))); f = rng.uniform(380, 900); b = sweep(f, f * 1.6, 0.06) * env(int(0.06 * SR), 0.003, 5)
        x[st:st + len(b)] += b * rng.uniform(0.2, 0.5)
    return lp(x, 2500) * 0.5
def sizzle(d=1.0, **_):
    n = bp(noise(d), 1800, 4500); crack = (rng.random(len(n)) < 0.002).astype(float); crack = lp(crack, 300) * 40
    e = np.minimum(1, np.linspace(0, 6, len(n))) * np.linspace(1, 0.2, len(n)); return n * (0.4 + crack) * e * 0.12
def sparkle(d=1.2, **_):
    notes = [784, 880, 1047, 1175, 1319, 1568]; x = np.zeros(int(d * SR) + SR // 2)
    for k, f in enumerate(notes):
        st = int(k * d / len(notes) * SR); n = int(0.4 * SR); t = tt(0.4)
        x[st:st + n] += (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(n, 0.004, 6) * 0.22
    return lp(x, 4500)
def thud(**_):
    d = 0.35; t = tt(d); x = np.sin(2 * np.pi * (70 + 40 * np.exp(-t * 30)) * t) * env(len(t), 0.002, 7)
    return x * 0.9 + lp(noise(d), 220) * env(len(t), 0.001, 12) * 0.3
def slam(**_):
    d = 0.5; t = tt(d); x = np.sin(2 * np.pi * (60 + 60 * np.exp(-t * 25)) * t) * env(len(t), 0.002, 6)
    return np.tanh(1.6 * (x + lp(noise(d), 1200) * env(len(t), 0.001, 10) * 0.6)) * 0.9
def tock(**_): d = 0.09; t = tt(d); return (np.sin(2 * np.pi * 420 * t) + 0.3 * np.sin(2 * np.pi * 840 * t)) * env(len(t), 0.001, 9) * 0.35
def zip_(**_):
    d = 0.32; n = bp(noise(d), 400, 3000); k = np.linspace(0, 1, len(n))
    return (n / (np.abs(n).max() + 1e-9) * 0.35 + sweep(300, 1100, d) * 0.12) * np.sin(np.pi * k) ** 1.2
def alarm(d=2.0, **_):
    x = np.zeros(int(d * SR)); one = np.sin(2 * np.pi * 150 * tt(0.22)) * env(int(0.22 * SR), 0.02, 5)
    for st in np.arange(0, d - 0.25, 0.5): i = int(st * SR); x[i:i + len(one)] += one
    return lp(x, 900) * 0.55

def inhale(d=1.0, **_):
    n = bp(noise(d), 300, 2600); k = np.linspace(0, 1, len(n)); e = np.sin(np.pi * np.minimum(1, k * 1.15)) ** 1.5 * (0.6 + 0.4 * k)
    return n / (np.abs(n).max() + 1e-9) * e * 0.5
def heartbeat(**_):
    one = lambda d, f: np.sin(2 * np.pi * f * tt(d)) * env(int(d * SR), 0.004, 7)
    x = np.concatenate([one(0.16, 58), np.zeros(int(0.09 * SR)), one(0.2, 52) * 0.75]); return lp(x, 300) * 1.0


# ---------- AAZHI extras: temple and stone sounds, and a modal (Mohanam) score ----------
def drum(**_):
    d = 0.7; t = tt(d); x = np.sin(2 * np.pi * (64 + 70 * np.exp(-t * 18)) * t) * env(len(t), 0.002, 5.5)
    return lp(x + lp(noise(d), 500) * env(len(t), 0.001, 14) * 0.35, 900) * 0.95
def rumble(d=2.5, **_):
    n = lp(noise(d), 120, 3); k = np.sin(np.pi * np.linspace(0, 1, len(n))) ** 1.4
    return n / (np.abs(n).max() + 1e-9) * k * 0.8 + sweep(44, 36, d) * k * 0.25
def chisel(**_):
    d = 0.35; t = tt(d); tap = bp(noise(d), 900, 3600) * env(len(t), 0.0008, 40) * 0.9
    ring = (np.sin(2 * np.pi * 1320 * t) * 0.18 + np.sin(2 * np.pi * 2210 * t) * 0.1) * env(len(t), 0.001, 14)
    return lp(tap + ring, 4500) * 0.8
def bell(**_):
    d = 4.0; t = tt(d); x = np.zeros(len(t))
    for r, g, dc in [(1, 1, 1.0), (2.01, 0.5, 1.3), (2.76, 0.45, 1.5), (4.07, 0.28, 2.0), (5.4, 0.18, 2.6)]:
        x += np.sin(2 * np.pi * 392 * r * t) * g * np.exp(-t * (0.9 * dc))
    x[:int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR)); return lp(x, 4200) * 0.6
def swell(d=4.0, **_):
    t = tt(d); k = np.sin(np.pi * np.linspace(0, 1, len(t))) ** 2.2
    x = sum(np.sin(2 * np.pi * f * t) for f in (98, 147, 196, 294)) * k * 0.25
    return x + lp(noise(d), 800) * k * 0.08
FX = dict(inhale=inhale, heartbeat=heartbeat, whoosh=whoosh, slide=slide, pop=pop, plop=plop, gulp=gulp, boing=boing, bubbles=bubbles, sizzle=sizzle,
          sparkle=sparkle, thud=thud, slam=slam, tock=tock, zip=zip_, alarm=alarm, drum=drum, rumble=rumble, chisel=chisel, bell=bell, swell=swell)
LEVEL = dict(inhale=-15, heartbeat=-8, whoosh=-17, slide=-19, pop=-14, plop=-15, gulp=-11, boing=-15, bubbles=-21, sizzle=-18, sparkle=-17,
             thud=-11, slam=-9, tock=-18, zip=-14, alarm=-17, drum=-10, rumble=-13, chisel=-14, bell=-15, swell=-14)

def music_chola():
    """tanpura drone + sparse veena-like Mohanam phrases + slow string-pad swells + a soft frame drum under the build"""
    x = np.zeros(N); Sa = 98.0
    def pluck(f, d=3.2, g=0.1):
        t = tt(d); y = sum(np.sin(2 * np.pi * f * h * t) * (1 / h ** 1.1) * np.exp(-t * (1.1 + 0.5 * h)) for h in range(1, 9)); y[:int(.004 * SR)] *= np.linspace(0, 1, int(.004 * SR)); return y * g
    k = 0; t0 = 0.0
    while t0 < DUR:                                            # tanpura cycle: Pa Sa' Sa' Sa
        for f in (Sa * 1.5, Sa * 2, Sa * 2, Sa):
            p = pluck(f, 3.4, 0.16 if f == Sa else 0.12); i = int(t0 * SR); n = min(len(p), N - i)
            if n > 0: x[i:i + n] += p[:n]
            t0 += 0.95
        t0 += 0.4
    t = np.arange(N) / SR; x += (np.sin(2 * np.pi * Sa * t) * 0.07 + np.sin(2 * np.pi * Sa * 1.5 * t) * 0.04) * (0.7 + 0.3 * np.sin(2 * np.pi * t / 9))
    sc = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2]; S2 = Sa * 2
    phr = {2.7: [0, 2, 3, 4, 3, 2, 0], 14.2: [3, 4, 5, 4, 3, 2], 24.0: [0, 1, 2, 3, 2, 1, 0], 35.0: [2, 3, 4, 5, 4, 3, 5], 43.0: [5, 4, 3, 2, 3, 2, 0], 50.5: [0, 2, 1, 0], 61.5: [3, 2, 3, 4, 3], 72.3: [5, 4, 3, 2, 1, 0], 81.0: [0, 2, 3, 5, 4, 3, 2], 86.8: [3, 4, 5]}
    for st, ns in phr.items():
        for j, d in enumerate(ns):
            tn = st + j * 0.62
            if tn >= DUR - 0.5: continue
            f = S2 * sc[d] * (1 if d < 5 else 1); p = pluck(f, 2.4, 0.2); i = int(tn * SR); n = min(len(p), N - i)
            if n > 0: x[i:i + n] += p[:n]
    def pad(a, b, notes, g):
        i0, i1 = int(a * SR), min(N, int(b * SR)); tt_ = np.arange(i1 - i0) / SR; e = np.sin(np.pi * np.linspace(0, 1, i1 - i0)) ** 1.6
        for f in notes: x[i0:i1] += (np.sin(2 * np.pi * f * tt_) + 0.4 * np.sin(2 * np.pi * f * 2.003 * tt_)) * e * g
    pad(30, 43, [Sa, Sa * 1.5, Sa * 2, Sa * 2.5], 0.05); pad(70, DUR, [Sa, Sa * 1.5, Sa * 2, Sa * 3, Sa * 2.5], 0.07); pad(0, 12, [Sa, Sa * 1.5], 0.04)
    dr = drum()
    for tb in np.arange(23.0, 34.0, 1.4):
        i = int(tb * SR); n = min(len(dr), N - i); x[i:i + n] += dr[:n] * 0.18
    x = lp(x, 3800); fade = np.ones(N); fo = int(2.0 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(1.0 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade


# ---------- the music bed: soft pad + plucked arpeggio, 100 BPM, I–vi–IV–V ----------
def music_bed():
    bpm = 100; beat = 60 / bpm; bar = beat * 4
    chords = [[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7]]
    x = np.zeros(N)
    nb = int(np.ceil(DUR / bar)) + 1
    for b in range(nb):
        ch = chords[b % 4]; st = int(b * bar * SR); n = int(bar * SR)
        if st >= N: break
        t = tt(bar); e = np.minimum(1, t / 0.4) * np.minimum(1, (bar - t) / 0.4)
        pad = sum(np.sin(2 * np.pi * f / 2 * t) + 0.25 * np.sin(2 * np.pi * f * t) for f in ch) * e * 0.10
        x[st:st + n] += pad[:max(0, min(n, N - st))]
        for k in range(8):                                                       # eighth-note pluck arpeggio
            f = ch[[0, 1, 2, 1, 2, 0, 1, 2][k]] * (2 if k % 4 == 2 else 1); ps = st + int(k * beat / 2 * SR); pn = int(0.5 * SR)
            if ps + pn >= N: continue
            pt = tt(0.5); pl = (np.sin(2 * np.pi * f * pt) + 0.35 * np.sin(4 * np.pi * f * pt)) * env(pn, 0.003, 7) * 0.12
            x[ps:ps + pn] += pl
    x = lp(x, 3200)
    fade = np.ones(N); fo = int(1.2 * SR); fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_tension():
    """low drone + slow minor pulse, for mysterious / tense explainers (script.json "music": "tension")"""
    t = np.arange(N) / SR; x = np.zeros(N)
    for f, g in [(55, 0.5), (82.4, 0.3), (110, 0.2), (130.8, 0.12)]: x += np.sin(2 * np.pi * f * t + np.sin(t * 0.3) * 0.5) * g
    x *= 0.55 + 0.45 * np.sin(2 * np.pi * t / 8) ** 2
    beat = 60 / 84; ping = lambda f: (np.sin(2 * np.pi * f * tt(1.2)) + 0.3 * np.sin(4 * np.pi * f * tt(1.2))) * env(int(1.2 * SR), 0.01, 5)
    seq = [220.0, 261.6, 196.0, 174.6]
    for k in range(int(DUR / (beat * 2))):
        i = int(k * beat * 2 * SR); pg = ping(seq[(k // 2) % 4]) * 0.35
        if i + len(pg) < N: x[i:i + len(pg)] += pg
    x = lp(x, 2200); fade = np.ones(N); fo = int(1.5 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.8 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade

def load_audio(f):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(out, dtype=np.float32).reshape(-1, 2).astype(np.float64); return a


import sys as _s; _s.path.insert(0, str(__import__('pathlib').Path(__file__).parent)); from music_gen import music_gen
mix = np.zeros((N, 2))
# voice
vf = P / 'data/narration.wav'
voice = None
if vf.exists():
    v = load_audio(vf)[:N]; voice = np.zeros((N, 2)); voice[:len(v)] = v
    rms = np.sqrt(np.mean(voice ** 2) + 1e-12); voice *= db(-19) / rms
    mix += voice
# music
mus = script.get('music', 'bed')
if mus and mus != 'none':
    if mus == 'sections':                                                        # long films: a different piece per chapter, 3 s crossfades
        S = script['music_sections']; m = np.zeros(N); X = 3 * SR
        for k, q in enumerate(S):
            i0 = int(q['at'] * SR); i1 = min(N, int(S[k + 1]['at'] * SR) + X) if k + 1 < len(S) else N
            y = music_gen(q['style'], int(q['seed']), i1 - i0, SR); y *= 0.17 / (np.sqrt(np.mean(y ** 2)) + 1e-9)
            if k: y[:X] *= np.linspace(0, 1, X)
            m[i0:i1] += y
        m /= np.abs(m).max() + 1e-9
    else: m = music_gen(mus.split(':')[1], int(script.get('music_seed', 7)), N, SR) if mus.startswith('gen:') else music_bed() if mus == 'bed' else music_tension() if mus == 'tension' else music_chola() if mus == 'chola' else None
    if m is None:
        a = load_audio(P / mus)[:N]; m = np.zeros(N); m[:len(a)] = a.mean(1); m /= np.abs(m).max() + 1e-9
    m = np.stack([m, m], 1) * db(float(script.get('music_db', -24)) if voice is not None else -20)
    for t0, t1 in script.get('music_drop', []):                                  # near-silence windows (reveal beats), 0.15 s fades
        g = np.ones(N); i0, i1 = int(t0 * SR), int(t1 * SR); f = int(0.15 * SR)
        g[i0:i1] = 0.06; g[max(0, i0 - f):i0] = np.linspace(1, 0.06, i0 - max(0, i0 - f)); g[i1:i1 + f] = np.linspace(0.06, 1, len(g[i1:i1 + f]))
        m *= g[:, None]
    if voice is not None:                                                        # duck under the voice
        lev = np.abs(voice.mean(1)); lev = signal.lfilter([1 - 0.9995], [1, -0.9995], lev); lev /= lev.max() + 1e-9
        m *= (1 - 0.55 * np.clip(lev * 3, 0, 1))[:, None]
    mix += m
# effects
for c in cj['cues']:
    fn = FX.get(c['type'])
    if not fn: print('unknown cue type, skipped:', c['type']); continue
    x = fn(**({'d': c['dur']} if c.get('dur') else {}))
    x = lp(x, 5000) * db(LEVEL[c['type']]) * c.get('gain', 1.0) / (np.abs(x).max() + 1e-9) * 0.9
    i = int(c['t'] * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: pan = c.get('pan', 0.0); mix[i:i + n, 0] += x[:n] * (1 - max(0, pan)); mix[i:i + n, 1] += x[:n] * (1 + min(0, pan))
# master: gentle soft-clip, peak -1 dBFS
mix = np.tanh(mix * 1.2) / 1.2
mix *= db(-1) / (np.abs(mix).max() + 1e-9)
wavfile.write(P / 'data/mix.wav', SR, (mix * 32767).astype(np.int16))
print(f"data/mix.wav: {DUR:.2f} s · voice: {'yes' if voice is not None else 'NO (captions-only)'} · music: {mus} · {len(cj['cues'])} cues")
