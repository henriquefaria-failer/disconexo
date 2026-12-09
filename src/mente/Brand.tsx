import React from 'react';
import {AbsoluteFill} from 'remotion';
import '@fontsource/caveat/600.css';
import '@fontsource/caveat/700.css';

/** Identidade do canal Mente Composta: caderno quadriculado, tinta azul-marinho e coral. */
export const MC = {
  paper: '#f7f2e8',
  grid: '#cfdcea',
  margin: '#f2a7a0',
  ink: '#1d2742',
  coral: '#ff5a3c',
  yellow: '#ffd84a',
  soft: '#6b7590',
};
const display = 'Oswald, sans-serif';
const hand = 'Caveat, cursive';

const Paper: React.FC<{w: number; h: number; step?: number; margin?: number}> = ({w, h, step = 40, margin}) => (
  <>
    <rect width={w} height={h} fill={MC.paper} />
    {Array.from({length: Math.ceil(w / step)}).map((_, i) => (
      <line key={`v${i}`} x1={i * step} y1={0} x2={i * step} y2={h} stroke={MC.grid} strokeWidth={1.5} />
    ))}
    {Array.from({length: Math.ceil(h / step)}).map((_, i) => (
      <line key={`h${i}`} x1={0} y1={i * step} x2={w} y2={i * step} stroke={MC.grid} strokeWidth={1.5} />
    ))}
    {margin !== undefined && <line x1={margin} y1={0} x2={margin} y2={h} stroke={MC.margin} strokeWidth={3} />}
  </>
);

/** Caminho de uma curva exponencial entre (x0,y0) e (x1,y1). */
const expPath = (x0: number, y0: number, x1: number, y1: number, k = 4.5, n = 60) => {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const e = (Math.exp(k * t) - 1) / (Math.exp(k) - 1);
    pts.push(`${(x0 + (x1 - x0) * t).toFixed(1)},${(y0 + (y1 - y0) * e).toFixed(1)}`);
  }
  return 'M' + pts.join(' L');
};

const Arrow: React.FC<{x: number; y: number; angle: number; size: number; color: string}> = ({x, y, angle, size, color}) => (
  <path d={`M0,0 L${-size},${-size * 0.55} M0,0 L${-size},${size * 0.55}`} transform={`translate(${x},${y}) rotate(${angle})`} stroke={color} strokeWidth={size * 0.28} strokeLinecap="round" fill="none" />
);

/** Foto de perfil 800x800: um M no caderno, com a curva composta saindo dele. */
export const MCAvatar: React.FC = () => (
  <AbsoluteFill>
    <svg viewBox="0 0 800 800" width={800} height={800}>
      <Paper w={800} h={800} step={50} />
      <text x={330} y={560} textAnchor="middle" fontFamily={display} fontWeight={600} fontSize={440} fill={MC.ink}>
        M
      </text>
      <path d={expPath(150, 650, 690, 140, 4.2)} stroke={MC.coral} strokeWidth={34} strokeLinecap="round" fill="none" />
      <Arrow x={690} y={140} angle={-62} size={70} color={MC.coral} />
    </svg>
  </AbsoluteFill>
);

/** Banner do YouTube 2560x1440 (área segura central 1546x423, de x=507 a 2053, y=508 a 931). */
export const MCBanner: React.FC = () => {
  const W = 2560;
  const H = 1440;
  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <Paper w={W} h={H} step={48} />
        <path d={expPath(0, 1300, 2560, 120, 4.8)} stroke={MC.coral} strokeOpacity={0.18} strokeWidth={60} fill="none" strokeLinecap="round" />
        <text x={360} y={420} fontFamily={hand} fontWeight={600} fontSize={64} fill={MC.soft} transform="rotate(-6 360 420)">
          1,01<tspan dy={-28} fontSize={40}>365</tspan><tspan dy={28}> ≈ 37,8</tspan>
        </text>
        <text x={2120} y={1080} fontFamily={hand} fontWeight={600} fontSize={60} fill={MC.soft} transform="rotate(5 2120 1080)">
          revisar = juros
        </text>
        <rect x={700} y={612} width={1160} height={78} fill={MC.yellow} opacity={0.75} transform="rotate(-1 1280 650)" />
        <text x={1280} y={690} textAnchor="middle" fontFamily={display} fontWeight={600} fontSize={170} fill={MC.ink} letterSpacing={6}>
          MENTE COMPOSTA
        </text>
        <text x={1280} y={820} textAnchor="middle" fontFamily={hand} fontWeight={700} fontSize={84} fill={MC.coral}>
          aprenda melhor, um pouco por dia · todo domingo, 10h
        </text>
      </svg>
    </AbsoluteFill>
  );
};

