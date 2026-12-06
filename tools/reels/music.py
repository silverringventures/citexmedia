"""Original background music for CITEX reels (synthesised from scratch, no samples).
usage: python3 music.py <out.wav> <duration> <bpm> <key_shift> <drums_start> <drums_end> <t1,t2,...whoosh times>
"""
import sys, numpy as np

SR = 44100
out, dur, bpm, shift = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4])
d0, d1 = float(sys.argv[5]), float(sys.argv[6])
whooshes = [float(x) for x in sys.argv[7].split(',')] if len(sys.argv) > 7 and sys.argv[7] else []
rng = np.random.default_rng(7)
N = int(SR * (dur + 2.5))  # tail for reverb, trimmed later
beat = 60 / bpm
bar = 4 * beat

def hz(m): return 440 * 2 ** ((m - 69 + shift) / 12)
def lp(x, a):  # one-pole lowpass, vectorised enough for our sizes
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc += a * (x[i] - acc); y[i] = acc
    return y

# Am9 - Fmaj7 - Cmaj7 - G6(add9): warm, calm, "premium"
CHORDS = [[57, 60, 64, 67, 71], [53, 57, 60, 64, 69], [48, 55, 59, 64, 67], [55, 59, 62, 64, 69]]
ROOTS = [45, 41, 48, 43]

pad = np.zeros(N); pluck = np.zeros(N); bass = np.zeros(N); drums = np.zeros(N); fx = np.zeros(N)

def add(buf, start, sig):
    i = int(start * SR)
    if i >= len(buf): return
    sig = sig[:len(buf) - i]; buf[i:i + len(sig)] += sig

nbars = int(np.ceil(dur / bar)) + 1
for b in range(nbars):
    ch = CHORDS[b % 4]; t0 = b * bar
    L = bar + 1.0; t = np.arange(int(L * SR)) / SR
    env = np.minimum(1, t / 0.5) * np.clip((L - t) / 1.0, 0, 1)
    s = np.zeros_like(t)
    for m in ch:
        f = hz(m)
        for det in (0.9985, 1.0015):
            s += np.sin(2 * np.pi * f * det * t) + 0.25 * np.sin(4 * np.pi * f * det * t) + 0.08 * np.sin(6 * np.pi * f * det * t)
    add(pad, t0, s * env * (1 + 0.15 * np.sin(2 * np.pi * 0.25 * t)))
    # arpeggiated piano-like plucks, 8th notes
    tones = [m + 12 for m in ch]
    pattern = [0, 2, 1, 3, 4, 2, 3, 1]
    for k in range(8):
        f = hz(tones[pattern[k]]); tt = np.arange(int(1.6 * SR)) / SR
        p = sum((1 / h ** 1.6) * np.sin(2 * np.pi * h * f * tt) * np.exp(-tt * (2.5 + 1.8 * h)) for h in range(1, 6))
        p *= np.minimum(1, tt / 0.004)
        add(pluck, t0 + k * beat / 2, p * (0.9 if k % 2 == 0 else 0.65))
    # bass on 1 and the "and" of 3
    for off, ln in ((0, 2.4 * beat), (2.5 * beat, 1.4 * beat)):
        f = hz(ROOTS[b % 4]); tt = np.arange(int(ln * SR)) / SR
        bs = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt)) * np.minimum(1, tt / 0.01) * np.clip((ln - tt) / 0.08, 0, 1) * np.exp(-tt * 0.8)
        add(bass, t0 + off, bs)

# drums (only between d0 and d1)
tk = np.arange(int(0.35 * SR)) / SR
kick = np.sin(2 * np.pi * (45 * tk + (120 - 45) / 18 * (1 - np.exp(-18 * tk)))) * np.exp(-tk * 9)
th = np.arange(int(0.06 * SR)) / SR
hat_noise = rng.standard_normal(len(th)); hat = (hat_noise - lp(hat_noise, 0.35)) * np.exp(-th * 70)
tsn = np.arange(int(0.25 * SR)) / SR
sn_noise = rng.standard_normal(len(tsn)); snap = (sn_noise - lp(sn_noise, 0.08)) * np.exp(-tsn * 22) + 0.4 * np.sin(2 * np.pi * 190 * tsn) * np.exp(-tsn * 30)
t = 0.0; i = 0
while t < d1:
    if t >= d0 - 1e-6:
        if i % 4 in (0,): add(drums, t, kick * 1.0)
        if i % 8 == 6: add(drums, t, kick * 0.6)
        if i % 4 == 2: add(drums, t, snap * 0.35)
        add(drums, t + beat / 2, hat * 0.22)
    t += beat; i += 1  # quarter-note grid; hats on the off-8ths

# whooshes into each scene change
for w in whooshes:
    ln = 0.7; tt = np.arange(int(ln * SR)) / SR
    nz = rng.standard_normal(len(tt))
    # sweep the lowpass up by blending progressively brighter noise
    dark = lp(nz, 0.02); bright = lp(nz, 0.25)
    mix = tt / ln
    s = (dark * (1 - mix) + bright * mix) * (mix ** 2) * np.clip((ln - tt) / 0.05, 0, 1)
    add(fx, max(0, w - ln), s * 1.4)

def norm(x): return x / (np.max(np.abs(x)) + 1e-9)
pad = lp(norm(pad), 0.08)
bass = lp(norm(bass), 0.15)
pluck = norm(pluck)
drums = norm(drums) if np.any(drums) else drums
fx = norm(fx) if np.any(fx) else fx

# reverb via FFT convolution
ir_t = np.arange(int(2.2 * SR)) / SR
ir = rng.standard_normal(len(ir_t)) * np.exp(-ir_t / 0.55); ir = lp(ir, 0.3); ir /= np.sqrt(np.sum(ir ** 2))
send = 0.45 * pluck + 0.3 * pad + 0.2 * fx
nfft = 1 << int(np.ceil(np.log2(N + len(ir))))
wet = np.fft.irfft(np.fft.rfft(send, nfft) * np.fft.rfft(ir, nfft), nfft)[:N]

mix = 0.34 * pad + 0.30 * pluck + 0.30 * bass + 0.42 * drums + 0.20 * fx + 0.22 * norm(wet)
mix = mix[:int(dur * SR)]
tt = np.arange(len(mix)) / SR
mix *= np.minimum(1, tt / 0.15) * np.clip((dur - tt) / 2.0, 0, 1)  # fade in / 2s fade out
mix = np.tanh(1.3 * norm(mix)) * 0.9

st = np.stack([mix, mix], 1)
# tiny stereo width: delay right channel of reverb-ish content
st[:, 1] = np.roll(mix, int(0.012 * SR)) * 0.5 + mix * 0.5
pcm = (np.clip(st, -1, 1) * 32767).astype('<i2')
import wave
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote', out)
