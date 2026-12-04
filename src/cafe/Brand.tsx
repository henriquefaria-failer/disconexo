import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import '@fontsource/playfair-display/700-italic.css';

/** Paleta do Café da Firma: café, creme e pôr do sol de escritório. */
export const K = {
  espresso: '#2a1913',
  roast: '#4a2c20',
  cream: '#f5e7cf',
  milk: '#fff6e6',
  rose: '#e9837b',
  blush: '#f4b6a6',
  amber: '#f2a65a',
  dusk: '#6b3a5c',
  night: '#2c2140',
};
const serif = '"Playfair Display", serif';
const sans = 'Oswald, sans-serif';

/** Caneca com o vapor que vira coração. */
const Mug: React.FC<{color?: string; heart?: boolean}> = ({color = K.cream, heart = true}) => (
  <g>
    {/* vapor */}
    <g fill="none" stroke={K.blush} strokeWidth={14} strokeLinecap="round" opacity={0.95}>
      {heart ? (
        <path d="M0,-40 C -10,-80 30,-100 10,-140 C -5,-170 -90,-175 -95,-245 C -100,-300 -30,-320 0,-270 C 30,-320 100,-300 95,-245 C 90,-175 5,-170 -10,-140" />
      ) : (
        <path d="M-20,-40 C -45,-90 10,-110 -15,-170 M25,-40 C 0,-90 55,-110 30,-170" />
      )}
    </g>
    {/* asa */}
    <path d="M110,0 C 190,0 190,130 105,130" fill="none" stroke={color} strokeWidth={30} />
    {/* corpo */}
    <path d="M-120,-30 L120,-30 L108,190 C 104,225 80,240 50,240 L-50,240 C -80,240 -104,225 -108,190 Z" fill={color} />
    <ellipse cx={0} cy={-30} rx={120} ry={22} fill={K.roast} />
    <ellipse cx={0} cy={-34} rx={104} ry={14} fill={K.espresso} />
    {/* faixa e coraçãozinho */}
    <rect x={-114} y={60} width={226} height={14} fill={K.rose} opacity={0.9} />
    <path d="M0,150 C -30,120 -40,100 -22,92 C -10,87 0,96 0,104 C 0,96 10,87 22,92 C 40,100 30,120 0,150 Z" fill={K.rose} />
  </g>
);

/** Foto de perfil 800x800 (o YouTube recorta em círculo). */
export const CafeAvatar: React.FC = () => (
  <AbsoluteFill style={{background: K.espresso}}>
    <svg viewBox="0 0 800 800" width={800} height={800}>
      <defs>
        <radialGradient id="cfglow" cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor={K.amber} stopOpacity="0.55" />
          <stop offset="0.55" stopColor={K.rose} stopOpacity="0.18" />
          <stop offset="1" stopColor={K.espresso} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={800} height={800} fill={K.espresso} />
      <circle cx={400} cy={360} r={420} fill="url(#cfglow)" />
      <g transform="translate(385,470) scale(1.05)">
        <Mug />
      </g>
    </svg>
  </AbsoluteFill>
);

/** Banner 2560x1440; área segura central 1546x423 (y 508 a 931). */
export const CafeBanner: React.FC = () => {
  const W = 2560;
  const H = 1440;
  return (
    <AbsoluteFill style={{background: K.night}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <defs>
          <linearGradient id="cfsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={K.night} />
            <stop offset="0.35" stopColor={K.dusk} />
            <stop offset="0.62" stopColor={K.rose} />
            <stop offset="0.8" stopColor={K.amber} />
          </linearGradient>
        </defs>
        {/* janela panorâmica do escritório */}
        <rect width={W} height={H} fill="url(#cfsky)" />
        <circle cx={1280} cy={1060} r={260} fill="#ffd9a0" opacity={0.55} />
        {/* prédios da cidade */}
        {Array.from({length: 34}).map((_, i) => {
          const bw = 70 + random(`bw${i}`) * 90;
          const bh = 220 + random(`bh${i}`) * 420;
          const x = i * 78 - 30;
          return (
            <g key={i}>
              <rect x={x} y={1130 - bh} width={bw} height={bh + 20} fill={K.night} opacity={0.82} />
              {Array.from({length: Math.floor(bh / 60)}).map((__, j) =>
                random(`w${i}-${j}`) > 0.55 ? (
                  <rect key={j} x={x + 14 + (j % 2) * (bw / 2 - 8)} y={1130 - bh + 24 + j * 52} width={14} height={22} fill={K.amber} opacity={0.75} />
                ) : null,
              )}
            </g>
          );
        })}
        {/* caixilhos da janela */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={i * (W / 5) - 12} y={0} width={24} height={H} fill={K.espresso} />
        ))}
        <rect x={0} y={360} width={W} height={18} fill={K.espresso} opacity={0.9} />
        {/* bancada da copa */}
        <rect x={0} y={1130} width={W} height={H - 1130} fill={K.roast} />
        <rect x={0} y={1120} width={W} height={26} fill={K.espresso} />
        {/* duas canecas cujos vapores se encontram */}
        <g transform="translate(560,1000) scale(0.62)"><Mug color={K.cream} heart={false} /></g>
        <g transform="translate(2000,1000) scale(0.62) scale(-1,1)"><Mug color={K.blush} heart={false} /></g>
        {/* título dentro da área segura */}
        <rect x={507} y={520} width={1546} height={400} rx={36} fill={K.espresso} opacity={0.55} />
        <text x={1280} y={740} textAnchor="middle" fontFamily={serif} fontStyle="italic" fontWeight={700} fontSize={190} fill={K.milk}>
          Café da Firma
        </text>
        <text x={1280} y={840} textAnchor="middle" fontFamily={sans} fontWeight={500} fontSize={58} letterSpacing={10} fill={K.blush}>
          ROMANCE · INTRIGA · HORA EXTRA
        </text>
      </svg>
    </AbsoluteFill>
  );
};

