import React from 'react';
import {random} from 'remotion';
import {C} from '../lib/style';

/* Peças novas das partes 2 a 5. Todas desenhadas em torno de (0,0). */

/** A velha de corpo inteiro: corcunda, lenço na cabeça, saia longa e bengala. */
export const OldWoman: React.FC<{rim?: string; holding?: boolean; fill?: string}> = ({rim = '#f3d9a4', holding = false, fill = C.ink}) => (
  <g>
    {/* saia */}
    <path d="M-120,120 C-140,300 -170,480 -190,620 L190,620 C170,480 140,300 110,120 Z" fill={fill} />
    {/* tronco curvado */}
    <path d="M-110,140 C-130,40 -100,-80 -30,-150 C20,-190 90,-180 110,-120 C130,-60 120,60 110,140 Z" fill={fill} />
    {/* cabeça com lenço, projetada para frente */}
    <path d="M10,-170 C-20,-260 60,-320 120,-290 C170,-266 180,-200 150,-160 C130,-130 80,-120 40,-130 Z" fill={fill} />
    <path d="M-10,-190 C-40,-150 -60,-100 -40,-60 L10,-140 Z" fill={fill} />
    {/* braço e bengala */}
    <path d="M90,-40 C140,10 170,60 190,110" stroke={fill} strokeWidth={34} strokeLinecap="round" fill="none" />
    <path d="M196,100 L226,620" stroke={fill} strokeWidth={12} strokeLinecap="round" />
    {holding ? <path d="M60,40 C30,60 -10,70 -40,60" stroke={fill} strokeWidth={30} strokeLinecap="round" fill="none" /> : null}
    {holding ? <rect x={-80} y={34} width={46} height={40} rx={8} fill="#d9cdb6" /> : null}
    {/* luz de recorte vinda de trás */}
    <path d="M120,-290 C170,-266 180,-200 150,-160 M110,-120 C130,-60 120,60 110,140 C140,300 170,480 190,620" stroke={rim} strokeWidth={5} fill="none" opacity={0.8} />
    <path d="M-30,-150 C-100,-80 -130,40 -110,140 C-140,300 -170,480 -190,620" stroke={rim} strokeWidth={3} fill="none" opacity={0.35} />
  </g>
);

