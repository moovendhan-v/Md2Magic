"""Puts voice, music and sounds together: sound.mp3 and captions.srt. Needs numpy and ffmpeg.

The music is "Funky House" by Of Far Different Nature (CC0). It is muffled while a pain is told, and opens with the answer.
The small sounds are made here, from sine waves and noise.
"""
import json, subprocess, numpy as np
story = json.loads(subprocess.run(["node", "-e", "import('./story.js').then(s=>console.log(JSON.stringify(s)))"], capture_output=True, text=True, check=True).stdout)
A, END, BEAT, SR = story["A"], story["END"], story["BEAT"], 48000
N = int(END * SR); rng = np.random.default_rng(3)
read = lambda f, *a: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, *a, "-ar", str(SR), "-ac", "2", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
smooth = lambda x, s: np.convolve(np.pad(x, (int(s * 200),) * 2, "edge"), np.ones(2 * int(s * 200) + 1) / (2 * int(s * 200) + 1), "valid")
T = np.arange(int(END * 200)) / 200; up = lambda c: np.interp(np.arange(N) / SR, T, c)[:, None]
def add(b, t, x, g=1.0, pan=0.0):
    i = max(0, int(t * SR)); x = x[: max(0, N - i)]
    if x.ndim == 1: x = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * 1.2
    b[i:i + len(x)] += x * g
# ---- voice
voice = np.zeros((N, 2)); talk = np.zeros(len(T))
for l in story["TIMES"]:
    x = read(f"voice/{l['id']}.ogg", "-af", f"atempo={story['SPEED']},highpass=75,acompressor=threshold=-22dB:ratio=3:attack=5:release=120")
    x *= 0.1 / np.sqrt((x[np.abs(x[:, 0]) > 0.01] ** 2).mean()); add(voice, l["start"], x); talk[(T > l["start"] - 0.05) & (T < l["end"])] = 1
# ---- music: 36 bars again and again, in time with the film
raw = read("music.ogg"); L = int(round(36 * 4 * BEAT * SR)); f = int(0.02 * SR); loop = raw[:L].copy()
if len(raw) >= L + f: k = np.linspace(0, 1, f)[:, None]; loop[:f] = loop[:f] * k + raw[L:L + f] * (1 - k)
m = np.concatenate([raw[:L]] + [loop] * 2)[:N]
F = np.fft.rfft(m, axis=0); q = np.fft.rfftfreq(N, 1 / SR)[:, None]; low = np.fft.irfft(F / (1 + (q / 260) ** 4), N, axis=0)
opened, level = np.ones(len(T)), np.ones(len(T))
def part(a, b, o, v): s = (T >= a) & (T < b); opened[s] = o; level[s] = v
for i in range(1, 6): part(0 if i == 1 else A[f"h{i}p"] - 0.3, A[f"h{i}s"] - 0.02, 0.10, 0.8)
part(A["r2"] - 2 * BEAT, A["r2"] - 0.02, 0.0, 0.35); part(A["s1"] - 0.3, A["s2"] - 0.02, 0.08, 0.8); part(A["s4"] + 1.5, A["s4"] + 1.95, 0.0, 0.5)
part(A["n2"] - BEAT, A["n2"] - 0.02, 0.0, 0.3); part(A["e1"] - 0.3, A["e2"] - 0.02, 0.05, 0.5); part(A["e2"] - 0.02, A["e3"] - 0.02, 0.0, 0.0)
opened, level = smooth(opened, 0.03), smooth(level, 0.03); m = (low * (1 - up(opened)) * 1.15 + m * up(opened)) * up(level)
m *= 0.125 / np.sqrt((m ** 2).mean()); m *= up(smooth(1 - 0.62 * talk, 0.09)); m *= up(np.clip((END - T) / 1.6, 0, 1))
F = np.fft.rfft(m, axis=0); mid = np.fft.irfft(F * np.exp(-(np.log2(np.maximum(q, 1) / 1500) / 1.5) ** 2), N, axis=0); m -= mid * 0.5 * up(smooth(talk, 0.09))  # room for the voice
# ---- sounds
tt = lambda d: np.arange(int(d * SR)) / SR; hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def noise(d, lo, hi):
    n = int(d * SR); X = np.fft.rfft(rng.standard_normal(n)); w = np.fft.rfftfreq(n, 1 / SR); X *= (w > lo) & (w < hi); x = np.fft.irfft(X, n); return x / np.abs(x).max()
