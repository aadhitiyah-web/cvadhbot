"""SFX for 'Efek Hawthorne' (58.9 s). Sparse, every event tied to a picture event (times from hawAnim.js / hawvo/words.json)."""
import sys, numpy as np
from sfxlib import Mix, write_wav
SR = 44100; D = 58.9; rng = np.random.default_rng(1924); mix = Mix(D, rt60=0.7)
def band(x, lo, hi):
    N = len(x); X = np.fft.rfft(x); f = np.fft.rfftfreq(N, 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, N)
def env(n, att, dec): t = np.arange(n) / SR; return np.minimum(1, t / max(att, 1e-4)) * np.exp(-t / dec)
def noise(n): return rng.standard_normal(n)
def ns(s): return int(s * SR)
def add(t, x, db, pan=0.0, send=0.1): mix.add(t, x, db, pan, send)
def click(f=3000, d=0.03, dec=0.006): n = ns(d); return band(noise(n), f * 0.6, f * 1.8) * env(n, 0.0003, dec)
def ratchet(t0, dur, n_clicks, db, pan):
    for i in range(n_clicks): add(t0 + dur * i / n_clicks + rng.uniform(-0.01, 0.01), click(rng.uniform(2200, 3400), 0.04, 0.005) + 0.4 * click(900, 0.04, 0.01), db + rng.uniform(-2, 1), pan, 0.04)
def relay_click(db, pan, muffle=False):
    x = click(rng.uniform(1800, 2600), 0.06, 0.008) + 0.6 * np.r_[np.zeros(ns(0.012)), click(1200, 0.05, 0.01)][:ns(0.06)]
    return (band(x, 200, 1500) * 1.6 if muffle else x)
def scratch(dur, db, pan):  # pencil on paper: band noise with stroke envelope
    n = ns(dur); x = band(noise(n), 2500, 7000); t = np.arange(n) / SR; e = np.abs(np.sin(2 * np.pi * rng.uniform(5, 7) * t)) ** 0.6 * np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.03)
    return x * e
def marker(dur): n = ns(dur); t = np.arange(n) / SR; x = band(noise(n), 1500, 5000) * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * t)); return x * np.minimum(1, t / 0.03) * np.minimum(1, (dur - t) / 0.05) + 0.15 * np.sin(2 * np.pi * (900 + 300 * t) * t) * np.minimum(1, (dur - t) / 0.05)
def wood(f=420, dec=0.05): n = ns(0.25); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.7 * t)) * env(n, 0.0005, dec) + 0.3 * click(1800, 0.25, 0.01)
def chime(f=1320, dec=0.9): n = ns(2.0); t = np.arange(n) / SR; return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / (dec / m ** 0.5)) for m, a in [(1, 1), (2.76, 0.4), (5.4, 0.15)]) * np.minimum(1, t / 0.002)
def tick(): return click(4200, 0.03, 0.004) + 0.5 * click(1500, 0.03, 0.006)
def thunk(): n = ns(0.4); t = np.arange(n) / SR; return np.sin(2 * np.pi * (90 + 80 * np.exp(-t * 30)) * t) * env(n, 0.001, 0.08) + 0.6 * click(2500, 0.4, 0.008)
def rustle(dur): n = ns(dur); t = np.arange(n) / SR; return band(noise(n), 1200, 8000) * (np.abs(np.sin(2 * np.pi * 3 * t)) ** 2) * np.minimum(1, (dur - t) / 0.05)

# --- beds: room tone (inside), night air (outside)
n = ns(D); t = np.arange(n) / SR
inside = np.ones(n); inside[(t > 2.85) & (t < 5.55)] = 0; inside = np.convolve(inside, np.ones(ns(0.3)) / ns(0.3), "same")
room = band(noise(n), 60, 400) * 0.5 + band(noise(n), 400, 1800) * 0.08
air = band(noise(n), 150, 1200) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.13 * t))
def lampK(tt):
    K = [(0, 0.85), (0.32, 0.85), (1.35, 0.16), (20.96, 0.16), (21.7, 1.3), (23.75, 1.3), (24.6, 0.3), (27.0, 0.3), (28.0, 0.62)]
    out = np.full_like(tt, K[-1][1])
    for (t0, a), (t1, b) in zip(K[:-1], K[1:]):
        m = (tt >= t0) & (tt < t1); u = np.clip((tt[m] - t0) / (t1 - t0), 0, 1); u = u * u * (3 - 2 * u); out[m] = a + (b - a) * u
    return out
