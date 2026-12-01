"""Blocos de som sintetizado reaproveitados por todos os episódios (48 kHz)."""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000


def t_of(n):
    return np.arange(n) / SR


def lp(x, f, order=4):
    return sosfilt(butter(order, f, 'low', fs=SR, output='sos'), x)


def hp(x, f):
    return sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x)


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)


_ir_t = t_of(int(SR * 2.2))
_IR = np.random.default_rng(11).standard_normal(len(_ir_t)) * np.exp(-_ir_t * 3.0)
_IR = lp(_IR, 5000)
_IR /= np.abs(_IR).sum() ** 0.5 * 40


def reverb(x, wet):
    y = fftconvolve(x, _IR)
    out = np.zeros(len(y))
    out[: len(x)] += x * (1 - wet)
    out += y * wet * 6
    return out


def pan2(sig, pan):
    return np.stack([sig * np.sqrt((1 - pan) / 2), sig * np.sqrt((1 + pan) / 2)], axis=1)


# ------------------------------------------------------------------ vozes da noite
def whistle(length=1.4, base=2450.0, seed=0):
    r = np.random.default_rng(seed)
    t = t_of(int(SR * length))
    rise = np.clip(t / 0.12, 0, 1)
    fall = np.clip((t - (length - 0.35)) / 0.35, 0, 1)
    f = base + 450 * rise - 220 * fall ** 2
    f += 28 * np.sin(2 * np.pi * 6.2 * t + r.random() * 6)
    phase = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(phase) + 0.18 * np.sin(2 * phase)
    breath = bp(r.standard_normal(len(t)), 2000, 4200) * 0.25
    a = np.clip(t / 0.05, 0, 1) * np.clip((length - t) / 0.25, 0, 1)
    return (tone + breath) * a * 0.5


def crickets(n, rng):
    out = np.zeros((n, 2))
    dur = n / SR
    t = t_of(n)
    for k in range(5):
        fc = 4200 + k * 260 + rng.random() * 120
        gate = np.zeros(n)
        pos = rng.random() * 0.6
        while pos < dur:
            for p in range(3):
                s = int((pos + p * 0.035) * SR)
                e = min(n, s + int(0.022 * SR))
                if e > s:
                    gate[s:e] = np.hanning(e - s)
            pos += 0.42 + rng.random() * 0.25
        out += pan2(np.sin(2 * np.pi * fc * t) * gate * (0.05 + 0.03 * rng.random()), rng.uniform(-0.8, 0.8))
    return out


def frogs(n, rng, every=1.8):
    out = np.zeros((n, 2))
    pos = 0.5
    while pos < n / SR - 1:
        L = 0.18 + rng.random() * 0.2
        t = t_of(int(L * SR))
        f0 = 260 + rng.random() * 160
        saw = 2 * ((f0 * t) % 1) - 1
        am = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (22 + rng.random() * 8) * t))
        croak = lp(saw * am * np.hanning(len(t)), 1400) * 0.12
        i = int(pos * SR)
        j = min(n, i + len(croak))
        out[i:j] += pan2(croak[: j - i], rng.uniform(-0.9, 0.9))
        pos += 0.7 + rng.random() * every
    return out


def river(n, rng, gain=0.35):
    brown = hp(np.cumsum(rng.standard_normal(n)), 30)
    brown /= np.abs(brown).max()
    s = lp(brown, 500) * gain
    return np.stack([s, np.roll(s, 2000)], axis=1)


def birds(n, rng, every=1.2):
    """Passarinhos de manhã: gorjeios curtos de frequência modulada."""
    out = np.zeros((n, 2))
    pos = rng.random()
    while pos < n / SR - 0.5:
        notes = rng.integers(2, 6)
        f0 = 2600 + rng.random() * 2200
        pan = rng.uniform(-0.9, 0.9)
        g = 0.03 + rng.random() * 0.04
        for k in range(notes):
            L = 0.05 + rng.random() * 0.08
            t = t_of(int(L * SR))
            f = f0 * (1 + 0.25 * np.sin(np.pi * t / L) * (1 if k % 2 else -1))
            s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(t)) * g
            i = int((pos + k * (L + 0.03)) * SR)
            j = min(n, i + len(s))
            out[i:j] += pan2(s[: j - i], pan)
        pos += 0.4 + rng.random() * every
    return out


def wind(n, rng):
    w = lp(rng.standard_normal(n), 700)
    gust = 0.5 + 0.5 * np.sin(2 * np.pi * t_of(n) * 0.13 + 1) * np.sin(2 * np.pi * t_of(n) * 0.05)
    s = w * (0.15 + 0.25 * gust)
    return np.stack([s, np.roll(s, 3000)], axis=1) * 0.6


