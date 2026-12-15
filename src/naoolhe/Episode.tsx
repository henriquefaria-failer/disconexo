import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, Grain, Vignette, clamp} from '../lib/style';
import {Captions, Cue, SeriesTag} from '../lib/captions';
import {SCENES, LANTERN} from './scenes';
import DATA from '../../series/naoolhe.json';
import t1 from './timing/p1.json';
import t2 from './timing/p2.json';
import t3 from './timing/p3.json';
import t4 from './timing/p4.json';
import t5 from './timing/p5.json';
import t6 from './timing/p6.json';
import t7 from './timing/p7.json';

type Timing = {scenes: {from: number; dur: number}[]; lines: Record<string, {from: number; to: number}>; endFrom: number; total: number; real_voice?: boolean};
const TIMING: Record<string, Timing> = {'1': t1, '2': t2, '3': t3, '4': t4, '5': t5, '6': t6, '7': t7} as any;
const D = DATA as any;
const SPEAKER: Record<string, string> = {haruo: 'Haruo', emi: 'Emi', fumi: 'Dona Fumi'};
export const TITLE = 'NÃO OLHE PARA TRÁS';

export const PARTS = Object.keys(TIMING);
export const partFrames = (part: string) => TIMING[part].total;

const cuesFor = (part: string): Cue[] => {
  const tm = TIMING[part];
  const cues: Cue[] = D.parts[part].lines.map((l: string[], i: number) => ({
    from: tm.lines[String(i)].from,
    to: tm.lines[String(i)].to,
    text: l[1],
    speaker: l[0].startsWith('narr') ? undefined : SPEAKER[l[0]],
  }));
  return cues.map((c, i) => (cues[i + 1] ? {...c, to: Math.min(c.to, cues[i + 1].from - 2)} : c));
};

const EndCard: React.FC<{next: string}> = ({next}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [4, 20], [0, 1], clamp);
  // uma mão pálida passa pelo escuro antes do título
  const hand = interpolate(f, [0, 30], [0, 1], clamp);
  return (
    <AbsoluteFill style={{background: '#000', justifyContent: 'center', alignItems: 'center'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 1 - hand * 0.7}}>
        <path d={`M${1180 - hand * 500},560 C${1000 - hand * 500},540 ${900 - hand * 500},520 ${820 - hand * 500},500`} stroke="#b9c4bd" strokeWidth={28} strokeLinecap="round" fill="none" />
      </svg>
      <div style={{opacity: t, textAlign: 'center', fontFamily: 'Oswald, sans-serif', color: C.bone}}>
        <div style={{fontSize: 96, letterSpacing: 10, fontWeight: 600, lineHeight: 1.1, transform: `scale(${1 + (1 - t) * 0.06})`}}>NÃO OLHE<br />PARA TRÁS</div>
        <div style={{fontSize: 44, letterSpacing: 8, color: LANTERN, marginTop: 30}}>{next}</div>
      </div>
    </AbsoluteFill>
  );
};

export const NaoOlhePart: React.FC<{part: string}> = ({part}) => {
  const e = D.parts[part];
  const tm = TIMING[part];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{filter: 'brightness(1.45) saturate(1.1)'}}>
        {e.scenes.map((sc: any, i: number) => {
          const S = SCENES[sc.c];
          const st = tm.scenes[i];
          return (
            <Sequence key={i} from={st.from} durationInFrames={st.dur}>
              <S dur={st.dur} p={sc.props ?? {}} />
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <Sequence from={tm.endFrom}>
        <EndCard next={e.next} />
      </Sequence>
      <Vignette strength={0.6} />
      <Grain />
      <SeriesTag title={TITLE} part={`PARTE ${part}`} from={0} to={90} />
      <Captions cues={cuesFor(part)} />
      {tm.real_voice ? <Audio src={staticFile(`naoolhe/p${part}_mix.wav`)} /> : null}
    </AbsoluteFill>
  );
};
