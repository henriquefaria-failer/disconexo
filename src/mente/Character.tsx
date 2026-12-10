import React from 'react';
import {MC} from './colors';

export type Mood = 'shock' | 'smug' | 'sad' | 'happy';

/**
 * Personagem fixo do canal ("o aluno"): cabeça e ombros em traço chapado,
 * com a emoção nas sobrancelhas, olhos e boca. Desenhado num quadro de 400x460,
 * centro da cabeça em (200,180).
 */
export const Student: React.FC<{mood: Mood; x: number; y: number; scale?: number; flip?: boolean}> = ({mood, x, y, scale = 1, flip}) => {
  const brow = {
    shock: ['M128,118 Q150,92 176,108', 'M224,108 Q250,92 272,118'],
    smug: ['M128,122 Q152,112 176,120', 'M224,112 Q250,104 272,116'],
    sad: ['M128,128 Q152,120 176,104', 'M224,104 Q248,120 272,128'],
    happy: ['M128,116 Q152,104 176,112', 'M224,112 Q248,104 272,116'],
  }[mood];
  const eyeR = mood === 'shock' ? 22 : 17;
  const lid = mood === 'smug' ? 9 : 0;
  const mouth = {
    shock: <ellipse cx={200} cy={248} rx={24} ry={32} fill={MC.ink} />,
    smug: <path d="M168,248 Q205,262 236,238" stroke={MC.ink} strokeWidth={8} fill="none" strokeLinecap="round" />,
    sad: <path d="M170,258 Q200,236 230,258" stroke={MC.ink} strokeWidth={8} fill="none" strokeLinecap="round" />,
    happy: <path d="M166,238 Q200,282 234,238 Z" fill={MC.ink} />,
  }[mood];
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -scale : scale},${scale}) translate(${flip ? -400 : 0},0)`}>
      {/* ombros e camiseta */}
      <path d="M40,460 Q46,330 200,320 Q354,330 360,460 Z" fill={MC.coral} />
      <path d="M170,322 L200,360 L230,322" stroke={MC.paper} strokeWidth={8} fill="none" strokeLinejoin="round" />
      {/* pescoço e cabeça */}
      <rect x={176} y={270} width={48} height={60} rx={14} fill="#e8a97c" />
      <ellipse cx={200} cy={180} rx={112} ry={124} fill="#f3c39b" />
      {/* cabelo */}
      <path d="M88,170 Q80,60 200,52 Q318,58 314,168 Q300,104 236,96 Q180,124 112,118 Q94,138 88,170 Z" fill={MC.ink} />
      {/* orelhas */}
      <ellipse cx={88} cy={190} rx={16} ry={24} fill="#eab48a" />
      <ellipse cx={312} cy={190} rx={16} ry={24} fill="#eab48a" />
      {/* olhos */}
      {[152, 248].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={168} r={eyeR + 8} fill="#fff" />
          <circle cx={cx + (mood === 'smug' ? 6 : 0)} cy={170 + (mood === 'sad' ? 6 : 0)} r={eyeR - 6} fill={MC.ink} />
          {lid > 0 && <rect x={cx - eyeR - 10} y={168 - eyeR - 10} width={eyeR * 2 + 20} height={eyeR + lid} fill="#f3c39b" />}
        </g>
      ))}
      {brow.map((d) => (
        <path key={d} d={d} stroke={MC.ink} strokeWidth={10} fill="none" strokeLinecap="round" />
      ))}
      {mouth}
      {mood === 'sad' && <path d="M268,196 q8,18 0,26 q-8,-8 0,-26 Z" fill="#7cc4ff" />}
    </g>
  );
};
