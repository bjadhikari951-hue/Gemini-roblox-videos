#!/usr/bin/env python3
"""python3 envelope.py voice.wav web/env.js  -> ENV (mouth opening 0-9) and BRI (mouth width 0-9) at 60 Hz for real lip sync of the HERO."""
import sys, subprocess, numpy as np
SR = 16000; src, dst = sys.argv[1], sys.argv[2]
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
hop = SR // 60; n = len(x) // hop; fr = x[:n * hop].reshape(n, hop); rms = np.sqrt((fr ** 2).mean(1))
X = np.abs(np.fft.rfft(fr * np.hanning(hop), axis=1)); f = np.fft.rfftfreq(hop, 1 / SR); hi = (X[:, f > 2500] ** 2).sum(1) / ((X ** 2).sum(1) + 1e-9)
e = np.clip((np.clip(rms / np.percentile(rms, 95), 0, 1.3) - 0.06) / 0.9, 0, 1) ** 0.6; s = np.zeros(n); v = 0
for i in range(n): v = e[i] if e[i] > v else v * 0.55 + e[i] * 0.45; s[i] = v
env = ''.join(str(min(9, int(round(a * 9)))) for a in s); br = ''.join(str(min(9, int(round(min(1, b * 2.2) * 9)))) for b in hi)
open(dst, 'w').write(f'export const ENV="{env}",BRI="{br}",EHZ=60;\n'); print('env.js', n, 'frames at 60 Hz')
