# Disco(nexo)

[English version](README.md)

Histórias de suspense do folclore brasileiro, contadas em Shorts seriados e animadas **100% em código**.
Cada série sai em partes curtas (YouTube Shorts, TikTok, Reels) e, quando termina, vira um vídeo longo.
Tudo em português e em inglês.

Canal: Disco(nexo) no YouTube.

## Série atual: *O Assobio / The Whistle*

Lúcia volta para uma vila ribeirinha só para vender a casa da avó. Uma noite, era o plano.
Ninguém avisou sobre o assobio. Inspirada na lenda da **Matinta Perera**, em 5 partes.

| Parte | Status |
|---|---|
| 1 | Piloto pronto (PT e EN, 52 s, narrado) |
| 2 a 5 | Cenas, roteiro e pipeline de som neste repositório |

## Como é feito

- **Imagem:** [Remotion](https://www.remotion.dev/) (React) desenhando SVG em 1080x1920 a 30 fps.
  Personagens são recortes em SVG (`src/lib/figures.tsx`), com câmera virtual (zoom, pan, tremor),
  camadas em paralaxe, névoa, granulação animada e vinheta (`src/lib/style.tsx`).
- **Legendas:** palavra por palavra, sincronizadas com o tempo real de cada fala (`src/lib/captions.tsx`, `src/ep1/timing.json`).
- **Som:** toda a trilha é sintetizada em Python com numpy/scipy (`audio/ep1_sound.py`):
  grilos, sapos, rio, o assobio (tom com vibrato e respiração), drone, impactos e batimento cardíaco,
  com reverb de mata e a trilha abaixando automaticamente sob a voz.
- **Voz:** narração com a voz do autor, clonada no ElevenLabs. Os áudios de voz não ficam no repositório.

## Estrutura

```
src/lib/style.tsx      paleta, câmera, granulação, vinheta, névoa
src/lib/figures.tsx    personagens e cenários em peças
src/lib/captions.tsx   legenda palavra por palavra e selo da série
src/ep1/               cenas, textos PT/EN, tempos das falas e montagem do episódio 1
audio/ep1_sound.py     trilha sintetizada + mixagem com a narração
audio/split_voice.py   corta as tomadas de voz em falas e gera timing.json
```

## Rodar localmente

```bash
npm install
npx remotion studio src/index.ts         # editar e assistir ao vivo
```

Para renderizar com som, coloque as tomadas de voz em uma pasta (`narr_pt.mp3`, `dico_pt.mp3`, `lucia_pt.mp3` e as versões `_en`) e rode:

```bash
python3 audio/split_voice.py <pasta_das_tomadas> public/voice src/ep1/timing.json
for l in pt en; do
  python3 audio/ep1_sound.py $l /tmp/mix_$l.wav
  ffmpeg -i /tmp/mix_$l.wav -af loudnorm=I=-16:TP=-1.5:LRA=14 -ar 48000 public/ep1_mix_$l.wav
done
npx remotion render src/index.ts Assobio-EP1-PT out/assobio_ep1_pt.mp4
npx remotion render src/index.ts Assobio-EP1-EN out/assobio_ep1_en.mp4
```

Requer Node 18+, Python 3 com numpy e scipy, e ffmpeg.
