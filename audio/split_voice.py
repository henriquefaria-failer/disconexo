"""Corta as tomadas do ElevenLabs em falas, posiciona no tempo e grava timing.json.

Uso: python split_voice.py <pasta_raw> <saida_public_voice> <saida_timing_json>
"""
import json, subprocess, sys

RAW, OUT, TIMING = sys.argv[1:4]
FPS = 30

# Cortes (segundos) medidos com silencedetect; cada fala = (início, fim) dentro do arquivo
SEG = {
    'pt': {
        'narr': [(0, 3.15), (4.28, 6.40), (7.63, 9.94), (10.64, 12.16), (12.77, 14.47), (15.05, 16.68), (17.31, 18.98), (19.55, 21.24)],
        'dico': [(0, 2.80), (3.81, 7.00)],
        'lucia': [(0, 3.79)],
    },
    'en': {
        'narr': [(0, 3.96), (4.93, 7.43), (8.51, 10.84), (11.78, 13.63), (14.58, 15.95), (16.80, 18.39), (19.36, 20.89), (21.69, 23.25)],
        'dico': [(0, 2.18), (3.52, 6.27)],
        'lucia': [(0, 4.21)],
    },
}
# Ordem das legendas (índices de text.ts) -> (arquivo, nº da fala, início desejado em s)
ORDER = [
    (0, 'narr', 0, 2.3), (1, 'narr', 1, 5.8), (2, 'narr', 2, 9.2),
    (4, 'narr', 3, 22.2), (5, 'narr', 4, 25.0), (6, 'narr', 5, 27.8),
    (7, 'dico', 0, 30.9), (8, 'dico', 1, 34.9),
    (9, 'narr', 6, 39.5), (10, 'narr', 7, 42.6),
    (11, 'lucia', 0, 45.8),
]
import numpy as np
from scipy.io import wavfile

SR = 48000


def load(path):
    """Decodifica o mp3 inteiro uma vez para mono 48 kHz."""
    raw = subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'],
                         check=True, capture_output=True, stdin=subprocess.DEVNULL).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def clip(x, a, b):
    y = x[int(a * SR): int(b * SR)].copy()
    fi, fo = int(0.03 * SR), int(0.08 * SR)
    y[:fi] *= np.linspace(0, 1, fi)
    y[-fo:] *= np.linspace(1, 0, fo)
    rms = np.sqrt(np.mean(y[np.abs(y) > 0.01] ** 2))  # nível só das partes com voz
    y *= 0.12 / max(rms, 1e-4)
    return np.clip(y, -0.95, 0.95)


timing = {}
for lang, files in SEG.items():
    src = {who: load(f'{RAW}/{who}_{lang}.mp3') for who in files}
    prev_end = 0.0
    timing[lang] = {}
    for cue, who, n, want in ORDER:
        a, b = files[who][n]
        a = max(0, a - 0.05)
        b = b + 0.12
        dur = b - a
        start = max(want, prev_end + 0.3)
        wavfile.write(f'{OUT}/ep1_{lang}_{cue}.wav', SR, (clip(src[who], a, b) * 32767).astype(np.int16))
        timing[lang][cue] = {'start': round(start, 3), 'dur': round(dur, 3),
                             'from': int(start * FPS), 'to': int((start + dur + 0.45) * FPS)}
        prev_end = start + dur
        print(lang, cue, who, n, f'{start:.2f}-{start+dur:.2f}', flush=True)
json.dump(timing, open(TIMING, 'w'), indent=1)
