import React from 'react';
import {random} from 'remotion';

/* Cenários fixos do Café da Firma, 1080x1920. Paleta da marca: vermelho, preto, creme, com luz quente. */

export const P = {
  red: '#c8102e',
  red2: '#d6332f',
  wine: '#5a1418',
  ink: '#141012',
  black: '#1a1a1a',
  cream: '#fbf6ee',
  wall: '#efe4d2',
  wallShade: '#d9c9b0',
  floor: '#7a5a44',
  wood: '#9b6b4a',
  glass: '#bfe3ea',
  warm: '#ffcf8a',
};

const W = 1080;
const H = 1920;

/** Cidade vista da janela; mood: dia (tarde) ou noite. */
export const City: React.FC<{w: number; h: number; night?: boolean; seed?: string}> = ({w, h, night, seed = 'c'}) => (
  <g>
    <defs>
      <linearGradient id={`sky${seed}${night ? 'n' : 'd'}`} x1="0" y1="0" x2="0" y2="1">
        {night ? (
          <>
            <stop offset="0" stopColor="#0d0a14" />
            <stop offset="1" stopColor="#3a1420" />
          </>
        ) : (
          <>
            <stop offset="0" stopColor="#5a1418" />
            <stop offset="0.6" stopColor="#d6332f" />
            <stop offset="1" stopColor="#ff9a5c" />
          </>
        )}
      </linearGradient>
    </defs>
    <rect width={w} height={h} fill={`url(#sky${seed}${night ? 'n' : 'd'})`} />
    {Array.from({length: Math.ceil(w / 70)}).map((_, i) => {
      const bw = 60 + random(`${seed}w${i}`) * 70;
      const bh = h * (0.3 + random(`${seed}h${i}`) * 0.5);
      return (
        <g key={i}>
          <rect x={i * 70 - 10} y={h - bh} width={bw} height={bh} fill={night ? '#0a0709' : '#2a1216'} opacity={0.92} />
          {Array.from({length: Math.floor(bh / 46)}).map((__, j) =>
            random(`${seed}l${i}-${j}`) > (night ? 0.6 : 0.75) ? (
              <rect key={j} x={i * 70 + (j % 2) * 26} y={h - bh + 14 + j * 42} width={12} height={18} fill={P.warm} opacity={0.75} />
            ) : null,
          )}
        </g>
      );
    })}
  </g>
);

/** Mesa com monitor visto de frente (fica na frente da pessoa). */
export const Desk: React.FC<{glow?: boolean}> = ({glow}) => (
  <g>
    <rect x={-60} y={-260} width={120} height={20} fill={P.black} />
    <rect x={-20} y={-240} width={40} height={60} fill={P.black} />
    <rect x={-240} y={-440} width={480} height={200} rx={10} fill={P.black} />
    <rect x={-226} y={-426} width={452} height={172} rx={4} fill={glow ? '#9fd3ff' : '#2b3340'} opacity={glow ? 0.9 : 1} />
    <rect x={-420} y={-180} width={840} height={40} fill={P.wood} />
    <rect x={-420} y={-140} width={840} height={420} fill="#7d5338" />
  </g>
);

