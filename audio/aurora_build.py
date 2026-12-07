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
LEAD, GAP, TAIL, END = 0.2, 0.05, 0.4, 3.2


def decode(path):
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         stdin=subprocess.DEVNULL, capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def split(x, texts):
    """Corta x em len(texts) trechos. Candidatos = pausas >= 0.25 s; escolhe, por programação dinâmica,
    as pausas cujas posições ficam mais perto das fronteiras esperadas (proporcionais ao nº de palavras),
    preferindo pausas mais longas."""
    n = len(texts)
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
    cands = [r for r in runs if r[0] > first and r[1] < last and (r[1] - r[0]) * 0.02 >= 0.25]
    words = np.array([len(t.split()) + 1.5 for t in texts], dtype=float)
    span = (last - first) * 0.02
    exp_b = first * 0.02 + span * np.cumsum(words)[:-1] / words.sum()
    M = len(cands)
    if M < n - 1:
        raise SystemExit(f'poucas pausas: {M} para {n-1} cortes')
    mid = np.array([(a + b) / 2 * 0.02 for a, b in cands])
    ln = np.array([(b - a) * 0.02 for a, b in cands])
    INF = 1e18
    cost = np.full((n - 1, M), INF); back = np.zeros((n - 1, M), dtype=int)
    def c(k, j):
        return (mid[j] - exp_b[k]) ** 2 / 30.0 - 12.0 * min(ln[j], 1.2)
    for j in range(M):
        cost[0, j] = c(0, j)
    for k in range(1, n - 1):
        best, bi = INF, -1
        for j in range(M):
            if j > 0 and cost[k - 1, j - 1] < best:
                best, bi = cost[k - 1, j - 1], j - 1
            if bi >= 0:
                cost[k, j] = best + c(k, j); back[k, j] = bi
    j = int(np.argmin(cost[n - 2])); sel = [j]
    for k in range(n - 2, 0, -1):
        j = back[k, j]; sel.append(j)
    runs = [cands[j] for j in reversed(sel)]
    cuts = [first] + [v for r in runs for v in r] + [last + 1]
    segs = []
    # bordas com folga dentro da pausa (até 0.3 s, sem passar do meio dela), para não comer o início
    # nem o fim das palavras: o limiar de silêncio marca consoantes suaves como pausa
    for k, (a, b) in enumerate(zip(cuts[0::2], cuts[1::2])):
        pre = 0.3 if k == 0 else min(0.3, (runs[k - 1][1] - runs[k - 1][0]) * 0.02 / 2)
        post = 0.35 if k == len(runs) else min(0.35, (runs[k][1] - runs[k][0]) * 0.02 / 2)
        s0, e0 = max(0, a * hop - int(pre * SR)), min(len(x), b * hop + int(post * SR))
        seg = x[s0:e0].copy()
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
        env = np.exp(-tt * 1.3) * (1 - np.exp(-tt * 25)) * np.clip((tt[-1] - tt) / 0.3, 0, 1)
        for m in chords[k % 4] + [chords[k % 4][0] - 12]:
            fr = 440 * 2 ** ((m - 69) / 12)
            y[s:e] += env * (np.sin(2 * np.pi * fr * tt) + 0.3 * np.sin(4 * np.pi * fr * tt)) * 0.18
    rng = np.random.default_rng(seed)
    room = np.convolve(rng.standard_normal(n), np.ones(60) / 60, mode='same') * 0.01
    return y + room


def build(estimate=False):
    counts, texts = {}, {}
    for p in DATA['parts'].values():
        for l in p['lines']:
            counts[l[0]] = counts.get(l[0], 0) + 1
            texts.setdefault(l[0], []).append(l[1])
    segs = {}
    if not estimate:
        for who, n in counts.items():
            segs[who] = split(decode(IN / f'{who}.mp3'), texts[who])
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