/** Rosto da velha em close: lenço escuro com borda de luz, rosto na penumbra e luz quente vinda de baixo. */
export const OldWomanFace: React.FC<{smile: number; eyes: number; light?: string}> = ({smile, eyes, light = '#caa877'}) => (
  <g>
    <defs>
      <radialGradient id="owLight" cx="0.5" cy="0.85" r="0.6">
        <stop offset="0" stopColor={light} stopOpacity={0.55} />
        <stop offset="1" stopColor={light} stopOpacity={0} />
      </radialGradient>
    </defs>
    {/* lenço: contorno largo, amarrado embaixo do queixo */}
    <path d="M-300,-60 C-320,-430 320,-430 300,-60 C296,100 240,250 150,330 L200,520 L60,400 L0,420 L-60,400 L-200,520 L-150,330 C-240,250 -296,100 -300,-60 Z" fill="#17110d" />
    <path d="M-300,-60 C-320,-430 320,-430 300,-60 C296,100 240,250 150,330" stroke={light} strokeWidth={5} fill="none" opacity={0.3} />
    {/* rosto mais estreito, maçãs marcadas e queixo fino */}
    <path d="M-170,-170 C-178,-330 178,-330 170,-170 C166,-60 150,60 100,170 C70,232 30,262 0,264 C-30,262 -70,232 -100,170 C-150,60 -166,-60 -170,-170 Z" fill="#2a1d15" />
    <path d="M-170,-170 C-178,-330 178,-330 170,-170 C166,-60 150,60 100,170 C70,232 30,262 0,264 C-30,262 -70,232 -100,170 C-150,60 -166,-60 -170,-170 Z" fill="url(#owLight)" />
    {/* testa coberta pela borda do lenço */}
    <path d="M-190,-170 C-160,-300 160,-300 190,-170 C120,-230 -120,-230 -190,-170 Z" fill="#17110d" />
    {/* órbitas fundas e maçãs do rosto */}
    {[-1, 1].map((sg) => (
      <g key={sg}>
        <ellipse cx={sg * 72} cy={-110} rx={52} ry={30} fill="#120c08" />
        <path d={`M${sg * 150},-40 C${sg * 120},10 ${sg * 90},30 ${sg * 50},34`} stroke="#140d09" strokeWidth={10} fill="none" opacity={0.7} />
        <path d={`M${sg * 52},70 C${sg * 74},110 ${sg * 80},150 ${sg * 68},186`} stroke="#140d09" strokeWidth={6} fill="none" opacity={0.6} />
        <path d={`M${sg * 110},-150 C${sg * 132},-138 ${sg * 140},-120 ${sg * 138},-100`} stroke="#140d09" strokeWidth={4} fill="none" opacity={0.6} />
        {/* olho: fenda escura; com eyes > 0 reflete âmbar, como olho de pássaro */}
        <path d={`M${sg * 72 - 30},-108 C${sg * 72 - 10},-118 ${sg * 72 + 10},-118 ${sg * 72 + 30},-108 C${sg * 72 + 10},-102 ${sg * 72 - 10},-102 ${sg * 72 - 30},-108 Z`} fill="#050302" />
        <circle cx={sg * 72 + 4} cy={-110} r={7} fill={C.amber} opacity={eyes} />
        <circle cx={sg * 72 + 4} cy={-110} r={24} fill={C.amber} opacity={eyes * 0.15} />
      </g>
    ))}
    {/* nariz comprido */}
    <path d="M6,-90 C14,-30 30,20 18,44 C8,54 -12,52 -22,44" stroke="#140d09" strokeWidth={7} fill="none" opacity={0.8} />
    <path d="M18,44 C30,40 34,30 30,20" stroke={light} strokeWidth={3} fill="none" opacity={0.4} />
    {/* boca fina; o sorriso cresce devagar e não chega aos olhos */}
    <path d={`M-62,${116 - smile * 2} C-30,${122 + smile * 22} 30,${122 + smile * 22} 66,${112 - smile * 20}`} stroke="#1a0806" strokeWidth={8} strokeLinecap="round" fill="none" />
    <path d={`M-40,${132 + smile * 18} C-10,${138 + smile * 20} 20,${138 + smile * 20} 44,${130 + smile * 14}`} stroke={light} strokeWidth={3} fill="none" opacity={0.25} />
  </g>
);

/** Lúcia de frente com expressões (base do LuciaFront do ep. 1). */
export const LuciaFace: React.FC<{
  light: string;
  brow?: number; // -1 tensa (franzida) .. 0 neutra .. 1 erguida
  mouth?: 'flat' | 'smile' | 'open' | 'tremble';
  open?: number; // abertura da boca 0..1
  tear?: number; // 0..1
  wide?: number; // olhos arregalados 0..1
  frame?: number;
}> = ({light, brow = 0, mouth = 'flat', open = 0, tear = 0, wide = 0, frame = 0}) => {
  const by = -212 - brow * 14;
  const tilt = brow < 0 ? -brow * 16 : 0;
  const ery = 14 + wide * 8;
  const pr = 11 - wide * 3;
  const tr = mouth === 'tremble' ? Math.sin(frame * 1.7) * 2 : 0;
  return (
    <g>
      <path d="M-230,-300 C-260,-560 260,-560 230,-300 C250,-100 260,120 220,320 L-220,320 C-260,120 -250,-100 -230,-300 Z" fill={C.ink} />
      <path d="M-420,560 C-400,380 -260,320 -120,300 L120,300 C260,320 400,380 420,560 Z" fill="#0a0d12" />
      <path d="M-60,140 L-70,320 L70,320 L60,140 Z" fill="#14100e" />
      <path d="M-170,-250 C-180,-430 180,-430 170,-250 C168,-120 140,40 80,130 C40,180 -40,180 -80,130 C-140,40 -168,-120 -170,-250 Z" fill="#1d1612" />
      <path d="M170,-250 C168,-120 140,40 80,130 C40,180 0,175 -10,170 C60,120 120,0 140,-250 C140,-330 120,-370 100,-390 C150,-370 172,-320 170,-250 Z" fill={light} opacity={0.35} />
      <path d="M-175,-240 C-150,-420 150,-440 175,-240 C110,-330 -40,-350 -175,-240 Z" fill={C.ink} />
      <ellipse cx={-70} cy={-170} rx={30} ry={ery} fill="#bdb5a6" />
      <ellipse cx={70} cy={-170} rx={30} ry={ery} fill="#bdb5a6" />
      <circle cx={-64} cy={-170} r={pr} fill={C.ink} />
      <circle cx={76} cy={-170} r={pr} fill={C.ink} />
      <circle cx={-60} cy={-174} r={3} fill="#fff" />
      <circle cx={80} cy={-174} r={3} fill="#fff" />
      <path
        d={`M-110,${by + tilt * 0.2} C-80,${by - 16 + tilt} -40,${by - 14 + tilt} -24,${by - 2 + tilt * 1.4} M24,${by - 2 + tilt * 1.4} C40,${by - 14 + tilt} 80,${by - 16 + tilt} 110,${by + tilt * 0.2}`}
        stroke={C.ink}
        strokeWidth={10}
        strokeLinecap="round"
        fill="none"
      />
      <path d="M0,-150 C4,-100 18,-70 6,-58 C-2,-54 -12,-56 -18,-60" stroke="#0a0806" strokeWidth={5} fill="none" opacity={0.7} />
      {mouth === 'open' ? (
        <ellipse cx={0} cy={20 + open * 18} rx={34 + open * 6} ry={6 + open * 40} fill="#080404" stroke="#3a1612" strokeWidth={6} />
      ) : mouth === 'smile' ? (
        <path d="M-48,10 C-20,24 20,20 50,-12" stroke="#3a1612" strokeWidth={9} strokeLinecap="round" fill="none" />
      ) : (
        <path d={`M-46,${16 + tr} C-20,${12 - tr} 20,${12 + tr} 46,${16 - tr}`} stroke="#3a1612" strokeWidth={9} strokeLinecap="round" fill="none" />
      )}
      {tear > 0 ? (
        <path
          d={`M58,${-150 + tear * 160} C66,${-136 + tear * 160} 66,${-124 + tear * 160} 58,${-120 + tear * 160} C50,${-124 + tear * 160} 50,${-136 + tear * 160} 58,${-150 + tear * 160} Z`}
          fill="#cfe0ee"
          opacity={0.75}
        />
      ) : null}
    </g>
  );
};

