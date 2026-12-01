"""Pipeline das partes 2 a 5 de O Assobio.

  python audio/build_ep.py split <pasta_tomadas>   corta as 8 tomadas (narr/lucia/dico/velha x pt/en) em falas
  python audio/build_ep.py timing <ep>             calcula tempos de falas e cenas -> src/assobio/timing/ep<ep>.json
  python audio/build_ep.py mix <ep> <lang> <out>   trilha + vozes (antes do loudnorm)

Sem as falas gravadas, o timing usa uma duração estimada pelo tamanho do texto.
"""
import json
import os
import subprocess
import sys

import numpy as np
from scipy.io import wavfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import synth as S  # noqa: E402

SR = S.SR
FPS = 30
DATA = json.load(open('series/assobio_ep2-5.json'))
LANGS = ('pt', 'en')
HOOK_LEAD, LEAD, GAP, GAP_SPK, TAIL, END_CARD = 0.0, 0.45, 0.35, 0.5, 0.6, 2.4


def voice_path(ep, lang, i):
    return f'public/voice/ep{ep}_{lang}_{i}.wav'


def text_of(line, lang):
    return line[1 if lang == 'pt' else 2].replace('*', '')


# ------------------------------------------------------------------ split
def load_mp3(path):
    raw = subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'],
                         check=True, capture_output=True, stdin=subprocess.DEVNULL).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def segments(x, texts):
    """Separa as falas de uma tomada: escolhe, entre as pausas candidatas, o conjunto
    cujos trechos têm durações mais proporcionais ao tamanho de cada texto."""
    n = len(texts)
    hop = int(0.01 * SR)
    env = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2)) for i in range(0, len(x) - hop, hop)])
    on = env > 0.002
    idx = np.where(on)[0]
    first, last = int(idx[0]), int(idx[-1]) + 1
    gaps = []  # (início, fim) em hops
    i = first
    while i < last:
        if not on[i]:
            j = i
            while j < last and not on[j]:
                j += 1
            if j - i >= 20:
                gaps.append((i, j))
            i = j
        else:
            i += 1
    if n == 1 or not gaps:
        return [(max(0, first * hop - int(0.06 * SR)), min(len(x), last * hop + int(0.15 * SR)))]
    chars = np.array([len(t) for t in texts], float)
    speech = (last - first) - sum(sorted([b - a for a, b in gaps], reverse=True)[: n - 1])
    rate = speech / chars.sum()  # hops por caractere
    G = len(gaps)
    starts = [first] + [g[1] for g in gaps]   # início possível de cada fala
    ends = [g[0] for g in gaps] + [last]      # fim possível de cada fala
    glen = [g[1] - g[0] for g in gaps]
    INF = 1e18
    # dp[k][j]: melhor custo com k falas, a k-ésima terminando em ends[j]
    dp = np.full((n + 1, G + 1), INF)
    back = np.zeros((n + 1, G + 1), int)
    for j in range(G + 1):
        d = ends[j] - starts[0]
        if d > 0:
            dp[1][j] = np.log(d / (chars[0] * rate)) ** 2 - (0.002 * glen[j] if j < G else 0)
    for k in range(2, n + 1):
        for j in range(k - 1, G + 1):
            best, arg = INF, -1
            for m in range(k - 2, j):
                if dp[k - 1][m] >= INF:
                    continue
                d = ends[j] - starts[m + 1]
                if d <= 0:
                    continue
                c = dp[k - 1][m] + np.log(d / (chars[k - 1] * rate)) ** 2 - (0.002 * glen[j] if j < G else 0)
                if c < best:
                    best, arg = c, m
            dp[k][j], back[k][j] = best, arg
    j = G
    cuts = []
    for k in range(n, 0, -1):
        m = back[k][j] if k > 1 else -1
        cuts.append((starts[m + 1], ends[j]))
        j = m
    cuts.reverse()
    return [(max(0, a * hop - int(0.06 * SR)), min(len(x), b * hop + int(0.15 * SR))) for a, b in cuts]


