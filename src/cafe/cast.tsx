import React from 'react';
import {useCurrentFrame} from 'remotion';

/* Elenco fixo do Café da Firma. Personagens em plano médio (cintura para cima),
   desenhados em torno de (0,0): cabeça centrada em (0,-330), ombros em y≈-120, cintura em y≈420. */

export type Expr = 'neutral' | 'smile' | 'smirk' | 'angry' | 'sad' | 'shock' | 'cold' | 'cry';

export type Look = {
  skin: string;
  skinShade: string;
  hair: string;
  hairStyle: 'caio' | 'marina' | 'vera' | 'lu' | 'man2' | 'woman2';
  top: string; // camisa / blusa
  jacket?: string; // blazer / paletó
  tie?: string;
  lips?: string;
  glasses?: boolean;
  badge?: boolean;
};

export const LOOKS: Record<string, Look> = {
  caio: {skin: '#d9a27e', skinShade: '#b9805f', hair: '#1d1512', hairStyle: 'caio', top: '#f1ece2', jacket: '#262a33', tie: '#9b1b25', badge: true},
  marina: {skin: '#c98b66', skinShade: '#a86d4c', hair: '#5a2316', hairStyle: 'marina', top: '#b3202a', jacket: '#1f1f22', lips: '#8e1d22', badge: true},
  vera: {skin: '#e7bfa0', skinShade: '#c79c7e', hair: '#d7d2cb', hairStyle: 'vera', top: '#0f0f10', jacket: '#3a3a40', lips: '#5b1b22'},
  lu: {skin: '#8a5a3c', skinShade: '#6e4430', hair: '#1a1210', hairStyle: 'lu', top: '#e8a33a', glasses: true, lips: '#7a2b2b', badge: true},
  extra1: {skin: '#d9a27e', skinShade: '#b9805f', hair: '#3a2a20', hairStyle: 'man2', top: '#6b7a8c'},
  extra2: {skin: '#b77c58', skinShade: '#955f41', hair: '#2a1a14', hairStyle: 'woman2', top: '#4d6b5e'},
};

const brows: Record<Expr, [number, number]> = {
  // [inclinação, altura] — inclinação positiva = sobrancelha franzida (bravo)
  neutral: [0, 0],
  smile: [-4, -4],
  smirk: [6, 0],
  angry: [16, 6],
  sad: [-16, -6],
  shock: [-6, -16],
  cold: [6, 4],
  cry: [-18, -6],
};

const Mouth: React.FC<{e: Expr; open: number; lips?: string}> = ({e, open, lips}) => {
  const lc = lips ?? '#7a3b2c';
  if (open > 0.05) {
    const h = 6 + open * 26;
    return <ellipse cx={0} cy={-232} rx={24 - open * 4} ry={h / 2} fill="#3a1414" stroke={lc} strokeWidth={5} />;
  }
  switch (e) {
    case 'smile':
      return <path d="M-30,-238 C-14,-218 14,-218 30,-238" stroke={lc} strokeWidth={7} fill="none" strokeLinecap="round" />;
    case 'smirk':
      return <path d="M-24,-232 C-6,-230 14,-232 30,-244" stroke={lc} strokeWidth={7} fill="none" strokeLinecap="round" />;
    case 'sad':
    case 'cry':
      return <path d="M-26,-226 C-12,-240 12,-240 26,-226" stroke={lc} strokeWidth={7} fill="none" strokeLinecap="round" />;
    case 'shock':
      return <ellipse cx={0} cy={-230} rx={14} ry={18} fill="#3a1414" />;
    case 'angry':
    case 'cold':
      return <path d="M-26,-232 L26,-232" stroke={lc} strokeWidth={7} strokeLinecap="round" />;
    default:
      return <path d="M-24,-234 C-8,-228 8,-228 24,-234" stroke={lc} strokeWidth={7} fill="none" strokeLinecap="round" />;
  }
};

const HairBack: React.FC<{l: Look}> = ({l}) => {
  switch (l.hairStyle) {
    case 'marina':
      return <path d="M-150,-380 C-190,-200 -200,-60 -170,60 C-120,90 -90,40 -100,-40 L100,-40 C90,40 120,90 170,60 C200,-60 190,-200 150,-380 Z" fill={l.hair} />;
    case 'lu':
      return (
        <g fill={l.hair}>
          {Array.from({length: 14}).map((_, i) => {
            const a = (i / 14) * Math.PI * 2;
            return <circle key={i} cx={Math.cos(a) * 140} cy={-360 + Math.sin(a) * 120} r={78} />;
          })}
        </g>
      );
    case 'woman2':
      return <path d="M-130,-380 C-160,-260 -160,-160 -130,-110 L130,-110 C160,-160 160,-260 130,-380 Z" fill={l.hair} />;
    default:
      return null;
  }
};

