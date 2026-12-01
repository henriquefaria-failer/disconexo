import React from 'react';
import {random} from 'remotion';
import {C} from './style';

/* ------------------------------------------------------------------ */
/* Personagens em peças (cutout). Todos desenhados em torno de (0,0)   */
/* e posicionados com <g transform>.                                    */
/* ------------------------------------------------------------------ */

/** Matinta em forma de pássaro. open: 0 = asas fechadas, 1 = abertas. */
export const Bird: React.FC<{open: number; fill?: string; eye?: number}> = ({open, fill = C.ink, eye = 0}) => {
  const a = open * 70; // ângulo das asas
  return (
    <g>
      {/* asa de trás */}
      <g transform={`rotate(${-a * 0.9} -10 -40)`}>
        <path d="M-10,-40 C-90,-80 -190,-70 -260,-20 C-200,-30 -150,-10 -120,10 C-170,0 -200,20 -230,50 C-150,20 -80,20 -20,10 Z" fill={fill} opacity={0.85} />
      </g>
      {/* corpo */}
      <path
        d="M-40,-60 C-30,-120 40,-130 60,-90 C80,-60 70,-20 60,10 C50,50 20,90 0,130 L-20,150 L-35,128 C-60,90 -70,20 -55,-20 Z"
        fill={fill}
      />
      {/* cabeça e bico */}
      <path d="M20,-120 C40,-150 80,-145 90,-118 L118,-108 L88,-100 C80,-84 50,-80 30,-90 Z" fill={fill} />
      {/* cauda */}
      <path d="M-20,140 L-60,230 L-10,190 L10,235 L15,150 Z" fill={fill} />
      {/* pés */}
      <path d="M-5,125 L-15,165 M15,120 L22,165" stroke={fill} strokeWidth={8} strokeLinecap="round" />
      {/* asa da frente */}
      <g transform={`rotate(${-a} 10 -50)`}>
        <path d="M10,-50 C-40,-60 -120,-40 -170,20 C-110,0 -80,10 -60,30 C-100,40 -120,70 -130,100 C-60,60 -20,50 30,20 Z" fill={fill} />
      </g>
      {/* olho que reflete a luz */}
      {eye > 0 ? <circle cx={62} cy={-118} r={7} fill={C.amber} opacity={eye} /> : null}
    </g>
  );
};

/** Lúcia em pé, segurando a mala (silhueta com luz de recorte). */
export const LuciaStanding: React.FC<{rim?: string; breathe?: number}> = ({rim = C.amber, breathe = 0}) => (
  <g>
    {/* pernas */}
    <path d="M-28,170 L-34,330 L-14,330 L-6,180 Z M8,180 L14,330 L34,330 L26,170 Z" fill={C.ink} />
    {/* vestido / corpo */}
    <path d={`M-40,${-40 - breathe} C-60,40 -70,120 -70,190 L70,190 C70,120 60,40 40,${-40 - breathe} Z`} fill={C.ink} />
    {/* braço com mala */}
    <path d="M42,-30 C60,20 66,80 64,120" stroke={C.ink} strokeWidth={22} strokeLinecap="round" fill="none" />
    <rect x={40} y={118} width={92} height={120} rx={10} fill="#0d0f13" />
    <path d="M68,118 C68,100 104,100 104,118" stroke="#0d0f13" strokeWidth={8} fill="none" />
    {/* outro braço */}
    <path d="M-42,-30 C-58,20 -62,80 -58,130" stroke={C.ink} strokeWidth={22} strokeLinecap="round" fill="none" />
    {/* pescoço e cabeça */}
    <rect x={-12} y={-70} width={24} height={36} fill={C.ink} />
    <ellipse cx={0} cy={-110} rx={44} ry={52} fill={C.ink} />
    {/* cabelo preso */}
    <path d="M-44,-120 C-40,-170 40,-175 46,-118 C30,-140 -20,-145 -44,-120 Z" fill={C.ink} />
    <circle cx={-38} cy={-150} r={22} fill={C.ink} />
    {/* luz de recorte */}
    <path d="M44,-118 C46,-90 40,-70 20,-60 M40,-40 C60,40 70,120 70,190" stroke={rim} strokeWidth={4} fill="none" opacity={0.75} />
  </g>
);

