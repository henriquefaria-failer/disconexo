import React from 'react';
import {random} from 'remotion';

/* Personagens de Ele Voltou, em silhueta, desenhados em torno de (0,0) = pés no chão. */

export const INK = '#04070b';

/** Renato em pé, encharcado. rim = cor da luz de recorte. machete = facão na mão direita. */
export const Renato: React.FC<{rim?: string; rimO?: number; machete?: boolean; fill?: string}> = ({
  rim = '#9fc3e6',
  rimO = 0.8,
  machete = false,
  fill = INK,
}) => (
  <g>
    {/* pernas */}
    <path d="M-62,0 L-50,-430 L-6,-430 L-14,0 Z M14,0 L6,-430 L50,-430 L62,0 Z" fill={fill} />
    {/* tronco: camisa molhada colada */}
    <path d="M-92,-420 C-100,-560 -96,-700 -70,-760 L70,-760 C96,-700 100,-560 92,-420 Z" fill={fill} />
    {/* braços pendendo */}
    <path d="M-80,-740 C-118,-640 -124,-520 -116,-400" stroke={fill} strokeWidth={40} strokeLinecap="round" fill="none" />
    <path d="M80,-740 C118,-640 124,-520 116,-400" stroke={fill} strokeWidth={40} strokeLinecap="round" fill="none" />
    {machete ? (
      <g transform="translate(116,-392) rotate(8)">
        <rect x={-9} y={-10} width={18} height={46} rx={5} fill="#2a1a10" />
        <path d="M-7,34 L-12,250 C-12,270 6,282 14,262 L9,34 Z" fill="#5d6670" />
        <path d="M9,40 L13,250" stroke="#c9d3dc" strokeWidth={3} opacity={0.7} />
      </g>
    ) : null}
    {/* pescoço e cabeça */}
    <rect x={-20} y={-800} width={40} height={50} fill={fill} />
    <ellipse cx={0} cy={-852} rx={52} ry={62} fill={fill} />
    {/* cabelo grudado */}
    <path d="M-54,-860 C-50,-930 50,-934 56,-858 C40,-890 -30,-896 -54,-860 Z" fill={fill} />
    {/* luz de recorte */}
    <g stroke={rim} strokeWidth={5} fill="none" opacity={rimO}>
      <path d="M54,-870 C58,-840 50,-812 26,-798" />
      <path d="M72,-756 C98,-690 102,-560 92,-420" />
      <path d="M120,-730 C128,-620 130,-520 122,-404" />
      <path d="M52,-420 L62,0" />
    </g>
  </g>
);

/** Gotas escorrendo de uma silhueta (seed fixa, f = frame). */
export const Drips: React.FC<{f: number; x0: number; x1: number; y0: number; y1: number; n?: number; color?: string}> = ({
  f,
  x0,
  x1,
  y0,
  y1,
  n = 14,
  color = '#9fc3e6',
}) => (
  <g>
    {new Array(n).fill(0).map((_, i) => {
      const per = 26 + random(`dp${i}`) * 30;
      const ph = ((f + random(`do${i}`) * per) % per) / per;
      const x = x0 + random(`dx${i}`) * (x1 - x0);
      const y = y0 + random(`dy${i}`) * (y1 - y0) * 0.6 + ph * (y1 - y0) * 0.5;
      return <ellipse key={i} cx={x} cy={y} rx={3} ry={7} fill={color} opacity={0.55 * (1 - ph)} />;
    })}
  </g>
);

/** Júlia de costas (cabelo comprido, camiseta larga). */
export const JuliaBack: React.FC<{rim?: string; rimO?: number; fill?: string}> = ({rim = '#e8a23a', rimO = 0.6, fill = INK}) => (
  <g>
    <path d="M-60,0 C-70,-160 -80,-300 -84,-420 L84,-420 C80,-300 70,-160 60,0 Z" fill={fill} />
    <path d="M-84,-420 C-90,-540 -80,-620 -60,-660 L60,-660 C80,-620 90,-540 84,-420 Z" fill={fill} />
    <path d="M-74,-640 C-110,-560 -116,-470 -110,-380" stroke={fill} strokeWidth={34} strokeLinecap="round" fill="none" />
    <path d="M74,-640 C110,-560 116,-470 110,-380" stroke={fill} strokeWidth={34} strokeLinecap="round" fill="none" />
    <rect x={-17} y={-700} width={34} height={44} fill={fill} />
    <ellipse cx={0} cy={-744} rx={46} ry={56} fill={fill} />
    {/* cabelo comprido sobre as costas */}
    <path d="M-50,-770 C-70,-700 -74,-610 -60,-520 L60,-520 C74,-610 70,-700 50,-770 C30,-806 -30,-806 -50,-770 Z" fill={fill} />
    <g stroke={rim} strokeWidth={4} fill="none" opacity={rimO}>
      <path d="M-52,-770 C-72,-700 -76,-610 -62,-520" />
      <path d="M-86,-430 C-92,-300 -76,-160 -62,0" />
    </g>
  </g>
);

