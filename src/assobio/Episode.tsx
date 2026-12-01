import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, Grain, Vignette, clamp} from '../lib/style';
import {Captions, Cue, SeriesTag} from '../lib/captions';
import {SCENE_MAP, Lang} from './scenes';
import DATA from '../../series/assobio_ep2-5.json';
import t2 from './timing/ep2.json';
import t3 from './timing/ep3.json';
import t4 from './timing/ep4.json';
import t5 from './timing/ep5.json';

type Timing = {
  scenes: {from: number; dur: number}[];
  lines: Record<string, {from: number; to: number}>;
  endFrom: number;
  total: number;
};
const TIMING: Record<string, Record<Lang, Timing>> = {'2': t2, '3': t3, '4': t4, '5': t5} as any;
const D = DATA as any;

export const episodeFrames = (ep: string, lang: Lang) => TIMING[ep][lang].total;

const cuesFor = (ep: string, lang: Lang): Cue[] => {
  const e = D.episodes[ep];
  const li = lang === 'pt' ? 0 : 1;
  const tm = TIMING[ep][lang];
  const cues: Cue[] = e.lines.map((l: string[], i: number) => {
    const over = D.speaker_override[ep]?.[String(i)];
    const who = over ?? l[0];
    return {
      from: tm.lines[String(i)].from,
      to: tm.lines[String(i)].to,
      text: l[1 + li],
      speaker: who === 'narr' ? undefined : D.speakers[who][li],
    };
  });
  return cues.map((c, i) => (cues[i + 1] ? {...c, to: Math.min(c.to, cues[i + 1].from - 2)} : c));
};

const EndCard: React.FC<{title: string; next: string}> = ({title, next}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [4, 20], [0, 1], clamp);
  return (
    <AbsoluteFill style={{background: '#000', justifyContent: 'center', alignItems: 'center'}}>
      <div style={{opacity: t, textAlign: 'center', fontFamily: 'Oswald, sans-serif', color: C.bone}}>
        <div style={{fontSize: 120, letterSpacing: 22, fontWeight: 600, transform: `scale(${1 + (1 - t) * 0.06})`}}>{title}</div>
        <div style={{fontSize: next.length > 20 ? 38 : 46, letterSpacing: 10, color: C.amber, marginTop: 24}}>{next}</div>
      </div>
    </AbsoluteFill>
  );
};

export const AssobioEpisode: React.FC<{ep: string; lang: Lang}> = ({ep, lang}) => {
  const e = D.episodes[ep];
  const tm = TIMING[ep][lang];
  const li = lang === 'pt' ? 0 : 1;
  const series = lang === 'pt' ? 'O ASSOBIO' : 'THE WHISTLE';
  const part = `${lang === 'pt' ? 'PARTE' : 'PART'} ${ep}`;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {e.scenes.map((sc: any, i: number) => {
        const S = SCENE_MAP[sc.c];
        const st = tm.scenes[i];
        return (
          <Sequence key={i} from={st.from} durationInFrames={st.dur}>
            <S dur={st.dur} lang={lang} p={sc.props} />
          </Sequence>
        );
      })}
      <Sequence from={tm.endFrom}>
        <EndCard title={series} next={e.next[li]} />
      </Sequence>
      <Vignette />
      <Grain />
      <SeriesTag title={series} part={part} from={2} to={95} />
      <Captions cues={cuesFor(ep, lang)} />
      <Audio src={staticFile(`ep${ep}_mix_${lang}.wav`)} />
    </AbsoluteFill>
  );
};
