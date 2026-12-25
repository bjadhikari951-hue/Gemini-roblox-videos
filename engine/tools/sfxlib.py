"""What If — synthesized sound-effect library K (soft, clean, no cartoon boings unless asked). Imported by sound.py."""
import numpy as np, json, wave
SR = 48000; rng = np.random.default_rng(3)
def T(d): return np.arange(int(d * SR)) / SR
def env(t, a=0.004, r=0.15): return np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) / r)
def fade(x, a=0.01, r=0.03):
    n = len(x); e = np.ones(n); ia, ir = max(1, int(a * SR)), max(1, int(r * SR)); e[:ia] = np.linspace(0, 1, ia); e[-ir:] *= np.linspace(1, 0, ir); return x * e
def lp(x, fc, order=2):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (f / fc) ** (2 * order)), len(x))
def hp(x, fc, order=2):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * (1 - 1 / (1 + (f / fc) ** (2 * order))), len(x))
def noise(d): return rng.standard_normal(int(d * SR))
def tone(f, d, r=0.15, a=0.004, h=()):
    t = T(d); s = np.sin(2 * np.pi * f * t)
    for k, g in h: s += g * np.sin(2 * np.pi * f * k * t)
    return fade(s * env(t, a, r))
def sweep(f0, f1, d, r=None, a=0.004):
    t = T(d); f = f0 * (f1 / f0) ** (t / d); return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, a, r or d * 0.5))
def seq(parts, gap=0.0):
    out = []
    for p in parts: out.append(p); out.append(np.zeros(int(gap * SR)))
    return np.concatenate(out)
def at(pairs, d):
    out = np.zeros(int(d * SR))
    for t0, s, g in pairs:
        i = int(t0 * SR); j = min(len(out), i + len(s)); out[i:j] += s[: j - i] * g
    return out
def thump(f=70, d=0.35, click=0.15):
    t = T(d); return fade(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.8 * np.exp(-t * 35))) / SR) * np.exp(-t * 12) + lp(noise(d), 900) * np.exp(-t * 40) * click)
def swish(d=0.45, fc=1400): t = T(d); return fade(lp(noise(d), fc) * np.sin(np.pi * t / d) ** 2 * 0.7, 0.02, 0.05)
def bell(f, d=1.2, r=0.4): return tone(f, d, r, 0.003, ((2.0, 0.35), (3.0, 0.12)))

