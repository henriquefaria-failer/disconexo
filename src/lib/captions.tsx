import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, clamp} from './style';

export type Cue = {
  from: number; // frame inicial
  to: number; // frame final
  text: string; // palavras entre *asteriscos* ficam em âmbar
  speaker?: string; // nome curto mostrado acima (falas)
};

/** Legenda palavra por palavra, centralizada no terço inferior. */
export const Captions: React.FC<{cues: Cue[]}> = ({cues}) => {
  const f = useCurrentFrame();
  const cue = cues.find((c) => f >= c.from && f < c.to);
  if (!cue) return null;
  const words = cue.text.split(' ');
  const span = cue.to - cue.from;
  const revealEnd = cue.from + Math.min(span * 0.7, words.length * 7 + 6);
  const fadeOut = interpolate(f, [cue.to - 6, cue.to], [1, 0], clamp);
  const fadeIn = interpolate(f, [cue.from, cue.from + 4], [0, 1], clamp);
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 430, opacity: fadeOut * fadeIn}}>
      {cue.speaker ? (
        <div
          style={{
            fontFamily: 'Oswald, "Arial Narrow", sans-serif',
            fontSize: 34,
            letterSpacing: 6,
            color: C.amber,
            marginBottom: 14,
            textTransform: 'uppercase',
            textShadow: '0 2px 12px rgba(0,0,0,0.9)',
          }}
        >
          {cue.speaker}
        </div>
      ) : null}
      <div
        style={{
          width: 900,
          textAlign: 'center',
          fontFamily: 'Oswald, "Arial Narrow", sans-serif',
          fontWeight: 600,
          fontSize: 66,
          lineHeight: 1.18,
          color: C.bone,
          textShadow: '0 3px 18px rgba(0,0,0,0.95), 0 0 4px rgba(0,0,0,0.9)',
        }}
      >
        {words.map((w, i) => {
          const at = cue.from + ((revealEnd - cue.from) * i) / Math.max(1, words.length);
          const o = interpolate(f, [at, at + 4], [0, 1], clamp);
          const ty = interpolate(f, [at, at + 5], [14, 0], clamp);
          const hot = w.startsWith('*');
          const clean = w.replace(/\*/g, '');
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                opacity: o,
                transform: `translateY(${ty}px)`,
                color: hot ? C.amber : C.bone,
                marginRight: 16,
              }}
            >
              {clean}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Selo da série no canto superior. */
export const SeriesTag: React.FC<{title: string; part: string; from: number; to: number}> = ({title, part, from, to}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [from, from + 8, to - 10, to], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{padding: '150px 70px', alignItems: 'flex-start', opacity: o}}>
      <div style={{fontFamily: 'Oswald, "Arial Narrow", sans-serif', color: C.bone, textShadow: '0 2px 10px #000'}}>
        <div style={{fontSize: 44, letterSpacing: 10, fontWeight: 600}}>{title}</div>
        <div style={{fontSize: 28, letterSpacing: 8, color: C.amber, marginTop: 4}}>{part}</div>
      </div>
    </AbsoluteFill>
  );
};
