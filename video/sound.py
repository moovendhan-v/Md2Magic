"""Puts voice, music and sounds together: sound.mp3 and captions.srt. Needs numpy and ffmpeg.

The music is "Elevate" by Fupi (CC0). Its calm parts lie under the pains and the tour, its full parts under the demos.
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
    x = read(f"voice/{l['id']}.ogg", "-af", f"highpass=75,treble=g=3.5:f=5000,acompressor=threshold=-22dB:ratio=3:attack=5:release=120")
    x *= 0.1 / np.sqrt((x[np.abs(x[:, 0]) > 0.01] ** 2).mean()); add(voice, l["start"], x); talk[(T > l["start"] - 0.05) & (T < l["end"])] = 1
# ---- music: calm parts and full parts of the song, put together in time with the film. [line, seconds before it, bar of the song]
BAR = story["BAR"]; raw = read("music.ogg")
PARTS = [[0, 0, None], ["r2", 0, 38], ["q1", 0.35, 72], ["q3", 0.35, 54], ["q4", 0.35, 20], ["w1", 0, 88], ["x3", 0.7, 72], ["u1", 0.4, 24], ["u2", 0, 90], ["d2", 0, 38], ["p1", 0.4, 22], ["p2", 0.4, 38], ["h4p", 0, 72], ["b1", 0.4, 90], ["b2", 0.4, 54], ["h5p", 0.4, 72], ["g1", 0, 38], ["k1", 0.4, 54], ["v1", 0.4, 90], ["s3", 0.4, 72], ["i2", 0.4, 44], ["t1", 0.4, 58], ["n1", 0.4, 72], ["n2", 0.4, 90], ["e1", 0.4, 72], ["e3", 0, 38]]
marks = [[0, 38 - round(A["r2"] / BAR)]] + [[round((A[k] - before) / BAR), bar] for k, before, bar in PARTS[1:]]
m = np.zeros((N, 2)); f = int(0.03 * SR)
for i, (at, bar) in enumerate(marks):
    a, b = int(at * BAR * SR), int(marks[i + 1][0] * BAR * SR) if i + 1 < len(marks) else N
    x = raw[int(bar * BAR * SR):int(bar * BAR * SR) + b - a + f][: N - a].copy(); k = min(f, len(x) // 2)
    x[:k] *= np.linspace(0, 1, k)[:, None] if i else 1; x[-k:] *= np.linspace(1, 0, k)[:, None]; m[a:a + len(x)] += x
q = np.fft.rfftfreq(N, 1 / SR)[:, None]; lvl = np.sqrt(smooth((m[: len(T) * 240] ** 2).mean(1).reshape(-1, 240).mean(1), 0.7) + 1e-9)
m *= up(smooth(np.clip((0.11 / lvl) ** 0.62, 0.4, 3.2), 0.5))  # the calm parts are far quieter than the full ones
m = np.fft.irfft(np.fft.rfft(m, axis=0) * (1 + 0.6 * q ** 2 / (q ** 2 + 3500 ** 2)) * (1 - 0.25 / (1 + (q / 110) ** 4)), N, axis=0)  # a little brighter
m *= 0.125 / np.sqrt((m ** 2).mean()); m *= up(smooth(1 - 0.76 * talk, 0.12)); m *= up(np.clip((END - T) / 2.2, 0, 1))
F = np.fft.rfft(m, axis=0); mid = np.fft.irfft(F * np.exp(-(np.log2(np.maximum(q, 1) / 1500) / 1.5) ** 2), N, axis=0); m -= mid * 0.68 * up(smooth(talk, 0.12))  # room for the voice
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
for k in ("h1s", "h2p", "h2s", "h3p", "h3s", "r1", "q1", "q3", "q4", "w1", "u1", "d1", "p1", "p2", "h4p", "b1", "h5p", "g1", "k1", "v1", "s3", "i2", "t1", "n1", "e1"): add(fx, A[k] - 0.5, whoosh(), 0.12)
for k in ("h1s", "h2s", "h3s", "b1", "g1"): add(fx, A[k], hit(), 0.18)
for k in ("r2", "u2", "n2", "e3"): add(fx, A[k], hit(), 0.3)
pops(0.04, [74], 0, 0.16); pops(A["h1p"] + 1.5, [67], 0, 0.16); pops(A["h1p"] + 1.75, [72, 75, 79, 82, 84], 0.12, 0.09); pops(A["h1s"] + 0.6, [84], 0, 0.14)
pops(A["h2p"] + 1.05, [63, 60, 57], 0.16, 0.13); keys(A["h2s"] + 0.05, A["h2s"] + 1.2, 26); pops(A["h2s"] + 0.3, [72, 76, 79, 84], 0.3, 0.11)
for i in range(18): add(fx, A["h3p"] + i * 0.12, click(), 0.07)
pops(A["h3s"] + 0.05, [72, 76, 79], 0.09, 0.12); pops(A["h4p"] + 0.85, [58], 0, 0.18); pops(A["h5p"] + 1.95, [52, 51], 0.09, 0.22); pops(A["r1"] + 0.55, [72, 74, 76, 79, 81], 0.12, 0.12)
keys(A["q1"] + 1.7, A["q1"] + 3.6, 30); keys(A["q2"] + 0.55, A["q2"] + 2.9, 44); pops(A["q2"] + 3.1, [79, 84], 0.09, 0.15); keys(A["d1"] + 2.2, A["d1"] + 4.6, 44); keys(A["p1"] + 0.9, A["p1"] + 2.3, 24); pops(A["p1"] + 3.0, [79, 84], 0.09, 0.14)
keys(A["p2"] + 2.0, A["p2"] + 4.1, 27); keys(A["p3"] + 4.05, A["p3"] + 5.1, 19); keys(A["k1"] - 0.2, A["k1"] + 2.5, 40)
for c in (A["w1"] + 1.5, A["u1"] + 2.4, A["u1"] + 4.1, A["p3"] + 1.7, A["p3"] + 3.7, A["b1"] + 1.9, A["b1"] + 6.7, A["b2"] + 1.5, A["g1"] + 1.5, A["g1"] + 3.4, A["g1"] + 4.9, A["g2"] + 1.3, A["k1"] + 6.1, A["v2"] + 0.9, A["v2"] + 2.5, A["t1"] + 1.85): add(fx, c, click(), 0.22); add(fx, c + 0.03, blip(84), 0.08)
[add(fx, A["d2"] + 0.55 + i * 2 * BEAT, blip(n), 0.13, (i - 4.5) * 0.12) for i, n in enumerate([72, 74, 76, 79, 81, 84, 86, 88, 91, 96])]
pops(A["s3"] + 0.2, [72], 0, 0.12); pops(A["s3"] + 1.9, [81], 0, 0.14); pops(A["i2"] + 0.45, [72, 76, 79], 0.9, 0.12); pops(A["t1"] + 2.7, [79, 84], 0.09, 0.15)
[add(fx, A["n1"] + 0.3 + i * 0.09, whoosh(0.6), 0.05) for i in range(5)]; pops(A["e1"] - 0.05, [74], 0, 0.16); pops(A["e2"] - 0.05, [79, 84, 88], 0.06, 0.18); pops(A["e3"] + 1.5, [72, 74, 76, 79, 81], 0.07, 0.1)
fx *= up(smooth(0.95 - 0.5 * talk, 0.05))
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