def whoosh(d=0.75):
    t = tt(d) / d; return sum(noise(d, 300 * 2 ** i, 600 * 2 ** i)[: len(t)] * np.exp(-((t - 0.35 - 0.07 * i) / 0.16) ** 2) * (0.8 ** i) for i in range(5)) * np.minimum(1, t * 10) * np.minimum(1, (1 - t) * 6)
def blip(n, d=0.3): t = tt(d); return np.sin(2 * np.pi * (hz(n) * t + hz(n) * 0.012 * (1 - np.exp(-t * 45)))) * np.exp(-t * 17) * np.minimum(1, t / 0.002)
def click(): t = tt(0.05); return noise(0.05, 1500, 9000) * np.exp(-t * 120)
def hit(): t = tt(1.3); return np.sin(2 * np.pi * (42 * t + 7 * (1 - np.exp(-t * 22)))) * np.exp(-t * 4.5) + 0.3 * noise(1.3, 200, 5000) * np.exp(-t * 14)
fx = np.zeros((N, 2)); pops = lambda t, ns, gap, g=0.1: [add(fx, t + i * gap, blip(n), g, (i - (len(ns) - 1) / 2) * 0.25) for i, n in enumerate(ns)]
def keys(a, b, n): [add(fx, x + rng.random() * 0.02, click(), 0.03 + 0.02 * rng.random(), -0.25) for x in np.linspace(a, b, n)]
for k, a in A.items():
    if k in ("h1p", "r2", "f2", "f3", "f4", "o2", "s2", "s3", "s4", "i2", "n2", "e2", "e3"): continue
    add(fx, a - 0.5, whoosh(), 0.13)