K = {}
K['stamp'] = lambda: thump(90, 0.22, 0.9) * 0.9 + np.pad(lp(noise(0.06), 1800) * env(T(0.06), 0.001, 0.02) * 0.5, (0, int(0.16 * SR)))
K['pop'] = lambda: sweep(420, 900, 0.11, 0.05) * 0.8
K['tick'] = lambda: tone(1250, 0.09, 0.03, 0.002, ((2, 0.3),)) * 0.7 + np.pad(sweep(500, 760, 0.07, 0.03) * 0.35, (0, int(0.02 * SR)))
K['ticksoft'] = lambda: tone(980, 0.1, 0.035, 0.003) * 0.45
K['ding'] = lambda: bell(1320, 1.3, 0.38) * 0.6
K['chime'] = lambda: at([(0, bell(1047, 1.2, 0.35), 0.5), (0.11, bell(1319, 1.2, 0.35), 0.5), (0.22, bell(1568, 1.4, 0.45), 0.5)], 1.7)
K['click'] = lambda: thump(140, 0.08, 0.5) * 0.7 + np.pad(tone(1800, 0.03, 0.01), (0, int(0.05 * SR))) * 0.3
K['beep'] = lambda: tone(1000, 0.14, 0.2, 0.01) * 0.45
K['alert'] = lambda: seq([tone(880, 0.13, 0.2, 0.01), tone(660, 0.2, 0.2, 0.01)], 0.03) * 0.5
K['error'] = lambda: seq([tone(520, 0.14, 0.2, 0.01), tone(390, 0.24, 0.2, 0.01)], 0.03) * 0.5
K['xbuzz'] = lambda: seq([tone(196, 0.12, 0.2, 0.01, ((2, 0.3),)), tone(165, 0.2, 0.2, 0.01, ((2, 0.3),))], 0.04) * 0.6
K['buzz'] = lambda: seq([tone(220, 0.09, 0.2, 0.01)] * 3, 0.05) * 0.5
K['sadtone'] = lambda: seq([tone(523, 0.22, 0.25, 0.02), tone(415, 0.5, 0.3, 0.02)], 0.02) * 0.4
K['soft'] = lambda: fade(sum(np.sin(2 * np.pi * f * T(2.2)) for f in (261.6, 329.6, 392.0)) * np.sin(np.pi * T(2.2) / 2.2) ** 2 * 0.16, 0.2, 0.4)
K['mystery'] = lambda: at([(0, tone(330, 0.5, 0.3, 0.03), 0.4), (0.22, tone(466, 0.9, 0.45, 0.03), 0.4)], 1.3)
K['shield'] = lambda: sweep(500, 1500, 0.5, 0.3, 0.05) * 0.35 + np.pad(bell(1760, 0.9, 0.3) * 0.3, (int(0.3 * SR), 0))[: int(0.5 * SR)].sum() * 0 + sweep(500, 1500, 0.5, 0.3, 0.05) * 0
K['riser'] = lambda: fade(lp(noise(1.6), 2200) * (T(1.6) / 1.6) ** 2 * 0.35 + np.sin(2 * np.pi * np.cumsum(200 + 300 * (T(1.6) / 1.6) ** 2) / SR) * (T(1.6) / 1.6) ** 2 * 0.25, 0.05, 0.08)
K['fade'] = lambda: sweep(700, 220, 0.8, 0.5, 0.05) * 0.35
K['alarm'] = lambda: seq([bell(1568, 0.25, 0.12)] * 3, 0.02) * 0.6
K['flip'] = lambda: swish(0.18, 3000) * 0.7; K['page'] = lambda: swish(0.22, 3500) * 0.6
K['whoosh'] = lambda: swish(0.5, 1300); K['spray'] = lambda: fade(hp(lp(noise(0.45), 7000), 2500) * np.exp(-T(0.45) * 5) * 0.5, 0.01, 0.05)
K['squish'] = lambda: sweep(600, 180, 0.25, 0.12) * 0.5
K['zap'] = lambda: fade(np.sin(2 * np.pi * 900 * T(0.16) + 5 * np.sin(2 * np.pi * 70 * T(0.16))) * np.exp(-T(0.16) * 22) * 0.4)
K['brick'] = lambda: thump(120, 0.18, 0.4) * 0.6; K['thud'] = lambda: thump(60, 0.45, 0.2); K['clank'] = lambda: thump(90, 0.3, 0.3) * 0.8 + np.pad(bell(620, 0.4, 0.1), (0, 0))[: int(0.3 * SR)] * 0.25
K['gavel'] = lambda: at([(0, thump(150, 0.2, 0.5), 0.9), (0.28, thump(150, 0.25, 0.5), 1.0)], 0.7)
K['door'] = lambda: at([(0, thump(110, 0.2, 0.3), 0.6), (0.12, tone(300, 0.05, 0.02), 0.2)], 0.4)
K['shutter'] = lambda: at([(i * 0.045, thump(160 - i * 6, 0.07, 0.5), 0.45) for i in range(7)] + [(0.34, thump(65, 0.4, 0.3), 1.0)], 0.9)
K['snap'] = lambda: fade(hp(noise(0.12), 1500) * np.exp(-T(0.12) * 45) * 0.5) + np.pad(thump(180, 0.1, 0.2) * 0.4, (0, int(0.02 * SR)))
K['crash'] = lambda: at([(rng.uniform(0, 0.5), thump(rng.uniform(55, 120), 0.4, 0.3), rng.uniform(0.3, 0.7)) for _ in range(8)], 1.3)
K['rumble'] = lambda: fade(lp(noise(3.2), 110, 3) * 5 * np.sin(np.pi * T(3.2) / 3.2), 0.3, 0.5) * 0.6
K['roll'] = lambda: fade(lp(noise(3.0), 160, 3) * 4 * (T(3.0) / 3.0) ** 1.5, 0.2, 0.2) * 0.6
K['steps'] = lambda: at([(i * 0.3, thump(170 + (i % 2) * 30, 0.08, 0.6), 0.4) for i in range(6)], 2.0)
K['keys'] = lambda: at([(t0, tone(rng.uniform(1500, 2300), 0.03, 0.012, 0.001), 0.2) for t0 in np.cumsum(rng.uniform(0.06, 0.18, 14))], 2.0)
K['ticktock'] = lambda: at([(i * 0.5, tone(1400 if i % 2 else 1100, 0.05, 0.015, 0.001), 0.4) for i in range(5)], 2.7)
def tickfast():
    ts, t0, gap = [], 0.0, 0.11
    while t0 < 1.9: ts.append((t0, tone(1000 + t0 * 500, 0.05, 0.015, 0.001), 0.3 + 0.1 * t0)); t0 += gap; gap = max(0.035, gap * 0.94)
    return at(ts, 2.0)
