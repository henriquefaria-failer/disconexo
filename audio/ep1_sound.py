"""Trilha sonora de O Assobio, parte 1, gerada inteiramente em código.

Uso: python ep1_sound.py <pt|en> [saida.wav]
Saída padrão: public/ep1_mix_<lang>.wav (48 kHz, estéreo, 52 s), com a narração
(public/voice/ep1_<lang>_<n>.wav, posicionada por src/ep1/timing.json) e a trilha
abaixando sob a voz.
"""
import json
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
import sys

SR = 48000
DUR = 52.0
LANG = sys.argv[1] if len(sys.argv) > 1 else 'pt'
END = 50.6  # corte seco para a cartela (quadro 1518)
N = int(SR * DUR)
rng = np.random.default_rng(7)
mix = np.zeros((N, 2))


def t_of(n):
    return np.arange(n) / SR


def lp(x, f):
    return sosfilt(butter(4, f, 'low', fs=SR, output='sos'), x)


def hp(x, f):
    return sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x)


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)


def env_curve(points):
    """Curva de volume por pontos (segundos, ganho) ao longo do episódio."""
    xs, ys = zip(*points)
    return np.interp(t_of(N), xs, ys)


def place(sig, at, gain=1.0, pan=0.0):
    """Coloca um sinal mono no mix em `at` segundos, com pan -1..1."""
    i = int(at * SR)
    j = min(N, i + len(sig))
    if i >= N:
        return
    s = sig[: j - i] * gain
    mix[i:j, 0] += s * np.sqrt((1 - pan) / 2)
    mix[i:j, 1] += s * np.sqrt((1 + pan) / 2)


# Resposta de impulso de "reverb" de mata: ruído com decaimento exponencial
ir_t = t_of(int(SR * 2.2))
IR = rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 3.0)
IR = lp(IR, 5000)
IR /= np.abs(IR).sum() ** 0.5 * 40


def reverb(x, wet):
    y = fftconvolve(x, IR)[: len(x) + len(IR) - 1]
    out = np.zeros(len(y))
    out[: len(x)] += x * (1 - wet)
    out += y * wet * 6
    return out


# ------------------------------------------------------------- assobio
def whistle(length=1.4, base=2450.0, seed=0):
    r = np.random.default_rng(seed)
    t = t_of(int(SR * length))
    rise = np.clip(t / 0.12, 0, 1)
    fall = np.clip((t - (length - 0.35)) / 0.35, 0, 1)
    f = base + 450 * rise - 220 * fall ** 2
    f += 28 * np.sin(2 * np.pi * 6.2 * t + r.random() * 6)  # vibrato
    phase = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(phase) + 0.18 * np.sin(2 * phase)
    breath = bp(r.standard_normal(len(t)), 2000, 4200) * 0.25
    a = np.clip(t / 0.05, 0, 1) * np.clip((length - t) / 0.25, 0, 1)
    return (tone + breath) * a * 0.5


def distant(sig, cutoff, wet):
    return reverb(lp(sig, cutoff), wet)


# ------------------------------------------------------------- ambiência
def crickets():
    out = np.zeros((N, 2))
    t = t_of(N)
    for k in range(5):
        fc = 4200 + k * 260 + rng.random() * 120
        carrier = np.sin(2 * np.pi * fc * t)
        gate = np.zeros(N)
        pos = rng.random() * 0.6
        while pos < DUR:
            for p in range(3):  # trinado de 3 pulsos
                s = int((pos + p * 0.035) * SR)
                e = min(N, s + int(0.022 * SR))
                gate[s:e] = np.hanning(e - s) if e > s else 0
            pos += 0.42 + rng.random() * 0.25
        sig = carrier * gate * (0.05 + 0.03 * rng.random())
        pan = rng.uniform(-0.8, 0.8)
        out[:, 0] += sig * np.sqrt((1 - pan) / 2)
        out[:, 1] += sig * np.sqrt((1 + pan) / 2)
    return out


def frogs():
    out = np.zeros((N, 2))
    pos = 0.5
    while pos < DUR - 1:
        L = 0.18 + rng.random() * 0.2
        t = t_of(int(L * SR))
        f0 = 260 + rng.random() * 160
        saw = 2 * ((f0 * t) % 1) - 1
        am = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (22 + rng.random() * 8) * t))
        croak = lp(saw * am * np.hanning(len(t)), 1400) * 0.12
        i = int(pos * SR)
        j = min(N, i + len(croak))
        pan = rng.uniform(-0.9, 0.9)
        out[i:j, 0] += croak[: j - i] * np.sqrt((1 - pan) / 2)
        out[i:j, 1] += croak[: j - i] * np.sqrt((1 + pan) / 2)
        pos += 0.7 + rng.random() * 1.8
    return out


def river():
    brown = np.cumsum(rng.standard_normal(N))
    brown = hp(brown, 30)
    brown /= np.abs(brown).max()
    s = lp(brown, 500) * 0.35
    return np.stack([s, np.roll(s, 2000)], axis=1)


amb = crickets() + frogs() + river()
amb_env = env_curve([
    (0, 0.0), (1.9, 0.0), (2.0, 0.9),  # abertura sem ambiência; entra no barco
    (7.8, 0.9), (8.0, 0.45),  # dentro de casa: abafado
    (14.5, 0.45), (16.0, 0.0),  # a ambiência some
    (22.0, 0.0), (23.0, 0.35), (30.0, 0.5), (37.5, 0.5), (38.0, 0.0),  # volta, depois silêncio total
    (45.0, 0.0), (45.5, 0.15), (END - 0.07, 0.15), (END, 0.0), (DUR, 0.0),
])
# dentro de casa: passa-baixa
amb_lp = np.stack([lp(amb[:, 0], 1200), lp(amb[:, 1], 1200)], axis=1)
inside = env_curve([(0, 0), (7.9, 0), (8.0, 1), (14.9, 1), (15.0, 0), (DUR, 0)])[:, None]
amb_final = (amb * (1 - inside) + amb_lp * inside) * amb_env[:, None]
mix += amb_final

