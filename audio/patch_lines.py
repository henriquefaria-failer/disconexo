"""Encaixa falas novas num episódio já montado, sem refazer o split inteiro.

Uso: python patch_lines.py <take.mp3> <ep> <lang> <i,j,...>
O take precisa ter as falas i, j, ... nessa ordem, separadas por pausa.
"""
import sys

import numpy as np
from scipy.io import wavfile

import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_ep as B  # noqa: E402

src, ep, lang, idx = sys.argv[1], sys.argv[2], sys.argv[3], [int(v) for v in sys.argv[4].split(',')]
lines = B.DATA['episodes'][ep]['lines']
x = B.load_mp3(src)
segs = B.segments(x, [B.text_of(lines[i], lang) for i in idx])
for i, (a, b) in zip(idx, segs):
    y = x[a:b].copy()
    fi, fo = int(0.02 * B.SR), int(0.08 * B.SR)
    y[:fi] *= np.linspace(0, 1, fi)
    y[-fo:] *= np.linspace(1, 0, fo)
    rms = np.sqrt(np.mean(y[np.abs(y) > 0.01] ** 2))
    y = np.clip(y * 0.12 / max(rms, 1e-4), -0.95, 0.95)
    wavfile.write(B.voice_path(ep, lang, i), B.SR, (y * 32767).astype(np.int16))
    print(f'ep{ep}#{i}', f'{(b - a) / B.SR:.2f}s', B.text_of(lines[i], lang))