/** Rede com Lúcia deitada. sway: deslocamento lateral. */
export const Hammock: React.FC<{sway: number}> = ({sway}) => (
  <g>
    {/* cordas */}
    <path d={`M-420,-160 L-300,${-10 + sway * 0.2}`} stroke="#3a2a1a" strokeWidth={6} />
    <path d={`M420,-160 L300,${-10 + sway * 0.2}`} stroke="#3a2a1a" strokeWidth={6} />
    {/* tecido */}
    <path
      d={`M-300,${-10 + sway * 0.2} C-200,${150 + sway} 200,${150 + sway} 300,${-10 + sway * 0.2} C200,${90 + sway} -200,${90 + sway} -300,${-10 + sway * 0.2} Z`}
      fill="#5a2a1e"
    />
    {/* listras da rede */}
    <path d={`M-260,${30 + sway * 0.5} C-150,${130 + sway} 150,${130 + sway} 260,${30 + sway * 0.5}`} stroke="#8a5a2a" strokeWidth={6} fill="none" opacity={0.6} />
    {/* corpo de Lúcia */}
    <path d={`M-200,${40 + sway} C-100,${70 + sway} 100,${70 + sway} 200,${50 + sway} L210,${80 + sway} C100,${110 + sway} -100,${110 + sway} -190,${80 + sway} Z`} fill={C.ink} />
    <ellipse cx={-215} cy={35 + sway} rx={40} ry={36} fill={C.ink} />
    {/* tecido por cima (perna coberta) */}
    <path d={`M-120,${88 + sway} C0,${135 + sway} 160,${120 + sway} 250,${40 + sway} C160,${100 + sway} 0,${105 + sway} -120,${88 + sway} Z`} fill="#4a2018" />
  </g>
);

/** Rosto de Lúcia em perfil (olhando para a direita). eyeOpen 0..1. */
export const LuciaProfile: React.FC<{eyeOpen: number; light: string}> = ({eyeOpen, light}) => (
  <g>
    {/* cabelo e nuca */}
    <path d="M-420,-520 C-300,-700 60,-720 180,-520 C120,-560 -60,-560 -140,-420 C-220,-260 -200,0 -240,420 L-520,420 C-560,100 -520,-360 -420,-520 Z" fill={C.ink} />
    {/* perfil do rosto */}
    <path
      d="M180,-520 C230,-440 240,-360 230,-300 C228,-270 250,-240 300,-160 C312,-140 300,-126 270,-120 C268,-96 276,-86 268,-70 C280,-60 284,-40 266,-30 C262,-6 270,10 262,30 C240,80 180,100 120,110 C110,180 100,280 110,420 L-240,420 C-200,0 -220,-260 -140,-420 C-60,-560 120,-560 180,-520 Z"
      fill="#0a0d12"
    />
    {/* luz de recorte no perfil */}
    <path
      d="M180,-520 C230,-440 240,-360 230,-300 C228,-270 250,-240 300,-160 C312,-140 300,-126 270,-120 C268,-96 276,-86 268,-70 C280,-60 284,-40 266,-30 C262,-6 270,10 262,30 C240,80 180,100 120,110"
      stroke={light}
      strokeWidth={6}
      fill="none"
      opacity={0.85}
    />
    {/* olho */}
    <g transform="translate(170,-270)">
      <path d={`M-40,0 C-20,${-24 * eyeOpen} 20,${-26 * eyeOpen} 44,0 C20,${14 * eyeOpen} -20,${14 * eyeOpen} -40,0 Z`} fill="#c9c2b4" opacity={0.9} />
      {eyeOpen > 0.3 ? <circle cx={14} cy={-2} r={12 * eyeOpen} fill={C.ink} /> : null}
      {eyeOpen > 0.3 ? <circle cx={20} cy={-7} r={3.5} fill="#fff" /> : null}
      {/* pálpebra */}
      <path d="M-46,2 C-20,-30 24,-32 50,0" stroke="#0a0d12" strokeWidth={8} fill="none" />
    </g>
    {/* sobrancelha */}
    <path d="M120,-330 C150,-352 196,-354 226,-332" stroke="#05070a" strokeWidth={14} strokeLinecap="round" fill="none" />
  </g>
);

