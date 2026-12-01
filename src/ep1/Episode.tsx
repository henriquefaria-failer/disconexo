import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {Grain, Vignette, clamp} from '../lib/style';
import {Captions, SeriesTag} from '../lib/captions';
import {S1Window, S2Arrival, S3Interior, S4Close, S5Village, S6Dico, S7Shadow, S8Final} from './scenes';
import {TEXT, Lang} from './text';

// Cenas (quadros, 30 fps) — seguem a tabela do roteiro
export const SCENES = [
  {from: 0, dur: 60, C: S1Window},
  {from: 60, dur: 180, C: S2Arrival},
  {from: 240, dur: 210, C: S3Interior},
  {from: 450, dur: 210, C: S4Close},
  {from: 660, dur: 240, C: S5Village},
  {from: 900, dur: 240, C: S6Dico},
  {from: 1140, dur: 210, C: S7Shadow},
];

export const EP1_FRAMES = 1560;

export const Episode1: React.FC<{lang: Lang}> = ({lang}) => {
  const t = TEXT[lang];
  const f = useCurrentFrame();
  // pequeno "flash" de corte seco no fim da abertura
  const flash = interpolate(f, [58, 60, 64], [0, 1, 0], clamp);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {SCENES.map(({from, dur, C}, i) => (
        <Sequence key={i} from={from} durationInFrames={dur}>
          <C />
        </Sequence>
      ))}
      <Sequence from={1350} durationInFrames={210}>
        <S8Final title={t.title} next={t.next} />
      </Sequence>
      <Vignette />
      <Grain />
      <AbsoluteFill style={{background: '#000', opacity: flash}} />
      <SeriesTag title={t.title} part={t.part} from={2} to={95} />
      <Captions cues={t.cues} />
      {/* Trilha + narração já mixadas por audio/ep1_sound.py (uma por idioma) */}
      <Audio src={staticFile(`ep1_mix_${lang}.wav`)} />
    </AbsoluteFill>
  );
};