for i in range(1, 6): add(fx, A[f"h{i}s"], hit(), 0.2)
for k in ("r2", "n2", "e3"): add(fx, A[k], hit(), 0.32)
pops(0.04, [74], 0, 0.16); pops(A["h1p"] + 1.5, [67], 0, 0.16); pops(A["h1p"] + 1.75, [72, 75, 79, 82, 84], 0.12, 0.09); pops(A["h1s"] + 0.6, [84], 0, 0.14)
pops(A["h2p"] + 1.05, [63, 60, 57], 0.16, 0.13); keys(A["h2s"] + 0.05, A["h2s"] + 1.2, 26); pops(A["h2s"] + 0.3, [72, 76, 79, 84], 0.3, 0.11)
for i in range(18): add(fx, A["h3p"] + i * 0.12, click(), 0.07)
pops(A["h3s"] + 0.05, [72, 76, 79], 0.09, 0.12); pops(A["h4p"] + 0.85, [58], 0, 0.18); keys(A["h4s"] + 0.15, A["h4s"] + 1.4, 26); pops(A["h4s"] + 0.75, [79, 84], 0.09, 0.14)
pops(A["h5p"] + 1.95, [52, 51], 0.09, 0.22); pops(A["r1"] + 0.55, [72, 74, 76, 79, 81], 0.12, 0.12)
for c in (A["h5s"] + 0.62, A["f4"] + 0.57, A["o1"] + 0.34, A["o2"] + 0.4, A["a5"] + 1.15, A["t1"] + 1.85): add(fx, c, click(), 0.22); add(fx, c + 0.03, blip(84), 0.09)
f1, f2, f3, f4 = (A[f"f{i}"] for i in (1, 2, 3, 4)); keys(f1 + 0.05, f1 + 1.2, 26); keys(f2 + 0.1, f2 + 1.3, 30); keys(f3 + 0.05, f3 + 1.1, 26); keys(f4 + 0.67, f4 + 1.1, 12)
pops(f2 + 0.35, [72, 76, 79, 84], 0.32, 0.1); pops(f3 + 0.45, [74, 77, 81], 0.12, 0.1); pops(f4 + 1.07, [88], 0, 0.14); pops(f4 + 1.37, [83], 0, 0.1)
for i in range(4): add(fx, A["o1"] + 0.34 + (i + 1) * 0.68, blip(74 + 3 * i), 0.09)
pops(A["o2"] + 1.45, [60, 57], 0.1, 0.2); pops(A["a1"] + 1.95, [76, 81], 0.2, 0.13); [add(fx, A["a2"] + x, whoosh(0.5), 0.06) for x in (0.7, 1.4)]; pops(A["a2"] + 2.15, [81], 0, 0.14)
pops(A["a3"] + 0.5, [72, 74, 76, 79, 84], 0.5, 0.1); pops(A["a4"] + 0.7, [74], 0, 0.11); pops(A["a4"] + 1.75, [81], 0, 0.13); pops(A["a5"] + 3.25, [64, 60], 0.12, 0.2)
pops(A["s2"] + 0.5, [72, 76, 79, 84], 0.28, 0.1); pops(A["s3"] + 1.55, [79, 84], 0.09, 0.14); add(fx, A["s4"] + 1.95, hit(), 0.3); add(fx, A["s4"] + 1.95, click(), 0.25); pops(A["s4"] + 1.98, [84, 88, 91], 0.07, 0.12)
keys(A["i1"] + 0.1, A["i1"] + 1.25, 34); pops(A["i1"] + 1.45, [72, 74, 76, 79, 81], 0.1, 0.11); pops(A["i2"] + 0.45, [72, 76, 79], 0.7, 0.12); pops(A["t1"] + 2.7, [79, 84], 0.09, 0.15)
[add(fx, A["n1"] + 0.3 + i * 0.09, whoosh(0.6), 0.05) for i in range(5)]; pops(A["e1"] - 0.05, [74], 0, 0.16); pops(A["e2"] - 0.05, [79, 84, 88], 0.06, 0.18); pops(A["e3"] + 1.5, [72, 74, 76, 79, 81], 0.07, 0.1)
fx *= up(smooth(0.95 - 0.4 * talk, 0.05))
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
def speech(x): X = np.fft.rfft(x, axis=0); w = np.fft.rfftfreq(len(x), 1 / SR)[:, None]; return np.fft.irfft(X * ((w > 300) & (w < 5000)), len(x), axis=0)
VO, REST = speech(voice), speech(m + fx)
gaps = {l["id"]: round(float(db(VO[int(l["start"] * SR):int(l["end"] * SR)]) - db(REST[int(l["start"] * SR):int(l["end"] * SR)])), 1) for l in story["TIMES"]}
print("voice above everything else, where speech is (300 to 5000 Hz), dB:", gaps)
mix = np.tanh((voice + m + fx) * 1.5) / 1.5
pcm = ["-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-"]; data = mix.astype("<f4").tobytes()
loud = float(subprocess.run(["ffmpeg", *pcm, "-af", "ebur128", "-f", "null", "-"], input=data, capture_output=True).stderr.decode().split("I:")[-1].split()[0])
subprocess.run(["ffmpeg", "-y", "-v", "error", *pcm, "-af", f"volume={-14 - loud + 0.4:.2f}dB,alimiter=limit=0.84:level=false:attack=3:release=60", "-c:a", "libmp3lame", "-b:a", "192k", "sound.mp3"], input=data, check=True)
stamp = lambda t: f"{int(t // 3600):02}:{int(t // 60) % 60:02}:{int(t) % 60:02},{int(t * 1000) % 1000:03}"
open("captions.srt", "w").write("\n".join(f"{i}\n{stamp(l['start'])} --> {stamp(l['end'] + 0.15)}\n{l['words']}\n" for i, l in enumerate(story["TIMES"], 1)))
