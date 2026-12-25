#!/usr/bin/env python3
"""What If — SOUND DESIGN + MUSIC, built on the rules of the user's sound-kit (rules/sound-rules.md):
  * ONE small band per video (picked from the video's mood + seed); scenes only get calmer or busier (energy 0-5), never a new style
  * banned in music: ukulele, whistling, glockenspiel, claps, risers, braams, choir, ticking clock
  * music sits at -20 dB (music normalised to -14 LUFS first) and dips 10 dB more while the voice talks (sidechain from the voice)
  * effects only on things seen or said, -18..-26 dB; an effect landing on spoken words goes 6 dB lower; room / place ambience at -22..-30 dB
  * voice untouched except one gain to -16 LUFS; the final mix is brought to -14 LUFS, true peak under -1 dB by finish.sh
  * library first: --lib DIR (the user's own recordings, e.g. their Sonniss pack) is searched with 2-3 plain words before the synth is used
  * a sound-report.md lists every decision and the spots to LISTEN to (Claude cannot hear)

  python3 sound.py voice.wav [--plan work/sound.json] [--srt subs.srt] [--lib DIR] [--music my_music.wav] [--band keys]
                   [--music-db -20] [--duck 10] [--sfx-db -20] [--export-kit]
Writes music.wav, sfx.wav, amb.wav (stereo stems), mix_raw.wav (voice + stems, stereo 48 k), sound-report.md.
--export-kit also writes work/sound-kit/{script.txt, sound-plan.json} in the sound-kit's voice-plan format, so the same plan can be
run on the user's PC with their Stable Audio / ACE-Step models and real recorded sounds (sound-kit: "make the sound for this").
work/sound.json is written by probe.mjs from the shot list: { sfx: [[t, key, v]], music: [[t, energy, mood]], amb: [[t, kind, db]], band, mood, seed }.
"""
import argparse, json, math, os, re, subprocess, sys, wave
import numpy as np
from scipy.signal import lfilter, fftconvolve, oaconvolve, butter, sosfilt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sfxlib as L

SR = 48000
BAN = "no ukulele, no whistling, no glockenspiel, no claps, no risers, no braams, no choir, no ticking clock"

# ---------------- io + loudness (BS.1770 K-weighting, gated) ----------------
def load(p, ch=1):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", str(ch), "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(np.float64); return x.reshape(-1, ch).T if ch > 1 else x
def save(p, x):
    x = np.atleast_2d(x); x = np.clip(x, -1, 1)
    with wave.open(p, "wb") as w: w.setnchannels(x.shape[0]); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x.T * 32767).astype(np.int16).tobytes())
def lufs(x):
    x = np.atleast_2d(x); b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585]
    b2, a2 = [1.0, -2.0, 1.0], [1, -1.99004745483398, 0.99007225036621]; y = lfilter(b2, a2, lfilter(b1, a1, x, axis=1), axis=1)
    n, hop = int(0.4 * SR), int(0.1 * SR); m = (y.shape[1] - n) // hop + 1
    if m < 1: return -70.0
    cs = np.concatenate([np.zeros((y.shape[0], 1)), np.cumsum(y ** 2, axis=1)], axis=1); idx = np.arange(m) * hop
    z = ((cs[:, idx + n] - cs[:, idx]) / n).sum(0); l = -0.691 + 10 * np.log10(z + 1e-12); z = z[l > -70]
    if not len(z): return -70.0
    rel = -0.691 + 10 * np.log10(z.mean()) - 10; zz = z[(-0.691 + 10 * np.log10(z + 1e-12)) > rel]
    return float(-0.691 + 10 * np.log10(zz.mean() + 1e-12))
db = lambda d: 10 ** (d / 20)
def to_lufs(x, target):
    l = lufs(x); return x * db(target - l) if l > -69 else x

# ---------------- synth voices (music) ----------------
def tt(d): return np.arange(int(d * SR)) / SR
def adsr(n, a=0.01, d=0.2, s=0.6, r=0.3):
    t = np.arange(n) / SR; dur = n / SR; e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    rel = np.clip((dur - t) / max(r, 1e-4), 0, 1); return e * rel
mf = lambda m: 440 * 2 ** ((m - 69) / 12)
def epiano(m, d, v=0.8):
    t = tt(d); f = mf(m); I = 1.4 * np.exp(-t * 3.5) * v
    s = np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * t)) + 0.18 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 6)
    return s * adsr(len(t), 0.004, 0.9, 0.25, 0.25) * (1 + 0.06 * np.sin(2 * np.pi * 4.6 * t)) * v
def piano(m, d, v=0.8):
    t = tt(d); f = mf(m); s = np.zeros(len(t))
    for n in range(1, 8): fn = f * n * math.sqrt(1 + 0.0004 * n * n); s += np.sin(2 * np.pi * fn * t) * (1 / n ** 1.3) * np.exp(-t * (1.1 + n * 0.7))
    s += L.lp(L.noise(d), 3000)[: len(t)] * np.exp(-t * 90) * 0.06
    return s * adsr(len(t), 0.002, 2.5, 0.0, 0.2) * v
def pluck(m, d, v=0.8, bright=1.0):
    t = tt(d); f = mf(m); s = np.zeros(len(t))
    for n in range(1, 10): s += np.sin(2 * np.pi * f * n * t + n) * (1 / n) * np.exp(-t * (2.0 + n * 1.6 / bright))
    return s * adsr(len(t), 0.002, 1.0, 0.0, 0.08) * v