/** Opção B: noir tipográfico, anel de café e uma gota vermelha. */
export const CafeAvatarB: React.FC = () => (
  <AbsoluteFill style={{background: '#111'}}>
    <svg viewBox="0 0 800 800" width={800} height={800}>
      <rect width={800} height={800} fill="#121010" />
      {/* anel de café manchado */}
      <circle cx={400} cy={400} r={270} fill="none" stroke="#6b3f26" strokeWidth={34} opacity={0.85} />
      <circle cx={400} cy={400} r={250} fill="none" stroke="#8a5434" strokeWidth={8} opacity={0.6} />
      <path d="M640,300 a30,30 0 1,1 -2,0" fill="#6b3f26" opacity={0.7} />
      <circle cx={170} cy={560} r={12} fill="#6b3f26" opacity={0.7} />
      <text x={400} y={355} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={150} letterSpacing={6} fill={K.milk}>CAFÉ</text>
      <text x={400} y={420} textAnchor="middle" fontFamily={sans} fontWeight={500} fontSize={52} letterSpacing={22} fill="#d6332f">DA</text>
      <text x={400} y={560} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={150} letterSpacing={6} fill={K.milk}>FIRMA</text>
    </svg>
  </AbsoluteFill>
);

/** Opção C: crachá com marca de batom. */
export const CafeAvatarC: React.FC = () => (
  <AbsoluteFill style={{background: '#d6332f'}}>
    <svg viewBox="0 0 800 800" width={800} height={800}>
      <defs>
        <linearGradient id="cbg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e2463c" />
          <stop offset="1" stopColor="#8e1d22" />
        </linearGradient>
      </defs>
      <rect width={800} height={800} fill="url(#cbg)" />
      {/* cordão */}
      <path d="M300,0 L370,150 M500,0 L430,150" stroke="#1a1a1a" strokeWidth={26} />
      <rect x={370} y={140} width={60} height={50} rx={8} fill="#c9c9c9" />
      <g transform="rotate(-6 400 450)">
        <rect x={235} y={180} width={330} height={460} rx={26} fill="#fbf6ee" />
        <rect x={360} y={200} width={80} height={16} rx={8} fill="#d8cfc2" />
        <rect x={235} y={235} width={330} height={70} fill="#1a1a1a" />
        <text x={400} y={284} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={40} letterSpacing={6} fill={K.milk}>CAFÉ DA FIRMA</text>
        {/* foto: silhueta com interrogação */}
        <rect x={315} y={330} width={170} height={190} rx={10} fill="#2a2a2a" />
        <circle cx={400} cy={400} r={42} fill="#4a4a4a" />
        <path d="M335,520 C 340,460 460,460 465,520 Z" fill="#4a4a4a" />
        <text x={400} y={420} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={70} fill="#d6332f">?</text>
        <rect x={290} y={550} width={220} height={16} rx={8} fill="#1a1a1a" />
        <rect x={320} y={580} width={160} height={12} rx={6} fill="#bdb3a5" />
        {/* beijo de batom */}
        <g transform="translate(500,560) rotate(18) scale(1.1)" fill="#c8102e" opacity={0.9}>
          <path d="M-60,0 C -45,-30 -15,-34 0,-18 C 15,-34 45,-30 60,0 C 35,-6 15,-4 0,0 C -15,-4 -35,-6 -60,0 Z" />
          <path d="M-60,6 C -35,4 -15,6 0,8 C 15,6 35,4 60,6 C 40,38 -40,38 -60,6 Z" />
        </g>
      </g>
    </svg>
  </AbsoluteFill>
);

