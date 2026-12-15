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


def process_voice(path):
    """Polimento: corta graves, tira um pouco de embolado, dá presença, compressão leve."""
    raw = subprocess.run(
        ['ffmpeg', '-nostdin', '-v', 'error', '-i', path, '-af',
         'highpass=f=75,equalizer=f=250:t=q:w=1.2:g=-2.5,equalizer=f=3200:t=q:w=1.0:g=2.5,'
         'equalizer=f=9000:t=q:w=0.8:g=1.5,deesser=i=0.4,acompressor=threshold=-24dB:ratio=4:attack=5:release=90:makeup=4,'
         'alimiter=limit=0.9:attack=3:release=40',
         '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
        stdin=subprocess.DEVNULL, capture_output=True, check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def process_voice_arr(x):
    """Mesma cadeia de process_voice, para um array já decodificado."""
    tmp = '/tmp/_mc_voice.wav'
    wavfile.write(tmp, SR, x.astype(np.float32))
    return process_voice(tmp)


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
        fd = min(fade, m)
        env[:fd] = np.linspace(0, 1, fd)
        env[-fd:] = np.minimum(env[-fd:], np.linspace(1, 0, fd))
        out[k:k + m] += s * env
    out *= 1 + 0.15 * np.sin(2 * np.pi * 0.07 * t)
    sos = butter(2, 1400, 'lowpass', fs=SR, output='sos')
    out = sosfilt(sos, out)
    return out / np.max(np.abs(out))



def piano_note(f, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * k * t) for k, a in [(1, 1.0), (2, 0.45), (3, 0.2), (4, 0.08)])
    env = np.exp(-t * 3.2) * (1 - np.exp(-t * 400))
    return s * env


def kick():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    f = 50 + 70 * np.exp(-t * 25)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)


def hat(rng):
    n = int(0.06 * SR)
    sos = butter(2, 7000, 'highpass', fs=SR, output='sos')
    return sosfilt(sos, rng.standard_normal(n)) * np.exp(-np.arange(n) / SR * 60)