K['tickfast'] = tickfast
K['heartbeat'] = lambda: at([(0, thump(58, 0.18, 0.05), 0.9), (0.2, thump(50, 0.22, 0.05), 0.7)], 0.5)
K['drip'] = lambda: sweep(1500, 800, 0.09, 0.04) * 0.4
K['bubbles'] = lambda: at([(t0, sweep(rng.uniform(500, 800), rng.uniform(900, 1300), 0.07, 0.03), 0.3) for t0 in np.cumsum(rng.uniform(0.1, 0.3, 7))], 2.0)
K['birds'] = lambda: at([(t0, sweep(rng.uniform(2600, 3400), rng.uniform(3600, 4600), 0.09, 0.05), 0.22) for t0 in np.cumsum(rng.uniform(0.12, 0.5, 10))], 3.2)
def alarmclock(): t = T(1.5); return fade((np.sin(2 * np.pi * 1900 * t) + 0.5 * np.sin(2 * np.pi * 2850 * t)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 22 * t))) * (np.sin(np.pi * t / 1.5) ** 0.3) * 0.22, 0.01, 0.1)
K['alarmclock'] = alarmclock
K['phone'] = lambda: at([(i * 0.5, fade((np.sin(2 * np.pi * 950 * T(0.32)) + np.sin(2 * np.pi * 1180 * T(0.32))) * (0.6 + 0.4 * np.sin(2 * np.pi * 18 * T(0.32))) * 0.2, 0.01, 0.04), 1) for i in range(2)], 1.0)
K['carpass'] = lambda: fade(lp(noise(1.8), 380) * 2.2 * np.sin(np.pi * T(1.8) / 1.8) ** 3, 0.2, 0.3) * 0.5
K['horn'] = lambda: fade((np.sin(2 * np.pi * 392 * T(0.28)) + np.sin(2 * np.pi * 494 * T(0.28))) * 0.2, 0.02, 0.06)
K['siren'] = lambda: fade(np.sin(2 * np.pi * np.cumsum(620 + 160 * np.sin(2 * np.pi * 0.8 * T(2.6))) / SR) * np.sin(np.pi * T(2.6) / 2.6) * 0.22, 0.2, 0.4)
K['murmur'] = lambda: fade(hp(lp(noise(2.6), 500), 180) * (0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * T(2.6))) * np.sin(np.pi * T(2.6) / 2.6) * 1.2, 0.3, 0.5) * 0.35
K['sizzle'] = lambda: fade(hp(lp(noise(1.6), 8000), 3500) * (0.6 + 0.4 * rng.random(int(1.6 * SR))) * np.sin(np.pi * T(1.6) / 1.6) * 0.3, 0.1, 0.3)
K['tvnoise'] = lambda: fade(hp(lp(noise(1.2), 1500), 400) * 0.15 * np.sin(np.pi * T(1.2) / 1.2), 0.1, 0.2)
K['gears'] = lambda: at([(i * 0.16, thump(210, 0.05, 0.6), 0.3) for i in range(12)], 2.1)
K['whistle'] = lambda: at([(0, fade(np.sin(2 * np.pi * (1300 + 30 * np.sin(2 * np.pi * 6 * T(0.3))) * T(0.3)) * 0.2, 0.03, 0.05), 1), (0.34, fade(np.sin(2 * np.pi * (1640 + 30 * np.sin(2 * np.pi * 6 * T(0.4))) * T(0.4)) * 0.2, 0.03, 0.08), 1)], 0.8)
K['crackle'] = lambda: at([(t0, fade(hp(noise(0.03), 2000) * np.exp(-T(0.03) * 120), 0.001, 0.005), 0.4) for t0 in np.cumsum(rng.uniform(0.03, 0.12, 6))], 0.7)
K['chalk'] = lambda: fade(hp(lp(noise(0.5), 6000), 2500) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * T(0.5))) * 0.25, 0.02, 0.05)
K['rain'] = lambda: fade(hp(lp(noise(9.0), 6000), 1200) * 0.12, 0.6, 1.5)
K['shield'] = lambda: at([(0, sweep(500, 1500, 0.5, 0.3, 0.05), 0.35), (0.3, bell(1760, 0.9, 0.3), 0.3)], 1.3)

