"""Projeto Aurora: corta as 4 faixas de voz (uma por personagem, falas separadas por pausas longas),
monta a trilha de cada parte (voz + cama musical + ambiente) e grava a temporização.

Uso: python3 audio/aurora_build.py            -> com as vozes em audio/aurora_in/{caio,marina,vera,lu}.mp3
     python3 audio/aurora_build.py --estimate -> só temporização estimada (sem áudio), para pré-visualizar
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np

SR = 44100
FPS = 30
ROOT = Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / 'series/aurora.json').read_text())
OUT_T = ROOT / 'src/cafe/timing'
OUT_A = ROOT / 'public/aurora'
IN = ROOT / 'audio/aurora_in'
LEAD, GAP, TAIL, END = 0.45, 0.35, 0.7, 3.2


def decode(path):
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         stdin=subprocess.DEVNULL, capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def split(x, n):
    """Corta x em n trechos nas n-1 maiores pausas."""
    hop = int(SR * 0.02)
    rms = np.sqrt(np.convolve(x ** 2, np.ones(hop) / hop, mode='same'))[::hop]
    thr = max(rms.max() * 10 ** (-38 / 20), 1e-4)
    quiet = rms < thr
    runs, start = [], None
    for i, q in enumerate(quiet):
        if q and start is None:
            start = i
        if not q and start is not None:
            runs.append((start, i)); start = None
    voiced = np.where(~quiet)[0]
    first, last = voiced[0], voiced[-1]
    runs = [r for r in runs if r[0] > first and r[1] < last]
    runs = sorted(sorted(runs, key=lambda r: r[1] - r[0], reverse=True)[: n - 1])
    if len(runs) != n - 1:
        raise SystemExit(f'esperava {n-1} pausas, achei {len(runs)}')
    cuts = [first] + [v for r in runs for v in r] + [last + 1]
    segs = []
    for a, b in zip(cuts[0::2], cuts[1::2]):
        s, e = max(0, a * hop - int(0.04 * SR)), min(len(x), b * hop + int(0.08 * SR))
        seg = x[s:e].copy()
        f = int(0.01 * SR)
        seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
        segs.append(seg)
    return segs


def pad_bed(n, seed=0):
    """Cama musical suave: acordes de piano elétrico (Am-F-C-G) com baixo, bem discreta."""
    t = np.arange(n) / SR
    chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
    bar = 2.4
    y = np.zeros(n)
    for k in range(int(n / SR / bar) + 1):
        s = int(k * bar * SR)
        if s >= n: break
        e = min(n, s + int(bar * SR * 1.1))
        tt = t[s:e] - t[s]
        env = np.exp(-tt * 1.3) * (1 - np.exp(-tt * 40))
        for m in chords[k % 4] + [chords[k % 4][0] - 12]:
            fr = 440 * 2 ** ((m - 69) / 12)
            y[s:e] += env * (np.sin(2 * np.pi * fr * tt) + 0.3 * np.sin(4 * np.pi * fr * tt)) * 0.18
    rng = np.random.default_rng(seed)
    room = np.convolve(rng.standard_normal(n), np.ones(60) / 60, mode='same') * 0.01
    return y + room


def build(estimate=False):
    counts = {}
    for p in DATA['parts'].values():
        for l in p['lines']:
            counts[l[0]] = counts.get(l[0], 0) + 1
    segs = {}
    if not estimate:
        for who, n in counts.items():
            segs[who] = split(decode(IN / f'{who}.mp3'), n)
            print(who, n, 'trechos', [round(len(s) / SR, 1) for s in segs[who]])
    used = {k: 0 for k in counts}
    OUT_T.mkdir(parents=True, exist_ok=True); OUT_A.mkdir(parents=True, exist_ok=True)
    for part, p in DATA['parts'].items():
        cur, lines, voice = LEAD, [], []
        prev = None
        for l in p['lines']:
            who = l[0]
            if who != prev and prev is not None:
                cur += 0.15
            if estimate:
                d = len(l[1].split()) / 2.7 + 0.3
            else:
                seg = segs[who][used[who]]; used[who] += 1
                d = len(seg) / SR
                voice.append((cur, seg))
            lines.append({'from': round(cur * FPS), 'to': round((cur + d) * FPS) + 6, 'dur': round(d * FPS)})
            cur += d + GAP
            prev = who
        end = cur - GAP + TAIL
        total = end + END
        json.dump({'lines': lines, 'endFrom': round(end * FPS), 'total': round(total * FPS)}, open(OUT_T / f'p{part}.json', 'w'))
        print('parte', part, round(total, 1), 's')
        if estimate:
            continue
        n = int(total * SR)
        v = np.zeros(n)
        for s, seg in voice:
            i = int(s * SR); v[i:i + len(seg)] += seg
        env = np.convolve(np.abs(v), np.ones(int(0.15 * SR)) / int(0.15 * SR), mode='same')
        duck = 1 - 0.75 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
        bed = pad_bed(n, seed=int(part)) * duck
        bed[int(end * SR):] *= 2.2  # sobe na cartela final
        mix = v + bed
        tmp = OUT_A / f'p{part}_raw.wav'
        import wave
        with wave.open(str(tmp), 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((np.clip(mix / (np.abs(mix).max() + 1e-9) * 0.9, -1, 1) * 32767).astype(np.int16).tobytes())
        subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-i', str(tmp), '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', str(SR),
                        str(OUT_A / f'p{part}_mix.wav')], stdin=subprocess.DEVNULL, check=True)
        tmp.unlink()


if __name__ == '__main__':
    build(estimate='--estimate' in sys.argv)
