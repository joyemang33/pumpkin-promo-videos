"""Synthesize a video's score from its cue sheet: a 120 BPM beat (kick, clap, hats, bass, chords) made here with
numpy, so it is original and its beats are the picture's, and a sound effect on each cue. Contains no samples.
Usage: score.py cues.json seconds out.wav [intro_seconds]"""
import json, sys, wave
import numpy as np

SR = 44100
BPM = 120; BEAT = 60 / BPM
cues = json.load(open(sys.argv[1])); DUR = float(sys.argv[2]); OUT = sys.argv[3]
INTRO = float(sys.argv[4]) if len(sys.argv) > 4 else 4.0
rng = np.random.default_rng(7)
OUTRO = next((c['at'] for c in cues if c['kind'] == 'outro'), DUR)   # where the beat stops and the last chord rings
N = int((DUR + 2) * SR)
mix = np.zeros((N, 2))

def put(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N or i < 0: return
    sig = sig[: N - i]
    mix[i:i + len(sig), 0] += sig * gain * (1 - max(0, pan))
    mix[i:i + len(sig), 1] += sig * gain * (1 + min(0, pan))

t_ = lambda d: np.arange(int(d * SR)) / SR
def env(d, a=0.002, k=8):                      # a fast attack and an exponential decay
    t = t_(d); return np.minimum(t / a, 1) * np.exp(-k * t / d)
def band(noise, lo, hi):                       # a brick-wall band of a noise, by its spectrum
    F = np.fft.rfft(noise); f = np.fft.rfftfreq(len(noise), 1 / SR); F[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(F, len(noise))
def noise(d): return rng.standard_normal(int(d * SR))
def tone(freq, d, shape='sine'):
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(freq, t_(d).shape)) / SR
    if shape == 'sine': return np.sin(ph)
    if shape == 'tri': return 2 / np.pi * np.arcsin(np.sin(ph))
    return np.sign(np.sin(ph)) * 0.5 + np.sin(ph) * 0.5          # a soft square

def kick():
    d = 0.32; t = t_(d); f = 46 + 110 * np.exp(-t * 38)
    return (tone(f, d) * np.exp(-t * 11) + band(noise(d), 2000, 6000) * np.exp(-t * 260) * 0.25)
def clap():
    d = 0.22; n = band(noise(d), 900, 4200); t = t_(d)
    e = sum(np.exp(-np.maximum(t - o, 0) * 55) * (t >= o) for o in (0, 0.011, 0.023)) / 2
    return n * e * 0.9
def hat(open_=False):
    d = 0.16 if open_ else 0.05; return band(noise(d), 7000, 16000) * env(d, 0.001, 7) * 0.5
def bass(freq, d=0.22):
    t = t_(d); s = tone(freq, d, 'square') * 0.6 + tone(freq / 2, d) * 0.6
    return band(s, 30, 700) * np.minimum(t / 0.004, 1) * np.exp(-t * 9)
def pad(freqs, d):
    t = t_(d); s = sum(tone(f * r, d, 'tri') for f in freqs for r in (1, 1.004)) / (2 * len(freqs))
    return s * np.minimum(t / 0.25, 1) * np.minimum((d - t) / 0.3, 1)
def pluck(freq, d=0.18):
    return (tone(freq, d, 'tri') + 0.4 * tone(freq * 2, d)) * env(d, 0.002, 7)

# sound effects
def pop(up=True):
    d = 0.11; t = t_(d); f = (520 + 620 * t / d) if up else (900 - 400 * t / d)
    return tone(f, d) * env(d, 0.002, 5) + band(noise(d), 3000, 9000) * np.exp(-t * 90) * 0.3
def whoosh(d=0.75):
    n = noise(d); t = t_(d); out = np.zeros(len(n))
    for k in range(6):                         # a band that sweeps up, in six overlapping parts
        lo = 300 * 2 ** (k * 0.75); w = np.exp(-((t / d - (k + 0.5) / 6) ** 2) / 0.02)
        out += band(n, lo, lo * 2.2) * w
    return out * np.sin(np.pi * t / d) ** 1.5 * 0.7
def land():
    d = 0.4; t = t_(d); return tone(60 + 60 * np.exp(-t * 30), d) * np.exp(-t * 9) * 1.1 + band(noise(d), 200, 2500) * np.exp(-t * 28) * 0.5
def chime(freq):
    d = 1.6; t = t_(d); return sum(tone(freq * r, d) * a for r, a in ((1, 1), (2, 0.4), (3.01, 0.18))) * np.exp(-t * 3.2) * np.minimum(t / 0.004, 1) * 0.5
def typing(d, n):                              # n key clicks over d seconds
    out = np.zeros(int((d + 0.1) * SR))
    for i in range(n):
        at = int((i / n * d + rng.uniform(0, 0.012)) * SR); c = band(noise(0.018), 2500, 9000) * env(0.018, 0.0005, 6)
        out[at:at + len(c)] += c * rng.uniform(0.6, 1)
    return out * 0.55
def tangle():
    d = 1.4; t = t_(d); return band(noise(d), 500, 3000) * np.sin(np.pi * t / d) * 0.25 * (1 + 0.6 * np.sin(2 * np.pi * 9 * t))
def riser(d):
    t = t_(d); return band(noise(d), 1500, 12000) * (t / d) ** 2.2 * 0.5 + tone(200 + 900 * (t / d) ** 2, d) * (t / d) ** 2 * 0.15

# the music: four bars of A minor, F, C, G; the beat comes in when the picture's world does
A2, F2, C3, G2 = 110.0, 87.31, 130.81, 98.0
ROOTS = [A2, F2, C3, G2]
CHORDS = [[220, 261.63, 329.63], [174.61, 220, 261.63], [196, 261.63, 329.63], [196, 246.94, 293.66]]
beats = int(round(OUTRO / BEAT)); first = int(round(INTRO / BEAT))
put(pad(CHORDS[0], INTRO), 0, 0.22)
put(riser(INTRO * 0.5), INTRO * 0.5, 0.35)
for b in range(beats):
    at = b * BEAT; bar = (b // 4) % 4; root = ROOTS[bar]
    if b % 4 == 0 and b >= first: put(pad(CHORDS[bar], 4 * BEAT), at, 0.16)
    if b < first:
        if b >= first - 4: put(hat(), at + BEAT / 2, 0.25 * (b - first + 5) / 4)
        continue
    put(kick(), at, 0.95)
    if b % 4 in (1, 3): put(clap(), at, 0.5)
    put(hat(), at + BEAT / 2, 0.42, 0.3); put(hat(), at + BEAT / 4, 0.16, -0.3); put(hat(b % 8 == 7), at + 3 * BEAT / 4, 0.2, -0.3)
    for k, mult in enumerate((1, 1, 2, 1)): put(bass(root * mult), at + k * BEAT / 4 + (BEAT / 4 if k == 0 else 0) * 0, 0.34 if k else 0.0)
    for k in range(4): put(pluck(CHORDS[bar][(b + k) % 3] * 2), at + k * BEAT / 4, 0.07, 0.5 if k % 2 else -0.5)

if OUTRO < DUR:
    put(pad(CHORDS[0], DUR - OUTRO), OUTRO, 0.3); put(kick(), OUTRO, 0.95); put(hat(True), OUTRO, 0.4)

# the cues
def swish(): return whoosh(0.42) * 0.6
def key():
    d = 0.3; t = t_(d); return (tone(1046.5, d) * (t < 0.09) + tone(1568, d) * (t >= 0.09)) * env(d, 0.002, 4) * 0.6
def fill():
    d = 0.9; t = t_(d); return tone(260 + 520 * (t / d) ** 1.5, d, 'tri') * np.sin(np.pi * t / d) * 0.35
def down():
    d = 0.5; t = t_(d); return tone(420 - 260 * t / d, d, 'tri') * env(d, 0.004, 3) * 0.5
def drop(): return pop(False) * 0.8 + land()[: int(0.11 * SR)] * 0.5
for c in cues:
    at, kind = c['at'], c['kind']
    if kind == 'pop': put(pop(), at, 0.55, rng.uniform(-0.4, 0.4))
    elif kind == 'land': put(land(), at, 0.7)
    elif kind == 'whoosh': put(whoosh(), at, 0.55)
    elif kind == 'chime': put(chime(880), at, 0.5, -0.2)
    elif kind == 'chime2': put(chime(1318.5), at, 0.42, 0.2)
    elif kind == 'type': put(typing(0.33, 9), at, 0.6)
    elif kind == 'type2': put(typing(0.95, 22), at, 0.6)
    elif kind == 'tangle': put(tangle(), at, 0.6)
    elif kind == 'swish': put(swish(), at, 0.5)
    elif kind == 'key': put(key(), at, 0.5)
    elif kind == 'fill': put(fill(), at, 0.5)
    elif kind == 'down': put(down(), at, 0.5)
    elif kind == 'drop': put(drop(), at, 0.6, rng.uniform(-0.3, 0.3))
    elif kind == 'ding': put(chime(1760), at, 0.5)

# master: a fade at the end, a soft limiter, the peak just under full scale
fade = int(1.2 * SR); end = int(DUR * SR); mix[end:] = 0; mix[end - fade:end] *= np.linspace(1, 0, fade)[:, None]
mix = np.tanh(mix * 1.15); mix = mix / np.abs(mix).max() * 0.93
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix[:end] * 32767).astype('<i2').tobytes())
print(OUT, f'{DUR:.1f} s', len(cues), 'cues')