/** Open space: parede creme, janelas ao fundo, baias e colegas desfocados. */
export const OpenSpace: React.FC<{night?: boolean}> = ({night}) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
    <rect width={W} height={H} fill={night ? '#2a2026' : P.wall} />
    <g transform="translate(0,260)">
      <City w={W} h={620} night={night} seed="os" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * 360 - 12} y={0} width={24} height={620} fill={P.black} />
      ))}
      <rect x={0} y={-20} width={W} height={24} fill={P.black} />
      <rect x={0} y={600} width={W} height={24} fill={P.black} />
    </g>
    {/* baias ao fundo */}
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${180 + i * 360},1060)`} opacity={0.85}>
        <rect x={-160} y={-40} width={320} height={120} fill={night ? '#3a2f36' : P.wallShade} />
        <rect x={-70} y={-120} width={140} height={80} rx={6} fill={P.black} />
        <rect x={-62} y={-112} width={124} height={64} fill={night ? '#9fd3ff' : '#3a4656'} opacity={night ? 0.7 : 1} />
      </g>
    ))}
    <rect x={0} y={1180} width={W} height={H - 1180} fill={night ? '#1d161a' : P.floor} />
    {night ? <rect width={W} height={H} fill="#0a0612" opacity={0.35} /> : null}
  </svg>
);

/** Sala de reunião com paredes de vidro; blinds fecha a persiana (0..1); screen mostra tela de projetor. */
export const GlassRoom: React.FC<{blinds?: number; screen?: 'off' | 'cuts' | 'real'; crowd?: boolean}> = ({blinds = 0, screen = 'off', crowd}) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
    <rect width={W} height={H} fill="#e9dcc7" />
    {/* tela do projetor */}
    <g transform="translate(540,560)">
      <rect x={-380} y={-260} width={760} height={460} fill={screen === 'off' ? '#d8cdbb' : P.cream} stroke={P.black} strokeWidth={10} />
      {screen === 'cuts' ? (
        <g>
          <text x={0} y={-180} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={600} fontSize={48} fill={P.black}>RELATÓRIO DE CORTES</text>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={-300} y={-120 + i * 56} width={600} height={30} fill={i % 2 ? '#aaa' : P.red} opacity={0.8} />
          ))}
        </g>
      ) : null}
      {screen === 'real' ? (
        <g>
          <text x={-180} y={-180} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={600} fontSize={40} fill="#1f7a3a">REAL</text>
          <text x={180} y={-180} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={600} fontSize={40} fill={P.red}>ALTERADO</text>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={-320 + i * 70} y={120 - (80 + i * 60)} width={50} height={80 + i * 60} fill="#1f7a3a" />
              <rect x={40 + i * 70} y={120 - (260 - i * 60)} width={50} height={260 - i * 60} fill={P.red} />
            </g>
          ))}
          <path d="M0,-200 L0,140" stroke={P.black} strokeWidth={4} />
        </g>
      ) : null}
    </g>
    {/* vidro com persiana */}
    <g opacity={0.9}>
      <rect x={0} y={0} width={60} height={H} fill={P.glass} opacity={0.35} />
      <rect x={W - 60} y={0} width={60} height={H} fill={P.glass} opacity={0.35} />
      {Array.from({length: 40}).map((_, i) => (
        <rect key={i} x={0} y={i * 48} width={W} height={34 * blinds} fill="#cdbfa6" opacity={blinds > 0 ? 0.95 : 0} />
      ))}
    </g>
    {/* mesa */}
    <path d="M60,1500 L1020,1500 L1080,1920 L0,1920 Z" fill={P.ink} />
    <path d="M60,1500 L1020,1500 L1030,1530 L50,1530 Z" fill="#3a2a22" />
    {crowd
      ? [140, 300, 780, 940].map((x, i) => (
          <g key={i} transform={`translate(${x},1460) scale(0.42)`}>
            <ellipse cx={0} cy={-320} rx={118} ry={138} fill="#2a1d18" />
            <path d="M-230,520 C-240,200 -220,-40 -160,-90 C-110,-130 -60,-140 0,-140 C60,-140 110,-130 160,-90 C220,-40 240,200 230,520 Z" fill="#2a1d18" />
          </g>
        ))
      : null}
  </svg>
);

/** Copa: balcão, cafeteira, geladeira com bilhetes. */
export const Copa: React.FC<{night?: boolean}> = ({night}) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
    <rect width={W} height={H} fill={night ? '#2a2026' : '#f3e7d3'} />
    {/* azulejos */}
    {Array.from({length: 12}).map((_, r) =>
      Array.from({length: 9}).map((__, c) => (
        <rect key={`${r}-${c}`} x={c * 120 + 4} y={700 + r * 60} width={112} height={52} fill={night ? '#3a2e34' : '#ece0ca'} />
      )),
    )}
    {/* armário alto */}
    <rect x={40} y={200} width={1000} height={380} fill={P.red2} />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={60 + i * 245} y={220} width={225} height={340} fill={P.red} />
    ))}
    {/* cafeteira */}
    <g transform="translate(820,1200)">
      <rect x={-110} y={-300} width={220} height={300} rx={14} fill={P.black} />
      <rect x={-80} y={-260} width={160} height={70} rx={8} fill="#333" />
      <circle cx={-40} cy={-225} r={10} fill={P.red} />
      <rect x={-30} y={-120} width={60} height={70} fill={P.cream} />
    </g>
    {/* balcão */}
    <rect x={0} y={1200} width={W} height={40} fill={P.black} />
    <rect x={0} y={1240} width={W} height={H - 1240} fill="#7d5338" />
    {night ? <rect width={W} height={H} fill="#0a0612" opacity={0.4} /> : null}
  </svg>
);

/** Elevador: portas de inox; open 0..1. */
export const Elevator: React.FC<{open?: number}> = ({open = 1}) => {
  const gap = 360 * open;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
      <rect width={W} height={H} fill="#cfc4b4" />
      <rect x={140} y={240} width={800} height={1500} fill="#3a2a24" />
      <rect x={180} y={280} width={720} height={1460} fill={P.warm} opacity={0.45} />
      <rect x={540 - gap - 360} y={280} width={360} height={1460} fill="#b8b8bc" stroke="#888" strokeWidth={4} />
      <rect x={540 + gap} y={280} width={360} height={1460} fill="#b8b8bc" stroke="#888" strokeWidth={4} />
      <rect x={440} y={150} width={200} height={70} rx={10} fill={P.black} />
      <text x={540} y={202} textAnchor="middle" fontFamily="Oswald, sans-serif" fontSize={44} fill={P.red2}>T</text>
      <rect x={0} y={1740} width={W} height={180} fill="#5a4636" />
    </svg>
  );
};

/** Tela de celular com mensagem. */
export const PhoneScreen: React.FC<{from: string; lines: string[]; t: number}> = ({from, lines, t}) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
    <rect width={W} height={H} fill="#120d10" />
    <rect x={150} y={180} width={780} height={1560} rx={80} fill="#0b0b0b" stroke="#2a2a2a" strokeWidth={10} />
    <rect x={180} y={260} width={720} height={1400} rx={30} fill="#1b1b20" />
    <text x={540} y={360} textAnchor="middle" fontFamily="Oswald, sans-serif" fontSize={44} fill={P.cream}>{from}</text>
    <g opacity={t} transform={`translate(0,${(1 - t) * 40})`}>
      <rect x={220} y={460} width={620} height={110 + lines.length * 70} rx={34} fill="#2c2c34" />
      {lines.map((ln, i) => (
        <text key={i} x={260} y={540 + i * 70} fontFamily="Oswald, sans-serif" fontSize={46} fill={i === 0 ? P.red2 : P.cream}>
          {ln}
        </text>
      ))}
    </g>
  </svg>
);
