"""Shorts do Mente Composta a partir dos episódios longos.

Uso: python3 audio/mente_shorts.py shorts_spec.json
Spec: [{id, video, voice, words, segs:[[a,b],...], hook, titulo}]
 - video: mp4 horizontal final do episódio (mesma linha do tempo da voz)
 - voice: narração seca (mp3/wav), words: json [{w,s,e}] (audio/mente_align.py)
Gera public/mente/shorts/<id>_land.mp4 (cenas, sem áudio), <id>_mix.wav (voz + trilha animada)
e src/mente/shorts/<id>.json (legendas em blocos, tempos do Short).
"""
import json, subprocess, sys, os
import numpy as np
from scipy.io import wavfile
sys.path.insert(0, os.path.dirname(__file__))
import mente_mix as M

SR = M.SR
FADE = 0.04
OUT = 'public/mente/shorts'


def chunks(words, maxc=22):
    out, cur = [], []
    for w in words:
        cur.append(w)
        txt = ' '.join(x['w'] for x in cur)
        if len(txt) >= maxc - 6 or w['w'][-1] in '.?!:,;':
            out.append(cur); cur = []
    if cur:
        out.append(cur)
    return [{'s': c[0]['s'], 'e': c[-1]['e'], 'words': [{'w': x['w'], 's': x['s']} for x in c]} for c in out]


def build(sp):
    sid = sp['id']
    voice = M.decode(sp['voice'])
    words = json.load(open(sp['words']))
    parts, caps, joins, t0 = [], [], [], 0.0
    for a, b in sp['segs']:
        seg = voice[int(a * SR):int(b * SR)].copy()
        f = int(FADE * SR)
        seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
        parts.append(seg)
        ws = [dict(w, s=round(w['s'] - a + t0, 2), e=round(w['e'] - a + t0, 2)) for w in words if w['s'] >= a - 0.05 and w['s'] < b - 0.1]
        caps += chunks(ws)
        if t0 > 0:
            joins.append(t0)
        t0 += b - a
    tail = 0.6
    v = np.concatenate(parts + [np.zeros(int(tail * SR))])
    total = len(v) / SR
    v = M.process_voice_arr(v) if hasattr(M, 'process_voice_arr') else v
    # mix
    win = int(0.25 * SR)
    lvl = np.sqrt(np.convolve(v ** 2, np.ones(win) / win, mode='same'))
    speaking = np.convolve((lvl > 0.01).astype(float), np.ones(int(0.4 * SR)) / int(0.4 * SR), mode='same')
    db = lambda x: 10 ** (x / 20)
    bed = M.track(len(v), total + 12, [], intro=0.0)[:len(v)] * (db(-9) * (1 - speaking) + db(-17) * speaking)
    t = np.arange(len(v)) / SR
    bed *= np.clip((total - t) / 0.6, 0, 1)
    rng = np.random.default_rng(11)
    sfx = np.zeros(len(v))
    for j in joins:
        w = M.whoosh(rng); i = int(max(0, j - 0.25) * SR); e = min(len(v), i + len(w)); sfx[i:e] += w[:e - i] * db(-30)
    mix = v + bed + sfx
    tmp = f'{OUT}/{sid}_tmp.wav'
    wavfile.write(tmp, SR, (mix / max(1.0, np.max(np.abs(mix)))).astype(np.float32))
    r = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
    js = json.loads(r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}') + 1])
    af = ('loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:'
          f"measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}")
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-i', tmp, '-af', af, '-ar', str(SR), '-ac', '2', f'{OUT}/{sid}_mix.wav'], check=True)
    os.remove(tmp)
    # cenas: concatena trechos do vídeo horizontal (sem áudio)
    fc = ''.join(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];" for i, (a, b) in enumerate(sp['segs']))
    fc += ''.join(f'[v{i}]' for i in range(len(sp['segs']))) + f"concat=n={len(sp['segs'])}:v=1:a=0[c];[c]tpad=stop_mode=clone:stop_duration={tail}[o]"
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-i', sp['video'], '-filter_complex', fc, '-map', '[o]', '-an', '-r', '30',
                    '-c:v', 'libx264', '-crf', '16', '-preset', 'fast', '-pix_fmt', 'yuv420p', f'{OUT}/{sid}_land.mp4'], check=True)
    json.dump({'id': sid, 'hook': sp['hook'], 'dur': round(total, 2), 'caps': caps, 'joins': joins},
              open(f'src/mente/shorts/{sid}.json', 'w'), ensure_ascii=False, indent=0)
    print(sid, round(total, 1), 's', len(caps), 'legendas')


if __name__ == '__main__':
    for sp in json.load(open(sys.argv[1])):
        build(sp)
