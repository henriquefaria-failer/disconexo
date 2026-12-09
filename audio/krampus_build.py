"""Pipeline do Krampus (7 partes, só PT).

  python audio/krampus_build.py split <pasta_tomadas>   corta narr/clara/davi/otto/ilse/hans .mp3 em falas
  python audio/krampus_build.py timing <parte...>       tempos de falas e cenas -> src/krampus/timing/p<N>.json
  python audio/krampus_build.py mix <parte>             trilha + vozes -> public/krampus/p<N>_mix.wav (com loudnorm)

As tomadas vêm do ElevenLabs com uma fala por trecho, separadas por [long pause].
Os pontos de corte de cada fala vêm de series/krampus_cuts.json (tempos de palavra do ElevenLabs);
sem eles, corta pelas pausas mais longas.
"""
import json
import os
import subprocess
import sys

import numpy as np
from scipy.io import wavfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import synth as S  # noqa: E402
from build_ep import load_mp3, segments  # noqa: E402

SR = S.SR
FPS = 30
DATA = json.load(open('series/krampus.json'))
CUTS = json.load(open('series/krampus_cuts.json')) if os.path.exists('series/krampus_cuts.json') else {}
LEAD, GAP, GAP_SPK, TAIL, END_CARD = 0.45, 0.35, 0.5, 0.6, 2.8
HOOK_AT = 0.12  # a primeira fala entra no primeiro quadro
# Davi é dublado por uma voz adulta: sobe o tom para soar como criança
PITCH = DATA.get('pitch', {})


def voice_path(part, i):
    return f'public/krampus/voice/p{part}_{i}.wav'


def clean(t):
    return t.replace('*', '')


def order_of(who):
    return [(p, i) for p, e in DATA['parts'].items() for i, l in enumerate(e['lines']) if l[0] == who]


# ------------------------------------------------------------------ split
def bark(rng, length):
    """Latidos de cachorro: rajadas curtas com tom caindo e ruído, a cada ~0,45 s."""
    n = int(length * SR)
    out = np.zeros(n)
    t0 = 0.0
    while t0 < length - 0.3:
        L = int(0.16 * SR)
        tt = S.t_of(L)
        f0 = 620 - tt * 1400 + rng.uniform(-40, 40)
        ph = 2 * np.pi * np.cumsum(f0) / SR
        tone = np.sign(np.sin(ph)) * 0.4 + np.sin(2 * ph) * 0.3
        burst = (tone + S.bp(rng.standard_normal(L), 400, 3000) * 0.8) * np.sin(np.pi * tt / 0.16) ** 0.5
        i = int(t0 * SR)
        out[i:i + L] += S.lp(burst, 3500)[: n - i] * 0.6
        t0 += 0.35 + rng.uniform(0, 0.25)
    return out


def split(rawdir):
    os.makedirs('public/krampus/voice', exist_ok=True)
    for who in DATA['voices']:
        src = f'{rawdir}/{who}.mp3'
        if not os.path.exists(src):
            print('faltando', src)
            continue
        order = order_of(who)
        x = load_mp3(src)
        if who in CUTS:
            segs = [(max(0, int((a - 0.05) * SR)), min(len(x), int((b + 0.18) * SR))) for a, b in CUTS[who]]
        else:
            segs = segments(x, [clean(DATA['parts'][p]['lines'][i][1]) for p, i in order])
        assert len(segs) == len(order), (who, len(segs), len(order))
        for (p, i), (a, b) in zip(order, segs):
            y = x[a:b].copy()
            if who in PITCH:
                y = pitch(y, PITCH[who])
            fi, fo = int(0.015 * SR), int(0.08 * SR)
            y[:fi] *= np.linspace(0, 1, fi)
            y[-fo:] *= np.linspace(1, 0, fo)
            rms = np.sqrt(np.mean(y[np.abs(y) > 0.01] ** 2))
            y = np.clip(y * 0.12 / max(rms, 1e-4), -0.95, 0.95)
            wavfile.write(voice_path(p, i), SR, (y * 32767).astype(np.int16))
            print(who, f'p{p}#{i}', f'{len(y) / SR:.2f}s', clean(DATA['parts'][p]['lines'][i][1])[:50])


