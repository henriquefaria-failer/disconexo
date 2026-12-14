import React from 'react';
import {interpolate, Easing} from 'remotion';
import '@fontsource/caveat/700.css';
import {MC} from './colors';
import {Big, display, hand} from './BrandV2';
import {StudentBody, Mood} from './Character';

/** Peças visuais compartilhadas dos episódios longos do Mente Composta. */
export const W = 1920;
export const H = 1080;
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** 0..1 com easing, começando em `s` segundos (tempo relativo ao beat). */
export const ease = (t: number, s: number, d = 0.45) => interpolate(t, [s, s + d], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
/** Grupo que aparece com pop a partir de s (em segundos relativos ao beat). */
export const Pop: React.FC<{t: number; s: number; x: number; y: number; children: React.ReactNode}> = ({t, s, x, y, children}) => {
  const p = ease(t, s, 0.35);
  const k = 0.7 + 0.3 * interpolate(p, [0, 0.7, 1], [0, 1.08, 1]);
  return (
    <g transform={`translate(${x},${y}) scale(${k})`} opacity={p}>
      {children}
    </g>
  );
};

export const Hand: React.FC<{x: number; y: number; size: number; fill?: string; children: React.ReactNode; anchor?: 'start' | 'middle' | 'end'}> = ({x, y, size, fill = MC.yellow, children, anchor = 'start'}) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={hand} fontWeight={700} fontSize={size} fill={fill}>
    {children}
  </text>
);

export const Line: React.FC<{d: string; p: number; color?: string; w?: number; dash?: string}> = ({d, p, color = MC.yellow, w = 10, dash}) => (
  <path d={d} pathLength={1} strokeDasharray={dash ?? `${p} 1`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
);

export const Paper: React.FC<{x: number; y: number; w: number; h: number; r?: number; children?: React.ReactNode}> = ({x, y, w, h, r = 0, children}) => (
  <g transform={`translate(${x},${y}) rotate(${r})`}>
    <rect x={0} y={0} width={w} height={h} rx={14} fill={MC.paper} />
    {Array.from({length: Math.floor(h / 36)}).map((_, i) => (
      <line key={i} x1={0} y1={36 * (i + 1)} x2={w} y2={36 * (i + 1)} stroke={MC.grid} strokeWidth={2} />
    ))}
    <line x1={70} y1={0} x2={70} y2={h} stroke={MC.margin} strokeWidth={3} />
    {children}
  </g>
);

/** Eixos de gráfico simples (retenção x tempo). */
export const Axes: React.FC<{x: number; y: number; w: number; h: number; p?: number; xl?: string}> = ({x, y, w, h, p = 1, xl = 'tempo'}) => (
  <g opacity={p}>
    <line x1={x} y1={y} x2={x} y2={y + h} stroke="#c9d1ee" strokeWidth={5} strokeLinecap="round" />
    <line x1={x} y1={y + h} x2={x + w} y2={y + h} stroke="#c9d1ee" strokeWidth={5} strokeLinecap="round" />
    <Hand x={x - 20} y={y - 24} size={46} fill="#c9d1ee">memória</Hand>
    <Hand x={x + w} y={y + h + 64} size={46} fill="#c9d1ee" anchor="end">
      {xl}
    </Hand>
  </g>
);

/** Curva do esquecimento: retenção ~ 0.21 + 0.79*exp(-k x), x de 0 a 1. */
export const forgetPath = (x: number, y: number, w: number, h: number, k = 7, from = 1, n = 80) => {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const r = 0.21 + 0.79 * Math.exp(-k * u);
    pts.push(`${(x + u * w).toFixed(1)},${(y + h - r * from * h).toFixed(1)}`);
  }
  return 'M' + pts.join(' L');
};
export const forgetY = (u: number, y: number, h: number, k = 7) => y + h - (0.21 + 0.79 * Math.exp(-k * u)) * h;