def marimba(m, d, v=0.8):
    t = tt(d); f = mf(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 5) + 0.3 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t * 22)) * adsr(len(t), 0.002, 1, 0, 0.05) * v
def saw(f, t, k=10, det=0.0):
    s = np.zeros(len(t))
    for n in range(1, k + 1): s += np.sin(2 * np.pi * f * n * t * (1 + det)) / n
    return s
def pad(ms, d, v=0.5, cut=1400, att=0.9):
    t = tt(d); s = np.zeros(len(t))
    for m in ms:
        for det in (-0.004, 0.0, 0.0045): s += saw(mf(m), t, 8, det)
    s = L.lp(s, cut, 2) / (len(ms) * 3); return s * adsr(len(t), att, 2.0, 0.85, 0.9) * v
def strings(ms, d, v=0.5, cut=2400):
    t = tt(d); s = np.zeros(len(t))
    for m in ms:
        vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t + m)
        for det in (-0.003, 0.003): s += saw(mf(m) * 1, t * vib, 10, det)
    s = L.lp(s, cut, 2) / (len(ms) * 2); return s * adsr(len(t), 0.7, 2.0, 0.9, 0.8) * v
def bass(m, d, v=0.8):
    t = tt(d); f = mf(m); s = np.tanh(1.4 * (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t))); return s * adsr(len(t), 0.008, 0.5, 0.6, 0.12) * v
def drone(ms, d, v=0.5):
    t = tt(d); s = sum(np.sin(2 * np.pi * mf(m) * t) + 0.3 * np.sin(2 * np.pi * mf(m) * 1.003 * 2 * t) for m in ms); return s / len(ms) * adsr(len(t), 1.5, 2, 1, 1.5) * v
def tanpura(m, d, v=0.5):
    t = tt(d); f = mf(m); s = np.zeros(len(t))
    for n in range(1, 14): s += np.sin(2 * np.pi * f * n * t) / n * (0.6 + 0.4 * np.sin(2 * np.pi * (0.13 + n * 0.031) * t + n))
    return L.lp(s, 2600) * adsr(len(t), 0.4, 3, 0.8, 0.6) * v
def spad(ms, d, v=0.5):  # v10 clean pad: pure sines + one soft octave, slow swell, no saw buzz
    t = tt(d); s = sum(np.sin(2 * np.pi * mf(m) * t) + 0.25 * np.sin(2 * np.pi * mf(m) * 2.002 * t) for m in ms); return s / len(ms) * adsr(len(t), 1.2, 2.0, 0.9, 1.2) * v
def felt(m, d, v=0.6):  # v10 felt piano: 3 sine partials, soft attack, no hammer noise
    t = tt(d); f = mf(m); s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 2.5) + 0.08 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 5)
    return s * adsr(len(t), 0.012, 2.2, 0.0, 0.4) * v
def sbass(m, d, v=0.6): t = tt(d); return np.sin(2 * np.pi * mf(m) * t) * adsr(len(t), 0.05, 0.8, 0.7, 0.4) * v
def arp(m, d, v=0.6, cut=2200):
    t = tt(d); f = mf(m); s = sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 3, 5, 7)); return L.lp(s, cut) * adsr(len(t), 0.003, 0.18, 0.2, 0.05) * v
def kick(v=0.8): t = tt(0.35); return np.sin(2 * np.pi * np.cumsum(50 * (1 + 1.6 * np.exp(-t * 30))) / SR) * np.exp(-t * 9) * v
def shaker(v=0.3): t = tt(0.09); return L.hp(L.lp(L.noise(0.09), 9000), 4500) * np.exp(-t * 45) * v
def brush(v=0.3): t = tt(0.22); return L.hp(L.lp(L.noise(0.22), 6000), 1500) * np.sin(np.pi * t / 0.22) ** 2 * v
def hdrum(f=150, v=0.7):
    t = tt(0.5); return (np.sin(2 * np.pi * np.cumsum(f * (1 + 0.6 * np.exp(-t * 28))) / SR) * np.exp(-t * 7) + L.hp(L.noise(0.5), 1200) * np.exp(-t * 60) * 0.3) * v

_MEMO = {}
def memo(f):
    def w(*a):
        k = (f.__name__, tuple(tuple(x) if isinstance(x, list) else round(x, 4) if isinstance(x, float) else x for x in a))
        if k not in _MEMO: _MEMO[k] = f(*a)
        return _MEMO[k]
    w.__name__ = f.__name__; return w
