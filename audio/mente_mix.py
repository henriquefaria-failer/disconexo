"""Mixagem do Mente Composta (vídeo longo).

Uso: python3 audio/mente_mix.py public/mente/ep1_narr.mp3 public/mente/ep1_mix.wav 327 0,7.9,19.7,...

- Voz seca (sem reverb), como pede o ouvido do Henrique.
- Cama: pad suave (acordes lentos, senoides com leve chorus) bem baixo,
  abaixada ainda mais enquanto há voz (~ -34 dB sob a voz).
- "Whoosh" curtinho de ruído filtrado em cada troca de cena.
- Loudnorm LINEAR em duas passadas para -14 LUFS (YouTube), true peak -1.5.
"""
import json
import subprocess
import sys

import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 48000


def decode(path):
    raw = subprocess.run(
        ['ffmpeg', '-nostdin', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
        stdin=subprocess.DEVNULL, capture_output=True, check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def pad(n):
    t = np.arange(n) / SR
    # Am - F - C - G, 8 s por acorde
    chords = [[220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [261.63, 329.63, 392.0], [196.0, 246.94, 293.66]]
    out = np.zeros(n)
    seg = 8 * SR
    fade = int(1.5 * SR)
    for k in range(0, n, seg):
        notes = chords[(k // seg) % 4]
        m = min(seg + fade, n - k)
        tt = t[k:k + m]
        s = np.zeros(m)
        for f in notes:
            for det in (-0.6, 0.6):
                s += np.sin(2 * np.pi * (f / 2 + det) * tt)
        env = np.ones(m)
        env[:fade] = np.linspace(0, 1, fade)
        env[-fade:] = np.minimum(env[-fade:], np.linspace(1, 0, fade))
        out[k:k + m] += s * env
    out *= 1 + 0.15 * np.sin(2 * np.pi * 0.07 * t)
    sos = butter(2, 1400, 'lowpass', fs=SR, output='sos')
    out = sosfilt(sos, out)
    return out / np.max(np.abs(out))


def whoosh(rng):
    n = int(0.55 * SR)
    noise = rng.standard_normal(n)
    sos = butter(2, [600, 5000], 'bandpass', fs=SR, output='sos')
    w = sosfilt(sos, noise)
    env = np.sin(np.linspace(0, np.pi, n)) ** 2
    return w * env / np.max(np.abs(w))


def main():
    src, dst, total, beats = sys.argv[1], sys.argv[2], float(sys.argv[3]), [float(x) for x in sys.argv[4].split(',')]
    voice = decode(src)
    n = int(total * SR)
    v = np.zeros(n)
    v[:min(n, len(voice))] = voice[:n]

    # envelope da voz para ducking
    win = int(0.25 * SR)
    lvl = np.sqrt(np.convolve(v ** 2, np.ones(win) / win, mode='same'))
    speaking = (lvl > 0.01).astype(float)
    sm = int(0.4 * SR)
    speaking = np.convolve(speaking, np.ones(sm) / sm, mode='same')

    db = lambda x: 10 ** (x / 20)
    bed = pad(n) * (db(-30) * (1 - speaking) + db(-38) * speaking)
    rng = np.random.default_rng(7)
    sfx = np.zeros(n)
    for b in beats[1:]:
        w = whoosh(rng)
        i = int(max(0, b - 0.25) * SR)
        j = min(n, i + len(w))
        sfx[i:j] += w[:j - i] * db(-30)
    # cauda: pad sobe um pouco no fim
    mix = v + bed + sfx
    tmp = dst + '.tmp.wav'
    wavfile.write(tmp, SR, (mix / max(1.0, np.max(np.abs(mix)))).astype(np.float32))

    # loudnorm linear em duas passadas
    r = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                       stdin=subprocess.DEVNULL, capture_output=True, text=True)
    js = json.loads(r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}') + 1])
    af = ('loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:'
          f"measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}")
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-i', tmp, '-af', af, '-ar', str(SR), '-ac', '2', dst], stdin=subprocess.DEVNULL, check=True)
    print('in', js['input_i'], 'LUFS ->', dst)


if __name__ == '__main__':
    main()