const HairFront: React.FC<{l: Look}> = ({l}) => {
  switch (l.hairStyle) {
    case 'caio':
      return <path d="M-122,-360 C-130,-470 -40,-500 30,-484 C110,-470 140,-420 124,-350 C110,-390 80,-420 30,-420 C-20,-410 -70,-400 -100,-380 C-110,-370 -116,-366 -122,-360 Z" fill={l.hair} />;
    case 'marina':
      return <path d="M-128,-330 C-140,-470 -20,-510 60,-480 C140,-450 150,-380 128,-300 C110,-380 60,-430 -10,-420 C-60,-410 -110,-380 -128,-330 Z" fill={l.hair} />;
    case 'vera':
      return (
        <g fill={l.hair}>
          <path d="M-136,-300 C-150,-470 -30,-510 50,-490 C140,-470 160,-380 140,-300 L150,-240 C120,-250 120,-300 118,-350 C80,-420 -60,-430 -110,-350 C-120,-300 -116,-260 -146,-240 Z" />
        </g>
      );
    case 'lu':
      return <path d="M-120,-340 C-110,-430 -40,-460 20,-456 C90,-450 130,-410 122,-340 C90,-400 -60,-410 -120,-340 Z" fill={l.hair} />;
    case 'man2':
      return <path d="M-120,-350 C-120,-450 -40,-480 20,-474 C100,-466 130,-420 122,-350 C100,-400 -80,-410 -120,-350 Z" fill={l.hair} />;
    case 'woman2':
      return <path d="M-126,-330 C-136,-460 -20,-490 50,-470 C130,-450 140,-380 126,-330 C90,-400 -70,-420 -126,-330 Z" fill={l.hair} />;
  }
};