/** Téo, 8 anos, correndo/abraçando. lean: inclinação pra frente em graus. */
export const Teo: React.FC<{lean?: number; arms?: number; rim?: string; fill?: string}> = ({lean = 0, arms = 0, rim = '#e8a23a', fill = INK}) => (
  <g transform={`rotate(${lean})`}>
    <path d="M-30,0 L-24,-200 L-2,-200 L-6,0 Z M6,0 L2,-200 L24,-200 L30,0 Z" fill={fill} />
    <path d="M-46,-196 C-50,-270 -46,-330 -34,-360 L34,-360 C46,-330 50,-270 46,-196 Z" fill={fill} />
    {/* braços: arms 0 = ao lado do corpo, 1 = estendidos pra frente */}
    <g transform={`rotate(${-arms * 80} 38 -340)`}>
      <path d="M38,-340 C50,-290 52,-250 50,-210" stroke={fill} strokeWidth={20} strokeLinecap="round" fill="none" />
    </g>
    <g transform={`rotate(${-arms * 70} -38 -340)`}>
      <path d="M-38,-340 C-50,-290 -52,-250 -50,-210" stroke={fill} strokeWidth={20} strokeLinecap="round" fill="none" />
    </g>
    <ellipse cx={0} cy={-400} rx={40} ry={44} fill={fill} />
    <path d="M-40,-410 C-40,-456 40,-462 42,-408 C30,-430 -20,-436 -40,-410 Z" fill={fill} />
    <path d="M40,-410 C44,-386 36,-366 20,-358 M46,-330 C50,-280 48,-240 46,-196" stroke={rim} strokeWidth={3} fill="none" opacity={0.6} />
  </g>
);

/** Pipoca, vira-lata médio, agachado rosnando. snarl 0..1. */
export const Dog: React.FC<{snarl?: number; eyes?: number; fill?: string}> = ({snarl = 1, eyes = 1, fill = INK}) => (
  <g>
    {/* corpo agachado */}
    <path d="M-220,0 C-240,-70 -200,-140 -110,-150 L80,-150 C140,-150 170,-110 170,-60 L170,0 Z" fill={fill} />
    {/* rabo entre as pernas */}
    <path d="M-210,-40 C-250,-20 -240,20 -190,10" stroke={fill} strokeWidth={18} strokeLinecap="round" fill="none" />
    {/* pernas da frente */}
    <path d="M120,-40 L140,0 M80,-40 L96,0" stroke={fill} strokeWidth={26} strokeLinecap="round" />
    {/* cabeça baixa, focinho curto */}
    <path d="M100,-150 C110,-230 190,-262 240,-236 C270,-220 282,-196 286,-176 L312,-160 C322,-146 316,-126 298,-122 L262,-114 C236,-92 170,-86 130,-104 Z" fill={fill} />
    {/* orelhas pra trás */}
    <path d="M170,-236 L120,-262 L156,-206 Z M204,-246 L176,-292 L196,-222 Z" fill={fill} />
    {/* boca rosnando */}
    <path d={`M262,-120 L306,${-124 + snarl * 6}`} stroke="#000" strokeWidth={5} />
    {new Array(4).fill(0).map((_, i) => (
      <path key={i} d={`M${268 + i * 9},-121 l3,${6 * snarl} l3,${-6 * snarl}`} fill="#d8d2c4" opacity={snarl} />
    ))}
    {/* olhos refletindo */}
    <circle cx={238} cy={-196} r={7} fill="#e8d27a" opacity={eyes} />
    <circle cx={238} cy={-196} r={18} fill="#e8d27a" opacity={eyes * 0.18} />
  </g>
);