epiano, piano, pluck, marimba, pad, strings, bass, drone, tanpura, arp = map(memo, (epiano, piano, pluck, marimba, pad, strings, bass, drone, tanpura, arp))
SCALES = {"major": [0, 2, 4, 5, 7, 9, 11], "minor": [0, 2, 3, 5, 7, 8, 10], "dorian": [0, 2, 3, 5, 7, 9, 10]}
# band: tempo, root (midi), scale, progressions (scale degrees per bar), description for the sound-kit prompt
BANDS = {
    "calm":    dict(tempo=66, root=57, scale="major", prog=[[0, 5, 3, 4], [0, 3, 5, 4]], desc="clean calm bed: soft sine pad, felt piano notes, round sine bass; no drums, no noise, nothing bright"),
    "keys":    dict(tempo=84, root=60, scale="major", prog=[[0, 5, 3, 4], [0, 4, 5, 3]], desc="warm small band, soft electric piano, round bass, light shaker, relaxed mid tempo, dry and close"),
    "pluck":   dict(tempo=100, root=62, scale="major", prog=[[0, 3, 4, 0], [0, 5, 3, 4]], desc="light curious band, plucked strings and soft marimba, round bass, gentle shaker, bright mid tempo"),
    "guitar":  dict(tempo=90, root=64, scale="major", prog=[[0, 4, 5, 3], [3, 0, 4, 4]], desc="warm acoustic band, fingerpicked nylon guitar, soft brushes, round bass, piano touches, mid tempo"),
    "synth":   dict(tempo=96, root=57, scale="minor", prog=[[0, 5, 2, 6], [0, 6, 5, 6]], desc="calm modern synth band, wide soft pads, gentle arpeggio, deep round bass, soft kick, mid tempo"),
    "strings": dict(tempo=70, root=57, scale="minor", prog=[[0, 5, 3, 4], [0, 6, 5, 4]], desc="small cinematic chamber group, warm strings, low piano notes, soft cello bass, slow and steady"),
    "tension": dict(tempo=76, root=52, scale="minor", prog=[[0, 0, 5, 4], [0, 1, 0, 4]], desc="dark restrained documentary band, low string pulse, deep drone, soft low drums, slow tense pace"),
    "world":   dict(tempo=88, root=62, scale="dorian", prog=[[0, 0, 6, 0], [0, 3, 6, 0]], desc="earthy acoustic band, drone strings, plucked lute, soft hand drums, light shaker, mid tempo"),
}
MOOD_BANDS = {"modern": ["keys", "pluck", "guitar", "synth"], "home": ["guitar", "keys", "pluck"], "history": ["strings", "world", "tension"], "ancient": ["world", "strings"],
              "war": ["tension", "strings"], "mystery": ["tension", "synth"], "tech": ["synth", "keys"], "science": ["synth", "pluck"], "travel": ["guitar", "world", "pluck"], "sad": ["strings", "keys"]}

def pick_band(mood, seed, forced=None):
    if forced: return forced
    return "calm"  # v10: the user heard the old bands as noise behind the voice -> one clean calm bed unless a band is forced
    opts = MOOD_BANDS.get(mood or "modern", MOOD_BANDS["modern"]); return opts[int(abs(math.sin(seed * 12.9898) * 43758.5453)) % len(opts)]

