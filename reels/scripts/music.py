# Original procedural music bed: soft four-on-the-floor + pad. Royalty-free by construction.
# Usage: music.py out.wav seconds [seed] [bpm]  (seed picks the chord progression and key)
import numpy as np, wave, sys
sr, dur = 48000, float(sys.argv[2])
seed = int(sys.argv[3]) if len(sys.argv) > 3 else 7
bpm = float(sys.argv[4]) if len(sys.argv) > 4 else 100
beat = 60 / bpm; n = int(sr * dur); t = np.arange(n) / sr
out = np.zeros((n, 2))
def midi(m): return 440 * 2 ** ((m - 69) / 12)
PROGS = [
    [[57, 60, 64, 69], [53, 57, 60, 65], [48, 55, 60, 64], [55, 59, 62, 67]],  # i-VI-III-VII (Am F C G)
    [[50, 53, 57, 62], [46, 50, 53, 58], [53, 57, 60, 65], [48, 52, 55, 60]],  # Dm Bb F C
    [[52, 55, 59, 64], [48, 52, 55, 60], [55, 59, 62, 67], [50, 54, 57, 62]],  # Em C G D
    [[48, 51, 55, 60], [44, 48, 51, 56], [51, 55, 58, 63], [46, 50, 53, 58]],  # Cm Ab Eb Bb
]
shift = seed % 5 - 2
chords = [[m + shift for m in c] for c in PROGS[seed % len(PROGS)]]
bar = 4 * beat
rng = np.random.default_rng(seed)
for i in range(int(dur / bar) + 1):
    s0 = int(i * bar * sr); s1 = min(n, int((i + 1) * bar * sr))
    if s0 >= n: break
    tt = np.arange(s1 - s0) / sr
    env = np.minimum(1, tt / 0.6) * np.minimum(1, (bar - tt) / 0.4)
    for m in chords[i % 4]:
        for det, pan in ((-0.08, 0.3), (0.0, 0.5), (0.08, 0.7)):
            f = midi(m + det)
            saw = 2 * ((tt * f) % 1) - 1
            tri = 2 * np.abs(saw) - 1
            v = (0.35 * saw + 0.65 * tri) * env * 0.035
            out[s0:s1, 0] += v * (1 - pan); out[s0:s1, 1] += v * pan
    root = midi(chords[i % 4][0] - 12)
    for b in range(4):
        b0 = int((i * bar + b * beat) * sr)
        if b0 >= n: break
        L = min(n - b0, int(0.45 * sr)); k = np.arange(L) / sr
        kick = np.sin(2 * np.pi * (45 * k + (120 - 45) * (1 - np.exp(-k * 30)) / 30)) * np.exp(-k * 9) * 0.5
        bass = np.sin(2 * np.pi * root * k) * np.exp(-k * 4) * 0.22
        out[b0:b0 + L] += (kick + bass)[:, None]
        h0 = int((i * bar + (b + 0.5) * beat) * sr)
        if h0 < n:
            H = min(n - h0, int(0.06 * sr)); hk = np.arange(H) / sr
            hat = np.diff(rng.standard_normal(H + 1)) * np.exp(-hk * 70) * 0.05
            out[h0:h0 + H, 0] += hat * 0.8; out[h0:h0 + H, 1] += hat
fade = int(1.5 * sr); out[-fade:] *= np.linspace(1, 0, fade)[:, None]
out[:int(0.3 * sr)] *= np.linspace(0, 1, int(0.3 * sr))[:, None]
out /= np.max(np.abs(out)) * 1.12
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((out * 32767).astype('<i2').tobytes())
