import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Camera, Grain, Vignette, clamp} from '../lib/style';
import {Person} from './cast';
import {OpenSpace, GlassRoom, Copa, Elevator, PhoneScreen, P} from './sets';
import DATA from '../../series/aurora.json';
import t1 from './timing/p1.json';
import t2 from './timing/p2.json';
import t3 from './timing/p3.json';
import t4 from './timing/p4.json';
import t5 from './timing/p5.json';

type Timing = {lines: {from: number; to: number; dur: number}[]; endFrom: number; total: number};
const TIMING: Record<string, Timing> = {'1': t1, '2': t2, '3': t3, '4': t4, '5': t5} as any;
const D = DATA as any;
export const auroraFrames = (part: string) => TIMING[part].total;

const SETS: Record<string, React.FC<any>> = {OpenSpace, GlassRoom, Copa, Elevator};

export const Shot: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  if (shot.set === 'Phone') {
    const t = interpolate(f, [8, 20], [0, 1], clamp);
    return (
      <Camera duration={dur} zoom={shot.zoom}>
        <PhoneScreen from={shot.setProps.from} lines={shot.setProps.lines} t={t} />
      </Camera>
    );
  }
  const S = SETS[shot.set];
  return (
    <Camera duration={dur} zoom={shot.zoom} originY="60%">
      <S {...shot.setProps} />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}>
        {shot.people.map((p: any, i: number) => (
          <g key={i} transform={`translate(${p.x},${p.y}) scale(${p.flip ? -p.s : p.s},${p.s})`}>
            <Person who={p.who} e={p.e} talk={p.talk} arm={p.arm} look={p.look ?? 0} tilt={p.tilt ?? 0} seed={i * 3 + 1} />
          </g>
        ))}
      </svg>
    </Camera>
  );
};

/** Legenda em caixa, estilo crachá: fundo creme, faixa preta com o nome de quem fala. */
const Caption: React.FC<{text: string; speaker?: string; dur: number}> = ({text, speaker, dur}) => {
  const f = useCurrentFrame();
  const words = text.split(' ');
  const o = interpolate(f, [0, 4, dur - 5, dur], [0, 1, 1, 0], clamp);
  const reveal = Math.min(dur * 0.8, words.length * 6 + 6);
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 360, opacity: o}}>
      <div style={{width: 940, background: 'rgba(251,246,238,0.96)', borderRadius: 18, overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.45)'}}>
        {speaker ? (
          <div style={{background: P.black, color: P.cream, fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: 34, letterSpacing: 8, padding: '8px 28px', textTransform: 'uppercase'}}>
            {speaker}
          </div>
        ) : null}
        <div style={{display: 'flex', flexWrap: 'wrap', padding: '22px 30px 26px', fontFamily: 'Oswald, sans-serif', fontWeight: 500, fontSize: 54, lineHeight: 1.2, color: P.black}}>
          {words.map((w, i) => {
            const at = (reveal * i) / words.length;
            return (
              <span key={i} style={{opacity: interpolate(f, [at, at + 3], [0.15, 1], clamp), marginRight: 13}}>
                {w}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Title: React.FC<{part: string; title: string}> = ({part, title}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8, 70, 80], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{padding: '150px 60px', alignItems: 'flex-start', opacity: o}}>
      <div style={{transform: 'rotate(-2deg)', background: P.cream, borderRadius: 14, overflow: 'hidden', boxShadow: '0 6px 24px rgba(0,0,0,0.4)'}}>
        <div style={{background: P.black, color: P.cream, fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: 40, letterSpacing: 10, padding: '6px 22px'}}>PROJETO AURORA</div>
        <div style={{color: P.red, fontFamily: 'Oswald, sans-serif', fontWeight: 500, fontSize: 30, letterSpacing: 6, padding: '6px 22px'}}>
          PARTE {part} · {title.toUpperCase()}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{next: string; last: boolean}> = ({next, last}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [2, 14], [0, 1], clamp);
  return (
    <AbsoluteFill style={{background: P.red, justifyContent: 'center', alignItems: 'center'}}>
      <div style={{opacity: t, textAlign: 'center', fontFamily: 'Oswald, sans-serif', transform: `scale(${0.96 + t * 0.04})`}}>
        <div style={{background: P.black, color: P.cream, fontSize: 92, fontWeight: 600, letterSpacing: 12, padding: '14px 50px'}}>{last ? 'FIM' : next}</div>
        <div style={{color: P.cream, fontSize: 50, marginTop: 50, lineHeight: 1.3, padding: '0 90px'}}>
          Já viveu algo assim? Conta nos comentários.
          <br />
          <span style={{background: P.cream, color: P.red, padding: '0 14px'}}>A melhor vira série.</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const AuroraEpisode: React.FC<{part: string; withAudio?: boolean}> = ({part, withAudio = true}) => {
  const e = D.parts[part];
  const tm = TIMING[part];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {e.lines.map((l: any[], i: number) => {
        const st = tm.lines[i];
        const nextFrom = i + 1 < e.lines.length ? tm.lines[i + 1].from : tm.endFrom;
        const from = i === 0 ? 0 : st.from;
        return (
          <Sequence key={`s${i}`} from={from} durationInFrames={nextFrom - from}>
            <Shot shot={l[2]} dur={nextFrom - from} />
          </Sequence>
        );
      })}
      <Vignette strength={0.35} />
      <Grain opacity={0.05} />
      {e.lines.map((l: any[], i: number) => {
        const st = tm.lines[i];
        return (
          <Sequence key={`c${i}`} from={st.from} durationInFrames={st.to - st.from}>
            <Caption text={l[1]} speaker={l[0] === 'caio' ? undefined : D.speakers[l[0]]} dur={st.to - st.from} />
          </Sequence>
        );
      })}
      <Sequence from={3} durationInFrames={80}>
        <Title part={part} title={e.title} />
      </Sequence>
      <Sequence from={tm.endFrom}>
        <EndCard next={e.next} last={part === '5'} />
      </Sequence>
      {withAudio ? <Audio src={staticFile(`aurora/p${part}_mix.wav`)} /> : null}
    </AbsoluteFill>
  );
};