def split(rawdir):
    os.makedirs('public/voice', exist_ok=True)
    for lang in LANGS:
        for who in DATA['voices']:
            order = [(ep, i) for ep, e in DATA['episodes'].items() for i, l in enumerate(e['lines']) if l[0] == who]
            src = f'{rawdir}/{who}_{lang}.mp3'
            if not os.path.exists(src):
                print('faltando', src)
                continue
            x = load_mp3(src)
            segs = segments(x, [text_of(DATA['episodes'][ep]['lines'][i], lang) for ep, i in order])
            for (ep, i), (a, b) in zip(order, segs):
                y = x[a:b].copy()
                fi, fo = int(0.02 * SR), int(0.08 * SR)
                y[:fi] *= np.linspace(0, 1, fi)
                y[-fo:] *= np.linspace(1, 0, fo)
                rms = np.sqrt(np.mean(y[np.abs(y) > 0.01] ** 2))
                y = np.clip(y * 0.12 / max(rms, 1e-4), -0.95, 0.95)
                wavfile.write(voice_path(ep, lang, i), SR, (y * 32767).astype(np.int16))
                print(lang, who, f'ep{ep}#{i}', f'{(b - a) / SR:.2f}s', text_of(DATA['episodes'][ep]['lines'][i], lang)[:40])


# ------------------------------------------------------------------ timing
def line_dur(ep, lang, i):
    p = voice_path(ep, lang, i)
    if os.path.exists(p):
        sr, v = wavfile.read(p)
        return len(v) / sr, True
    t = text_of(DATA['episodes'][ep]['lines'][i], lang)
    return 0.35 + len(t) / 14.0, False


def timing(ep):
    e = DATA['episodes'][ep]
    out = {}
    for lang in LANGS:
        t = 0.0
        scenes, lines, real = [], {}, True
        prev_who = None
        for sc in e['scenes']:
            start = t
            if not sc['lines']:
                t = start + sc['min']
            else:
                t = start + LEAD
                for k, i in enumerate(sc['lines']):
                    who = e['lines'][i][0]
                    if k:
                        t += GAP_SPK if who != prev_who else GAP
                    d, ok = line_dur(ep, lang, i)
                    real &= ok
                    lines[i] = {'start': round(t, 3), 'dur': round(d, 3)}
                    t += d
                    prev_who = who
                t = max(start + max(sc['min'], 2.8), t + TAIL)
            scenes.append({'start': round(start, 3), 'end': round(t, 3)})
        end = t
        f = lambda s: int(round(s * FPS))  # noqa: E731
        out[lang] = {
            'real_voice': real,
            'scenes': [{'from': f(s['start']), 'dur': f(s['end']) - f(s['start']), 'start': s['start'], 'end': s['end']} for s in scenes],
            'lines': {str(i): {**v, 'from': f(v['start']), 'to': f(v['start'] + v['dur'] + 0.35)} for i, v in sorted(lines.items())},
            'end': round(end, 3),
            'endFrom': f(end),
            'total': f(end + END_CARD),
        }
        print(f'ep{ep} {lang}: {end + END_CARD:.1f}s', '(vozes reais)' if real else '(duração estimada)')
    json.dump(out, open(f'src/assobio/timing/ep{ep}.json', 'w'), indent=1)


