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
  const eyeRx = mood === 'shock' ? 23 : 20;
  const eyeRy = mood === 'shock' ? 24 : 18;
  const look = {shock: [0, 0], smug: [6, 2], sad: [0, 4], happy: [0, 0]}[mood];
  const mouth = {
    shock: (
      <g>
        <ellipse cx={200} cy={272} rx={17} ry={22} fill={LINE} />
        <ellipse cx={200} cy={284} rx={10} ry={6} fill="#d2665a" />
      </g>
    ),
    smug: (
      <g>
        <path d="M174,268 Q204,278 232,258" stroke={LINE} strokeWidth={7} fill="none" strokeLinecap="round" />
      </g>
    ),
    sad: (
      <g>
        <path d="M176,282 Q200,262 224,282" stroke={LINE} strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d="M188,288 Q200,284 212,288" stroke={LIP} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
    ),
    happy: (
      <g>
        <path d="M168,256 Q200,298 232,256 Q200,264 168,256 Z" fill={LINE} stroke={LINE} strokeWidth={5} strokeLinejoin="round" />
        <path d="M176,260 Q200,267 224,260 L221,268 Q200,273 179,268 Z" fill="#fff" />
        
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
        <path d="M88,186 Q88,74 200,70 Q312,74 312,186 Q312,286 262,318 Q232,336 200,336 Q168,336 138,318 Q88,286 88,186 Z" fill={SKIN} stroke={LINE} strokeWidth={6} />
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
        <ellipse cx={124} cy={242} rx={22} ry={13} fill={CHEEK} opacity={0.18} />
        <ellipse cx={276} cy={242} rx={22} ry={13} fill={CHEEK} opacity={0.18} />
        {/* olhos grandes com brilho */}
        {[148, 252].map((cx) => (
          <g key={cx}>
            <ellipse cx={cx} cy={182} rx={eyeRx} ry={eyeRy} fill="#fff" stroke={LINE} strokeWidth={5} />
            <circle cx={cx + look[0]} cy={186 + look[1]} r={mood === 'shock' ? 9 : 10} fill={LINE} />
            <circle cx={cx + look[0] + 4} cy={182 + look[1]} r={3} fill="#fff" />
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
        {/* bigode e cavanhaque bem aparados */}
        <path d="M174,251 Q187,243 200,247 Q213,243 226,251 Q213,250 200,253 Q187,250 174,251 Z" fill={HAIR} opacity={0.92} />
        <path d="M184,304 Q200,299 216,304 Q215,320 200,325 Q185,320 184,304 Z" fill={HAIR} opacity={0.92} />
        {/* óculos retangulares finos */}
        <g stroke={LINE} strokeWidth={3.5} fill="#ffffff" fillOpacity={0.06}>
          <rect x={110} y={164} width={76} height={38} rx={6} />
          <rect x={214} y={164} width={76} height={38} rx={6} />
        </g>
        <path d="M186,178 Q200,173 214,178" stroke={LINE} strokeWidth={3.5} fill="none" />
        <path d="M110,176 L92,172 M290,176 L308,172" stroke={LINE} strokeWidth={3.5} strokeLinecap="round" />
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