def room_tone(n, rng):
    s = lp(rng.standard_normal(n), 300) * 0.05
    return np.stack([s, s], axis=1)


def monitor_beeps(n, every=1.0, start=0.3):
    out = np.zeros(n)
    pos = start
    while pos < n / SR:
        t = t_of(int(0.09 * SR))
        b = np.sin(2 * np.pi * 1050 * t) * np.clip((0.09 - t) / 0.02, 0, 1) * np.clip(t / 0.005, 0, 1) * 0.05
        i = int(pos * SR)
        j = min(n, i + len(b))
        out[i:j] += b[: j - i]
        pos += every
    return np.stack([out * 0.8, out], axis=1)


def city(n, rng):
    rumble = lp(rng.standard_normal(n), 160) * 0.5
    hiss = bp(rng.standard_normal(n), 800, 2500) * 0.02
    s = rumble + hiss
    out = np.stack([s, np.roll(s, 1500)], axis=1) * 0.6
    pos = 1.5 + rng.random() * 3
    while pos < n / SR - 1:  # buzina distante
        t = t_of(int(0.5 * SR))
        h = (np.sin(2 * np.pi * 410 * t) + 0.5 * np.sin(2 * np.pi * 520 * t)) * np.hanning(len(t)) * 0.015
        h = lp(h, 1500)
        i = int(pos * SR)
        out[i:i + len(h)] += pan2(h, rng.uniform(-0.7, 0.7))[: len(out[i:i + len(h)])]
        pos += 4 + rng.random() * 6
    return out


def drone(n, rng):
    t = t_of(n)
    d = (np.sin(2 * np.pi * 55 * t) * 0.5 + np.sin(2 * np.pi * 55.4 * t) * 0.4 + np.sin(2 * np.pi * 82.6 * t) * 0.25
         + lp(rng.standard_normal(n), 180) * 0.6)
    return d * (0.75 + 0.25 * np.sin(2 * np.pi * 0.07 * t))


# ------------------------------------------------------------------ eventos
def boom(rng, length=2.5):
    tt = t_of(int(SR * length))
    f = 40 + 60 * np.exp(-tt * 5)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.2)
    click = lp(rng.standard_normal(len(tt)), 2500) * np.exp(-tt * 40) * 0.4
    return (s + click) * 0.9


def knock(rng, n=3):
    """Batidas na porta de madeira."""
    out = np.zeros(int(SR * (0.25 * n + 0.4)))
    for k in range(n):
        L = int(0.18 * SR)
        tt = t_of(L)
        body = np.sin(2 * np.pi * (180 + rng.random() * 20) * tt) * np.exp(-tt * 38)
        crack = bp(rng.standard_normal(L), 600, 2500) * np.exp(-tt * 90) * 0.7
        i = int(k * (0.2 + rng.random() * 0.06) * SR)
        out[i:i + L] += (body + crack) * (1 - 0.15 * k)
    return reverb(out, 0.15) * 0.8


def door(rng):
    L = int(0.6 * SR)
    tt = t_of(L)
    thud = np.sin(2 * np.pi * 70 * tt) * np.exp(-tt * 12) + lp(rng.standard_normal(L), 900) * np.exp(-tt * 25) * 0.6
    latch = bp(rng.standard_normal(L), 2000, 6000) * np.exp(-np.maximum(tt - 0.05, 0) * 120) * (tt > 0.05) * 0.3
    return reverb(thud + latch, 0.2) * 0.8


def page(rng):
    L = int(0.45 * SR)
    tt = t_of(L)
    s = bp(rng.standard_normal(L), 1500, 7000) * np.hanning(L) ** 0.5 * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * tt)) * 0.12
    return s


def wings(rng, n=4):
    out = np.zeros(int(SR * 0.22 * n) + int(0.2 * SR))
    for k in range(n):
        L = int(0.16 * SR)
        flap = bp(rng.standard_normal(L), 150, 1800) * np.hanning(L) ** 2
        out[int(k * 0.2 * SR): int(k * 0.2 * SR) + L] += flap
    return out * 0.5


def heartbeat(length, bpm=66):
    out = np.zeros(int(length * SR) + SR)
    pos = 0.1
    while pos < length:
        for off, g in ((0, 1.0), (0.18, 0.7)):
            L = int(0.12 * SR)
            tt = t_of(L)
            i = int((pos + off) * SR)
            out[i:i + L] += np.sin(2 * np.pi * 52 * tt) * np.exp(-tt * 30) * g * 0.5
        pos += 60 / bpm
    return out


def phone(x):
    """Filtro de telefone para uma voz mono."""
    y = bp(x, 320, 3200)
    y = np.tanh(y * 3) / 3
    return y * 1.6
