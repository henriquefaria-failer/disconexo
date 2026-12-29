# Disco(nexo)

Suspense stories from Brazilian folklore, told as serialized Shorts and animated **entirely in code**. One data file per series drives the scenes, captions, sound and timing, in Portuguese and English.

[Versão em português](README.pt-BR.md)

![Three covers rendered by this repository](docs/covers.jpg)

*Covers rendered from this repository. Series: The Whistle, in 5 parts, inspired by the legend of Matinta Perera.*

## The pipeline

```
series/*.json            script, speakers, scenes, sound events (PT + EN)
      │
      ├─ ElevenLabs      one voice take per character and language
      │
      ├─ split           cuts each take into lines (dynamic programming)
      ├─ timing          measures the lines and sets every scene's length
      ├─ mix             synthesizes ambience and effects, ducks them under the voice
      │
      └─ Remotion        draws SVG scenes and word-by-word captions, renders 1080x1920 video
```

The audio steps are in [`audio/build_ep.py`](audio/build_ep.py). The composition is in [`src/assobio/Episode.tsx`](src/assobio/Episode.tsx).

## Engineering notes

- **Cutting one voice take into lines.** Each character is generated as one full take, so all the lines come back in a single file. `segments()` finds the pauses, then uses dynamic programming to pick the cuts whose durations best match the length of each line of text. The longest silences are not always the breaks between lines, so sorting pauses by length is not enough.
- **Audio drives the picture.** Scene lengths come from the measured voice lines, so a new take or another language retimes the episode without editing scenes. Before the voices exist, durations are estimated from the text.
- **Synthesized sound.** Crickets, frogs, river, wind, heartbeat and the whistle itself are generated with NumPy and SciPy in [`audio/synth.py`](audio/synth.py). Each mix uses a fixed random seed.
- **Two languages, one episode.** Scenes, captions and audio read the same data file; language is a parameter.

## Stack

TypeScript, React, [Remotion](https://www.remotion.dev/), Python, NumPy, SciPy, ffmpeg, ElevenLabs.

## Run it

Requires Node 18+, and for the audio steps Python 3 with `numpy` and `scipy`, plus ffmpeg.

```bash
npm install
npx remotion studio src/index.ts                               # browse the scenes
npx remotion still src/index.ts Capa-EP2-EN out/cover.png      # render a cover
```

The narration uses a clone of the author's voice, so voice files are not in the repository. Without them, covers and scene previews still render; full episodes need the mixed audio in `public/`. The [Portuguese README](README.pt-BR.md) lists the commands for part 1.

Built with Claude Code.
