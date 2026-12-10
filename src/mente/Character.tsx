import React from 'react';

export type Mood = 'shock' | 'smug' | 'sad' | 'happy';

const SKIN = '#c98d63';
const SKIN_DARK = '#a96f4b';
const CHEEK = '#e0866b';
const HAIR = '#1f1716';
const HAIR_HI = '#3a2c29';
const SHIRT = '#7a3f38';
const LINE = '#24150f';
const LIP = '#9c5a4d';

const CURLS_OUT = [
  [94, 100, 26], [116, 70, 32], [150, 48, 34], [188, 38, 36], [226, 40, 36], [262, 50, 34], [288, 72, 32], [306, 102, 26],
];
const CURLS_IN = [...CURLS_OUT, [130, 80, 30], [170, 66, 34], [212, 64, 34], [252, 74, 30], [194, 52, 32]];

/**
 * Personagem fixo do canal, em estilo cartoon: caricatura do Henrique
 * (black power curto em cima, laterais baixas, camiseta vinho).
 * Cabeça grande e redonda, olhos grandes com brilho, contorno escuro e
 * cabeça inclinada conforme a emoção. Quadro de 400x460.
 */
export const Student: React.FC<{mood: Mood; x: number; y: number; scale?: number; flip?: boolean}> = ({mood, x, y, scale = 1, flip}) => {
  const tilt = {shock: -4, smug: 7, sad: 6, happy: -5}[mood];
  const brow = {
    shock: ['M118,138 Q146,110 178,124', 'M222,124 Q254,110 282,138'],
    smug: ['M118,136 Q148,126 178,134', 'M222,118 Q254,100 282,116'],
    sad: ['M118,140 Q148,132 178,112', 'M222,112 Q252,132 282,140'],
    happy: ['M118,126 Q148,108 178,120', 'M222,120 Q252,108 282,126'],
  }[mood];
  const eyeRx = mood === 'shock' ? 30 : 26;
  const eyeRy = mood === 'shock' ? 34 : 29;
  const look = {shock: [0, 0], smug: [7, 4], sad: [0, 7], happy: [0, 0]}[mood];
  const mouth = {
    shock: (
      <g>
        <ellipse cx={200} cy={268} rx={24} ry={30} fill={LINE} />
        <ellipse cx={200} cy={284} rx={14} ry={9} fill="#d2665a" />
      </g>
    ),
    smug: (
      <g>
        <path d="M168,262 Q204,278 238,248" stroke={LINE} strokeWidth={7} fill="none" strokeLinecap="round" />
      </g>
    ),
    sad: (
      <g>
        <path d="M172,282 Q200,254 228,282" stroke={LINE} strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d="M186,288 Q200,282 214,288" stroke={LIP} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
    ),
    happy: (
      <g>
        <path d="M160,250 Q200,312 240,250 Q200,262 160,250 Z" fill={LINE} stroke={LINE} strokeWidth={5} strokeLinejoin="round" />
        <path d="M170,255 Q200,264 230,255 L226,266 Q200,272 174,266 Z" fill="#fff" />
        <path d="M184,288 Q200,280 216,288 Q200,298 184,288 Z" fill="#d2665a" />
      </g>
    ),
  }[mood];
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -scale : scale},${scale}) translate(${flip ? -400 : 0},0)`}>
      {/* corpo pequeno (proporção cartoon) */}
      <path d="M78,462 Q84,356 200,350 Q316,356 322,462 Z" fill={SHIRT} stroke={LINE} strokeWidth={6} strokeLinejoin="round" />
      <path d="M164,354 Q200,380 236,354" stroke={LINE} strokeWidth={6} fill="none" strokeLinecap="round" />
      <rect x={180} y={300} width={40} height={60} rx={16} fill={SKIN_DARK} stroke={LINE} strokeWidth={6} />
      <g transform={`rotate(${tilt} 200 200)`}>
        {/* orelhas */}
        <ellipse cx={78} cy={204} rx={22} ry={30} fill={SKIN} stroke={LINE} strokeWidth={6} />
        <ellipse cx={322} cy={204} rx={22} ry={30} fill={SKIN} stroke={LINE} strokeWidth={6} />
        <path d="M74,196 Q84,204 76,214" stroke={SKIN_DARK} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M326,196 Q316,204 324,214" stroke={SKIN_DARK} strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* cabeça redonda */}
        <path d="M84,190 Q84,74 200,70 Q316,74 316,190 Q316,280 260,308 Q232,322 200,322 Q168,322 140,308 Q84,280 84,190 Z" fill={SKIN} stroke={LINE} strokeWidth={6} />
        {/* laterais baixas */}
        <path d="M88,176 Q90,128 106,104 L114,152 Q100,158 88,176 Z" fill={HAIR} />
        <path d="M312,176 Q310,128 294,104 L286,152 Q300,158 312,176 Z" fill={HAIR} />
        {/* black power: nuvem de cachos com contorno */}
        {CURLS_OUT.map(([cx, cy, r]) => (
          <circle key={`o${cx}`} cx={cx} cy={cy} r={r} fill={HAIR} stroke={LINE} strokeWidth={6} />
        ))}
        {CURLS_IN.map(([cx, cy, r]) => (
          <circle key={`i${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={HAIR} />
        ))}
        <path d="M104,104 Q200,86 296,104 L296,108 Q200,92 104,108 Z" fill={HAIR} />
        {[
          [150, 40], [200, 28], [246, 42], [120, 70], [280, 74], [174, 62], [228, 60],
        ].map(([cx, cy]) => (
          <path key={`h${cx}`} d={`M${cx - 12},${cy} q12,-10 24,0`} stroke={HAIR_HI} strokeWidth={5} fill="none" strokeLinecap="round" />
        ))}
        {/* bochechas */}
        <ellipse cx={124} cy={242} rx={22} ry={13} fill={CHEEK} opacity={mood === 'sad' ? 0.25 : 0.45} />
        <ellipse cx={276} cy={242} rx={22} ry={13} fill={CHEEK} opacity={mood === 'sad' ? 0.25 : 0.45} />
        {/* olhos grandes com brilho */}
        {[148, 252].map((cx) => (
          <g key={cx}>
            <ellipse cx={cx} cy={182} rx={eyeRx} ry={eyeRy} fill="#fff" stroke={LINE} strokeWidth={5} />
            <circle cx={cx + look[0]} cy={186 + look[1]} r={mood === 'shock' ? 12 : 15} fill={LINE} />
            <circle cx={cx + look[0] + 5} cy={180 + look[1]} r={5} fill="#fff" />
            {mood === 'smug' && (
              <>
                <path d={`M${cx - eyeRx - 4},178 Q${cx},166 ${cx + eyeRx + 4},178 L${cx + eyeRx + 4},148 L${cx - eyeRx - 4},148 Z`} fill={SKIN} />
                <path d={`M${cx - eyeRx},178 Q${cx},166 ${cx + eyeRx},178`} stroke={LINE} strokeWidth={5} fill="none" strokeLinecap="round" />
              </>
            )}
            {mood === 'happy' && <path d={`M${cx - eyeRx - 4},202 Q${cx},188 ${cx + eyeRx + 4},202 L${cx + eyeRx + 4},216 L${cx - eyeRx - 4},216 Z`} fill={SKIN} />}
          </g>
        ))}
        {/* sobrancelhas */}
        {brow.map((d) => (
          <path key={d} d={d} stroke={LINE} strokeWidth={14} fill="none" strokeLinecap="round" />
        ))}
        {/* nariz pequeno e arredondado */}
        <path d="M188,228 Q200,240 212,228" stroke={SKIN_DARK} strokeWidth={6} fill="none" strokeLinecap="round" />
        {mouth}
        {mood === 'sad' && <path d="M284,204 q12,24 0,34 q-12,-10 0,-34 Z" fill="#7cc4ff" stroke={LINE} strokeWidth={3} />}
        {mood === 'shock' && (
          <g stroke="#ffd84a" strokeWidth={7} strokeLinecap="round">
            <path d="M52,56 L74,78" />
            <path d="M348,56 L326,78" />
            <path d="M200,-24 L200,0" />
          </g>
        )}
      </g>
    </g>
  );
};