const Kiss: React.FC<{fill?: string}> = ({fill = '#c8102e'}) => (
  <g fill={fill}>
    <path d="M-60,0 C -45,-30 -15,-34 0,-18 C 15,-34 45,-30 60,0 C 35,-6 15,-4 0,0 C -15,-4 -35,-6 -60,0 Z" />
    <path d="M-60,6 C -35,4 -15,6 0,8 C 15,6 35,4 60,6 C 40,38 -40,38 -60,6 Z" />
  </g>
);

/** Caneca simples com marca de batom na borda. */
const MugB: React.FC<{color: string; kiss?: boolean}> = ({color, kiss}) => (
  <g>
    <g fill="none" stroke="#fbf6ee" strokeWidth={10} strokeLinecap="round" opacity={0.55}>
      <path d="M-20,-50 C -45,-100 10,-120 -15,-180 M25,-50 C 0,-100 55,-120 30,-180" />
    </g>
    <path d="M110,0 C 190,0 190,130 105,130" fill="none" stroke={color} strokeWidth={30} />
    <path d="M-120,-30 L120,-30 L108,190 C 104,225 80,240 50,240 L-50,240 C -80,240 -104,225 -108,190 Z" fill={color} />
    <ellipse cx={0} cy={-30} rx={120} ry={22} fill="#2a1913" />
    <rect x={-114} y={40} width={226} height={44} fill="#1a1a1a" />
    {kiss ? <g transform="translate(-70,-10) rotate(-12) scale(0.55)"><Kiss /></g> : null}
  </g>
);

/** Banner v2: mesma janela ao entardecer, na paleta do crachá (vermelho, preto, creme). */
export const CafeBannerB: React.FC = () => {
  const W = 2560;
  const H = 1440;
  return (
    <AbsoluteFill style={{background: '#111'}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <defs>
          <linearGradient id="cfsky2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#140d0e" />
            <stop offset="0.35" stopColor="#5a1418" />
            <stop offset="0.62" stopColor="#b8262a" />
            <stop offset="0.8" stopColor="#e2463c" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#cfsky2)" />
        <circle cx={1280} cy={1080} r={300} fill="#ff8a5c" opacity={0.35} />
        {Array.from({length: 34}).map((_, i) => {
          const bw = 70 + random(`bw${i}`) * 90;
          const bh = 220 + random(`bh${i}`) * 420;
          const x = i * 78 - 30;
          return (
            <g key={i}>
              <rect x={x} y={1130 - bh} width={bw} height={bh + 20} fill="#151012" opacity={0.92} />
              {Array.from({length: Math.floor(bh / 60)}).map((__, j) =>
                random(`w${i}-${j}`) > 0.55 ? (
                  <rect key={j} x={x + 14 + (j % 2) * (bw / 2 - 8)} y={1130 - bh + 24 + j * 52} width={14} height={22} fill="#f5e7cf" opacity={0.7} />
                ) : null,
              )}
            </g>
          );
        })}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={i * (W / 5) - 12} y={0} width={24} height={H} fill="#0d0d0d" />
        ))}
        <rect x={0} y={360} width={W} height={18} fill="#0d0d0d" />
        <rect x={0} y={1130} width={W} height={H - 1130} fill="#1a1a1a" />
        <rect x={0} y={1120} width={W} height={26} fill="#0d0d0d" />
        <g transform="translate(560,1000) scale(0.62)"><MugB color="#fbf6ee" kiss /></g>
        <g transform="translate(2000,1000) scale(0.62) scale(-1,1)"><MugB color="#d6332f" /></g>
        {/* título no estilo do crachá */}
        <g transform="rotate(-2 1280 720)">
          <rect x={640} y={560} width={1280} height={300} rx={22} fill="#fbf6ee" />
          <rect x={640} y={590} width={1280} height={170} fill="#1a1a1a" />
          <text x={1280} y={725} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={150} letterSpacing={14} fill="#fbf6ee">CAFÉ DA FIRMA</text>
          <text x={1280} y={823} textAnchor="middle" fontFamily={sans} fontWeight={500} fontSize={50} letterSpacing={12} fill="#c8102e">ROMANCE · INTRIGA · HORA EXTRA</text>
          <g transform="translate(1850,800) rotate(20) scale(0.9)" opacity={0.92}><Kiss /></g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