def crickets():
    d = 4.0; t = T(d); out = np.zeros(len(t))
    for k, (f, rate, ph) in enumerate([(4300, 3.1, 0.0), (4700, 2.6, 0.7), (3900, 3.6, 1.9)]):
        gate = (np.sin(2 * np.pi * rate * t + ph) > 0.55).astype(float); chirp = np.sin(2 * np.pi * f * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 45 * t))
        out += lp(gate, 60) * chirp * 0.12
    return fade(out * np.sin(np.pi * t / d) ** 0.5, 0.4, 0.8)
K['crickets'] = crickets
K['wind'] = lambda: fade(lp(hp(noise(4.0), 200), 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.35 * T(4.0))) * np.sin(np.pi * T(4.0) / 4.0) * 0.5, 0.6, 1.0)
K['growl'] = lambda: fade(lp(noise(1.6), 220, 3) * 4 * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * T(1.6))) * np.sin(np.pi * T(1.6) / 1.6) * 0.5, 0.2, 0.4)
K['clap'] = lambda: at([(i * 0.42, fade(hp(lp(noise(0.08), 4000), 900) * np.exp(-T(0.08) * 60) * 0.6, 0.001, 0.02), 1) for i in range(8)], 3.6)

# ---- nature and story sounds for the travel film (all soft) ----
def surf(d=6.0):
    t = T(d); sw = (0.5 + 0.5 * np.sin(2 * np.pi * t / 3.0 - 1.2)) ** 2
    return fade(lp(hp(noise(d), 250), 2600) * (0.25 + 0.75 * sw) * 0.5 + lp(noise(d), 300) * 0.25 * sw, 0.8, 1.4)
K['waves'] = lambda: surf(6.0)
K['gulls'] = lambda: at([(t0, sweep(1900, 1300, 0.28, 0.2, 0.03) * (1 + 0.3 * np.sin(2 * np.pi * 28 * T(0.28))), 0.22) for t0 in (0.0, 0.42, 1.3, 1.65)], 2.2)
K['splash'] = lambda: fade(hp(lp(noise(0.7), 5000), 600) * np.exp(-T(0.7) * 6) * 0.55, 0.005, 0.2) + np.pad(thump(110, 0.2, 0.1) * 0.4, (0, int(0.5 * SR)))
K['paddle'] = lambda: fade(lp(hp(noise(0.5), 300), 1800) * np.sin(np.pi * T(0.5) / 0.5) ** 2 * 0.45, 0.03, 0.1)
K['storm'] = lambda: fade(lp(hp(noise(4.4), 150), 1600) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.5 * T(4.4))) * 0.55 + hp(lp(noise(4.4), 6000), 1500) * 0.12, 0.5, 1.2)
K['thunder'] = lambda: fade(lp(noise(2.6), 140, 3) * 6 * np.exp(-T(2.6) * 1.6) * (1 + 0.5 * np.sin(2 * np.pi * 7 * T(2.6))), 0.02, 0.8) * 0.55
K['eruption'] = lambda: fade(lp(noise(4.5), 120, 3) * 7 * np.exp(-T(4.5) * 0.7) + lp(noise(4.5), 900) * 0.5 * np.exp(-T(4.5) * 2.5), 0.01, 1.5) * 0.6 + np.pad(thump(45, 0.9, 0.2), (0, int(3.6 * SR)))
K['jungle'] = lambda: at([(t0, sweep(rng.uniform(1800, 3000), rng.uniform(2400, 4200), rng.uniform(0.08, 0.2), 0.08), 0.2) for t0 in np.cumsum(rng.uniform(0.15, 0.6, 12))] + [(0, fade(hp(noise(5.0), 5200) * 0.03 * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * T(5.0))), 0.5, 1.0), 1)], 5.0)
K['stone'] = lambda: fade(hp(noise(0.06), 1800) * np.exp(-T(0.06) * 70) * 0.6, 0.001, 0.01) + np.pad(tone(2100, 0.05, 0.015, 0.001) * 0.3, (0, int(0.01 * SR)))
K['arrow'] = lambda: at([(0, tone(180, 0.25, 0.08, 0.002, ((2, 0.5), (3, 0.3))), 0.6), (0.02, swish(0.4, 2600), 0.6), (0.45, thump(160, 0.12, 0.5), 0.7)], 0.7)
K['boing'] = lambda: fade(np.sin(2 * np.pi * np.cumsum(260 * (1 + 0.5 * np.sin(2 * np.pi * 9 * T(0.35)) * np.exp(-T(0.35) * 6))) / SR) * np.exp(-T(0.35) * 7) * 0.45)
K['sparkle'] = lambda: at([(i * 0.06, bell(1568 * (1 + i * 0.19), 0.5, 0.14), 0.22) for i in range(5)], 0.9)
K['rise'] = lambda: at([(i * 0.07, tone(700 + i * 45, 0.06, 0.02, 0.002), 0.3) for i in range(18)], 1.5)