# água batendo no casco (cena do barco)
for k in range(14):
    at = 2.1 + k * 0.42 + rng.random() * 0.15
    L = int(0.25 * SR)
    lap = bp(rng.standard_normal(L), 200, 900) * np.hanning(L) * 0.25
    place(lap, at, pan=rng.uniform(-0.4, 0.4))

# ------------------------------------------------------------- drone
t = t_of(N)
drone = (
    np.sin(2 * np.pi * 55 * t) * 0.5
    + np.sin(2 * np.pi * 55.4 * t) * 0.4
    + np.sin(2 * np.pi * 82.6 * t) * 0.25
    + lp(rng.standard_normal(N), 180) * 0.6
)
drone *= 0.75 + 0.25 * np.sin(2 * np.pi * 0.07 * t)
drone_env = env_curve([
    (0, 0.25), (2, 0.08), (8, 0.12), (15, 0.25), (22, 0.3), (30, 0.5), (37.9, 0.75),
    (38.0, 0.12), (45, 0.2), (END - 0.07, 0.35), (END, 0.0), (DUR, 0.0),
])
mix += np.stack([drone * drone_env, drone * drone_env * 0.95], axis=1) * 0.35

# ------------------------------------------------------------- eventos
def boom(length=2.5):
    tt = t_of(int(SR * length))
    f = 40 + 60 * np.exp(-tt * 5)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.2)
    click = lp(rng.standard_normal(len(tt)), 2500) * np.exp(-tt * 40) * 0.4
    return (s + click) * 0.9


def wings(n=4):
    out = np.zeros(int(SR * 0.22 * n))
    for k in range(n):
        L = int(0.16 * SR)
        flap = bp(rng.standard_normal(L), 150, 1800) * np.hanning(L) ** 2
        out[int(k * 0.2 * SR): int(k * 0.2 * SR) + L] += flap
    return out * 0.5


def heartbeat(start, end, bpm=68):
    pos = start
    while pos < end:
        for off, g in ((0, 1.0), (0.18, 0.7)):
            L = int(0.12 * SR)
            tt = t_of(L)
            thump = np.sin(2 * np.pi * 52 * tt) * np.exp(-tt * 30) * g * 0.5
            place(thump, pos + off)
        pos += 60 / bpm


# abertura: assobio perto + asas + corte seco
place(reverb(whistle(1.5, seed=1), 0.25), 0.05, gain=0.75, pan=0.2)
place(wings(5), 0.15, gain=0.6, pan=0.4)
place(boom(), 1.98, gain=0.8)

# assobios ao longe durante o close
place(distant(whistle(1.2, 2380, seed=2), 1500, 0.8), 17.3, gain=0.25, pan=-0.6)
place(distant(whistle(1.3, 2420, seed=3), 1700, 0.75), 20.1, gain=0.28, pan=0.5)

# a volta na vila: longe, beira do rio, quintal (logo depois de cada fala, junto do pássaro)
place(distant(whistle(1.3, 2400, seed=4), 1800, 0.7), 23.95, gain=0.3, pan=-0.7)
place(distant(whistle(1.3, 2450, seed=5), 3000, 0.5), 26.95, gain=0.45, pan=0.6)
place(reverb(whistle(1.1, 2480, seed=6), 0.35), 29.6, gain=0.6, pan=-0.2)

# Seu Dico: assobio cada vez mais perto
place(reverb(whistle(1.0, 2500, seed=7), 0.3), 33.95, gain=0.7, pan=0.3)
place(reverb(whistle(1.6, 2520, seed=8), 0.2), 36.8, gain=0.9, pan=0.05)

# silêncio: só o coração
heartbeat(39.0, 45.0)

# corte para a cartela + assobio final curto e seco
place(boom(), END, gain=0.9)
place(reverb(whistle(0.8, 2550, seed=9), 0.15), END + 0.7, gain=0.7)

bed = mix / np.abs(mix).max() * 0.89

# ------------------------------------------------------------- narração
timing = json.load(open('src/ep1/timing.json'))[LANG]
voice = np.zeros(N)
for cue, tm in timing.items():
    sr, v = wavfile.read(f'public/voice/ep1_{LANG}_{cue}.wav')
    v = v.astype(np.float64) / 32768
    i = int(tm['start'] * SR)
    j = min(N, i + len(v))
    voice[i:j] += v[: j - i]
voice = reverb(voice, 0.06)[:N] * 1.6
# ducking: a trilha abaixa ~8 dB enquanto alguém fala (ataque rápido, soltura lenta)
talk = lp(np.abs(voice) > 0.01, 3).clip(0, 1)
talk = np.convolve(talk, np.ones(int(0.25 * SR)) / int(0.25 * SR), mode='same').clip(0, 1)
duck = 1 - 0.6 * talk
mix = bed * duck[:, None] + np.stack([voice, voice], axis=1)

peak = np.abs(mix).max()
mix = mix / peak * 0.89
out = sys.argv[2] if len(sys.argv) > 2 else f'public/ep1_mix_{LANG}.wav'
wavfile.write(out, SR, (mix * 32767).astype(np.int16))
print('ok', out, 'peak before norm', round(float(peak), 3))