# ------------------------------------------------------------------ mix
def mix(ep, lang, outpath):
    e = DATA['episodes'][ep]
    tm = json.load(open(f'src/assobio/timing/ep{ep}.json'))[lang]
    dur = tm['total'] / FPS + 0.2
    n = int(dur * SR)
    rng = np.random.default_rng(int(ep) * 10 + (lang == 'en'))
    T = S.t_of(n)

    def win(a, b, fade=0.3):
        return np.clip((T - a) / fade + 0.5, 0, 1) * np.clip((b - T) / fade + 0.5, 0, 1)

    # ambiências: cada tipo é gerado uma vez e aberto só nas cenas que o usam
    night = S.crickets(n, rng) + S.frogs(n, rng) + S.river(n, rng)
    day = S.birds(n, rng) + S.river(n, rng, 0.15)
    kinds = {
        'night': night * 0.9,
        'night_in': np.stack([S.lp(night[:, 0], 1200), S.lp(night[:, 1], 1200)], axis=1) * 0.45,
        'day': day * 0.8,
        'day_in': np.stack([S.lp(day[:, 0], 1500), S.lp(day[:, 1], 1500)], axis=1) * 0.5,
        'river': S.river(n, rng, 0.3) + S.frogs(n, rng, 4.0) * 0.4,
        'river_day': S.river(n, rng, 0.35) + S.birds(n, rng, 3.0) * 0.6,
        'wind': S.wind(n, rng),
        'hospital': S.room_tone(n, rng) + S.monitor_beeps(n),
        'city': S.city(n, rng),
    }
    bed = np.zeros((n, 2))
    drone_env = np.zeros(n)
    for sc, st in zip(e['scenes'], tm['scenes']):
        w = win(st['start'], st['end'])
        if sc['amb'] in kinds:
            bed += kinds[sc['amb']] * w[:, None]
        drone_env += w * sc['drone']
    drone_env *= (T < tm['end'])
    bed += np.stack([S.drone(n, rng) * drone_env] * 2, axis=1) * 0.35
    bed *= (T < tm['end'])[:, None]

    def place(sig, at, gain=1.0, pan=0.0):
        i = int(at * SR)
        if i >= n:
            return
        j = min(n, i + len(sig))
        bed[i:j] += S.pan2(sig[: j - i] * gain, pan)

    for sc, st in zip(e['scenes'], tm['scenes']):
        for kind, when in sc['ev']:
            at = st['start'] + (st['end'] - st['start'] - 0.5 if when == 'end' else (st['end'] - st['start']) / 2 if when == 'mid' else when)
            if kind == 'knock':
                place(S.knock(rng), at, 0.9, 0.1)
            elif kind == 'door':
                place(S.door(rng), at, 0.9)
            elif kind == 'page':
                place(S.page(rng), at, 1.0, 0.2)
            elif kind == 'boom':
                place(S.boom(rng), at, 0.7)
            elif kind == 'wings':
                place(S.wings(rng, 5), at, 0.6, 0.4)
            elif kind == 'heart':
                place(S.heartbeat(st['end'] - at), at, 1.0)
            elif kind == 'whistle_close':
                place(S.reverb(S.whistle(1.8, 2500, seed=31), 0.25), at, 1.1, 0.0)
    # corte para a cartela
    place(S.boom(rng), tm['end'], 0.9)
    if ep != '5':
        place(S.reverb(S.whistle(0.8, 2550, seed=40 + int(ep)), 0.15), tm['end'] + 0.8, 0.7)
    bed = bed / max(np.abs(bed).max(), 1e-6) * 0.89

    voice = np.zeros(n)
    for i, lt in tm['lines'].items():
        p = voice_path(ep, lang, i)
        if not os.path.exists(p):
            continue
        sr, v = wavfile.read(p)
        v = v.astype(np.float64) / 32768
        line = e['lines'][int(i)]
        over = DATA['speaker_override'].get(ep, {}).get(i)
        if ep == '5' and over == 'vo':
            v = S.phone(v)
        elif over == 'vo':
            v = S.reverb(v, 0.25)[: len(v) + SR // 2]
        a = int(lt['start'] * SR)
        b = min(n, a + len(v))
        voice[a:b] += v[: b - a]
    voice = S.reverb(voice, 0.06)[:n] * 1.6
    talk = S.lp((np.abs(voice) > 0.01).astype(float), 3).clip(0, 1)
    k = int(0.25 * SR)
    talk = np.convolve(talk, np.ones(k) / k, mode='same').clip(0, 1)
    m = bed * (1 - 0.6 * talk)[:, None] + np.stack([voice, voice], axis=1)
    m = m / np.abs(m).max() * 0.89
    wavfile.write(outpath, SR, (m * 32767).astype(np.int16))
    print('ok', outpath)


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'split':
        if len(sys.argv) > 3:
            LANGS = tuple(sys.argv[3].split(','))
        split(sys.argv[2])
    elif cmd == 'timing':
        for ep in sys.argv[2:]:
            timing(ep)
    elif cmd == 'mix':
        mix(sys.argv[2], sys.argv[3], sys.argv[4])