# ---- v4 additions: documentary / map / vehicle / office sounds (all soft, layered) ----
def body(f0=55, d=0.6, grit=0.25):
    t = T(d); return fade(np.sin(2 * np.pi * np.cumsum(f0 * (1 + 1.2 * np.exp(-t * 18))) / SR) * np.exp(-t * 7) + lp(noise(d), 600) * np.exp(-t * 14) * grit)
K['impact'] = lambda: at([(0, body(52, 0.7, 0.3), 1.0), (0, fade(hp(noise(0.08), 2500) * np.exp(-T(0.08) * 50)), 0.25)], 0.8)
K['softhit'] = lambda: body(80, 0.35, 0.15) * 0.6
K['paper'] = lambda: at([(t0, fade(hp(lp(noise(0.12), 6000), 1200) * np.exp(-T(0.12) * 20), 0.005, 0.03), 0.4) for t0 in (0, 0.09, 0.2)], 0.45)
K['unfold'] = lambda: at([(t0, fade(hp(lp(noise(0.25), 5000), 700) * np.sin(np.pi * T(0.25) / 0.25), 0.02, 0.05), 0.45) for t0 in (0, 0.22, 0.5)], 0.9)
K['pen'] = lambda: fade(hp(lp(noise(0.7), 7000), 2500) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 5 * T(0.7)))) * 0.22, 0.02, 0.06)
K['typewriter'] = lambda: at([(i * 0.11 + rng.uniform(0, 0.03), thump(rng.uniform(900, 1300), 0.04, 0.9), 0.35) for i in range(12)] + [(1.4, bell(2100, 0.5, 0.15), 0.18)], 2.0)
K['coin'] = lambda: at([(0, bell(2637, 0.6, 0.12), 0.35), (0.07, bell(3520, 0.6, 0.1), 0.25)], 0.8)
K['cash'] = lambda: at([(0, thump(300, 0.08, 0.8), 0.4), (0.1, K['coin'](), 0.7)], 1.0)
K['camera'] = lambda: at([(0, fade(hp(noise(0.03), 1500) * np.exp(-T(0.03) * 120)), 0.6), (0.05, thump(400, 0.05, 0.8), 0.4), (0.09, fade(hp(noise(0.05), 1500) * np.exp(-T(0.05) * 80)), 0.4)], 0.3)
K['notify'] = lambda: at([(0, tone(1568, 0.18, 0.08, 0.004), 0.35), (0.09, tone(2093, 0.3, 0.12, 0.004), 0.35)], 0.45)
K['glass'] = lambda: at([(0, bell(3100, 0.9, 0.25), 0.3), (0, fade(hp(noise(0.05), 3000) * np.exp(-T(0.05) * 60)), 0.3)], 1.0)
K['engine'] = lambda: fade((lp(noise(3.0), 180, 3) * 3 + np.sin(2 * np.pi * np.cumsum(38 + 6 * np.sin(2 * np.pi * 0.7 * T(3.0))) / SR) * 0.5) * np.sin(np.pi * T(3.0) / 3.0) ** 0.6, 0.3, 0.6) * 0.5
K['carstart'] = lambda: at([(i * 0.09, thump(90, 0.08, 0.5), 0.5) for i in range(5)] + [(0.5, K['engine'](), 1.0)], 3.6)
K['brake'] = lambda: fade(hp(np.sin(2 * np.pi * np.cumsum(2400 - 600 * T(0.9) / 0.9) / SR) * 0.15 + lp(noise(0.9), 900) * 0.3, 300) * np.sin(np.pi * T(0.9) / 0.9), 0.05, 0.2)
K['planeby'] = lambda: fade(lp(hp(noise(4.0), 120), 1400) * np.sin(np.pi * T(4.0) / 4.0) ** 2 * 0.9, 0.5, 0.8)
K['shiphorn'] = lambda: fade((np.sin(2 * np.pi * 110 * T(1.8)) + 0.6 * np.sin(2 * np.pi * 220 * T(1.8)) + 0.3 * np.sin(2 * np.pi * 330 * T(1.8))) * 0.25, 0.15, 0.5)
K['march'] = lambda: at([(i * 0.5 + d, thump(130, 0.1, 0.9), 0.35) for i in range(6) for d in (0, 0.02, 0.05)], 3.2)
K['cannon'] = lambda: at([(0, body(40, 1.4, 0.5), 1.0), (0.02, fade(lp(noise(1.6), 900) * np.exp(-T(1.6) * 2.5)), 0.5)], 1.8)
K['boomfar'] = lambda: fade(lp(noise(2.4), 160, 3) * 6 * np.exp(-T(2.4) * 1.8), 0.03, 0.8) * 0.5
K['sword'] = lambda: at([(0, swish(0.25, 3000), 0.6), (0.2, bell(1900, 0.7, 0.18), 0.35), (0.2, bell(2600, 0.7, 0.14), 0.2)], 1.0)
K['radio'] = lambda: fade(hp(lp(noise(1.2), 4000), 900) * (0.5 + 0.5 * (rng.random(int(1.2 * SR)) > 0.97)) * 0.18, 0.02, 0.1)
K['heart'] = K['heartbeat']
K['fire'] = lambda: at([(t0, fade(hp(noise(0.02), 2500) * np.exp(-T(0.02) * 160), 0.001, 0.005), 0.35) for t0 in np.cumsum(rng.uniform(0.02, 0.15, 24))] + [(0, fade(lp(noise(3.0), 400) * 0.35, 0.4, 0.6), 1)], 3.0)
K['twang'] = lambda: tone(180, 0.4, 0.12, 0.002, ((2, 0.5), (3, 0.3)))
K['whiz'] = lambda: fade(hp(lp(noise(0.4), 5000), 1500) * np.sin(np.pi * T(0.4) / 0.4) ** 3 * 0.6, 0.01, 0.05)
K['thunk'] = lambda: thump(160, 0.12, 0.5) * 0.8
K['tick'] = K['tick']