/** Lúcia de frente, meio sorriso, olhando para a janela (busto). */
export const LuciaFront: React.FC<{smile: number; light: string}> = ({smile, light}) => (
  <g>
    {/* cabelo atrás */}
    <path d="M-230,-300 C-260,-560 260,-560 230,-300 C250,-100 260,120 220,320 L-220,320 C-260,120 -250,-100 -230,-300 Z" fill={C.ink} />
    {/* ombros */}
    <path d="M-420,560 C-400,380 -260,320 -120,300 L120,300 C260,320 400,380 420,560 Z" fill="#0a0d12" />
    {/* pescoço */}
    <path d="M-60,140 L-70,320 L70,320 L60,140 Z" fill="#14100e" />
    {/* rosto */}
    <path d="M-170,-250 C-180,-430 180,-430 170,-250 C168,-120 140,40 80,130 C40,180 -40,180 -80,130 C-140,40 -168,-120 -170,-250 Z" fill="#1d1612" />
    {/* luz lateral (janela) */}
    <path d="M170,-250 C168,-120 140,40 80,130 C40,180 0,175 -10,170 C60,120 120,0 140,-250 C140,-330 120,-370 100,-390 C150,-370 172,-320 170,-250 Z" fill={light} opacity={0.35} />
    {/* franja */}
    <path d="M-175,-240 C-150,-420 150,-440 175,-240 C110,-330 -40,-350 -175,-240 Z" fill={C.ink} />
    {/* olhos */}
    <ellipse cx={-70} cy={-170} rx={30} ry={14} fill="#bdb5a6" />
    <ellipse cx={70} cy={-170} rx={30} ry={14} fill="#bdb5a6" />
    <circle cx={-62} cy={-170} r={11} fill={C.ink} />
    <circle cx={78} cy={-170} r={11} fill={C.ink} />
    <circle cx={-58} cy={-174} r={3} fill="#fff" />
    <circle cx={82} cy={-174} r={3} fill="#fff" />
    <path d="M-110,-212 C-80,-228 -40,-226 -24,-214 M24,-214 C40,-226 80,-228 110,-212" stroke={C.ink} strokeWidth={10} strokeLinecap="round" fill="none" />
    {/* nariz */}
    <path d="M0,-150 C4,-100 18,-70 6,-58 C-2,-54 -12,-56 -18,-60" stroke="#0a0806" strokeWidth={5} fill="none" opacity={0.7} />
    {/* boca: meio sorriso de um lado */}
    <path d={`M-48,10 C-20,${18 + smile * 6} 20,${16 + smile * 4} 50,${4 - smile * 16}`} stroke="#3a1612" strokeWidth={9} strokeLinecap="round" fill="none" />
  </g>
);

/** Seu Dico: silhueta com chapéu de palha segurando lanterna. */
export const Dico: React.FC<{armAngle?: number}> = ({armAngle = 0}) => (
  <g>
    <path d="M-60,-20 C-70,80 -76,200 -70,300 L70,300 C76,200 70,80 60,-20 C40,-40 -40,-40 -60,-20 Z" fill={C.ink} />
    <ellipse cx={0} cy={-70} rx={36} ry={42} fill={C.ink} />
    {/* chapéu */}
    <ellipse cx={0} cy={-100} rx={96} ry={18} fill={C.ink} />
    <path d="M-44,-104 C-40,-150 40,-150 44,-104 Z" fill={C.ink} />
    {/* braço com lanterna */}
    <g transform={`rotate(${armAngle} 50 0)`}>
      <path d="M50,0 L150,30" stroke={C.ink} strokeWidth={26} strokeLinecap="round" />
      <rect x={140} y={14} width={46} height={30} rx={6} fill="#1a1a1a" />
      <circle cx={188} cy={29} r={12} fill="#fff6d8" />
    </g>
  </g>
);

/** Lamparina com chama tremulante. */
export const Lamp: React.FC<{frame: number; scale?: number}> = ({frame, scale = 1}) => {
  const j = random(`lamp${Math.floor(frame / 2)}`);
  const h = 46 + j * 14;
  const sway = Math.sin(frame * 0.4) * 4;
  return (
    <g transform={`scale(${scale})`}>
      <circle cx={0} cy={-40} r={220} fill="url(#lampGlow)" opacity={0.55 + j * 0.15} />
      <path d={`M0,${-30 - h} C${14 + sway},${-40 - h * 0.6} 16,-34 0,-24 C-16,-34 ${-12 + sway},${-40 - h * 0.6} 0,${-30 - h} Z`} fill="#ffd27a" />
      <path d={`M0,${-30 - h * 0.6} C8,-44 8,-32 0,-26 C-8,-32 -8,-44 0,${-30 - h * 0.6} Z`} fill="#fff4d0" />
      {/* corpo de lata */}
      <path d="M-34,-20 L34,-20 L40,60 L-40,60 Z" fill="#2b2620" />
      <rect x={-10} y={-30} width={20} height={12} fill="#3a342c" />
    </g>
  );
};

