import React from 'react';
import {MC} from './colors';

export type Mood = 'shock' | 'smug' | 'sad' | 'happy';

const SKIN = '#c68a62';
const SKIN_DARK = '#ad7350';
const HAIR = '#1c1515';
const SHIRT = '#6e3b36';
const SHIRT_DARK = '#572d29';

/**
 * Personagem fixo do canal: caricatura do Henrique (black power curto em cima,
 * laterais baixas, bigode fino e cavanhaque, camiseta vinho, fones brancos).
 * Cabeça e ombros num quadro de 400x460, centro do rosto em (200,190).
 */
export const Student: React.FC<{mood: Mood; x: number; y: number; scale?: number; flip?: boolean}> = ({mood, x, y, scale = 1, flip}) => {
  const brow = {
    shock: ['M126,128 Q150,104 178,116', 'M222,116 Q250,104 274,128'],
    smug: ['M126,134 Q152,124 178,132', 'M222,122 Q250,112 274,124'],
    sad: ['M126,140 Q152,132 178,116', 'M222,116 Q248,132 274,140'],
    happy: ['M126,130 Q152,118 178,126', 'M222,126 Q248,118 274,130'],
  }[mood];
  const eyeR = mood === 'shock' ? 19 : 14;
  const lid = mood === 'smug' ? 8 : 0;
  const mouth = {
    shock: <ellipse cx={200} cy={262} rx={20} ry={26} fill="#3a1c1c" />,
    smug: <path d="M172,262 Q206,272 232,252" stroke="#3a1c1c" strokeWidth={8} fill="none" strokeLinecap="round" />,
    sad: <path d="M174,272 Q200,252 226,272" stroke="#3a1c1c" strokeWidth={8} fill="none" strokeLinecap="round" />,
    happy: <path d="M170,252 Q200,292 230,252 Z" fill="#3a1c1c" />,
  }[mood];
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -scale : scale},${scale}) translate(${flip ? -400 : 0},0)`}>
      {/* camiseta vinho, gola careca */}
      <path d="M30,460 Q40,340 200,332 Q360,340 370,460 Z" fill={SHIRT} stroke="#8a4d46" strokeWidth={5} />
      <path d="M156,338 Q200,372 244,338" stroke={SHIRT_DARK} strokeWidth={14} fill="none" strokeLinecap="round" />
      {/* pescoço */}
      <path d="M168,280 L168,340 Q200,362 232,340 L232,280 Z" fill={SKIN_DARK} />
      {/* orelhas com fones */}
      <ellipse cx={92} cy={206} rx={16} ry={26} fill={SKIN_DARK} />
      <ellipse cx={308} cy={206} rx={16} ry={26} fill={SKIN_DARK} />
      <rect x={80} y={208} width={14} height={34} rx={7} fill="#f5f5f5" />
      <rect x={306} y={208} width={14} height={34} rx={7} fill="#f5f5f5" />
      {/* rosto: oval alongado, queixo mais fino */}
      <path d="M96,170 Q96,76 200,72 Q304,76 304,170 Q304,262 252,300 Q226,318 200,318 Q174,318 148,300 Q96,262 96,170 Z" fill={SKIN} />
      {/* cabelo: black power curto em cima, laterais baixas */}
      <path d="M98,168 Q94,120 108,98 L120,150 Q110,156 98,168 Z" fill={HAIR} opacity={0.85} />
      <path d="M302,168 Q306,120 292,98 L280,150 Q290,156 302,168 Z" fill={HAIR} opacity={0.85} />
      {[
        [104, 104, 26], [124, 78, 30], [152, 58, 32], [184, 48, 34], [218, 48, 34], [250, 58, 32], [278, 78, 30], [298, 104, 26],
        [140, 90, 30], [176, 80, 32], [214, 80, 32], [252, 90, 30], [200, 66, 30],
      ].map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy - 12} r={r} fill={HAIR} />
      ))}
      <path d="M112,100 Q200,84 290,100 L290,110 Q200,96 112,110 Z" fill={HAIR} />
      {/* olhos amendoados */}
      {[152, 248].map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy={176} rx={eyeR + 10} ry={eyeR + 3} fill="#fff" />
          <circle cx={cx + (mood === 'smug' ? 6 : 0)} cy={178 + (mood === 'sad' ? 4 : 0)} r={eyeR - 3} fill="#2a1a14" />
          {lid > 0 && <rect x={cx - eyeR - 12} y={176 - eyeR - 6} width={eyeR * 2 + 24} height={eyeR + lid} fill={SKIN} />}
          <path d={`M${cx - eyeR - 10},${176 - (lid > 0 ? 2 - lid : eyeR - 1)} Q${cx},${176 - (lid > 0 ? 8 - lid : eyeR + 8)} ${cx + eyeR + 10},${176 - (lid > 0 ? 2 - lid : eyeR - 1)}`} stroke="#2a1a14" strokeWidth={4} fill="none" />
        </g>
      ))}
      {/* sobrancelhas grossas */}
      {brow.map((d) => (
        <path key={d} d={d} stroke={HAIR} strokeWidth={13} fill="none" strokeLinecap="round" />
      ))}
      {/* nariz */}
      <path d="M200,186 L196,226 Q186,234 180,226 M200,226 Q212,236 222,226" stroke={SKIN_DARK} strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* bigode fino */}
      <path d="M166,246 Q200,232 234,246" stroke={HAIR} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.85} />
      {mouth}
      {/* cavanhaque */}
      <path d="M172,288 Q200,282 228,288 Q226,314 200,318 Q174,314 172,288 Z" fill={HAIR} opacity={0.9} />
      {mood === 'sad' && <path d="M270,200 q8,18 0,26 q-8,-8 0,-26 Z" fill="#7cc4ff" />}
    </g>
  );
};