def compose(band, dur, energy_at, seed):
    """renders the band as 5 layers (1 = bed ... 5 = fullest) and mixes them by the energy timeline -> stereo array"""
    B = BANDS[band]; spb = 60 / B["tempo"]; bar = 4 * spb; nb = int(dur / bar) + 2; N = int((nb * bar + 4) * SR); sc = SCALES[B["scale"]]; R = np.random.default_rng(seed)
    deg = lambda d, o=0: B["root"] + 12 * (d // 7) + sc[d % 7] + 12 * o
    chord = lambda d, o=0: [deg(d, o), deg(d + 2, o), deg(d + 4, o)]
    prog = [B["prog"][(b // 8) % len(B["prog"])][b % 4] for b in range(nb)]
    lay = [np.zeros((2, N), np.float32) for _ in range(5)]  # float32: a 9-min video must fit in a few GB
    def add(k, t, s, pan=0.0, g=1.0):
        i = int(t * SR); j = min(N, i + len(s))
        if i >= N or j <= i: return
        lay[k][0, i:j] += s[: j - i] * g * math.sqrt(0.5 * (1 - pan)); lay[k][1, i:j] += s[: j - i] * g * math.sqrt(0.5 * (1 + pan))
    # a two-bar motif, repeated A A' B A (composed, not random noodling)
    motif = [int(x) for x in R.choice([0, 2, 4, 2, 1, 4, 3, 2], 8)]
    for b in range(nb):
        t0, d = b * bar, prog[b]; ch = chord(d, -1); phrase = (b // 2) % 4
        if band in ("keys", "pluck", "guitar", "synth"): add(0, t0, pad([m + 12 for m in ch] if band != "synth" else ch, bar + 1.2, 0.5, 1100 if band != "synth" else 1800), 0, 0.55)
        if band == "calm": add(0, t0, spad([m + 12 for m in ch], bar + 1.6, 0.5), 0, 0.6)
        if band == "strings": add(0, t0, strings([m + 12 for m in ch], bar + 1.0, 0.55), 0, 0.6)
        if band == "tension": add(0, t0, drone([B["root"] - 12, B["root"] - 5], bar + 1.5, 0.6), 0, 0.7)
        if band == "world": add(0, t0, tanpura(B["root"] - 12, bar + 1.2, 0.5), -0.2, 0.55); add(0, t0, tanpura(B["root"] - 5, bar + 1.2, 0.35), 0.2, 0.45)
        # layer 2: bass
        root = deg(d, -2)
        if band in ("keys", "guitar", "pluck"): add(1, t0, bass(root, spb * 1.8), 0, 0.7); add(1, t0 + spb * 2, bass(root if b % 2 else deg(d + 4, -2), spb * 1.8), 0, 0.6)
        elif band == "calm": add(1, t0, sbass(root, bar * 0.95, 0.6), 0, 0.6); add(2, t0 + spb * 2, felt(deg(d + 2, 0), spb * 2.5, 0.35), -0.2, 0.5)
        elif band == "synth": [add(1, t0 + i * spb, bass(root, spb * 0.9, 0.7), 0, 0.6) for i in range(4)]
        elif band == "strings": add(1, t0, strings([root + 12], bar, 0.6, 1200), 0, 0.7); add(1, t0, piano(root + 12, bar, 0.45), -0.2, 0.6)
        elif band == "tension": [add(1, t0 + i * spb / 2, strings([root + 12], spb * 0.45, 0.8, 900) * np.exp(-tt(spb * 0.45) * 5), 0, 0.55) for i in range(8)]
        else: add(1, t0, bass(root, spb * 3.5, 0.6), 0, 0.6)
        # layer 3: the main instrument
        if band == "keys":
            for i, off in enumerate([0, 1.5, 2.5]): add(2, t0 + off * spb, sum(epiano(m, spb * 1.4, 0.45) for m in chord(d, 0)) / 2, 0.15, 0.6)
        elif band == "pluck":
            for i in range(8): add(2, t0 + i * spb / 2, pluck(chord(d, 0)[[0, 1, 2, 1][i % 4]] + (12 if i in (3, 7) else 0), spb, 0.55), 0.25 * (-1) ** i, 0.55)
        elif band == "guitar":
            for i in range(8): add(2, t0 + i * spb / 2 + (0.012 * (i % 3)), pluck(chord(d, 0)[[0, 2, 1, 2][i % 4]] - (12 if i % 4 == 0 else 0), spb * 1.6, 0.55, 0.7), -0.2, 0.6)
        elif band == "synth":
            for i in range(16): add(2, t0 + i * spb / 4, arp(chord(d, 0)[i % 3] + (12 if (i // 3) % 2 else 0), spb * 0.3, 0.4, 1500 + 600 * math.sin(b * 0.7)), 0.35 * math.sin(i), 0.45)
        elif band == "strings":
            for i, m in enumerate(chord(d, 0)): add(2, t0 + i * spb * 0.5, piano(m, bar, 0.35), 0.2, 0.5)
        elif band == "tension": add(2, t0, strings([deg(d + 4, 0), deg(d + 7, 0)], bar + 0.8, 0.35, 1800), 0.3, 0.45)
        else:
            pent = [0, 2, 4, 7, 9] if B["scale"] == "major" else [0, 3, 5, 7, 10]
            for i in range(4): add(2, t0 + i * spb + (spb / 2 if i % 2 else 0), pluck(B["root"] + pent[(motif[(i + b) % 8]) % 5], spb * 1.2, 0.55, 1.3), 0.3, 0.55)
        # layer 4: rhythm (soft, no claps, no ticking)
        for i in range(4):
            tb = t0 + i * spb
            if band in ("keys", "synth"): (i % 2 == 0) and add(3, tb, kick(0.55), 0, 0.6); add(3, tb + spb / 2, shaker(0.35), 0.3, 0.6)
            elif band == "pluck": add(3, tb + spb / 2, shaker(0.3), 0.3, 0.5); (i == 0) and add(3, tb, marimba(deg(d, 1), spb * 1.5, 0.5), -0.3, 0.5)
            elif band == "guitar": add(3, tb + spb / 2, brush(0.4), 0.2, 0.55); (i % 2 == 0) and add(3, tb, kick(0.4), 0, 0.45)
            elif band == "strings": (i == 0) and add(3, tb, hdrum(70, 0.6), 0, 0.5)
            elif band == "tension": (i in (0, 3)) and add(3, tb, hdrum(58, 0.7), 0, 0.6)
            else: add(3, tb, hdrum(150 if i % 2 == 0 else 220, 0.5), -0.15, 0.55); add(3, tb + spb / 2, hdrum(260, 0.25), 0.15, 0.5); add(3, tb + spb * 0.75, shaker(0.25), 0.3, 0.5)
        # layer 5: melody / counter line from the motif (phrase B varies it)
        notes = [motif[i] + (2 if phrase == 2 else 0) for i in range(8)]
        inst = {"keys": epiano, "pluck": marimba, "guitar": piano, "synth": lambda m, d, v: arp(m, d, v, 2600), "strings": lambda m, d, v: strings([m], d, v, 3000), "tension": lambda m, d, v: strings([m], d, v, 2000), "world": lambda m, d, v: pluck(m, d, v, 1.4), "calm": felt}[band]
        for i in range(4 if band in ("strings", "tension", "calm") else 8):
            if b % 2 and i >= 6: continue
            if band == "calm" and i % 2: continue  # calm: only 2 slow notes a bar
            step = spb if band in ("strings", "tension", "calm") else spb / 2
            add(4, t0 + i * step, inst(deg(d + notes[i % 8], 1), step * 1.6, 0.4), 0.1, 0.45)
    # energy -> layer gains, 2 s ramps
    tsec = np.arange(0, N / SR, 0.05); E = np.array([energy_at(x) for x in tsec]); k = int(2.0 / 0.05)
    out = np.zeros((2, N), np.float32)
    for li in range(5):
        tgt = np.clip(E - li, 0, 1) * (0.6 if (li == 0 and False) else 1.0); tgt = np.convolve(np.pad(tgt, (k, k), mode="edge"), np.ones(k) / k, mode="same")[k:-k]
        env = np.interp(np.arange(N, dtype=np.float32) / SR, tsec, tgt).astype(np.float32); out += lay[li] * env; lay[li] = None
    if band == "calm": out = np.vstack([L.lp(out[0], 2400, 2), L.lp(out[1], 2400, 2)])  # nothing bright, nothing to hiss
    return out[:, : int((dur + 3) * SR)]

def reverb(x, sec=2.0, wet=0.22, seed=5):
    r = np.random.default_rng(seed); n = int(sec * SR); t = np.arange(n) / SR
    out = np.zeros_like(x, dtype=np.float32)
    for c in range(x.shape[0]):
        ir = r.standard_normal(n) * np.exp(-t * 6.9 / sec); ir = L.lp(ir, 5000); ir /= np.sqrt((ir ** 2).sum()); out[c] = oaconvolve(x[c], ir.astype(np.float32))[: x.shape[1]]
    return x * (1 - wet) + out * wet

# ---------------- ambience beds by place ----------------
def amb_seg(kind, d, seed):
    n = int(d * SR); r = np.random.default_rng(seed); nz = lambda: r.standard_normal(n)
    if kind in ("room", "office", "map"): s = L.lp(nz(), 220, 2) * 2.5 + np.sin(2 * np.pi * 50 * np.arange(n) / SR) * 0.01
    elif kind == "city": s = L.lp(nz(), 300, 2) * 3; s += L.hp(L.lp(nz(), 2500), 600) * 0.1
    elif kind in ("park", "savanna"): s = L.lp(L.hp(nz(), 150), 900) * 0.8 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.2 * np.arange(n) / SR))
    elif kind == "forest": s = L.hp(L.lp(nz(), 5000), 1500) * 0.15 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.31 * np.arange(n) / SR)) + L.lp(nz(), 300) * 0.8
    elif kind == "cave": s = L.lp(nz(), 120, 3) * 3
    elif kind == "night": s = L.lp(nz(), 200, 2) * 1.5
    elif kind == "bus": s = L.lp(nz(), 160, 3) * 3 + np.sin(2 * np.pi * 42 * np.arange(n) / SR) * 0.2
    elif kind == "sea": s = np.tile(L.surf(6.0), int(d / 6) + 1)[:n]
    elif kind == "war": s = L.lp(L.hp(nz(), 120), 700) * 0.6
    elif kind == "town": s = L.lp(L.hp(nz(), 180), 900) * 0.7 * (0.75 + 0.25 * np.sin(2 * np.pi * 0.17 * np.arange(n) / SR))
    elif kind == "rain": s = L.hp(L.lp(nz(), 6000), 1200) * 0.25
    elif kind == "crowd": s = L.hp(L.lp(nz(), 600), 200) * (0.6 + 0.4 * np.sin(2 * np.pi * 2.7 * np.arange(n) / SR)) * 1.5
    else: s = np.zeros(n)
    # sparse details so beds never sound like a loop
    det = {"park": "birds", "forest": "birds", "savanna": "crickets", "night": "crickets", "cave": "drip", "city": "carpass", "sea": "gulls", "war": "boomfar", "office": "keys", "town": "birds"}.get(kind)
    if det and det in L.K:
        tt0 = r.uniform(1, 5)
        while tt0 < d - 1:
            e = L.K[det](); i = int(tt0 * SR); j = min(n, i + len(e)); s[i:j] += e[: j - i] * (0.5 / (np.abs(e).max() + 1e-9)) * np.max(np.abs(s[: max(1, min(n, 48000))])) * 2; tt0 += r.uniform(4, 11)
    return s

# ---------------- library route (user's own recordings first) ----------------
QUERY = {"door": "door close", "steps": "footsteps", "thud": "body fall", "impact": "impact", "whoosh": "whoosh", "page": "page turn", "paper": "paper", "click": "mouse click", "keys": "keyboard typing",
         "carpass": "car pass", "horn": "car horn", "siren": "siren", "thunder": "thunder", "rain": "rain", "birds": "birds", "waves": "waves", "gulls": "seagulls", "phone": "phone ring", "stamp": "stamp",
         "pop": "pop", "glass": "glass", "coin": "coin", "cash": "cash register", "camera": "camera shutter", "typewriter": "typewriter", "engine": "car engine", "carstart": "engine start", "brake": "brake",
         "planeby": "airplane", "shiphorn": "ship horn", "march": "marching", "cannon": "cannon", "boomfar": "explosion distant", "sword": "sword", "fire": "fire", "campfire": "campfire", "splash": "splash",
         "growl": "growl", "wind": "wind", "crickets": "crickets", "alarmclock": "alarm clock", "notify": "notification", "chalk": "chalk", "pen": "pen writing", "unfold": "map paper", "arrow": "arrow", "twang": "bow string",
         "heartbeat": "heartbeat", "murmur": "crowd", "sizzle": "sizzle", "drip": "drip", "bubbles": "bubbles", "radio": "radio static", "shutter": "shutter", "crash": "crash", "gavel": "gavel", "snap": "snap"}
JUNK = re.compile(r"sci.?fi|magic|christmas|cartoon|toon|game|fantasy|laser|alien|comedy|funny|horror|monster", re.I)
def lib_index(d):
    out = []
    for root, _, fs in os.walk(d):
        for f in fs:
            if f.lower().endswith((".wav", ".mp3", ".flac", ".ogg", ".aif", ".aiff")) and not JUNK.search(f): out.append(os.path.join(root, f))
    return out
def lib_find(idx, words, seed):
    ws = words.lower().split(); hits = [p for p in idx if all(w in re.sub(r"[^a-z0-9]+", " ", os.path.basename(p).lower()) for w in ws)]
    return sorted(hits)[seed % len(hits)] if hits else None

def parse_srt(p):
    if not p or not os.path.exists(p): return []
    blocks = re.split(r"\n\s*\n", open(p, encoding="utf-8-sig").read().strip()); out = []
    ts = lambda s: sum(float(x) * k for x, k in zip(s.replace(",", ".").split(":"), (3600, 60, 1)))
    for b in blocks:
        ls = [l for l in b.splitlines() if l.strip()]; m = [l for l in ls if "-->" in l]
        if not m: continue
        a, c = m[0].split("-->"); txt = " ".join(ls[ls.index(m[0]) + 1:]).strip(); out.append((ts(a.strip()), ts(c.strip().split(" ")[0]), txt))
    return out

CLASSIC_WORDS = [  # diegetic effects the narration names: regex on the word -> (key, repeats, spacing s, level)
    (r"^beep|^monitor|machine", "monitor", 3, 0.55, 0.5), (r"^heart", "heartbeat", 1, 0, 0.6), (r"^cheer|^applau|^celebrat", "cheer", 1, 0, 0.5),
    (r"^door", "door", 1, 0, 0.5), (r"^phone|^ring", "phone", 1, 0, 0.45), (r"^money|^cash|^coin|^dollar|^rupee", "cash", 1, 0, 0.5), (r"^clock|^tick", "tick", 2, 0.5, 0.4),
    (r"^explo|^bomb|^crash", "impact", 1, 0, 0.8), (r"^thunder", "thunder", 1, 0, 0.6), (r"^camera|^photo", "camera", 1, 0, 0.5), (r"^light$|^bright", "sparkle2", 1, 0, 0.45),
    (r"^cold|^wind|^freez", "wind", 1, 0, 0.35), (r"^knock", "door_knock", 1, 0, 0.5), (r"^car$|^cars$|^traffic", "carpass", 1, 0, 0.45), (r"^rain", "rain", 1, 0, 0.35), (r"^type|^keyboard", "keys", 1, 0, 0.4)]
STRONG = re.compile(r"^(never|ever|everyone|everything|nobody|all|charge|dead|died|war|million|billion|forever|impossible|only|first|last|smartest|biggest|nothing)\b", re.I)
def classic_layer(srt_words, dur):
    srt_words = [(a, b, w.replace("؟", "?").replace("۔", ".").replace("،", ",")) for a, b, w in srt_words]  # Urdu / Arabic punctuation
    """the classic What-If effect layer for a DRY voice (reference: the user's test video): reveal (whoosh + shimmer) on the hook's
    comma pause, a hook hit (swell -> sub + shimmer) when the hook question ends, sub hits on strong sentence ends (never two within 3 s),
    named sounds on the words that name them, a sparkle/sub tail on the last word."""
    out, last_hit = [], -9.0; W = srt_words
    hook_end = next((i for i, w in enumerate(W) if w[2].endswith("?") and w[1] < 9), None)
    if hook_end is None:  # any language: the first sentence end inside the first 10 s closes the hook
        hook_end = next((i for i, w in enumerate(W) if re.search(r"[.!?]$", w[2]) and w[1] < 10 and i + 1 < len(W) and W[i + 1][0] - w[1] > 0.3), None)
    for i, (t0, t1, w) in enumerate(W):
        gap = W[i + 1][0] - t1 if i + 1 < len(W) else 9
        if hook_end is not None and i < hook_end and w.endswith(",") and gap > 0.3: out.append([round(t1 + 0.02, 2), "reveal", 0.7])
        if i == hook_end: out.append([round(max(0, t1 - 0.5), 2), "hookhit", 1.0]); last_hit = t1; continue
        if i == len(W) - 1: out.append([round(t1 + 0.05, 2), "endhit", 0.9]); continue
        sent = re.search(r"[.!?]$", w) and gap > 0.28
        strong = any(STRONG.match(re.sub(r"[^A-Za-z]", "", x[2])) for x in W[max(0, i - 6): i + 1])
        if sent and ((strong and t1 - last_hit > 3.0) or (gap > 0.38 and t1 - last_hit > 20)): out.append([round(t1 + 0.03, 2), "subhit", 0.75 if strong else 0.6]); last_hit = t1
        bare = re.sub(r"[^a-z]", "", w.lower())
        for rx, k, n, sp, v in CLASSIC_WORDS:
            if re.search(rx, bare):
                if not any(e[1] == k and abs(e[0] - t0) < 2.0 for e in out): out += [[round(t0 + j * sp, 2), k, v] for j in range(n)]
                break
    return sorted(out)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("voice"); ap.add_argument("--plan", default="work/sound.json"); ap.add_argument("--srt", default="subs.srt"); ap.add_argument("--lib"); ap.add_argument("--music")
    ap.add_argument("--band"); ap.add_argument("--music-db", type=float, default=-19); ap.add_argument("--duck", type=float, default=8); ap.add_argument("--sfx-db", type=float, default=-24); ap.add_argument("--amb", action="store_true", help="v10: ambience beds are OFF unless asked"); ap.add_argument("--export-kit", action="store_true")
    ap.add_argument("--premixed", action="store_true", help="the voice file already carries music + effects: pass it through untouched")
    ap.add_argument("--no-classic", action="store_true", help="skip the automatic classic effect layer (dry voice)")
    A = ap.parse_args()
    au = json.load(open("work/audio.json")) if os.path.exists("work/audio.json") else {}
    if A.premixed or au.get("premixed"):
        v = load(A.voice, 2); save("mix_raw.wav", v / max(1e-6, np.abs(v).max()) * 0.95)
        rep = ["# Sound report", "- The narration file is PREMIXED (music + effects already in it, measured between the words: %s dB vs %s dB in words)." % (au.get("gap_db", "?"), au.get("word_db", "?")),
               "- Nothing was added: no music, no ambience, no effects. The file goes to finish.sh as it is (only the final -14 LUFS / -1 dBTP step).", "- Listen: any spot where an on-screen action would want a sound the file does not have."]
        open("sound-report.md", "w").write("\n".join(rep) + "\n"); print("\n".join(rep)); return
    plan = json.load(open(A.plan)) if os.path.exists(A.plan) else {"sfx": json.load(open("work/sfx.json")) if os.path.exists("work/sfx.json") else []}
    seed = int(plan.get("seed", 7)); mood = plan.get("mood", "modern"); band = pick_band(mood, seed, A.band or plan.get("band"))
    v = load(A.voice); vg = db(-16 - lufs(v)); v = v * vg; N = len(v) + 3 * SR; DUR = N / SR
    # speech mask (sidechain): 20 ms RMS, attack 20 ms, release 400 ms
    hop = int(0.02 * SR); fr = np.sqrt(np.convolve(np.pad(v, (0, N - len(v))) ** 2, np.ones(hop) / hop, mode="same")[::hop]); act = (fr > np.percentile(fr[fr > 1e-5], 35) * 0.9).astype(float) if (fr > 1e-5).any() else np.zeros(len(fr))
    env = np.zeros_like(act); x = 0.0
    for i, a in enumerate(act): x = x + (a - x) * (1 - math.exp(-0.02 / (0.02 if a > x else 0.4))); env[i] = x
    talk = np.interp(np.arange(N) / SR, np.arange(len(env)) * 0.02, env)
    on_word = lambda t: talk[min(N - 1, int(t * SR))] > 0.5
    rep = [f"# Sound report\n", f"- Band (one for the whole video): **{band}** — {BANDS[band]['desc']}, {BANDS[band]['tempo']} bpm. Mood `{mood}`, seed {seed}.", f"- Ban list kept out of the music: {BAN}.",
           f"- Voice: one gain of {20 * math.log10(vg):+.1f} dB to -16 LUFS, nothing else touched."]
    # ---- music ----
    cues = sorted(plan.get("music") or [[0, 2, None], [min(4, DUR * 0.1), 3, None]], key=lambda c: c[0])
    def energy_at(t):
        e = cues[0][1]
        for c in cues:
            if t >= c[0]: e = c[1]
        return 0 if t > DUR - 1.5 else e
    if A.music: m = load(A.music, 2); m = np.tile(m, (1, int(N / m.shape[1]) + 1))[:, :N]; rep.append(f"- Music: the user's own file `{A.music}` (looped), not generated.")
    else: m = compose(band, DUR, energy_at, seed); m = reverb(m, 2.4 if band in ("strings", "tension", "world", "calm") else 1.6, 0.2)
    m = np.pad(m, ((0, 0), (0, max(0, N - m.shape[1]))))[:, :N]; m = to_lufs(m, -14) * db(A.music_db)
    fade = np.ones(N); fi = int(2 * SR); fade[:fi] = np.linspace(0, 1, fi); fade[-3 * SR:] *= np.linspace(1, 0, 3 * SR); m *= fade * db(-A.duck * talk)
    rep.append(f"- Music at {A.music_db:g} dB (after -14 LUFS), dips {A.duck:g} dB under the voice (attack 20 ms, release 400 ms); fades in 2 s, out 3 s.")
    rep.append("- Energy cues (0 = silence, 1 = almost nothing for lines people must hear, 5 = fullest): " + ", ".join(f"{c[0]:.1f}s→{c[1]}" for c in cues))
    # ---- ambience ----
    amb = np.zeros(N); acues = sorted(plan.get("amb") or [], key=lambda c: c[0]) if A.amb else []
    for i, (t0, kind, lv) in enumerate(acues):
        t1 = acues[i + 1][0] if i + 1 < len(acues) else DUR
        if t1 - t0 < 0.3 or kind in (None, "none"): continue
        s = amb_seg(kind, t1 - t0 + 0.6, seed + i); s = to_lufs(s, -14) * db(lv if lv is not None else -26); x0 = int(t0 * SR); n = min(len(s), N - x0)
        cf = int(0.5 * SR); w = np.ones(n); w[:cf] = np.linspace(0, 1, min(cf, n)); w[-cf:] *= np.linspace(1, 0, min(cf, n)); amb[x0:x0 + n] += s[:n] * w
    if acues: rep.append("- Place ambience (-22..-30 dB, 0.5 s crossfades): " + ", ".join(f"{c[0]:.1f}s {c[1]}" for c in acues))
    # ---- effects ----
    if not A.no_classic and plan.get("classic", True) and os.path.exists(A.srt):
        cl = classic_layer(parse_srt(A.srt), DUR); plan.setdefault("sfx", []); plan["sfx"] += cl
        rep.append(f"- Classic layer (dry voice): {len(cl)} effects — " + ", ".join(f"{e[0]:.1f}s {e[1]}" for e in cl[:14]) + (" …" if len(cl) > 14 else ""))
    idx = lib_index(A.lib) if A.lib else []; sfx = np.zeros(N); used, lowered, miss, fromlib = 0, [], set(), 0
    SOFT = {"ding": "popsoft", "chime": "popsoft", "sparkle": "air", "sparkle2": "air", "zap": "air", "notify": "popsoft", "coin": "popsoft", "cash": "paper", "boing": "popsoft",
            "alert": "softhit", "error": "softhit", "tick": "ticksoft", "tickfast": "ticksoft", "whistle": None, "xbuzz": None, "tvnoise": None, "beep": "popsoft", "glass": "softhit", "whiz": "air"}
    for t0, k, gv in plan.get("sfx", []):
        if k in SOFT: k = SOFT[k]  # v10: no ting / ding / sparkle / zap — calm, soft, thin
        if k is None: continue
        s = None
        if idx and k in QUERY:
            p = lib_find(idx, QUERY[k], seed)
            if p: s = load(p)[: int(4 * SR)]; fromlib += 1; s[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))
        if s is None:
            if k not in L.K: miss.add(k); continue
            s = L.K[k]()
        s = L.hp(s, 170) if len(s) > 64 and k not in L.LOWOK else s  # no low, boomy content (except the classic hits): soft and clear
        s = L.lp(s, 4200, 2) if len(s) > 64 else s  # v10: nothing ear-piercing
        pk = np.abs(s).max() or 1; s = s / pk * db(-1)
        gdb = A.sfx_db + 20 * math.log10(max(gv, 0.05)); gdb = max(-32, min(-17, gdb))
        if on_word(t0 + 0.05) and k not in ('reveal', 'hookhit', 'subhit', 'endhit'): gdb -= 6; lowered.append(f"{t0:.2f}s {k}")
        i = int(t0 * SR)
        if i < 0: s = s[-i:]; i = 0  # an effect that starts before 0 s keeps its tail
        j = min(N, i + len(s))
        if i < N and j > i: sfx[i:j] += s[: j - i] * db(gdb); used += 1
    rep.append(f"- Effects: {used} placed ({fromlib} from your library), base {A.sfx_db:g} dB, range -30..-14 dB; {len(lowered)} land on words and went 6 dB lower." + (f" Unknown keys skipped: {sorted(miss)}." if miss else ""))
    # ---- mix ----
    st = lambda x: np.vstack([x, x]) if x.ndim == 1 else x
    vv = st(np.pad(v, (0, N - len(v)))); sfx2 = reverb(st(sfx), 0.9, 0.12, 9); amb2 = st(amb); amb2[1] = np.roll(amb2[1], int(0.013 * SR))
    mix = vv + m + sfx2 + amb2; pk = np.abs(mix).max(); g = min(1.0, 0.98 / pk) if pk > 0 else 1.0
    save("music.wav", m); save("sfx.wav", sfx2); save("amb.wav", amb2); save("mix_raw.wav", mix * g)
    lv, lm = lufs(vv), lufs(m)
    rep.append(f"- Measured: voice {lv:.1f} LUFS, music {lm:.1f} LUFS ({lm - lv:+.1f} dB vs voice, lower still while talking). finish.sh brings the mix to -14 LUFS, true peak -1 dB.")
    # spots to listen
    spots = [f"0.0–6.0 s: the music comes in (is it too present?)"] + [f"{c[0]:.1f} s: energy changes to {c[1]}" for c in cues[1:] if abs(c[1] - energy_at(c[0] - 0.1)) >= 2][:6]
    loud = sorted(plan.get("sfx", []), key=lambda e: -e[2])[:4]; spots += [f"{e[0]:.1f} s: '{e[1]}' — one of the loudest effects" for e in loud] + [f"{s}: effect on a word (lowered 6 dB) — is the word still clear?" for s in lowered[:5]]
    rep.append("\n## Spots to listen to (Claude cannot hear: your ears decide)\n" + "\n".join(f"- {s}" for s in spots))
    open("sound-report.md", "w").write("\n".join(rep) + "\n"); print("\n".join(rep))
    if A.export_kit: export_kit(A, plan, band, cues, seed)

def export_kit(A, plan, band, cues, seed):
    """same plan in the sound-kit voice-plan format (lines L01.. from the SRT): run it on the PC with real models + recordings"""
    os.makedirs("work/sound-kit", exist_ok=True); subs = parse_srt(A.srt)
    open("work/sound-kit/script.txt", "w").write("\n".join(s[2] for s in subs) + "\n")
    lid = lambda t: next((f"L{i + 1:02d}" for i, s in enumerate(subs) if s[0] <= t < (subs[i + 1][0] if i + 1 < len(subs) else 1e9)), "L01")
    lstart = lambda l: subs[int(l[1:]) - 1][0] if subs else 0
    E = {0: "almost nothing, a single soft sustained note with long gaps", 1: "almost nothing, very soft and still", 2: "calm, sparse", 3: "steady, gentle", 4: "busier, warm", 5: "fullest, confident"}
    scenes = []
    for i, c in enumerate(cues):
        l = lid(c[0])
        if scenes and scenes[-1]["from_id"] == l: scenes.pop()
        scenes.append({"id": f"s{i + 1}", "from_id": l, "mood": E.get(c[1], "steady"), "model": "bed", "level_db": -18 if c[1] <= 1 else 0, "prompt": f"{BANDS[band]['desc']}, {E.get(c[1], 'steady')}, {BAN}"})
    sfx = []
    for i, (t, k, gv) in enumerate(plan.get("sfx", [])):
        l = lid(t); sfx.append({"id": f"e{i + 1:02d}_{k}", "kind": "event", "description": QUERY.get(k, k), "duration": 1.5, "at_id": l, "offset": round(t - lstart(l), 2), "gain_db": round(max(-26, min(-18, -20 + 20 * math.log10(max(gv, 0.05)))), 1)})
    kit = {"voice": "audio/voiceover.wav", "segments": "audio/voiceover.segments.json", "words": "audio/voiceover.words.json", "seed": seed, "loudness_lufs": -14, "music_gain_db": -20, "duck_db": 10, "tail_s": 3, "scenes": scenes, "sfx": sfx, "mix_accept": {}}
    json.dump(kit, open("work/sound-kit/sound-plan.json", "w"), indent=1); print("sound-kit plan: work/sound-kit/sound-plan.json + script.txt (one SRT line per row)")

if __name__ == "__main__": main()