# ---- v5: soft motion + UI sounds (all high-passed, short, never boomy) ----
K['air'] = lambda: fade(hp(lp(noise(0.42), 7000), 900) * np.sin(np.pi * T(0.42) / 0.42) ** 2 * 0.55, 0.01, 0.06)
K['airdown'] = lambda: fade(hp(lp(noise(0.3), 5000), 700) * np.exp(-T(0.3) * 6) * 0.5, 0.005, 0.05)
K['popsoft'] = lambda: fade(np.sin(2 * np.pi * np.cumsum(900 + 700 * T(0.07) / 0.07) / SR) * np.exp(-T(0.07) * 30) * 0.5, 0.002, 0.02)
K['tap'] = lambda: at([(0, fade(hp(noise(0.03), 2000) * np.exp(-T(0.03) * 120), 0.001, 0.01), 0.5), (0, tone(1800, 0.06, 0.03, 0.001), 0.15)], 0.1)
K['step'] = lambda: at([(0, fade(hp(lp(noise(0.07), 3500), 450) * np.exp(-T(0.07) * 55), 0.002, 0.02), 0.7), (0.01, tone(240, 0.05, 0.02, 0.002), 0.12)], 0.1)
K['steps2'] = lambda: at([(i * 0.32, K['step'](), 1) for i in range(4)], 1.4)
K['rustle'] = lambda: fade(hp(lp(noise(0.28), 5500), 1400) * (np.sin(np.pi * T(0.28) / 0.28) ** 2) * 0.32, 0.01, 0.05)
K['clap1'] = lambda: at([(0, fade(hp(lp(noise(0.06), 5000), 1100) * np.exp(-T(0.06) * 70), 0.001, 0.02), 0.9), (0.012, fade(hp(noise(0.03), 2500) * np.exp(-T(0.03) * 120), 0.001, 0.01), 0.4)], 0.1)
K['snore'] = lambda: fade(hp(lp(noise(1.6), 900), 280) * np.sin(np.pi * T(1.6) / 1.6) ** 2 * 0.4, 0.2, 0.3)
K['yawn'] = lambda: fade(hp(lp(noise(1.1), 1500), 300) * np.sin(np.pi * T(1.1) / 1.1) * 0.25 + tone(330, 1.1, 0.6, 0.2) * 0.04, 0.1, 0.3)
K['sparkle2'] = lambda: at([(i * 0.05, tone(2200 + i * 260, 0.25, 0.2, 0.002), 0.12) for i in range(6)], 0.6)
K['door_knock'] = lambda: at([(i * 0.18, fade(hp(lp(noise(0.05), 2500), 500) * np.exp(-T(0.05) * 70), 0.001, 0.01), 0.8) for i in range(3)], 0.7)