/** Psicólogo do séc. XIX em traço simples (genérico, sem retrato). */
export const OldMan: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={MC.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
    <path d="M-90,300 Q-80,170 0,160 Q80,170 90,300 Z" fill="#3a3f55" />
    <path d="M-20,170 L0,230 L20,170" fill="#fff" />
    <circle cx={0} cy={80} r={70} fill="#e8c4a0" />
    <path d="M-62,96 Q-58,190 0,196 Q58,190 62,96 Q40,130 0,132 Q-40,130 -62,96 Z" fill="#6b5a4a" />
    <path d="M-66,60 Q-60,2 0,0 Q60,2 66,60 Q50,30 0,26 Q-50,30 -66,60 Z" fill="#6b5a4a" />
    <circle cx={-26} cy={78} r={6} fill={MC.ink} />
    <circle cx={26} cy={78} r={6} fill={MC.ink} />
    <circle cx={-26} cy={78} r={20} fill="none" strokeWidth={4} />
    <circle cx={26} cy={78} r={20} fill="none" strokeWidth={4} />
    <line x1={-6} y1={78} x2={6} y2={78} strokeWidth={4} />
  </g>
);

export const Card: React.FC<{x: number; y: number; r: number; label: string; o?: number}> = ({x, y, r, label, o = 1}) => (
  <g transform={`translate(${x},${y}) rotate(${r})`} opacity={o}>
    <rect x={-120} y={-80} width={240} height={160} rx={12} fill={MC.paper} stroke={MC.ink} strokeWidth={5} />
    <text x={0} y={26} textAnchor="middle" fontFamily={display} fontWeight={600} fontSize={84} fill={MC.ink}>
      {label}
    </text>
  </g>
);

export const Clock: React.FC<{x: number; y: number; r: number; a: number}> = ({x, y, r, a}) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={r} fill={MC.paper} stroke={MC.ink} strokeWidth={10} />
    {Array.from({length: 12}).map((_, i) => (
      <line key={i} x1={0} y1={-r + 16} x2={0} y2={-r + 36} stroke={MC.ink} strokeWidth={6} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-r * 0.55} stroke={MC.ink} strokeWidth={10} strokeLinecap="round" transform={`rotate(${a / 12})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.8} stroke={MC.coral} strokeWidth={7} strokeLinecap="round" transform={`rotate(${a})`} />
    <circle r={10} fill={MC.ink} />
  </g>
);

export const Check: React.FC<{x: number; y: number; p: number}> = ({x, y, p}) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-28} y={-28} width={56} height={56} rx={10} fill="none" stroke={MC.paper} strokeWidth={5} />
    <Line d="M-16,0 L-4,14 L20,-16" p={p} color={MC.yellow} w={9} />
  </g>
);

export const Chapter: React.FC<{t: number; n: string; title: string}> = ({t, n, title}) => {
  const p = ease(t, 0, 0.5);
  const out = interpolate(t, [2.6, 3.2], [1, 0], clamp);
  return (
    <g opacity={p * out}>
      <rect x={0} y={0} width={W} height={H} fill={MC.night2} opacity={0.55} />
      <Big x={W / 2} y={470} size={120} fill={MC.yellow} anchor="middle">
        {n}
      </Big>
      <Big x={W / 2} y={620} size={92} fill="#fff" anchor="middle">
        {title}
      </Big>
    </g>
  );
};

export type BeatFn = (t: number, d: number) => React.ReactNode;
export type Beat = {at: number; chapter?: string; el: BeatFn};

export const Char = ({t, mood, x, y, s = 0.62, flip}: {t: number; mood: Mood; x: number; y: number; s?: number; flip?: boolean}) => {
  const p = ease(t, 0, 0.5);
  const bob = Math.sin(t * 2.2) * 4;
  return (
    <g opacity={p} transform={`translate(0,${(1 - p) * 60 + bob})`}>
      <StudentBody mood={mood} x={x} y={y} scale={s} flip={flip} />
    </g>
  );
};