def pitch(y, ratio):
    raw = (np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()
    out = subprocess.run(
        ['ffmpeg', '-nostdin', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-',
         '-af', f'rubberband=pitch={ratio}:formant=shifted', '-f', 's16le', '-'],
        input=raw, capture_output=True, check=True).stdout
    return np.frombuffer(out, np.int16).astype(np.float32) / 32768


# ------------------------------------------------------------------ timing
def line_dur(part, i):
    p = voice_path(part, i)
    if os.path.exists(p):
        sr, v = wavfile.read(p)
        return len(v) / sr, True
    return 0.35 + len(clean(DATA['parts'][part]['lines'][i][1])) / 14.0, False


def timing(part):
    e = DATA['parts'][part]
    t = 0.0
    scenes, lines, real, prev = [], {}, True, None
    for k_sc, sc in enumerate(e['scenes']):
        start = t
        t = start + (HOOK_AT if k_sc == 0 else LEAD)
        for k, i in enumerate(sc['lines']):
            who = e['lines'][i][0]
            if k:
                t += GAP_SPK if who != prev else GAP
            d, ok = line_dur(part, i)
            real &= ok
            lines[i] = {'start': round(t, 3), 'dur': round(d, 3)}
            t += d
            prev = who
        t = max(start + sc.get('min', 2.8), t + TAIL)
        scenes.append({'start': round(start, 3), 'end': round(t, 3)})
    end = t
    f = lambda s: int(round(s * FPS))  # noqa: E731
    out = {
        'real_voice': real,
        'scenes': [{'from': f(s['start']), 'dur': f(s['end']) - f(s['start']), 'start': s['start'], 'end': s['end']} for s in scenes],
        'lines': {str(i): {**v, 'from': f(v['start']), 'to': f(v['start'] + v['dur'] + 0.35)} for i, v in sorted(lines.items())},
        'end': round(end, 3),
        'endFrom': f(end),
        'total': f(end + END_CARD),
    }
    os.makedirs('src/krampus/timing', exist_ok=True)
    json.dump(out, open(f'src/krampus/timing/p{part}.json', 'w'), indent=1)
    print(f'parte {part}: {end + END_CARD:.1f}s', '(vozes reais)' if real else '(duração estimada)')


# ------------------------------------------------------------------ sons novos
def rain(n, rng, gain=0.5):
    hiss = S.bp(rng.standard_normal(n), 900, 9000) * 0.35
    drops = np.zeros(n)
    for _ in range(int(n / SR * 120)):
        i = rng.integers(0, n - 400)
        L = 300
        drops[i:i + L] += S.bp(rng.standard_normal(L), 2000, 8000) * np.exp(-np.arange(L) / 60) * rng.random()
    mono = hiss + drops * 0.6
    return np.stack([mono, np.roll(mono, 1311)], axis=1) * gain


def thunder(rng, length=4.0):
    tt = S.t_of(int(SR * length))
    crack = S.bp(rng.standard_normal(len(tt)), 300, 5000) * np.exp(-tt * 9) * 0.8
    roll = S.lp(rng.standard_normal(len(tt)), 160) * np.exp(-tt * 0.9) * (1 + 0.6 * np.sin(2 * np.pi * 1.3 * tt))
    return S.reverb(crack + roll * 2.2, 0.3)[: len(tt)] * 0.8


def growl(rng, length=2.2):
    tt = S.t_of(int(SR * length))
    f0 = 85 + 12 * np.sin(2 * np.pi * 3.3 * tt)
    buzz = np.sign(np.sin(2 * np.pi * np.cumsum(f0) / SR)) * 0.5
    body = S.bp(buzz + rng.standard_normal(len(tt)) * 0.4, 120, 1400)
    a = np.clip(tt / 0.3, 0, 1) * np.clip((length - tt) / 0.4, 0, 1) * (0.7 + 0.3 * np.sin(2 * np.pi * 7 * tt))
    return body * a * 0.9


def steps(rng, n=6, every=0.55, wet=True):
    out = np.zeros(int(SR * (every * n + 0.5)))
    for k in range(n):
        L = int(0.22 * SR)
        tt = S.t_of(L)
        thump = np.sin(2 * np.pi * (75 + rng.random() * 10) * tt) * np.exp(-tt * 30)
        creak = S.bp(rng.standard_normal(L), 400, 1400) * np.exp(-tt * 18) * 0.25
        splash = S.bp(rng.standard_normal(L), 2500, 9000) * np.exp(-tt * 25) * (0.25 if wet else 0)
        i = int(k * every * SR)
        out[i:i + L] += (thump + creak + splash) * (0.8 + 0.2 * rng.random())
    return S.reverb(out, 0.25)[: len(out)] * 0.9


def bells(rng, length=3.0, rate=2.2, gain=1.0):
    """Sinos de Krampus (chocalhos de vaca): batidas metálicas irregulares, parciais inarmônicas."""
    n = int(length * SR)
    out = np.zeros(n)
    t0 = 0.0
    while t0 < length - 0.2:
        L = int(0.9 * SR)
        tt = S.t_of(L)
        f0 = rng.choice([420, 510, 640, 780]) * (1 + rng.uniform(-0.02, 0.02))
        ring = sum(np.sin(2 * np.pi * f0 * m * tt + rng.random() * 6) * a for m, a in ((1, 1), (2.32, 0.6), (3.7, 0.35), (5.1, 0.2)))
        clank = S.bp(rng.standard_normal(L), 1500, 7000) * np.exp(-tt * 60) * 0.6
        sig = (ring * np.exp(-tt * (5 + rng.random() * 4)) * 0.35 + clank) * (0.5 + 0.5 * rng.random())
        i = int(t0 * SR)
        j = min(n, i + L)
        out[i:j] += sig[: j - i]
        t0 += (1 / rate) * (0.4 + rng.random() * 0.9)
    return S.reverb(out, 0.3)[:n] * 0.7 * gain


def chains(rng, length=2.5):
    """Correntes arrastando: muitos cliques metálicos curtos em rajadas."""
    n = int(length * SR)
    out = np.zeros(n)
    for _ in range(int(length * 40)):
        i = rng.integers(0, max(1, n - 2000))
        L = 1500
        tt = S.t_of(L)
        out[i:i + L] += S.bp(rng.standard_normal(L), 2500, 9000) * np.exp(-tt * 120) * rng.random()
    drag = S.bp(rng.standard_normal(n), 200, 900) * 0.15
    env = np.clip(S.t_of(n) / 0.3, 0, 1) * np.clip((length - S.t_of(n)) / 0.5, 0, 1)
    return (out * 0.8 + drag) * env


def fire(n, rng):
    """Tochas: chiado grave e estalos."""
    roar = S.lp(rng.standard_normal(n), 500) * 0.5
    cr = np.zeros(n)
    for _ in range(int(n / SR * 25)):
        i = rng.integers(0, n - 600)
        cr[i:i + 600] += S.bp(rng.standard_normal(600), 2000, 9000) * np.exp(-np.arange(600) / 80) * rng.random()
    mono = roar + cr * 0.7
    return np.stack([mono, np.roll(mono, 777)], axis=1) * 0.5


def crowd(n, rng):
    """Multidão murmurando baixo."""
    m = sum(S.bp(rng.standard_normal(n), 200 + k * 60, 900 + k * 80) * (0.6 + 0.4 * np.sin(2 * np.pi * (0.3 + k * 0.17) * S.t_of(n) + k)) for k in range(6))
    m = m / np.abs(m).max() * 0.3
    return np.stack([m, np.roll(m, 999)], axis=1)


def pen(rng, length=1.6):
    """Caneta riscando papel."""
    n = int(length * SR)
    tt = S.t_of(n)
    strokes = (np.sin(2 * np.pi * 3.1 * tt) > -0.2).astype(float)
    return S.bp(rng.standard_normal(n), 2500, 8000) * strokes * 0.35


# ------------------------------------------------------------------ mix
def mix(part):
    e = DATA['parts'][part]
    tm = json.load(open(f'src/krampus/timing/p{part}.json'))
    dur = tm['total'] / FPS + 0.2
    n = int(dur * SR)
    rng = np.random.default_rng(100 + int(part))
    T = S.t_of(n)

    def win(a, b, fade=0.25):
        return np.clip((T - a) / fade + 0.5, 0, 1) * np.clip((b - T) / fade + 0.5, 0, 1)

    r = rain(n, rng)
    river = S.river(n, rng, 0.35)
    kinds = {
        'storm': r * 1.1 + river * 0.8,
        'storm_in': np.stack([S.lp(r[:, 0], 2500), S.lp(r[:, 1], 2500)], axis=1) * 0.9,
        'rain_in': np.stack([S.lp(r[:, 0], 3000), S.lp(r[:, 1], 3000)], axis=1) * 0.35,
        'river': river + S.frogs(n, rng, 3.0) * 0.4,
        'dawn': S.birds(n, rng, 2.5) * 0.5 + S.river(n, rng, 0.12),
        'night': S.crickets(n, rng) * 0.5 + S.river(n, rng, 0.15) + S.frogs(n, rng, 4.0) * 0.25,
        'night_in': np.stack([S.lp(c, 1800) for c in (S.crickets(n, rng) * 0.4).T], axis=1) + S.room_tone(n, rng) * 0.3,
        'wind': S.wind(n, rng) * 0.6 + S.crickets(n, rng) * 0.15,
        'wind_in': np.stack([S.lp(c, 900) for c in S.wind(n, rng).T], axis=1) * 0.5 + S.room_tone(n, rng) * 0.3,
        'room': S.room_tone(n, rng) * 0.5,
        'torches': fire(n, rng) + crowd(n, rng) * 0.8 + S.wind(n, rng) * 0.25,
        'forest': S.crickets(n, rng) * 0.3 + S.wind(n, rng) * 0.4,
        'day': np.stack([S.lp(c, 2500) for c in (S.birds(n, rng) * 0.6 + S.river(n, rng, 0.1)).T], axis=1) * 0.6,
    }
    bed = np.zeros((n, 2))
    drone_env = np.zeros(n)
    for sc, st in zip(e['scenes'], tm['scenes']):
        w = win(st['start'], st['end'])
        bed += kinds.get(sc['amb'], 0) * w[:, None]
        drone_env += w * sc.get('drone', 0)
    drone_env *= (T < tm['end'])
    bed += np.stack([S.hp(S.drone(n, rng), 45) * drone_env] * 2, axis=1) * 0.25
    bed *= (T < tm['end'])[:, None]

    def place(sig, at, gain=1.0, pan=0.0):
        i = int(at * SR)
        if i >= n:
            return
        j = min(n, i + len(sig))
        bed[i:j] += S.pan2(sig[: j - i] * gain, pan)

    for sc, st in zip(e['scenes'], tm['scenes']):
        span = st['end'] - st['start']
        for kind, when in sc['ev']:
            at = st['start'] + (span - 0.5 if when == 'end' else span / 2 if when == 'mid' else when)
            if kind == 'thunder':
                place(thunder(rng), at, 0.9)
            elif kind == 'door':
                place(S.door(rng), at, 0.8, -0.1)
            elif kind == 'run':
                place(steps(rng, 6, 0.16, wet=False), at, 0.7, -0.3)
            elif kind == 'growl':
                place(growl(rng, min(2.6, span - 0.6)), at, 0.8, 0.2)
            elif kind == 'hit':
                place(S.boom(rng, 3.0), at, 1.0)
            elif kind == 'shutter':
                L = int(0.5 * SR)
                tt = S.t_of(L)
                click = S.bp(rng.standard_normal(L), 1500, 8000) * (np.exp(-tt * 80) + 0.6 * np.exp(-np.maximum(tt - 0.07, 0) * 90) * (tt > 0.07))
                place(click * 0.5, at, 0.8)
            elif kind == 'steps':
                place(steps(rng, 7, max(0.4, (span - 1.2) / 7)), at, 0.9, 0.1)
            elif kind == 'knock':
                place(S.knock(rng, 3), at, 0.9, 0.0)
            elif kind == 'bark':
                place(bark(rng, min(4.0, span - 0.8)), at, 0.8, 0.3)
            elif kind == 'splash':
                L = int(1.2 * SR)
                tt = S.t_of(L)
                place(S.bp(rng.standard_normal(L), 250, 5000) * np.exp(-tt * 4) * 0.6, at, 0.8)
            elif kind == 'bells':
                place(bells(rng, min(5.0, span), 2.5), at, 0.8, 0.2)
            elif kind == 'bells_far':
                place(S.lp(bells(rng, min(6.0, span), 1.6), 1800), at, 0.5, -0.3)
            elif kind == 'chains':
                place(chains(rng, min(3.0, span - 0.3)), at, 0.8, 0.1)
            elif kind == 'pen':
                place(pen(rng), at, 0.9)
            elif kind == 'heart':
                place(S.heartbeat(max(1.0, st['end'] - at + 0.6), 84), at, 0.9)
    # corte para a cartela: batida seca e sinos no escuro
    place(S.boom(rng, 3.0), tm['end'], 1.0)
    place(bells(rng, 1.8, 3.0), tm['end'] + 0.2, 0.6)
    bed = bed / max(np.abs(bed).max(), 1e-6) * 0.89

    voice = np.zeros(n)
    for i, lt in tm['lines'].items():
        p = voice_path(part, i)
        if not os.path.exists(p):
            continue
        sr, v = wavfile.read(p)
        v = v.astype(np.float64) / 32768
        a = int(lt['start'] * SR)
        b = min(n, a + len(v))
        voice[a:b] += v[: b - a]
    # voz seca, sem reverb: o reverb embolava a voz e deixava abafado
    voice = voice * 1.6
    # envelope de fala pelos intervalos das falas (rampa de 0,2 s), para abaixar a trilha por baixo da voz
    talk = np.zeros(n)
    for i, lt in tm['lines'].items():
        talk = np.maximum(talk, win(lt['start'] - 0.1, lt['start'] + lt['dur'] + 0.1, 0.2))
    # trilha bem abaixo da voz e abrindo só nos silêncios
    m = bed * 0.5 * (1 - 0.92 * talk)[:, None] + np.stack([voice, voice], axis=1)
    m = m / np.abs(m).max() * 0.89
    os.makedirs('public/krampus', exist_ok=True)
    tmp = f'/tmp/krampus_p{part}_raw.wav'
    wavfile.write(tmp, SR, (m * 32767).astype(np.int16))
    out = f'public/krampus/p{part}_mix.wav'
    # loudnorm em duas passadas, modo linear: só ganho, sem compressão dinâmica (o modo dinâmico "bombeava" a voz)
    meas = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', tmp, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=20:print_format=json', '-f', 'null', '-'],
                          capture_output=True, text=True, stdin=subprocess.DEVNULL).stderr
    js = json.loads(meas[meas.rindex('{'):meas.rindex('}') + 1])
    af = ('loudnorm=I=-16:TP=-1.5:LRA=20:linear=true:measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}'
          ':measured_thresh={input_thresh}:offset={target_offset}').format(**js)
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-loglevel', 'error', '-i', tmp, '-af', af, '-ar', '48000', out],
                   check=True, stdin=subprocess.DEVNULL)
    print('ok', out)


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'split':
        split(sys.argv[2])
    elif cmd == 'timing':
        for p in sys.argv[2:]:
            timing(p)
    elif cmd == 'mix':
        for p in sys.argv[2:]:
            mix(p)
