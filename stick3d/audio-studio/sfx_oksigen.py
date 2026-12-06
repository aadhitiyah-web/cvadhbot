"""SFX for 'Oksigen hilang 5 detik' (37.3 s). Sparse; every event is tied to a picture event (times from oxAnim.js / oxvo/words.json)."""
import sys, numpy as np
from sfxlib import Mix, write_wav
SR = 44100; D = 37.3; rng = np.random.default_rng(2105); mix = Mix(D, rt60=0.5)
def ns(s): return int(s * SR)
def noise(n): return rng.standard_normal(n)
def band(x, lo, hi):
    N = len(x); X = np.fft.rfft(x); f = np.fft.rfftfreq(N, 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, N)
def env(n, att, dec): t = np.arange(n) / SR; return np.minimum(1, t / max(att, 1e-4)) * np.exp(-t / dec)
def win(n, a, b): t = np.arange(n) / SR; d = n / SR; return np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, (d - t) / max(b, 1e-4))
def add(t, x, db, pan=0.0, send=0.08): mix.add(t, x, db, pan, send)
def sweep(f0, f1, d, shape=None):
    n = ns(d); t = np.arange(n) / SR; f = f0 * (f1 / f0) ** (t / d); ph = 2 * np.pi * np.cumsum(f) / SR; return np.sin(ph) * (shape if shape is not None else win(n, 0.01, 0.05))
def click(f=3000, d=0.03, dec=0.006): n = ns(d); return band(noise(n), f * 0.6, f * 1.8) * env(n, 0.0003, dec)
def whoosh(d, lo, hi, rev=False):
    n = ns(d); t = np.arange(n) / SR; e = np.sin(np.pi * t / d) ** 2; x = np.zeros(n); seg = 2048
    src = noise(n)
    for i in range(0, n, seg):  # moving band
        u = (i / n) if not rev else 1 - i / n; c = lo * (hi / lo) ** u; x[i:i + seg] = band(src[i:i + seg], c * 0.6, c * 1.6)
    if rev: e = (t / d) ** 2.2 * np.minimum(1, (d - t) / 0.04)
    return x * e
def breath(d, inhale=True):
    n = ns(d); t = np.arange(n) / SR; x = band(noise(n), 400, 3500); e = (np.sin(np.pi * t / d) ** 1.5); return x * e * (0.8 + 0.4 * (t / d if inhale else 1 - t / d))
def engine(d, f0, f1, rough=0.35, saw=True):  # small petrol engine: pulse train + noise, pitch f0 -> f1
    n = ns(d); t = np.arange(n) / SR; f = np.interp(t, [0, d], [f0, f1]); ph = np.cumsum(f) / SR; s = 2 * (ph % 1) - 1 if saw else np.sin(2 * np.pi * ph)
    x = s * (0.7 + 0.3 * np.sin(2 * np.pi * ph * 0.5)) + rough * band(noise(n), 200, 1800) * (0.5 + 0.5 * np.sin(2 * np.pi * ph))
    return band(x, 40, 2600)
def sputter(d, f0):  # engine dying: missing pulses, falling pitch
    n = ns(d); t = np.arange(n) / SR; f = f0 * (1 - 0.7 * t / d); ph = np.cumsum(f) / SR; s = 2 * (ph % 1) - 1
    gate = (np.sin(2 * np.pi * ph / 3.1) > -0.2) * (rng.random(n) > 0.0); fade = (1 - t / d) ** 1.5
    return band(s * gate * fade + 0.3 * band(noise(n), 300, 2000) * fade, 40, 2400)
def crinkle(d, dens=60):
    n = ns(d); x = np.zeros(n)
    for _ in range(int(dens * d)): i = rng.integers(0, max(1, n - ns(0.02))); c = click(rng.uniform(2500, 7000), 0.02, 0.003); x[i:i + len(c)] += c * rng.uniform(0.3, 1)
    return x * win(n, 0.05, 0.1)
