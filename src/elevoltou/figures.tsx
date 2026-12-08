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

/** Júlia de perfil (olhando pra direita), meio corpo, com rosto e cabelo detalhados.
 *  light: cor da luz que bate no rosto; eye: abertura do olho 0..1. Origem = base do busto. */
export const JuliaProfile: React.FC<{light?: string; eye?: number; skin?: string; shirt?: string}> = ({
  light = '#f0b46a',
  eye = 1,
  skin = '#8a5a3c',
  shirt = '#3f5a6e',
}) => (
  <g>
    <defs>
      <linearGradient id="jSkin" x1="1" y1="0" x2="0" y2="0">
        <stop offset="0%" stopColor={light} stopOpacity={0.95} />
        <stop offset="35%" stopColor={skin} />
        <stop offset="100%" stopColor="#2a1810" />
      </linearGradient>
      <linearGradient id="jShirt" x1="1" y1="0" x2="0" y2="0">
        <stop offset="0%" stopColor="#7e98ab" />
        <stop offset="45%" stopColor={shirt} />
        <stop offset="100%" stopColor="#141c24" />
      </linearGradient>
      <linearGradient id="jHair" x1="1" y1="0" x2="0" y2="0">
        <stop offset="0%" stopColor="#4a2c1a" />
        <stop offset="30%" stopColor="#1a0f0a" />
        <stop offset="100%" stopColor="#080504" />
      </linearGradient>
    </defs>
    {/* ombros e camiseta */}
    <path d="M-230,0 C-230,-170 -170,-250 -60,-270 L90,-270 C190,-250 240,-170 240,0 Z" fill="url(#jShirt)" />
    <path d="M40,-268 C60,-240 80,-236 100,-262" stroke="#26343f" strokeWidth={6} fill="none" />
    {/* pescoço */}
    <path d="M-10,-280 L-14,-360 L66,-370 L70,-270 Z" fill="url(#jSkin)" />
    {/* cabelo de trás, comprido, caindo nas costas */}
    <path d="M-120,-560 C-190,-480 -200,-330 -180,-170 C-170,-120 -120,-110 -90,-150 C-80,-260 -60,-380 -30,-440 Z" fill="url(#jHair)" />
    {/* rosto de perfil */}
    <path
      d="M-60,-600 C10,-650 110,-640 140,-560 C150,-530 148,-505 158,-486 C168,-470 170,-458 156,-452 C150,-436 152,-420 144,-410
         C150,-400 146,-388 134,-386 C132,-366 122,-350 96,-346 C70,-344 46,-350 30,-330 L-40,-330 C-80,-400 -90,-520 -60,-600 Z"
      fill="url(#jSkin)"
    />
    {/* sobrancelha e olho */}
    <path d="M86,-540 C100,-548 116,-548 128,-540" stroke="#1a0f0a" strokeWidth={7} strokeLinecap="round" fill="none" />
    <path d={`M96,${-514} C106,${-514 - 8 * eye} 120,${-514 - 8 * eye} 128,-512 C120,${-512 + 5 * eye} 106,${-512 + 5 * eye} 96,-514 Z`} fill="#f2e6d8" />
    <circle cx={118} cy={-513} r={5.5 * Math.max(eye, 0.15)} fill="#1a0f0a" />
    <path d="M94,-516 C108,-526 122,-524 130,-514" stroke="#1a0f0a" strokeWidth={3} fill="none" />
    {/* boca e narina */}
    <path d="M118,-406 C126,-404 132,-404 138,-408" stroke="#4a2418" strokeWidth={4} strokeLinecap="round" fill="none" />
    <path d="M140,-462 C146,-458 150,-458 152,-462" stroke="#4a2418" strokeWidth={3} fill="none" />
    {/* orelha */}
    <path d="M-6,-500 C-24,-500 -28,-470 -10,-456 C0,-452 6,-470 -6,-500 Z" fill={skin} />
    {/* franja e cabelo da frente, cobrindo a orelha */}
    <path d="M-80,-560 C-60,-660 100,-680 150,-580 C110,-610 60,-616 20,-590 C10,-560 -10,-520 -20,-430 C-40,-380 -60,-360 -70,-300 C-110,-380 -110,-480 -80,-560 Z" fill="url(#jHair)" />
    <path d="M30,-640 C90,-640 136,-610 150,-580" stroke={light} strokeWidth={4} fill="none" opacity={0.5} />
  </g>
);
