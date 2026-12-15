import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {MC} from '../colors';
import {display} from '../BrandV2';

/** Short vertical do Mente Composta: gancho no topo, cena do episódio no meio, legenda palavra a palavra embaixo. */
export type ShortData = {
  id: string;
  hook: string;
  dur: number;
  caps: {s: number; e: number; words: {w: string; s: number}[]}[];
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const MenteShort: React.FC<{data: ShortData}> = ({data}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let ci = -1;
  for (let i = 0; i < data.caps.length; i++) if (data.caps[i].s <= t + 0.02) ci = i;
  const cap = ci >= 0 && t < data.caps[ci].e + 0.6 ? data.caps[ci] : null;
  const pop = cap ? interpolate(t - cap.s, [0, 0.12, 0.2], [0.86, 1.06, 1], {...clamp, easing: Easing.out(Easing.cubic)}) : 1;
  const hookK = interpolate(t, [0, 0.35], [1.05, 1], clamp);
  const prog = Math.min(1, t / data.dur);
  return (
    <AbsoluteFill style={{background: MC.night}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs>
          <pattern id="g" width="54" height="54" patternUnits="userSpaceOnUse">
            <path d="M54 0H0V54" fill="none" stroke={MC.nightGrid} strokeWidth={1.5} opacity={0.6} />
          </pattern>
          <radialGradient id="v" cx="50%" cy="45%" r="70%">
            <stop offset="0" stopColor="#1f2b5c" stopOpacity={0.9} />
            <stop offset="1" stopColor={MC.night2} stopOpacity={0.9} />
          </radialGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#v)" />
        <rect width={1080} height={1920} fill="url(#g)" />
      </svg>
      {/* gancho */}
      <div style={{position: 'absolute', top: 170, left: 70, right: 70, textAlign: 'center', transform: `scale(${hookK})`}}>
        <div style={{fontFamily: display, fontWeight: 600, fontSize: 38, letterSpacing: 8, color: MC.yellow, marginBottom: 26}}>MENTE COMPOSTA</div>
        <div style={{fontFamily: display, fontWeight: 700, fontSize: data.hook.length > 40 ? 82 : 96, lineHeight: 1.08, color: '#fff', textTransform: 'uppercase'}}>
          {data.hook}
        </div>
        <div style={{height: 10, width: 220, background: MC.coral, margin: '34px auto 0', borderRadius: 5}} />
      </div>
      {/* cena do episódio */}
      <div style={{position: 'absolute', top: 640, left: -60, width: 1200, height: 675, overflow: 'hidden',
        WebkitMaskImage: 'linear-gradient(to bottom, transparent 0, #000 7%, #000 93%, transparent 100%)'}}>
        <OffthreadVideo src={staticFile(`mente/shorts/${data.id}_land.mp4`)} muted style={{width: 1200, height: 675}} />
      </div>
      <div style={{position: 'absolute', top: 1330, left: 0, width: 1080 * prog, height: 8, background: MC.yellow}} />
      {/* legenda */}
      {cap && (
        <div style={{position: 'absolute', top: 1390, left: 60, right: 60, textAlign: 'center', transform: `scale(${pop})`,
          fontFamily: display, fontWeight: 700, fontSize: 84, lineHeight: 1.12, textTransform: 'uppercase',
          color: '#fff', textShadow: '0 6px 0 rgba(0,0,0,0.55)'}}>
          {cap.words.map((w, i) => {
            const on = t >= w.s - 0.02 && (i === cap.words.length - 1 || t < cap.words[i + 1].s);
            return (
              <span key={i} style={{color: on ? MC.yellow : '#fff'}}>
                {w.w}{i < cap.words.length - 1 ? ' ' : ''}
              </span>
            );
          })}
        </div>
      )}
      <Audio src={staticFile(`mente/shorts/${data.id}_mix.wav`)} />
    </AbsoluteFill>
  );
};