def pop(): n = ns(0.18); t = np.arange(n) / SR; return np.sin(2 * np.pi * (900 * np.exp(-t * 25) + 220) * t) * env(n, 0.0005, 0.035) + 0.5 * click(2500, 0.18, 0.004)
def boing(): n = ns(0.6); t = np.arange(n) / SR; f = 180 + 120 * np.exp(-t * 5) * np.sin(2 * np.pi * 9 * t); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 0.22)
def blip(f=1200, d=0.09): n = ns(d); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)) * env(n, 0.002, 0.03)
def hiss(d, lo=2500, hi=8000): n = ns(d); return band(noise(n), lo, hi) * win(n, 0.03, 0.2)
def crackle(d, dens=25):
    n = ns(d); x = band(noise(n), 300, 1500) * 0.25
    for _ in range(int(dens * d)): i = rng.integers(0, max(1, n - ns(0.03))); c = click(rng.uniform(1500, 4500), 0.03, 0.004); x[i:i + len(c)] += c * rng.uniform(0.4, 1.2)
    return x * win(n, 0.08, 0.15)
def fwump(): n = ns(0.5); t = np.arange(n) / SR; return band(noise(n), 80, 900) * env(n, 0.01, 0.12) + 0.6 * np.sin(2 * np.pi * (70 + 60 * np.exp(-t * 12)) * t) * env(n, 0.005, 0.15)
def jet(d, f_on=1.0):
    n = ns(d); t = np.arange(n) / SR; x = band(noise(n), 120, 1400) + 0.35 * band(noise(n), 2000, 6000); return x * (0.75 + 0.25 * np.sin(2 * np.pi * 0.2 * t)) * win(n, 0.4, 0.4)
def spooldown(d, f0=2400):
    n = ns(d); t = np.arange(n) / SR; f = f0 * np.exp(-t * 1.6) + 120; w = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3; r = band(noise(n), 120, 1400) * np.exp(-t * 1.4); return (w + r) * np.minimum(1, (d - t) / 0.2)
def starter(d): n = ns(d); t = np.arange(n) / SR; f = 38 + 6 * np.sin(2 * np.pi * 3 * t); ph = np.cumsum(f) / SR; return band((2 * (ph % 1) - 1) + 0.4 * band(noise(n), 800, 3000) * np.abs(np.sin(2 * np.pi * ph)), 60, 3000) * win(n, 0.02, 0.05)
def bird(): n = ns(0.22); t = np.arange(n) / SR; f = 3200 + 900 * np.sin(2 * np.pi * 18 * t) + 800 * t / 0.22; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.22) ** 2

