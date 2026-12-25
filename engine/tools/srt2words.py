#!/usr/bin/env python3
"""python3 srt2words.py subs.srt project_dir [voice.wav]  ->  web/words.js (WT start times, WE end times), work/words.json, work/phrases.txt"""
import re, json, sys, os
src, out = sys.argv[1], sys.argv[2]; os.makedirs(f"{out}/work", exist_ok=True); os.makedirs(f"{out}/web", exist_ok=True)
s = open(src, encoding="utf-8-sig").read(); W = []
for m in re.finditer(r"(\d+):(\d+):(\d+)[,.](\d+) --> (\d+):(\d+):(\d+)[,.](\d+)\s*\n((?:.+\n?)+?)(?:\n|$)", s):
    a = [int(x) for x in m.groups()[:8]]; t0 = a[0] * 3600 + a[1] * 60 + a[2] + a[3] / 1000; t1 = a[4] * 3600 + a[5] * 60 + a[6] + a[7] / 1000
    ws = m.group(9).split()
    for i, w in enumerate(ws): W.append([round(t0 + (t1 - t0) * i / len(ws), 2), round(t0 + (t1 - t0) * (i + 1) / len(ws), 2), w])
json.dump(W, open(f"{out}/work/words.json", "w"), ensure_ascii=False)
dur = W[-1][1] + 1.0
if len(sys.argv) > 3:
    import subprocess; dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", sys.argv[3]], capture_output=True, text=True).stdout.strip())
open(f"{out}/web/words.js", "w").write("export const WT=" + json.dumps([w[0] for w in W]) + ";\nexport const WE=" + json.dumps([w[1] for w in W]) + f";\nexport const DUR={dur:.3f};\n")
ph, cur, i0 = [], [], 0
for i, w in enumerate(W):
    cur.append(w[2]); gap = W[i + 1][0] - w[1] if i + 1 < len(W) else 9
    if re.search(r"[،۔؟!,.?]$", w[2]) or gap > 0.45 or len(cur) >= 14: ph.append(f"{W[i0][0]:.2f} [{i0}] " + " ".join(cur)); cur = []; i0 = i + 1
open(f"{out}/work/phrases.txt", "w", encoding="utf-8").write("\n".join(ph)); print(len(W), "words,", len(ph), "phrases; last word ends", W[-1][1])