/** Pessoa em plano médio. talk: fala ativa (boca anima); look: olhar -1..1; tilt em graus. */
export const Person: React.FC<{
  who: keyof typeof LOOKS | Look;
  e?: Expr;
  talk?: boolean;
  look?: number;
  tilt?: number;
  seed?: number;
  arm?: 'down' | 'cross' | 'cup' | 'phone' | 'paper' | 'point';
  silhouette?: string;
}> = ({who, e = 'neutral', talk = false, look = 0, tilt = 0, seed = 0, arm = 'down', silhouette}) => {
  const f = useCurrentFrame();
  const l = typeof who === 'string' ? LOOKS[who] : who;
  const open = talk ? Math.max(0, Math.sin(f * 0.9 + seed) * 0.6 + Math.sin(f * 0.43 + seed * 2) * 0.5) : 0;
  const blinkPhase = (f + seed * 37) % 110;
  const blink = blinkPhase < 4 ? 0.1 : 1;
  const breathe = Math.sin((f + seed * 20) / 22) * 4;
  const [bt, bh] = brows[e];
  const ex = look * 12;
  const sil = silhouette;
  const S = (c: string) => sil ?? c;
  return (
    <g transform={`translate(0,${breathe * 0.5})`}>
      {!sil ? <HairBack l={l} /> : <g opacity={1}>{l.hairStyle === 'marina' || l.hairStyle === 'lu' || l.hairStyle === 'woman2' ? <g fill={sil}><HairBack l={{...l, hair: sil}} /></g> : null}</g>}
      {/* tronco */}
      <path d="M-230,520 C-240,200 -220,-40 -160,-90 C-110,-130 -60,-140 0,-140 C60,-140 110,-130 160,-90 C220,-40 240,200 230,520 Z" fill={S(l.top)} />
      {l.jacket ? (
        <g fill={S(l.jacket)}>
          <path d="M-232,520 C-242,200 -222,-40 -160,-90 C-120,-122 -80,-134 -40,-138 L-10,120 L-60,520 Z" />
          <path d="M232,520 C242,200 222,-40 160,-90 C120,-122 80,-134 40,-138 L10,120 L60,520 Z" />
        </g>
      ) : null}
      {l.tie && !sil ? <path d="M-14,-120 L14,-120 L22,150 L0,190 L-22,150 Z" fill={l.tie} /> : null}
      {l.badge && !sil ? (
        <g transform="translate(-120,120) rotate(-4)">
          <path d="M40,-250 L20,0" stroke="#1a1a1a" strokeWidth={6} />
          <rect x={-10} y={0} width={60} height={84} rx={6} fill="#fbf6ee" />
          <rect x={-10} y={10} width={60} height={16} fill="#1a1a1a" />
        </g>
      ) : null}
      {/* braços simples, colados ao corpo */}
      {arm === 'cross' ? (
        <path d="M-200,170 C-80,230 80,230 200,170 L200,240 C80,300 -80,300 -200,240 Z" fill={S(l.jacket ?? l.top)} />
      ) : null}
      {arm === 'cup' && !sil ? (
        <g transform="translate(110,190)">
          <path d="M-120,40 C-60,60 0,40 20,10" stroke={l.jacket ?? l.top} strokeWidth={60} strokeLinecap="round" fill="none" />
          <rect x={-10} y={-50} width={64} height={80} rx={8} fill="#fbf6ee" />
          <circle cx={6} cy={20} r={24} fill={l.skin} />
        </g>
      ) : null}
      {arm === 'phone' && !sil ? (
        <g transform="translate(90,170)">
          <path d="M-110,60 C-60,70 -10,50 10,10" stroke={l.jacket ?? l.top} strokeWidth={60} strokeLinecap="round" fill="none" />
          <rect x={-20} y={-70} width={56} height={100} rx={10} fill="#111" stroke="#444" strokeWidth={3} />
          <rect x={-14} y={-62} width={44} height={80} rx={4} fill="#9fd3ff" opacity={0.85} />
          <circle cx={6} cy={30} r={24} fill={l.skin} />
        </g>
      ) : null}
      {arm === 'paper' && !sil ? (
        <g transform="translate(60,190) rotate(-8)">
          <path d="M-90,60 C-50,70 -10,50 10,20" stroke={l.jacket ?? l.top} strokeWidth={60} strokeLinecap="round" fill="none" />
          <rect x={-40} y={-90} width={120} height={150} fill="#fbf6ee" stroke="#ccc" strokeWidth={2} />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={-26} y={-74 + i * 22} width={i === 2 ? 60 : 92} height={8} fill={i === 2 ? '#c8102e' : '#888'} />
          ))}
          <circle cx={-30} cy={40} r={24} fill={l.skin} />
        </g>
      ) : null}
      {/* pescoço */}
      <path d="M-44,-200 L-40,-120 C-20,-100 20,-100 40,-120 L44,-200 Z" fill={S(l.skinShade)} />
      <g transform={`rotate(${tilt} 0 -200)`}>
        {/* cabeça */}
        <ellipse cx={0} cy={-320} rx={118} ry={138} fill={S(l.skin)} />
        {!sil ? <ellipse cx={-112} cy={-310} rx={16} ry={28} fill={l.skinShade} /> : null}
        {!sil ? <ellipse cx={112} cy={-310} rx={16} ry={28} fill={l.skinShade} /> : null}
        {sil ? <g fill={sil}><HairFront l={{...l, hair: sil}} /></g> : <HairFront l={l} />}
        {!sil ? (
          <g>
            {/* olhos */}
            {[-1, 1].map((s) => (
              <g key={s}>
                <ellipse cx={s * 44} cy={-322} rx={18} ry={22 * blink} fill="#fbf6ee" />
                <circle cx={s * 44 + ex} cy={-320} r={11 * blink} fill="#1a1210" />
                <path
                  d={`M${s * 44 - 26},${-360 - bh + (s > 0 ? -bt : bt) * 0.5} L${s * 44 + 26},${-360 - bh - (s > 0 ? -bt : bt) * 0.5}`}
                  stroke={l.hair === '#d7d2cb' ? '#6b655e' : l.hair}
                  strokeWidth={10}
                  strokeLinecap="round"
                  transform={`rotate(${-s * bt} ${s * 44} -360)`}
                />
              </g>
            ))}
            {l.glasses ? (
              <g stroke="#1a1a1a" strokeWidth={6} fill="none">
                <rect x={-84} y={-350} width={72} height={56} rx={14} />
                <rect x={12} y={-350} width={72} height={56} rx={14} />
                <path d="M-12,-326 L12,-326" />
              </g>
            ) : null}
            {/* nariz */}
            <path d="M4,-300 C14,-282 12,-270 -6,-266" stroke={l.skinShade} strokeWidth={6} fill="none" strokeLinecap="round" />
            {e === 'cry' ? <path d="M-44,-300 C-48,-270 -44,-250 -40,-236" stroke="#9fd3ff" strokeWidth={6} fill="none" opacity={0.8} /> : null}
            {e === 'smile' || e === 'smirk' ? (
              <g fill="#e07a6a" opacity={0.25}>
                <circle cx={-70} cy={-270} r={20} />
                <circle cx={70} cy={-270} r={20} />
              </g>
            ) : null}
            <Mouth e={e} open={open} lips={l.lips} />
          </g>
        ) : null}
      </g>
    </g>
  );
};