O2_OFF, O2_ON = 0.57, 30.62
# --- street bed: traffic rumble + air; drops to an eerie hush while the oxygen is gone, blooms back after
n = ns(D); t = np.arange(n) / SR
k = np.clip(np.where(t < O2_OFF, 1.0, np.where(t < O2_ON, 0.0, (t - O2_ON) / 0.6)), 0, 1); k = np.convolve(k, np.ones(ns(0.25)) / ns(0.25), "same")
traffic = band(noise(n), 50, 600) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.07 * t)); air = band(noise(n), 300, 3000)
add(0, traffic * (0.25 + 0.75 * k), -27, 0, 0.0); add(0, air * (0.5 + 0.5 * k), -38, 0, 0.0)
for tb in (0.2, 1.1, 31.5, 33.6, 35.2, 36.4): add(tb, bird() * 0.5, -30, rng.uniform(-0.6, 0.6), 0.2)
# hook: oxygen sucked away + HUD flip
add(O2_OFF - 0.45, whoosh(0.55, 3000, 200, rev=True), -15, 0, 0.1); add(O2_OFF + 0.05, blip(700, 0.12) + 0.6 * blip(520, 0.12), -22, 0, 0.05)
# "pingsan?" wobble, "Salah." spring back
add(2.65, sweep(520, 260, 1.6, win(ns(1.6), 0.1, 0.3)) * 0.5, -27, 0, 0.1); add(4.44, boing(), -17, 0, 0.1)
add(5.2, blip(1500, 0.07), -25, 0, 0.05)  # blood gauge pops up
# inhale, then oxygen drawn out of his blood
add(9.45, breath(0.9, True), -19, 0, 0.05)
add(11.0, whoosh(2.6, 400, 2400), -24, 0, 0.12)
for i in range(16): add(11.05 + i * 0.16, blip(1800 - i * 55, 0.06), -29 + rng.uniform(-2, 1), rng.uniform(-0.3, 0.3), 0.15)
add(13.85, click(900, 0.08, 0.02) * 1.2, -18, 0, 0.05)  # hands slap over the mouth
add(14.4, sweep(170, 150, 0.45, win(ns(0.45), 0.02, 0.15)) * 0.6, -25, 0, 0.05)  # "mmph" cheeks puff
# pressure drop: low whoosh + snack bags crinkle as they swell
add(15.4, whoosh(1.2, 120, 600), -20, -0.2, 0.1); add(15.6, crinkle(0.9, 70), -21, -0.3, 0.06)
# ears: pressure squeak + POP
add(17.3, sweep(1800, 2600, 0.7, win(ns(0.7), 0.2, 0.2)) * 0.18, -27, 0.2, 0.05); add(18.09, pop(), -13, 0.2, 0.1)
# airliner climbing (distant)
add(18.6, jet(1.9), -24, 0.3, 0.3)
# fire: stove gas hiss + candle flicker, all out together with a soft fwump
add(20.5, hiss(1.4, 1500, 6000) * win(ns(1.4), 0.4, 0.02), -27, -0.2, 0.05); add(20.6, crackle(1.25, 10), -28, -0.2, 0.05)
add(21.85, fwump(), -17, -0.1, 0.12); add(21.9, hiss(0.7, 3000, 9000) * np.exp(-np.arange(ns(0.7)) / SR / 0.2), -27, -0.1, 0.05)
add(22.95, hiss(0.5, 2500, 7000), -31, -0.3, 0.05); add(23.3, hiss(0.35, 4000, 9000), -31, 0.1, 0.05)
# forest fire roar in the distance, then out (steam hiss)
add(23.8, band(noise(ns(0.7)), 80, 900) * win(ns(0.7), 0.15, 0.02) + 0.4 * crackle(0.7, 30), -21, 0.2, 0.35); add(24.4, fwump() * 0.8, -20, 0.2, 0.35); add(24.45, hiss(1.2, 1500, 5000), -29, 0.2, 0.3)
# scooter + car approach, stall and coast
add(24.6, engine(1.79, 95, 110) * np.linspace(0.35, 1, ns(1.79)), -21, -0.15, 0.05); add(24.6, engine(1.87, 48, 55, 0.25, saw=False) * np.linspace(0.3, 1, ns(1.87)), -23, 0.25, 0.05)
add(26.39, sputter(0.7, 100), -19, -0.15, 0.05); add(26.47, sputter(0.9, 52), -21, 0.25, 0.05)
add(26.6, band(noise(ns(0.9)), 200, 1200) * np.linspace(1, 0, ns(0.9)), -30, 0, 0.05)  # tyres rolling to a stop
# airliner engines die
add(27.75, jet(0.75), -20, 0.2, 0.3); add(28.43, spooldown(1.4), -19, 0.2, 0.35)
# "Detik kelima" hit, oxygen back: bloom + big exhale
add(29.69, click(1200, 0.12, 0.03) * 1.5, -17, 0, 0.15); add(29.69, blip(440, 0.25) * 0.6, -19, 0, 0.15)
add(O2_ON - 0.1, whoosh(0.6, 200, 3000), -17, 0, 0.12); add(O2_ON + 0.05, blip(880, 0.12) + 0.6 * blip(1320, 0.12), -22, 0, 0.05)
add(O2_ON + 0.08, breath(1.1, False), -16, 0, 0.06)
# restarts: scooter starter + engine catch; car crank + catch; Bu Sri's lighter + gas whoomp
add(32.05, starter(0.55), -22, 0.25, 0.05); add(32.62, engine(2.5, 70, 95) * win(ns(2.5), 0.05, 0.6), -22, 0.25, 0.05)
add(32.35, starter(0.6) * 0.8, -27, 0.4, 0.1); add(33.0, engine(2.2, 42, 50, 0.25, saw=False) * win(ns(2.2), 0.05, 0.6), -26, 0.4, 0.1)
add(33.08, click(2800, 0.04, 0.005), -20, -0.2, 0.05); add(33.25, fwump() * 0.6, -21, -0.2, 0.08); add(33.3, hiss(1.5, 1500, 6000) * win(ns(1.5), 0.1, 0.5), -29, -0.2, 0.05)
# outro: shrug swish, comment bubble pop
add(34.2, whoosh(0.35, 800, 3000), -28, 0, 0.05); add(36.13, pop() * 0.6, -20, 0, 0.1); add(36.13, blip(1400, 0.08), -22, 0, 0.1)
write_wav(sys.argv[1] if len(sys.argv) > 1 else "sfx_oksigen.wav", mix.render())
print("sfx ok")