type ThumbKind = 'esquece' | 'reler' | 'desiste';

/** Miniatura 1280x720 dos vídeos longos: um número ou palavra grande à esquerda, um gráfico à direita. */
export const MCThumb: React.FC<{kind: ThumbKind}> = ({kind}) => {
  const W = 1280;
  const H = 720;
  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <Paper w={W} h={H} step={40} margin={90} />
        {kind === 'esquece' && (
          <>
            <text x={130} y={330} fontFamily={display} fontWeight={600} fontSize={210} fill={MC.coral}>
              -66%
            </text>
            <rect x={130} y={392} width={330} height={92} fill={MC.yellow} />
            <text x={150} y={470} fontFamily={display} fontWeight={600} fontSize={96} fill={MC.ink}>
              EM 24H
            </text>
            <line x1={790} y1={140} x2={790} y2={600} stroke={MC.ink} strokeWidth={8} strokeLinecap="round" />
            <line x1={790} y1={600} x2={1210} y2={600} stroke={MC.ink} strokeWidth={8} strokeLinecap="round" />
            <path d="M800,160 C825,420 880,470 980,500 S1160,530 1195,535" stroke={MC.coral} strokeWidth={16} fill="none" strokeLinecap="round" />
            <text x={1000} y={655} textAnchor="middle" fontFamily={hand} fontWeight={700} fontSize={54} fill={MC.soft}>
              o que você lembra
            </text>
          </>
        )}
        {kind === 'reler' && (
          <>
            <text x={130} y={300} fontFamily={display} fontWeight={600} fontSize={230} fill={MC.coral}>
              PARE
            </text>
            <text x={135} y={420} fontFamily={display} fontWeight={600} fontSize={92} fill={MC.ink}>
              DE RELER
            </text>
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={720} y={190 + i * 90} width={420 - (i % 2) * 80} height={46} fill={MC.yellow} opacity={0.9} />
            ))}
            {[0, 1, 2, 3].map((i) => (
              <line key={`t${i}`} x1={730} y1={213 + i * 90} x2={1120 - (i % 2) * 80} y2={213 + i * 90} stroke={MC.ink} strokeOpacity={0.35} strokeWidth={10} />
            ))}
            <path d="M690,150 L1190,560 M1190,150 L690,560" stroke={MC.coral} strokeWidth={34} strokeLinecap="round" />
          </>
        )}
        {kind === 'desiste' && (
          <>
            <path d={expPath(160, 560, 1180, 110, 5.2)} stroke={MC.ink} strokeWidth={16} fill="none" strokeLinecap="round" />
            <line x1={160} y1={560} x2={1180} y2={330} stroke={MC.soft} strokeWidth={6} strokeDasharray="18 16" />
            <circle cx={820} cy={498} r={22} fill={MC.coral} />
            <text x={560} y={300} textAnchor="middle" fontFamily={display} fontWeight={600} fontSize={120} fill={MC.coral}>
              VOCÊ PAROU AQUI
            </text>
            <path d="M700,330 C760,380 790,420 808,470" stroke={MC.coral} strokeWidth={12} fill="none" strokeLinecap="round" />
            <Arrow x={810} y={474} angle={70} size={40} color={MC.coral} />
            <rect x={150} y={600} width={300} height={70} fill={MC.yellow} />
            <text x={170} y={655} fontFamily={hand} fontWeight={700} fontSize={60} fill={MC.ink}>
              1% por dia
            </text>
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};
