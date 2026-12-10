import React from 'react';
import {AbsoluteFill} from 'remotion';
import '@fontsource/caveat/700.css';
import {MC} from './colors';
import {Student, StudentBody, Mood} from './Character';

/**
 * Visual v2 do Mente Composta (10/12): fundo escuro de alto contraste com quadriculado sutil,
 * um personagem fixo com emoção (o "rosto" do canal), 1 a 3 palavras e um objeto principal.
 */
export const display = 'Oswald, sans-serif';
export const hand = 'Caveat, cursive';

export const Night: React.FC<{w: number; h: number; step?: number; cx?: number; cy?: number}> = ({w, h, step = 48, cx = 0.7, cy = 0.4}) => (
  <>
    <defs>
      <radialGradient id="nightbg" cx={cx} cy={cy} r="0.9">
        <stop offset="0" stopColor="#1f2a55" />
        <stop offset="0.55" stopColor={MC.night} />
        <stop offset="1" stopColor={MC.night2} />
      </radialGradient>
    </defs>
    <rect width={w} height={h} fill="url(#nightbg)" />
    {Array.from({length: Math.ceil(w / step)}).map((_, i) => (
      <line key={`v${i}`} x1={i * step} y1={0} x2={i * step} y2={h} stroke={MC.nightGrid} strokeWidth={1.5} opacity={0.55} />
    ))}
    {Array.from({length: Math.ceil(h / step)}).map((_, i) => (
      <line key={`h${i}`} x1={0} y1={i * step} x2={w} y2={i * step} stroke={MC.nightGrid} strokeWidth={1.5} opacity={0.55} />
    ))}
  </>
);

export const expPath = (x0: number, y0: number, x1: number, y1: number, k = 4.5, n = 60) => {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const e = (Math.exp(k * t) - 1) / (Math.exp(k) - 1);
    pts.push(`${(x0 + (x1 - x0) * t).toFixed(1)},${(y0 + (y1 - y0) * e).toFixed(1)}`);
  }
  return 'M' + pts.join(' L');
};

const Head: React.FC<{d: string; color: string; w: number}> = ({d, color, w}) => <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;

/** Texto grande com contorno escuro, para ler em tela de celular. */
export const Big: React.FC<{x: number; y: number; size: number; fill: string; children: React.ReactNode; anchor?: 'start' | 'middle' | 'end'}> = ({x, y, size, fill, children, anchor = 'start'}) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={display} fontWeight={600} fontSize={size} fill={fill} stroke={MC.night2} strokeWidth={size * 0.06} paintOrder="stroke" letterSpacing={2}>
    {children}
  </text>
);

/** Folha de caderno pequena, para as páginas "voando" do ep. 1. */
export const Page: React.FC<{x: number; y: number; r: number; o: number; s?: number}> = ({x, y, r, o, s = 1}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`} opacity={o}>
    <rect x={-50} y={-64} width={100} height={128} rx={6} fill={MC.paper} />
    {[0, 1, 2, 3, 4].map((i) => (
      <line key={i} x1={-34} y1={-40 + i * 20} x2={34 - (i % 2) * 18} y2={-40 + i * 20} stroke={MC.soft} strokeWidth={6} strokeLinecap="round" />
    ))}
  </g>
);

export const MCAvatar2: React.FC = () => (
  <AbsoluteFill>
    <svg viewBox="0 0 800 800" width={800} height={800}>
      <Night w={800} h={800} step={50} cx={0.5} cy={0.45} />
      <Head d={expPath(70, 700, 730, 90, 3.6)} color={MC.yellow} w={42} />
      <Head d="M730,90 L640,118 M730,90 L716,182" color={MC.yellow} w={42} />
      <Student mood="happy" x={170} y={250} scale={1.15} />
    </svg>
  </AbsoluteFill>
);

/** Banner 2560x1440; tudo o que importa fica na área segura (507..2053 x 508..931). */
export const MCBanner2: React.FC = () => {
  const W = 2560;
  const H = 1440;
  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <Night w={W} h={H} cx={0.5} cy={0.5} />
        <Head d={expPath(0, 1250, 2560, 80, 5)} color={MC.coral} w={44} />
        <Big x={560} y={700} size={160} fill="#ffffff">
          MENTE <tspan fill={MC.yellow}>COMPOSTA</tspan>
        </Big>
        <text x={566} y={830} fontFamily={hand} fontWeight={700} fontSize={86} fill={MC.yellow}>
          aprenda mais rápido, um pouco por dia
        </text>
        <text x={566} y={905} fontFamily={display} fontWeight={500} fontSize={46} fill="#c9d1ee" letterSpacing={4}>
          VÍDEOS NOVOS TODA QUARTA E DOMINGO
        </text>
        <StudentBody mood="happy" x={1760} y={512} scale={0.45} />
      </svg>
    </AbsoluteFill>
  );
};

export type ThumbKind = 'esquece' | 'reler' | 'desiste';

export const MCThumb2: React.FC<{kind: ThumbKind}> = ({kind}) => {
  const W = 1280;
  const H = 720;
  const mood: Mood = kind === 'esquece' ? 'shock' : kind === 'reler' ? 'smug' : 'sad';
  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <Night w={W} h={H} />
        {kind === 'esquece' && (
          <>
            <Page x={690} y={150} r={-18} o={0.95} />
            <Page x={590} y={560} r={12} o={0.5} s={0.8} />
            <Page x={470} y={120} r={-30} o={0.35} s={0.7} />
            <StudentBody mood={mood} x={890} y={46} scale={0.72} />
            <Big x={60} y={420} size={250} fill={MC.yellow}>
              -66%
            </Big>
            <Big x={70} y={540} size={92} fill="#ffffff">
              EM 1 DIA
            </Big>
          </>
        )}
        {kind === 'reler' && (
          <>
            <StudentBody mood={mood} x={930} y={46} scale={0.72} />
            <g transform="translate(560,330) rotate(-8)">
              <rect x={0} y={0} width={300} height={360} rx={10} fill={MC.paper} />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <rect key={i} x={30} y={40 + i * 50} width={240 - (i % 2) * 60} height={26} fill={MC.yellow} />
              ))}
              <path d="M10,10 L290,350 M290,10 L10,350" stroke={MC.coral} strokeWidth={36} strokeLinecap="round" />
            </g>
            <Big x={60} y={250} size={130} fill="#ffffff">
              ISSO
            </Big>
            <Big x={60} y={400} size={150} fill={MC.coral}>
              NÃO
            </Big>
            <Big x={60} y={540} size={118} fill="#ffffff">
              FUNCIONA
            </Big>
          </>
        )}
        {kind === 'desiste' && (
          <>
            <line x1={90} y1={640} x2={1220} y2={640} stroke="#c9d1ee" strokeWidth={6} opacity={0.6} />
            <Head d={expPath(90, 600, 1230, 60, 6)} color={MC.yellow} w={20} />
            <circle cx={900} cy={555} r={26} fill={MC.coral} stroke={MC.night2} strokeWidth={6} />
            <StudentBody mood={mood} x={70} y={56} scale={0.66} />
            <Big x={470} y={300} size={210} fill="#ffffff">
              QUASE...
            </Big>
            <text x={500} y={505} fontFamily={hand} fontWeight={700} fontSize={64} fill={MC.coral}>
              você parou aqui
            </text>
            <Head d="M840,488 Q880,486 886,528" color={MC.coral} w={9} />
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};