def track_lofi(n, total, chapters):
    """(ep1) Trilha lo-fi: piano em arpejo, pad, bumbo e chimbal suaves, 80 bpm.
    A bateria entra depois da abertura e some no fim; o piano faz um respiro em cada capítulo."""
    rng = np.random.default_rng(3)
    bpm = 80
    beat = 60 / bpm
    bar = 4 * beat
    prog = [[57, 60, 64, 69], [53, 57, 60, 65], [48, 52, 55, 60], [55, 59, 62, 67]]  # Am F C G (midi)
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    pno = np.zeros(n)
    drums = np.zeros(n)
    patt = [0, 1, 2, 3, 2, 1, 3, 2]
    nbars = int(total / bar) + 1
    k_s, h_s = kick(), hat(rng)
    for b in range(nbars):
        ch = prog[b % 4]
        for i in range(8):
            t0 = b * bar + i * beat / 2
            note = ch[patt[i]] + (12 if (b // 4) % 2 and i in (3, 6) else 0)
            x = piano_note(hz(note), 1.6) * (0.9 if i % 2 == 0 else 0.6)
            a = int(t0 * SR)
            if a >= n:
                break
            e = min(n, a + len(x))
            pno[a:e] += x[:e - a]
        # baixo: fundamental uma oitava abaixo, no tempo 1
        x = piano_note(hz(ch[0] - 12), 2.4) * 0.8
        a = int(b * bar * SR)
        if a < n:
            e = min(n, a + len(x))
            pno[a:e] += x[:e - a]
        for i in range(4):
            t0 = b * bar + i * beat
            a = int(t0 * SR)
            if a >= n:
                break
            if i in (0, 2):
                e = min(n, a + len(k_s)); drums[a:e] += k_s[:e - a] * 0.9
            for half in (0, 1):
                aa = int((t0 + half * beat / 2) * SR)
                if aa < n:
                    e = min(n, aa + len(h_s)); drums[aa:e] += h_s[:e - aa] * (0.25 if half else 0.15)
    t = np.arange(n) / SR
    drum_env = np.clip((t - 19.5) / 2, 0, 1) * np.clip((total - 14 - t) / 3, 0, 1)
    # respiro de 2 s nos capítulos (bateria some)
    for c in chapters:
        drum_env *= 1 - np.clip(1 - np.abs(t - (c + 1.2)) / 1.6, 0, 1)
    pad_ = pad(n) * 0.35
    sos = butter(2, 3500, 'lowpass', fs=SR, output='sos')
    pno = sosfilt(sos, pno)
    mus = pno / np.max(np.abs(pno)) + pad_ + drums / np.max(np.abs(drums)) * 0.55 * drum_env
    fade_in = np.clip(t / 1.0, 0, 1)
    return mus / np.max(np.abs(mus)) * fade_in


def pluck(f, dur, bright=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * k * t) / k * (bright ** (k - 1)) for k in range(1, 9))
    env = np.exp(-t * 9) * (1 - np.exp(-t * 800))
    return s * env


def snare(rng):
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    sos = butter(2, [1200, 7000], 'bandpass', fs=SR, output='sos')
    nz = sosfilt(sos, rng.standard_normal(n)) * np.exp(-t * 22)
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.6
    return nz / np.max(np.abs(nz)) + tone


def track(n, total, chapters, intro=6.0):
    """Trilha animada (desde 14/12, pedido do Henrique): 104 bpm, I-V-vi-IV em Ré maior,
    pluck em semicolcheias, baixo em colcheias, bumbo 4/4, caixa no 2 e 4, chimbal.
    A bateria entra depois da abertura e some no fim; respiro em cada capítulo."""
    rng = np.random.default_rng(5)
    bpm = 104
    beat = 60 / bpm
    bar = 4 * beat
    prog = [[62, 66, 69, 74], [57, 61, 64, 69], [59, 62, 66, 71], [55, 59, 62, 67]]  # D A Bm G
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    syn = np.zeros(n); bass = np.zeros(n); drums = np.zeros(n)
    patt = [0, 1, 2, 3, 2, 1, 2, 3, 0, 2, 1, 3, 2, 3, 1, 2]
    nbars = int(total / bar) + 1
    k_s, h_s, s_s = kick(), hat(rng), snare(rng)

    def add(buf, x, t0, g):
        a = int(t0 * SR)
        if a >= n:
            return
        e = min(n, a + len(x)); buf[a:e] += x[:e - a] * g

    for b in range(nbars):
        ch = prog[b % 4]
        for i in range(16):
            note = ch[patt[i]] + (12 if (b // 8) % 2 and i % 4 == 3 else 0)
            add(syn, pluck(hz(note), 0.5, 0.55), b * bar + i * beat / 4, 0.9 if i % 4 == 0 else 0.55)
        for i in range(8):
            add(bass, piano_note(hz(ch[0] - 24), 0.4), b * bar + i * beat / 2, 1.0 if i % 2 == 0 else 0.7)
        for i in range(4):
            t0 = b * bar + i * beat
            add(drums, k_s, t0, 1.0)
            if i in (1, 3):
                add(drums, s_s, t0, 0.45)
            for half in (0, 1):
                add(drums, h_s, t0 + half * beat / 2, 0.35 if half else 0.2)
    t = np.arange(n) / SR
    drum_env = np.clip((t - intro) / 2, 0, 1) * np.clip((total - 12 - t) / 3, 0, 1)
    for c in chapters:
        drum_env *= 1 - np.clip(1 - np.abs(t - (c + 1.2)) / 1.6, 0, 1)
    sos = butter(2, 5000, 'lowpass', fs=SR, output='sos')
    syn = sosfilt(sos, syn)
    sos = butter(2, 300, 'lowpass', fs=SR, output='sos')
    bass = sosfilt(sos, bass)
    pad_ = pad(n) * 0.25
    mus = (syn / np.max(np.abs(syn)) * 0.8 + bass / np.max(np.abs(bass)) * 0.6 + pad_
           + drums / np.max(np.abs(drums)) * 0.75 * drum_env)
    fade_in = np.clip(t / 0.5, 0, 1)
    return mus / np.max(np.abs(mus)) * fade_in


def whoosh(rng):
    n = int(0.55 * SR)
    noise = rng.standard_normal(n)
    sos = butter(2, [600, 5000], 'bandpass', fs=SR, output='sos')
    w = sosfilt(sos, noise)
    env = np.sin(np.linspace(0, np.pi, n)) ** 2
    return w * env / np.max(np.abs(w))


def main():
    src, dst, total, beats = sys.argv[1], sys.argv[2], float(sys.argv[3]), [float(x) for x in sys.argv[4].split(',')]
    voice = process_voice(src)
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
    chapters = [float(x) for x in sys.argv[5].split(',')] if len(sys.argv) > 5 else []
    bed = track(n, total, chapters) * (db(-9) * (1 - speaking) + db(-17) * speaking)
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