# ---- v8: CLASSIC "What If" layer (matches the reference video: whoosh + shimmer on the hook, sub hits on punchlines,
#      a sparkle tail at the end). These keep their low end (LOWOK) — they are the only effects allowed to.
def sub(f0=48, d=1.2):
    t = T(d); return fade(np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.9 * np.exp(-t * 9))) / SR) * np.exp(-t * 2.6), 0.004, 0.3)
def shimmer(d=1.4, base=1568):
    return at([(i * 0.045, tone(base * (2 ** (k / 12)), d - i * 0.045, 0.5, 0.01), 0.16) for i, k in enumerate([0, 4, 7, 12, 16, 19, 24])], d + 0.1)
K['swoosh'] = lambda: fade(hp(lp(noise(0.38), 6000), 500) * np.sin(np.pi * (T(0.38) / 0.38) ** 0.7) ** 2 * 0.7, 0.01, 0.05)
K['subhit'] = lambda: at([(0, sub(46, 1.4), 1.0)], 1.5)  # v10: pure low sub, no noise click
K['hookhit'] = lambda: at([(0, fade(hp(lp(noise(0.55), 5000), 400) * (T(0.55) / 0.55) ** 2.5 * 0.8, 0.01, 0.01), 0.8), (0.55, sub(44, 1.6), 1.0), ], 2.3)  # v10: no shimmer
K['reveal'] = lambda: at([(0, lp(K['swoosh'](), 2500), 0.6)], 1.6)  # v10: soft low-passed swoosh only
K['endhit'] = lambda: at([(0, sub(42, 1.8), 0.9)], 2.4)  # v10: no shimmer / hiss
K['cheer'] = lambda: fade(lp(hp(noise(2.2), 500), 4200) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 2.3 * T(2.2) + 3 * np.sin(2 * np.pi * 0.7 * T(2.2))))) * np.sin(np.pi * T(2.2) / 2.2) ** 0.5 * 0.5, 0.15, 0.6)
K['monitor'] = lambda: tone(1000, 0.12, 0.05, 0.004, ((2, 0.08),)) * 0.5
LOWOK = {'subhit', 'hookhit', 'endhit', 'impact', 'boomfar', 'cannon', 'heartbeat', 'heart', 'thunder', 'rumble'}