/** Pegada de pássaro de três dedos, afundada na lama (borda clara, fundo escuro). */
const toe = (ang: number, len: number, w: number) => {
  const r = (ang * Math.PI) / 180;
  const ux = Math.sin(r);
  const uy = -Math.cos(r);
  const px = -uy;
  const py = ux;
  const tip = [ux * len, uy * len];
  const mid = [ux * len * 0.55, uy * len * 0.55];
  return `M${px * w},${py * w} Q${mid[0] + px * w * 1.1},${mid[1] + py * w * 1.1} ${tip[0] + px * 9},${tip[1] + py * 9} L${tip[0] + ux * 14},${tip[1] + uy * 14} L${tip[0] - px * 9},${tip[1] - py * 9} Q${mid[0] - px * w * 1.1},${mid[1] - py * w * 1.1} ${-px * w},${-py * w} Z`;
};
export const Footprint: React.FC<{fill?: string; rim?: string}> = ({fill = '#0f0905', rim = '#5a4430'}) => {
  const toes = [toe(-38, 230, 34), toe(0, 280, 38), toe(36, 230, 34), toe(180, 110, 26)];
  return (
    <g>
      <g fill={rim} transform="translate(-6,-8) scale(1.08)">
        {toes.map((d, i) => <path key={i} d={d} />)}
        <ellipse cx={0} cy={10} rx={62} ry={54} />
      </g>
      <g fill={fill}>
        {toes.map((d, i) => <path key={i} d={d} />)}
        <ellipse cx={0} cy={10} rx={58} ry={50} />
      </g>
      {/* água parada no fundo da pegada */}
      <path d={toe(0, 220, 14)} fill="#9fb4c8" opacity={0.12} />
    </g>
  );
};

/** Mão aberta (para escala da pegada). */
export const Hand: React.FC<{fill?: string; light?: string}> = ({fill = '#3a2a22', light = '#8a6a52'}) => (
  <g>
    <path
      d="M-70,160 C-90,80 -100,20 -96,-20 C-94,-40 -70,-44 -64,-20 L-52,40 L-60,-140 C-62,-166 -30,-170 -26,-144 L-14,20 L-14,-180 C-14,-206 20,-206 20,-180 L22,20 L40,-150 C44,-176 76,-170 72,-144 L58,40 L86,-60 C94,-84 122,-74 116,-50 L80,110 C70,160 40,200 0,210 C-40,214 -60,196 -70,160 Z"
      fill={fill}
    />
    <path d="M-96,-20 C-94,-40 -70,-44 -64,-20 M-26,-144 C-30,-170 -62,-166 -60,-140" stroke={light} strokeWidth={4} fill="none" opacity={0.6} />
  </g>
);