L = lampK(t); hum = (np.sin(2 * np.pi * 120 * t) + 0.35 * np.sin(2 * np.pi * 240 * t) + 0.15 * np.sin(2 * np.pi * 360 * t)) * (L / 1.3) ** 1.5
add(0, room * inside, -31, 0, 0.0); add(0, air * (1 - inside), -27, 0, 0.05); add(0, hum * inside, -40, 0.1, 0.02)

# --- hook: rheostat turned down (knob turns 0.32-1.35)
ratchet(0.34, 1.0, 11, -15, 0.25)
add(1.32, thunk() * 0.4, -20, 0.2, 0.05)
# window passes (air)
for tw in (2.75, 5.45): m = ns(0.7); add(tw - 0.35, band(noise(m), 300, 2500) * np.sin(np.pi * np.arange(m) / m) ** 2, -24, 0, 0.1)
# exterior: distant train bell + street lamp buzz (only outside, sparse)
add(3.6, chime(660, 1.2) * 0.5, -30, -0.6, 0.35)
# relay assembly: one soft click per finished relay when the camera is at the bench (phase tables match hawAnim)
def rate_t(tt):
    K = [(0, 0.42), (12.4, 0.42), (13.4, 0.5), (22.6, 0.5), (23.2, 0.56), (25.2, 0.56), (25.8, 0.6), (34.0, 0.6), (34.6, 0.66), (48.3, 0.66), (48.9, 0.8)]
    for (t0, a), (t1, b) in zip(K[:-1], K[1:]):
        if tt < t1: u = min(1, max(0, (tt - t0) / (t1 - t0))); u = u * u * (3 - 2 * u); return a + (b - a) * u
    return K[-1][1]
NEAR = [(5.8, 9.3, -22), (20.9, 22.7, -23), (22.7, 23.5, -14), (34.6, 41.6, -25), (43.9, 49.4, -21)]
for off, pan in ((0.1, -0.25), (0.55, 0.25)):
    ph = off; f = 0
    while f < D * 30:
        tt = f / 30; nph = ph + rate_t(tt) / 30
        if int(nph) > int(ph):
            for a, b, db in NEAR:
                if a <= tt < b: add(tt, relay_click(db, pan), db + rng.uniform(-2, 1), pan, 0.06)
        ph = nph; f += 1
# control group through the glass (muffled), faster at "makin rajin"
for tt in np.arange(27.4, 31.0, 1 / 0.45):
    add(tt + rng.uniform(0, 0.2), relay_click(0, -0.2, True), -27, -0.2, 0.2)
for tt in np.arange(29.9, 31.0, 1 / 1.2): add(tt, relay_click(0, 0.1, True), -25, 0.1, 0.2)
# chart: red marker draws a new segment (12.3, 22.7, 25.25, 34.0, 48.4 — audible when the chart is on screen)
for tc, db in ((12.3, -16), (22.7, -26), (25.25, -16), (34.0, -17)): add(tc, marker(0.55), db, 0.35, 0.08)
# calendar page settles
add(14.9, rustle(0.4), -26, 0.3, 0.1)
# knob up (lebih terang) / down (lebih redup) + filament warming "tink"
ratchet(20.98, 0.7, 8, -19, 0.35); add(21.6, chime(2400, 0.25) * 0.4, -30, 0, 0.15)
ratchet(23.8, 0.8, 9, -14, 0.4); add(24.55, thunk() * 0.4, -22, 0.4, 0.05)
# clock ticks while it is on screen (second hand snaps on whole seconds)
for s in range(31, 34): add(float(s), tick(), -20, 0.15, 0.06)
# break sign flips
for tf in (32.0, 33.1): add(tf - 0.12, rustle(0.15), -24, 0.15, 0.1); add(tf + 0.1, wood(380, 0.06), -15, 0.15, 0.12)
# pencil writing (clipboard), close-up louder
for a, b, db in ((38.2, 40.9, -27), (41.9, 43.0, -18), (44.0, 47.2, -30)):
    tt = a
    while tt < b: d = rng.uniform(0.25, 0.6); add(tt, scratch(d, 0, 0), db + rng.uniform(-2, 1), 0.2, 0.04); tt += d + rng.uniform(0.15, 0.4)
# plaque: spotlight switched on, brass glint
add(51.0, thunk(), -17, -0.3, 0.2); add(52.75, chime(1760, 1.1), -24, -0.3, 0.35)
# clipboard raised, final checkmark + soft bell
add(55.5, rustle(0.35), -24, 0.1, 0.08)
add(58.0, scratch(0.18, 0, 0), -16, 0.1, 0.04); add(58.2, scratch(0.22, 0, 0), -16, 0.1, 0.04); add(58.45, chime(1320, 0.8), -21, 0, 0.3)
write_wav(sys.argv[1] if len(sys.argv) > 1 else "sfx_hawthorne.wav", mix.render())
print("sfx ok")
