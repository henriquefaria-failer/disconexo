import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, Grain, Vignette, clamp} from '../lib/style';
import {Captions, Cue, SeriesTag} from '../lib/captions';
import {SCENE_MAP} from './scenes';
import DATA from '../../series/elevoltou.json';
import t1 from './timing/p1.json';
import t2 from './timing/p2.json';
import t3 from './timing/p3.json';
import t4 from './timing/p4.json';
import t5 from './timing/p5.json';
import t6 from './timing/p6.json';
import t7 from './timing/p7.json';
import {SCENE_MAP2} from './scenes2';

type Timing = {
  scenes: {from: number; dur: number}[];
  lines: Record<string, {from: number; to: number}>;
  endFrom: number;
  total: number;
};
const TIMING: Record<string, Timing> = {'1': t1, '2': t2, '3': t3, '4': t4, '5': t5, '6': t6, '7': t7} as any;
const D = DATA as any;
const SPEAKER: Record<string, string> = {renato: 'Pai', teo: 'Téo', julia: 'Júlia', ramona: 'Dona Ramona'};

export const PARTS = Object.keys(TIMING);
export const partFrames = (part: string) => TIMING[part].total;

const cuesFor = (part: string): Cue[] => {
  const tm = TIMING[part];
  const cues: Cue[] = D.parts[part].lines.map((l: string[], i: number) => ({
    from: tm.lines[String(i)].from,
    to: tm.lines[String(i)].to,
    text: l[1],
    speaker: l[0] === 'narr' ? undefined : SPEAKER[l[0]],
  }));
  return cues.map((c, i) => (cues[i + 1] ? {...c, to: Math.min(c.to, cues[i + 1].from - 2)} : c));
};

const EndCard: React.FC<{next: string}> = ({next}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [4, 20], [0, 1], clamp);
  // dois olhos verdes acendem no escuro antes do título
  const eyes = interpolate(f, [0, 6, 30, 40], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{background: '#000', justifyContent: 'center', alignItems: 'center'}}>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: eyes}}>
        <div style={{display: 'flex', gap: 90, transform: 'translateY(-330px)'}}>
          {[0, 1].map((i) => (
            <div key={i} style={{width: 46, height: 22, borderRadius: '50%', background: '#7dff9a', boxShadow: '0 0 40px 12px rgba(80,255,140,0.55)'}} />
          ))}
        </div>
      </AbsoluteFill>
      <div style={{opacity: t, textAlign: 'center', fontFamily: 'Oswald, sans-serif', color: C.bone}}>
        <div style={{fontSize: 132, letterSpacing: 18, fontWeight: 600, transform: `scale(${1 + (1 - t) * 0.06})`}}>ELE VOLTOU</div>
        <div style={{fontSize: 46, letterSpacing: 10, color: C.amber, marginTop: 24}}>{next}</div>
      </div>
    </AbsoluteFill>
  );
};

export const EleVoltouPart: React.FC<{part: string}> = ({part}) => {
  const e = D.parts[part];
  const tm = TIMING[part];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{filter: 'brightness(1.45) saturate(1.1)'}}>
      {e.scenes.map((sc: any, i: number) => {
        const S = SCENE_MAP[sc.c] ?? SCENE_MAP2[sc.c];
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
      <SeriesTag title="ELE VOLTOU" part={`PARTE ${part}`} from={0} to={90} />
      <Captions cues={cuesFor(part)} />
      <Audio src={staticFile(`elevoltou/p${part}_mix.wav`)} />
    </AbsoluteFill>
  );
};