/** Árvore de silhueta (copa irregular). */
export const Tree: React.FC<{seed: string; h: number; fill: string}> = ({seed, h, fill}) => {
  const lobes = new Array(9).fill(0).map((_, i) => {
    const ang = (i / 9) * Math.PI * 2;
    const r = h * (0.18 + random(`${seed}l${i}`) * 0.1);
    const cx = Math.cos(ang) * h * 0.16;
    const cy = -h * 0.72 + Math.sin(ang) * h * 0.14;
    return <circle key={i} cx={cx} cy={cy} r={r} fill={fill} />;
  });
  return (
    <g>
      <path d={`M-${h * 0.03},0 L-${h * 0.015},-${h * 0.6} L${h * 0.015},-${h * 0.6} L${h * 0.03},0 Z`} fill={fill} />
      {lobes}
    </g>
  );
};

/** Palmeira (açaí) de silhueta. */
export const Palm: React.FC<{h: number; fill: string; sway?: number}> = ({h, fill, sway = 0}) => {
  const top = {x: sway, y: -h};
  const fronds = new Array(8).fill(0).map((_, i) => {
    const ang = -Math.PI / 2 + (i - 3.5) * 0.42;
    const len = h * 0.28;
    const ex = top.x + Math.cos(ang) * len;
    const ey = top.y + Math.sin(ang) * len * 0.6 + len * 0.35;
    const mx = top.x + Math.cos(ang) * len * 0.5;
    const my = top.y + Math.sin(ang) * len * 0.5 - 10;
    return <path key={i} d={`M${top.x},${top.y} Q${mx},${my} ${ex},${ey}`} stroke={fill} strokeWidth={h * 0.018} fill="none" strokeLinecap="round" />;
  });
  return (
    <g>
      <path d={`M0,0 Q${sway * 0.3},${-h * 0.5} ${top.x},${top.y}`} stroke={fill} strokeWidth={h * 0.02} fill="none" />
      {fronds}
    </g>
  );
};

/** Casa de palafita. light: 0..1 janela acesa. */
export const StiltHouse: React.FC<{w: number; fill: string; light?: number}> = ({w, fill, light = 0}) => {
  const hh = w * 0.55;
  return (
    <g>
      {/* estacas */}
      {[0.1, 0.35, 0.65, 0.9].map((p, i) => (
        <rect key={i} x={-w / 2 + w * p - 5} y={0} width={10} height={w * 0.35} fill={fill} />
      ))}
      {/* corpo */}
      <rect x={-w / 2} y={-hh} width={w} height={hh} fill={fill} />
      {/* telhado */}
      <path d={`M${-w / 2 - w * 0.08},${-hh} L0,${-hh - w * 0.32} L${w / 2 + w * 0.08},${-hh} Z`} fill={fill} />
      {/* janela */}
      <rect x={w * 0.1} y={-hh * 0.75} width={w * 0.22} height={hh * 0.38} fill={light > 0 ? C.amber : '#05080c'} opacity={light > 0 ? 0.35 + light * 0.6 : 1} />
      {light > 0 ? <circle cx={w * 0.21} cy={-hh * 0.56} r={w * 0.35} fill="url(#lampGlow)" opacity={light * 0.5} /> : null}
    </g>
  );
};

/** Gradientes compartilhados (colocar uma vez dentro de cada <svg>). */
export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="lampGlow">
      <stop offset="0%" stopColor={C.amber} stopOpacity={0.9} />
      <stop offset="40%" stopColor={C.amber} stopOpacity={0.25} />
      <stop offset="100%" stopColor={C.amber} stopOpacity={0} />
    </radialGradient>
    <radialGradient id="moonGlow">
      <stop offset="0%" stopColor="#dfe8f2" stopOpacity={0.9} />
      <stop offset="25%" stopColor={C.moon} stopOpacity={0.35} />
      <stop offset="100%" stopColor={C.moon} stopOpacity={0} />
    </radialGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor="#fff6d8" stopOpacity={0.7} />
      <stop offset="100%" stopColor="#fff6d8" stopOpacity={0} />
    </linearGradient>
  </defs>
);