/** Pena caída. */
export const Feather: React.FC<{fill?: string; len?: number}> = ({fill = '#cfc6b4', len = 90}) => (
  <g>
    <path d={`M0,0 C${len * 0.15},${-len * 0.3} ${len * 0.18},${-len * 0.7} 0,${-len} C${-len * 0.2},${-len * 0.7} ${-len * 0.16},${-len * 0.3} 0,0 Z`} fill={fill} opacity={0.85} />
    <path d={`M0,${len * 0.15} L0,${-len}`} stroke="#6d6556" strokeWidth={2} />
  </g>
);

/** Galinha caída (silhueta). */
export const DeadHen: React.FC<{fill?: string}> = ({fill = '#0c0a08'}) => (
  <g fill={fill}>
    <ellipse cx={0} cy={0} rx={90} ry={44} />
    <path d="M70,-10 C110,-20 130,0 128,20 C120,30 100,30 80,20 Z" />
    <path d="M-80,-10 C-120,-50 -130,-30 -110,0 Z" />
    <path d="M-10,40 L-30,70 M10,40 L20,72" stroke={fill} strokeWidth={6} />
  </g>
);

/** Caneca esmaltada. */
export const Cup: React.FC<{steam?: number; frame?: number}> = ({steam = 1, frame = 0}) => (
  <g>
    {[0, 1, 2].map((k) => {
      const ph = frame * 0.06 + k * 2.1;
      const x = Math.sin(ph) * 14;
      return (
        <path
          key={k}
          d={`M${-20 + k * 20},-80 C${-30 + k * 20 + x},-140 ${-10 + k * 20 - x},-190 ${-20 + k * 20 + x},-250`}
          stroke="#e9e2d2"
          strokeWidth={10}
          strokeLinecap="round"
          fill="none"
          opacity={steam * (0.18 + 0.1 * Math.sin(ph * 1.3))}
          style={{filter: 'blur(4px)'}}
        />
      );
    })}
    <path d="M-70,-70 L70,-70 L60,70 C58,82 48,90 36,90 L-36,90 C-48,90 -58,82 -60,70 Z" fill="#d9d2c2" />
    <path d="M70,-40 C120,-40 120,40 64,40" stroke="#d9d2c2" strokeWidth={16} fill="none" />
    <ellipse cx={0} cy={-70} rx={70} ry={14} fill="#2a1a10" />
    <path d="M-70,-70 L70,-70" stroke="#1e3a5a" strokeWidth={8} />
    <path d="M40,-60 L34,80" stroke="#fff" strokeWidth={6} opacity={0.35} />
  </g>
);

/** Rolo de fumo de corda. */
export const FumoRoll: React.FC = () => (
  <g>
    <ellipse cx={0} cy={0} rx={120} ry={56} fill="#2a1a0f" />
    {[0, 1, 2, 3].map((k) => (
      <ellipse key={k} cx={0} cy={0} rx={110 - k * 24} ry={48 - k * 11} fill="none" stroke="#4a2e18" strokeWidth={9} />
    ))}
    <ellipse cx={-10} cy={-6} rx={14} ry={7} fill="#5a3a20" />
  </g>
);

/** Rabisco de manuscrito (linhas onduladas que imitam letra cursiva). */
export const Scribble: React.FC<{w: number; seed: string; color?: string}> = ({w, seed, color = '#2a2018'}) => {
  let d = 'M0,0';
  let x = 0;
  let i = 0;
  while (x < w) {
    const word = 30 + random(`${seed}w${i}`) * 70;
    const end = Math.min(w, x + word);
    for (let k = x; k < end; k += 9) {
      d += ` Q${k + 4},${-10 - random(`${seed}${k}`) * 12} ${k + 9},${random(`${seed}y${k}`) * 4}`;
    }
    x = end + 18;
    d += ` M${x},0`;
    i++;
  }
  return <path d={d} stroke={color} strokeWidth={3} fill="none" opacity={0.75} />;
};
