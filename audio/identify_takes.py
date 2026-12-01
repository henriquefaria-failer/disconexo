"""Reconhece as 8 tomadas baixadas do ElevenLabs pela duração e copia com o nome certo.

Uso: python audio/identify_takes.py <pasta_com_os_mp3> <pasta_saida>
As durações são as das duas versões geradas para cada bloco no flow das partes 2 a 5.
"""
import os
import shutil
import subprocess
import sys

EXPECTED = {
    'narr_pt': (79.36, 77.36), 'narr_en': (77.92, 82.56),
    'lucia_pt': (11.28, 10.72), 'lucia_en': (11.68, 11.76),
    'dico_pt': (6.88, 6.96), 'dico_en': (7.68, 7.28),
    'velha_pt': (16.32, 16.16), 'velha_en': (17.44, 17.2),
}


def dur(p):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p],
                         capture_output=True, text=True, stdin=subprocess.DEVNULL).stdout
    return float(out.strip())


src, dst = sys.argv[1:3]
os.makedirs(dst, exist_ok=True)
files = [os.path.join(src, f) for f in sorted(os.listdir(src))]
pairs = []
for f in files:
    d = dur(f)
    for name, opts in EXPECTED.items():
        pairs.append((min(abs(d - o) for o in opts), name, f, d))
used_f, used_n = set(), set()
for err, name, f, d in sorted(pairs):
    if f in used_f or name in used_n:
        continue
    used_f.add(f)
    used_n.add(name)
    shutil.copy(f, f'{dst}/{name}.mp3')
    print(f'{name:9s} <- {os.path.basename(f)} ({d:.2f}s, diff {err:.2f})')
missing = set(EXPECTED) - used_n
if missing:
    print('FALTANDO:', ', '.join(sorted(missing)))
