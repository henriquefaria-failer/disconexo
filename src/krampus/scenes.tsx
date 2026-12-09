import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, useCurrentFrame} from 'remotion';
import {Camera, Fog, Svg, W, H, clamp} from '../lib/style';
import {Face} from '../elevoltou/scenes';

/* Krampus (7 partes). Vila de colonos na serra: neblina azul-acinzentada, madeira escura,
   luz quente de vela e de tocha. O Krampus é sempre gente de máscara. */

export type SceneProps = {dur: number; p: Record<string, any>};

export const FOG = '#8fa3b8';
export const TORCH = '#ff8a3a';
export const CANDLE = '#f2b45a';
const BLOOD = '#5e1410';
const WOOD = ['#1a120c', '#160f0a'];

/* ------------------------------------------------ pessoas */
const SKIN = {clara: '#c99a7a', davi: '#d8a882', otto: '#d09a80', ilse: '#c08a6c'};

/** Clara: rosto de frente, cabelo comprido escuro. */
export const ClaraFace: React.FC<{x?: number; y?: number; r?: number; eyes?: string; mouth?: number; shirt?: string}> = ({
  x = 540,
  y = 900,
  r = 300,
  eyes = 'normal',
  mouth = 0,
  shirt = '#5b2f2a',
}) => (
  <g>
    <path d={`M${x - r * 1.4},1920 C${x - r * 1.4},${y + r * 1.6} ${x - r * 0.8},${y + r * 1.1} ${x},${y + r * 1.05} C${x + r * 0.8},${y + r * 1.1} ${x + r * 1.4},${y + r * 1.6} ${x + r * 1.4},1920 Z`} fill={shirt} />
    <Face x={x} y={y} r={r} skin={SKIN.clara} hair="#2a170d" long eyes={eyes} mouth={mouth} />
  </g>
);

/** Davi: menino loiro, menor. */
export const DaviFace: React.FC<{x?: number; y?: number; r?: number; eyes?: string; mouth?: number}> = ({x = 540, y = 1000, r = 260, eyes = 'normal', mouth = 0}) => (
  <g>
    <path d={`M${x - r * 1.3},1920 C${x - r * 1.3},${y + r * 1.5} ${x - r * 0.7},${y + r * 1.1} ${x},${y + r * 1.05} C${x + r * 0.7},${y + r * 1.1} ${x + r * 1.3},${y + r * 1.5} ${x + r * 1.3},1920 Z`} fill="#3a4a5e" />
    <Face x={x} y={y} r={r} skin={SKIN.davi} hair="#8a6a3a" eyes={eyes} mouth={mouth} />
  </g>
);

/** Otto: prefeito, cabelo grisalho e bigode, sorriso largo. */
export const OttoFace: React.FC<{x?: number; y?: number; r?: number; smile?: number}> = ({x = 540, y = 880, r = 280, smile = 1}) => (
  <g>
    <path d={`M${x - r * 1.5},1920 C${x - r * 1.5},${y + r * 1.5} ${x - r * 0.8},${y + r * 1.1} ${x},${y + r * 1.05} C${x + r * 0.8},${y + r * 1.1} ${x + r * 1.5},${y + r * 1.5} ${x + r * 1.5},1920 Z`} fill="#2a2a30" />
    <path d={`M${x - 40},${y + r * 1.05} L${x},${y + r * 1.5} L${x + 40},${y + r * 1.05} Z`} fill="#e9e2d4" />
    <path d={`M${x - 14},${y + r * 1.1} L${x + 14},${y + r * 1.1} L${x + 22},${y + r * 1.6} L${x},${y + r * 1.75} L${x - 22},${y + r * 1.6} Z`} fill="#6e1a1a" />
    <Face x={x} y={y} r={r} skin={SKIN.otto} hair="#9a958c" mouth={0} />
    <g transform={`translate(${x},${y}) scale(${r / 100})`}>
      {/* sorriso largo demais */}
      <path d={`M-44,52 C-20,${60 + smile * 26} 20,${60 + smile * 26} 44,52`} stroke="#4a1e14" strokeWidth={5} fill={smile > 0.5 ? '#f3ece0' : 'none'} strokeLinecap="round" />
      <path d="M-50,42 C-30,26 -8,34 0,40 C8,34 30,26 50,42 C30,48 10,44 0,46 C-10,44 -30,48 -50,42 Z" fill="#8a857c" />
    </g>
  </g>
);

/** Máscara de Krampus: chifres de bode, pelo escuro, olhos que pegam luz, língua. */
export const Mask: React.FC<{x?: number; y?: number; s?: number; light?: string; eyes?: number; blood?: number}> = ({
  x = 540,
  y = 900,
  s = 1,
  light = TORCH,
  eyes = 1,
  blood = 0,
}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {/* chifres */}
    <path d="M-120,-160 C-220,-260 -330,-300 -380,-420 C-300,-360 -220,-330 -150,-300 C-120,-260 -90,-210 -80,-170 Z" fill="#2a241c" />
    <path d="M120,-160 C220,-260 330,-300 380,-420 C300,-360 220,-330 150,-300 C120,-260 90,-210 80,-170 Z" fill="#2a241c" />
    {[0, 1, 2, 3, 4].map((i) => (
      <path key={i} d={`M${-150 - i * 45},${-200 - i * 40} l-30,30 M${150 + i * 45},${-200 - i * 40} l30,30`} stroke="#4a3e30" strokeWidth={6} />
    ))}
    {/* pelo em volta */}
    <path
      d={`M-260,-120 ${new Array(18)
        .fill(0)
        .map((_, i) => {
          const a = Math.PI + (i / 17) * Math.PI * -1;
          const rr = 280 + (i % 2) * 40;
          return `L${Math.cos(a) * rr},${Math.sin(a) * rr * 1.2 + 80}`;
        })
        .join(' ')} L260,400 L-260,400 Z`}
      fill="#120d0a"
    />
    {/* cara de madeira entalhada */}
    <path d="M-170,-140 C-180,-40 -150,120 -90,240 C-50,300 50,300 90,240 C150,120 180,-40 170,-140 C100,-200 -100,-200 -170,-140 Z" fill="#3a2418" />
    <path d="M-170,-140 C-180,-40 -150,120 -90,240 L-40,260 C-110,120 -130,-20 -110,-150 Z" fill={light} opacity={0.25} />
    {/* testa franzida */}
    <path d="M-120,-80 C-60,-40 -20,-50 0,-20 C20,-50 60,-40 120,-80" stroke="#1a0e08" strokeWidth={14} fill="none" />
    {/* olhos fundos */}
    <ellipse cx={-62} cy={-10} rx={38} ry={24} fill="#050302" />
    <ellipse cx={62} cy={-10} rx={38} ry={24} fill="#050302" />
    <circle cx={-62} cy={-8} r={9} fill={light} opacity={eyes} />
    <circle cx={62} cy={-8} r={9} fill={light} opacity={eyes} />
    {/* nariz e boca com presas */}
    <path d="M-20,30 L0,90 L20,30" fill="#2a170e" />
    <path d="M-90,140 C-40,180 40,180 90,140 C60,210 -60,210 -90,140 Z" fill="#0a0504" />
    <path d="M-70,150 l12,34 l12,-30 M58,150 l-12,34 l-12,-30" fill="#e2d8c4" />
    {/* língua comprida */}
    <path d="M-16,180 C-30,280 -10,360 20,420 C30,360 30,260 16,180 Z" fill="#7a1a1e" />
    {blood > 0 ? <path d="M-140,-60 C-150,40 -130,100 -120,160 M150,-40 C150,40 140,110 120,170" stroke={BLOOD} strokeWidth={20} opacity={blood} fill="none" /> : null}
  </g>
);

/** Krampus de corpo inteiro em silhueta: pelo, chifres, sinos na cintura, corrente. */
export const KrampusBody: React.FC<{step?: number; light?: string; lightO?: number; fill?: string; torch?: boolean}> = ({
  step = 0,
  light = TORCH,
  lightO = 0.4,
  fill = '#0b0806',
  torch = false,
}) => {
  const a = Math.sin(step) * 16;
  return (
    <g>
      <path d={`M-90,-560 L${-110 + a},0 L${-50 + a},0 L-20,-480 Z`} fill={fill} />
      <path d={`M20,-480 L${50 - a},0 L${110 - a},0 L90,-560 Z`} fill={fill} />
      {/* casaco de pelo */}
      <path
        d={`M-160,-980 C-200,-800 -190,-640 -170,-520 ${new Array(10)
          .fill(0)
          .map((_, i) => `L${-170 + i * 37},${-500 + (i % 2) * 40}`)
          .join(' ')} L170,-520 C190,-640 200,-800 160,-980 Z`}
        fill={fill}
      />
      {/* braços */}
      <path d={`M-160,-960 C-230,-820 -250,-700 ${-240 + a},-580 L${-200 + a},-570 C-200,-700 -180,-820 -120,-940 Z`} fill={fill} />
      <path d={`M160,-960 C230,-820 250,-700 ${240 - a},-580 L${200 - a},-570 C200,-700 180,-820 120,-940 Z`} fill={fill} />
      {/* cabeça e chifres */}
      <ellipse cx={0} cy={-1060} rx={90} ry={110} fill={fill} />
      <path d="M-50,-1140 C-110,-1220 -190,-1240 -220,-1330 C-160,-1290 -110,-1270 -70,-1250 C-60,-1210 -50,-1170 -30,-1150 Z" fill={fill} />
      <path d="M50,-1140 C110,-1220 190,-1240 220,-1330 C160,-1290 110,-1270 70,-1250 C60,-1210 50,-1170 30,-1150 Z" fill={fill} />
      {/* contorno de luz */}
      <path d="M-160,-980 C-200,-800 -190,-640 -170,-520" stroke={light} strokeWidth={6} opacity={lightO} fill="none" />
      <path d="M-50,-1140 C-110,-1220 -190,-1240 -220,-1330" stroke={light} strokeWidth={4} opacity={lightO} fill="none" />
      {/* sinos na cintura */}
      {[-110, -40, 30, 100].map((bx, i) => (
        <g key={i} transform={`translate(${bx},${-640 + Math.sin(step * 2 + i) * 8}) rotate(${Math.sin(step * 2 + i) * 18})`}>
          <path d="M-22,0 L22,0 L30,56 L-30,56 Z" fill="#6a5434" />
          <path d="M-22,0 L-30,56" stroke={light} strokeWidth={3} opacity={lightO + 0.2} />
        </g>
      ))}
      {/* corrente pendurada */}
      <path d={`M200,-580 C230,-420 ${180 + a},-260 ${220 + a},-60`} stroke="#5a5a60" strokeWidth={10} strokeDasharray="18 8" fill="none" />
      {torch ? (
        <g transform="translate(-240,-600)">
          <rect x={-8} y={-220} width={16} height={240} fill="#3a2818" />
          <ellipse cx={0} cy={-250} rx={34} ry={60} fill={TORCH} />
          <ellipse cx={0} cy={-240} rx={16} ry={34} fill="#ffe0a0" />
          <circle cx={0} cy={-240} r={180} fill={TORCH} opacity={0.18} style={{filter: 'blur(30px)'}} />
        </g>
      ) : null}
    </g>
  );
};

/* ------------------------------------------------ cenário */
const Sky: React.FC<{top?: string; bottom?: string}> = ({top = '#0a0f16', bottom = '#2a3644'}) => (
  <g>
    <defs>
      <linearGradient id="ksky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={top} />
        <stop offset="100%" stopColor={bottom} />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#ksky)" />
  </g>
);

/** Casa enxaimel: madeira escura em X sobre parede clara, telhado íngreme. */
const Fachwerk: React.FC<{x: number; y: number; s?: number; lit?: number; wall?: string}> = ({x, y, s = 1, lit = 1, wall = '#4a4e56'}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-150} y={-300} width={300} height={300} fill={wall} />
    <path d="M-180,-290 L0,-520 L180,-290 Z" fill="#14110f" />
    {[-150, -50, 50, 140].map((bx) => (
      <rect key={bx} x={bx} y={-300} width={12} height={300} fill="#1a120c" />
    ))}
    <rect x={-150} y={-160} width={300} height={12} fill="#1a120c" />
    <path d="M-150,-300 L-50,-160 M-50,-300 L-150,-160 M50,-160 L150,-300" stroke="#1a120c" strokeWidth={10} />
    <rect x={-120} y={-120} width={56} height={70} fill={CANDLE} opacity={0.8 * lit} />
    <rect x={64} y={-120} width={56} height={70} fill={CANDLE} opacity={0.8 * lit} />
    <rect x={-28} y={-120} width={56} height={120} fill="#100b07" />
  </g>
);

const Pines: React.FC<{y: number; h?: number; n?: number; fill?: string; seed?: string}> = ({y, h = 520, n = 12, fill = '#070a0e', seed = 'p'}) => (
  <g fill={fill}>
    {new Array(n).fill(0).map((_, i) => {
      const x = (i / (n - 1)) * (W + 200) - 100 + (random(`${seed}${i}`) - 0.5) * 60;
      const th = h * (0.7 + random(`${seed}h${i}`) * 0.5);
      // araucária: tronco reto e copa em taça
      return (
        <g key={i}>
          <rect x={x - 8} y={y - th} width={16} height={th} />
          <path d={`M${x - 150},${y - th + 20} C${x - 120},${y - th - 60} ${x + 120},${y - th - 60} ${x + 150},${y - th + 20} C${x + 60},${y - th - 10} ${x - 60},${y - th - 10} ${x - 150},${y - th + 20} Z`} />
          <path d={`M${x - 110},${y - th + 90} C${x - 80},${y - th + 30} ${x + 80},${y - th + 30} ${x + 110},${y - th + 90} Z`} />
        </g>
      );
    })}
    <rect x={0} y={y} width={W} height={H - y} />
  </g>
);

const Church: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill="#0c0d12">
    <rect x={-90} y={-420} width={180} height={420} />
    <path d="M-90,-420 L0,-760 L90,-420 Z" />
    <rect x={-4} y={-840} width={8} height={90} />
    <rect x={-30} y={-810} width={60} height={8} />
    <circle cx={0} cy={-320} r={34} fill={CANDLE} opacity={0.5} />
  </g>
);

const Planks: React.FC<{dark?: number}> = ({dark = 0}) => (
  <g>
    {new Array(16).fill(0).map((_, i) => (
      <rect key={i} x={i * 70} y={0} width={68} height={H} fill={WOOD[i % 2]} />
    ))}
    {dark ? <rect width={W} height={H} fill="#000" opacity={dark} /> : null}
  </g>
);

/** Luz quente pulsando (vela/tocha). */
const glow = (f: number, seed = 0) => 0.85 + Math.sin(f * 0.6 + seed) * 0.06 + Math.sin(f * 1.7 + seed * 2) * 0.05;

/* =============================================================== CENAS */

/** Rua da vila na neblina; p.parade: Krampus passando com tochas ao fundo. */
export const VillageFog: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const parade = p.parade ?? 0;
  return (
    <Camera duration={dur} zoom={[1.05, 1.2]} originY="60%">
      <Svg>
        <Sky />
        <Pines y={1000} h={460} seed="vp" fill="#0f141b" />
        <Church x={760} y={1080} s={1} />
        <Fachwerk x={200} y={1300} s={1.2} lit={0.9} />
        <Fachwerk x={880} y={1340} s={1.0} lit={0.6} wall="#3e434b" />
        <path d="M0,1500 L1080,1500 L1080,1920 L0,1920 Z" fill="#14171c" />
        <path d="M380,1500 L700,1500 L1000,1920 L80,1920 Z" fill="#1c2027" />
        {parade
          ? [0, 1, 2].map((i) => {
              const x = 330 + i * 200 + ((f * 1.2) % 60);
              return (
                <g key={i} transform={`translate(${x},${1540 - i * 10}) scale(${0.32 - i * 0.03})`} opacity={parade}>
                  <KrampusBody step={f / 5 + i} torch={i !== 1} lightO={0.7} />
                </g>
              );
            })
          : null}
      </Svg>
      <Fog y={1350} opacity={0.5} color={FOG} seed="vf1" />
      <Fog y={1650} opacity={0.35} color={FOG} seed="vf2" speed={0.9} />
    </Camera>
  );
};

/** Três Krampus vindo na direção da câmera pela rua, tochas e sinos. */
export const Parade: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, dur], [0.55, 0.85], clamp);
  return (
    <Camera duration={dur} zoom={[1.0, 1.12]} originY="55%" shake={2}>
      <Svg>
        <Sky top="#06080c" bottom="#1c222c" />
        <Fachwerk x={90} y={1250} s={1.4} lit={0.4} />
        <Fachwerk x={1000} y={1250} s={1.4} lit={0.3} wall="#3e434b" />
        <rect y={1250} width={W} height={H - 1250} fill="#12151a" />
        <circle cx={540} cy={1100} r={600} fill={TORCH} opacity={0.12 * glow(f)} style={{filter: 'blur(60px)'}} />
        {[-1, 1, 0].map((i, j) => (
          <g key={j} transform={`translate(${540 + i * 290},${1820 - Math.abs(i) * 60}) scale(${k - Math.abs(i) * 0.1})`}>
            <KrampusBody step={f / 4 + j * 2} torch={i !== 0} lightO={0.8 * glow(f, j)} />
          </g>
        ))}
      </Svg>
      <Fog y={1500} opacity={0.35} color="#7a6a60" seed="pf" />
    </Camera>
  );
};

/** Desenhos das crianças na mesa: a mesma figura de chifres segurando uma lista. */
export const Drawings: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const sheets = [
    [260, 700, -8],
    [760, 640, 6],
    [300, 1240, 4],
    [780, 1220, -5],
  ];
  return (
    <Camera duration={dur} zoom={[1.0, 1.25]} originY="45%">
      <Svg>
        <rect width={W} height={H} fill="#3a2a1c" />
        {new Array(10).fill(0).map((_, i) => (
          <rect key={i} y={i * 200} width={W} height={4} fill="#2a1c12" />
        ))}
        {sheets.map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x},${y}) rotate(${r})`}>
            <rect x={-210} y={-260} width={420} height={520} fill="#ece4d2" />
            {/* figura de giz de cera */}
            <g stroke="#1a1a1a" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M-40,-120 C-90,-190 -120,-200 -130,-240 M40,-120 C90,-190 120,-200 130,-240" stroke="#5a3a1a" />
              <circle cx={0} cy={-80} r={50} fill="#2a2a2a" />
              <path d="M0,-30 L0,120 M0,120 L-50,220 M0,120 L50,220 M0,10 L-80,80 M0,10 L90,40" />
            </g>
            <circle cx={-18} cy={-88} r={8} fill="#d0201a" />
            <circle cx={18} cy={-88} r={8} fill="#d0201a" />
            {/* a lista */}
            <rect x={80} y={0} width={90} height={130} fill="#fff" stroke="#1a1a1a" strokeWidth={4} />
            {[0, 1, 2, 3].map((l) => (
              <path key={l} d={`M92,${24 + l * 26} l${50 + ((l * 13) % 20)},0`} stroke="#d0201a" strokeWidth={5} />
            ))}
            <text x={-180} y={230} fontFamily="Oswald" fontSize={34} fill="#3a3a8a">
              {['Lena, 9', 'Tobias', 'Ana B.', 'Davi'][i]}
            </text>
          </g>
        ))}
        <circle cx={540} cy={960} r={900} fill={CANDLE} opacity={0.08} style={{filter: 'blur(60px)'}} />
      </Svg>
    </Camera>
  );
};

/** Parede de fotos antigas da turma, um rosto riscado em cada; p.newest destaca a última (parte 7). */
export const ClassPhotos: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const years = p.years ?? ['1994', '2001', '2009', '2017', '2025'];
  const focus = p.focus ?? years.length - 1;
  const fx = 540;
  return (
    <Camera duration={dur} zoom={p.zoom ?? [1.0, 1.5]} originY={p.originY ?? '62%'}>
      <Svg>
        <rect width={W} height={H} fill="#2e2a24" />
        {years.map((yr: string, i: number) => {
          const big = i === focus;
          const x = big ? fx : 230 + (i % 2) * 620;
          const y = big ? 1240 : 360 + Math.floor(i / 2) * 420;
          const w = big ? 760 : 380;
          const h = big ? 520 : 260;
          return (
            <g key={i} transform={`translate(${x},${y}) rotate(${big ? 0 : (i % 2 ? 3 : -3)})`}>
              <rect x={-w / 2 - 14} y={-h / 2 - 14} width={w + 28} height={h + 60} fill="#1a1410" />
              <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={p.color && big ? '#6a7a8a' : '#8a8070'} />
              {new Array(6).fill(0).map((_, k) => {
                const cx = -w / 2 + w * (0.12 + k * 0.152);
                const cy = k % 2 ? -h * 0.1 : h * 0.08;
                const r = w * 0.055;
                const scratched = k === (big ? (p.who ?? 4) : (i * 2 + 1) % 6);
                return (
                  <g key={k}>
                    <rect x={cx - r * 1.2} y={cy + r * 0.8} width={r * 2.4} height={h / 2 - cy - r * 0.8} fill="#4a4238" />
                    <circle cx={cx} cy={cy} r={r} fill="#c8b8a0" />
                    {scratched ? (
                      <g>
                        <circle cx={cx} cy={cy} r={r * 1.15} fill="#1a1410" />
                        {new Array(7).fill(0).map((_, z) => (
                          <path key={z} d={`M${cx - r * 1.3},${cy - r + z * r * 0.3} L${cx + r * 1.3},${cy - r * 0.8 + z * r * 0.32}`} stroke="#e8e0d0" strokeWidth={big ? 4 : 2} opacity={0.7} />
                        ))}
                      </g>
                    ) : null}
                  </g>
                );
              })}
              <text x={0} y={h / 2 + 36} textAnchor="middle" fontFamily="Oswald" fontSize={big ? 38 : 26} fill="#c8b8a0">
                {`TURMA ${yr}`}
              </text>
            </g>
          );
        })}
        <circle cx={540} cy={1200} r={700} fill={CANDLE} opacity={0.08 + 0.02 * Math.sin(f / 7)} style={{filter: 'blur(60px)'}} />
      </Svg>
    </Camera>
  );
};

/** Sacristia: urna de madeira, vela, cédulas com o mesmo nome. */
export const Urn: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const out = interpolate(f, [dur * 0.2, dur * 0.8], [0, 1], clamp);
  const g = glow(f);
  return (
    <Camera duration={dur} zoom={[1.0, 1.3]} originY="62%">
      <Svg>
        <rect width={W} height={H} fill="#0c0907" />
        <circle cx={300} cy={1000} r={520} fill={CANDLE} opacity={0.22 * g} style={{filter: 'blur(50px)'}} />
        <rect y={1300} width={W} height={620} fill="#21160e" />
        {/* vela */}
        <rect x={270} y={1020} width={40} height={280} fill="#e8dcc0" />
        <ellipse cx={290} cy={990} rx={14} ry={32 * g} fill="#ffcf7a" />
        {/* urna */}
        <rect x={420} y={900} width={460} height={400} fill="#3a2414" />
        <rect x={420} y={900} width={460} height={40} fill="#4a301c" />
        <rect x={600} y={912} width={100} height={14} fill="#000" />
        <path d="M420,900 L420,1300" stroke={CANDLE} strokeWidth={6} opacity={0.5 * g} />
        {/* cédulas espalhadas, a maioria com DAVI */}
        {new Array(9).fill(0).map((_, i) => {
          const x = 380 + random(`bx${i}`) * 560;
          const y = 1360 + random(`by${i}`) * 380;
          const r = (random(`br${i}`) - 0.5) * 40;
          const name = i === 3 ? 'LENA' : i === 6 ? 'TOBIAS' : 'DAVI';
          return (
            <g key={i} transform={`translate(${x},${y + (1 - out) * 40}) rotate(${r})`} opacity={out}>
              <rect x={-110} y={-50} width={220} height={100} fill="#e8e0cc" />
              <text x={0} y={18} textAnchor="middle" fontFamily="Caveat, cursive" fontSize={54} fill="#1a1a2a" style={{fontStyle: 'italic'}}>
                {name}
              </text>
            </g>
          );
        })}
      </Svg>
    </Camera>
  );
};

/** Sala de aula; p.empty: a carteira do fundo vazia num facho de luz. */
export const Classroom: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const empty = p.empty ?? false;
  return (
    <Camera duration={dur} zoom={empty ? [1.0, 1.45] : [1.0, 1.25]} originY="40%">
      <Svg>
        <rect width={W} height={H} fill="#2a2620" />
        {/* quadro e janela */}
        <rect x={120} y={260} width={600} height={320} fill="#1e2a22" />
        <text x={160} y={360} fontFamily="Caveat, cursive" fontSize={60} fill="#d8d8cc" opacity={0.7}>
          5 de dezembro
        </text>
        <rect x={800} y={240} width={200} height={360} fill="#5a6a7a" />
        <rect x={895} y={240} width={10} height={360} fill="#2a2620" />
        <path d="M800,600 L1000,600 L1080,1300 L620,1300 Z" fill="#a8b8c8" opacity={0.12} />
        <rect y={1180} width={W} height={740} fill="#3a2c20" />
        {/* carteiras: 3 fileiras */}
        {[0, 1, 2].map((row) =>
          [0, 1, 2].map((col) => {
            const s = 1.4 - row * 0.3;
            const x = 540 + (col - 1) * 330 * s;
            const y = 1760 - row * 260;
            const isDavi = row === 2 && col === 2;
            const kid = !(empty && isDavi);
            return (
              <g key={`${row}${col}`} transform={`translate(${x},${y}) scale(${s})`}>
                {kid ? (
                  <g>
                    <ellipse cx={0} cy={-210} rx={46} ry={54} fill={isDavi ? '#8a6a3a' : '#2a1c14'} />
                    <path d="M-70,-60 C-70,-150 -40,-160 0,-160 C40,-160 70,-150 70,-60 Z" fill={isDavi ? '#3a4a5e' : '#4a3a30'} />
                  </g>
                ) : null}
                <rect x={-110} y={-70} width={220} height={24} fill="#5a3e26" />
                <rect x={-100} y={-46} width={12} height={100} fill="#2a1c12" />
                <rect x={88} y={-46} width={12} height={100} fill="#2a1c12" />
              </g>
            );
          }),
        )}
        {empty ? <path d="M760,0 L960,0 L1000,1300 L700,1300 Z" fill="#c8d8e8" opacity={0.08 + 0.03 * Math.sin(f / 9)} /> : null}
      </Svg>
    </Camera>
  );
};

/** Rosto da Clara; p.eyes, p.mouth, p.dark (porão, lanterna), p.torch (luz de tocha). */
export const ClaraClose: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const light = p.torch ? TORCH : p.dark ? '#c8d8f0' : CANDLE;
  return (
    <Camera duration={dur} zoom={p.zoom ?? [1.0, 1.15]} originY="45%" shake={p.shake ?? 0}>
      <Svg>
        <rect width={W} height={H} fill={p.dark ? '#040507' : '#16110d'} />
        <circle cx={260} cy={800} r={700} fill={light} opacity={(p.dark ? 0.1 : 0.16) * glow(f)} style={{filter: 'blur(60px)'}} />
        <ClaraFace eyes={p.eyes ?? 'normal'} mouth={p.mouth ?? -0.4} />
        <ellipse cx={760} cy={900} rx={260} ry={420} fill="#000" opacity={p.dark ? 0.55 : 0.35} style={{filter: 'blur(30px)'}} />
        {p.tears ? (
          <path d={`M432,${920} C428,${1000} 436,${1060} 432,${1120}`} stroke="#cfe0f0" strokeWidth={8} opacity={0.6} fill="none" />
        ) : null}
      </Svg>
    </Camera>
  );
};

/** Davi; p.arm: manga puxada com hematomas; p.dark: porão; p.tears. */
export const DaviClose: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const pull = p.pulled ? 1 : interpolate(f, [dur * 0.15, dur * 0.5], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <Camera duration={dur} zoom={p.zoom ?? [1.0, 1.15]} originY="50%">
      <Svg>
        <rect width={W} height={H} fill={p.dark ? '#040507' : '#1e1a16'} />
        <circle cx={300} cy={900} r={700} fill={p.dark ? '#c8d8f0' : '#a8b8c8'} opacity={0.12} style={{filter: 'blur(60px)'}} />
        <DaviFace eyes={p.eyes ?? 'normal'} mouth={p.mouth ?? -0.5} />
        {p.tears ? [-94, 94].map((dx, i) => <path key={i} d={`M${540 + dx},1010 C${536 + dx},1080 ${544 + dx},1140 ${540 + dx},1190`} stroke="#cfe0f0" strokeWidth={7} opacity={0.6} fill="none" />) : null}
        {p.arm ? (
          <g transform="translate(560,1600) rotate(-12)">
            <rect x={-260} y={-70} width={520} height={140} rx={70} fill={SKIN.davi} />
            <ellipse cx={-60} cy={0} rx={60} ry={40} fill="#5a3a5a" opacity={0.75} />
            <ellipse cx={60} cy={10} rx={44} ry={30} fill="#4a3a4e" opacity={0.7} />
            <ellipse cx={150} cy={-6} rx={36} ry={26} fill="#6a4a3a" opacity={0.6} />
            {/* manga subindo */}
            <rect x={-260 + pull * 380} y={-80} width={520} height={160} rx={74} fill="#3a4a5e" />
          </g>
        ) : null}
        <ellipse cx={780} cy={1000} rx={240} ry={420} fill="#000" opacity={0.4} style={{filter: 'blur(30px)'}} />
      </Svg>
    </Camera>
  );
};

/** Fresta da porta: só um olho e parte do rosto da Dona Ilse. */
export const DoorCrack: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const open = interpolate(f, [0, 14], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const gap = 40 + open * 180;
  return (
    <Camera duration={dur} zoom={[1.1, 1.3]} originY="45%">
      <Svg>
        <rect width={W} height={H} fill="#0a0806" />
        <g>
          <rect x={540 - gap / 2} y={200} width={gap} height={1500} fill="#000" />
          <Face x={560} y={820} r={300} skin={SKIN.ilse} hair="#4a3c30" eyes="normal" mouth={-0.6} />
          <rect x={540 - gap / 2} y={200} width={gap} height={1500} fill={CANDLE} opacity={0.08} />
        </g>
        {/* folhas da porta */}
        <rect x={0} y={200} width={540 - gap / 2} height={1500} fill="#2a1c12" />
        <rect x={540 + gap / 2} y={200} width={540 - gap / 2} height={1500} fill="#24180f" />
        <rect x={540 - gap / 2 - 8} y={760} width={8} height={120} fill="#888" />
        <circle cx={540 + gap / 2 + 60} cy={960} r={18} fill="#6a5a3a" />
      </Svg>
    </Camera>
  );
};

/** Quarto da Clara à noite: janela, sombra de chifres passando devagar. */
export const WindowShadow: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [dur * 0.15, dur * 0.9], [-300, 1300], clamp);
  return (
    <Camera duration={dur} zoom={[1.0, 1.15]} originY="40%">
      <Svg>
        <rect width={W} height={H} fill="#06080b" />
        {/* janela com luz da rua (tocha que passa) */}
        <rect x={240} y={340} width={600} height={760} fill="#2a3644" />
        <rect x={240} y={340} width={600} height={760} fill={TORCH} opacity={0.25 * Math.max(0, 1 - Math.abs(x - 540) / 600)} />
        <defs>
          <clipPath id="kwin">
            <rect x={240} y={340} width={600} height={760} />
          </clipPath>
        </defs>
        <g clipPath="url(#kwin)">
          <g transform={`translate(${x},1440) scale(0.85)`}>
            <KrampusBody step={f / 6} fill="#020304" lightO={0} />
          </g>
        </g>
        <rect x={532} y={340} width={16} height={760} fill="#06080b" />
        <rect x={240} y={712} width={600} height={16} fill="#06080b" />
        {/* cama e silhueta da Clara sentada */}
        <rect y={1400} width={W} height={520} fill="#0c0e12" />
        <path d="M120,1500 L960,1500 L960,1640 L120,1640 Z" fill="#1c2028" />
        <ellipse cx={360} cy={1340} rx={60} ry={74} fill="#030405" />
        <path d="M280,1500 C280,1420 310,1400 360,1400 C410,1400 440,1420 440,1500 Z" fill="#030405" />
      </Svg>
    </Camera>
  );
};

/** Porta da casa da Clara de manhã com um galho de bétula amarrado com fita vermelha. */
export const BirchDoor: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const sway = Math.sin(f / 12) * 3;
  return (
    <Camera duration={dur} zoom={p0(dur)} originY="45%">
      <Svg>
        <rect width={W} height={H} fill="#5a6470" />
        <rect x={180} y={200} width={720} height={1500} fill="#3a2818" />
        <rect x={220} y={240} width={640} height={660} fill="#43301e" />
        <rect x={220} y={960} width={640} height={700} fill="#43301e" />
        <circle cx={800} cy={940} r={22} fill="#8a7a5a" />
        <g transform={`translate(540,520) rotate(${sway})`}>
          {new Array(9).fill(0).map((_, i) => (
            <path key={i} d={`M0,0 C${-30 + i * 8},${200} ${-60 + i * 15},${420} ${-90 + i * 22},${640 + (i % 3) * 30}`} stroke={i % 2 ? '#d8d0c0' : '#bab2a2'} strokeWidth={9 - (i % 3)} fill="none" />
          ))}
          {new Array(9).fill(0).map((_, i) => (
            <path key={`k${i}`} d={`M${-20 + i * 6},${180 + i * 40} l10,0`} stroke="#222" strokeWidth={6} />
          ))}
          <path d="M-40,30 C-10,10 10,10 40,30 L60,110 M-40,30 L-70,120" stroke="#b01a1a" strokeWidth={16} fill="none" />
          <ellipse cx={0} cy={26} rx={44} ry={20} fill="#b01a1a" />
        </g>
      </Svg>
      <Fog y={1700} opacity={0.3} color="#c8d0d8" seed="bd" />
    </Camera>
  );
};
const p0 = (_d: number): [number, number] => [1.0, 1.2];

/** Gabinete do prefeito: Otto sorrindo, enfeites de Natal. p.close aproxima o sorriso. */
export const OttoOffice: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  return (
    <Camera duration={dur} zoom={p.close ? [1.25, 1.6] : [1.0, 1.15]} originY={p.close ? '58%' : '50%'}>
      <Svg>
        <rect width={W} height={H} fill={p.torch ? '#0a0605' : '#2a1e16'} />
        {p.torch ? (
          <circle cx={540} cy={1000} r={700} fill={TORCH} opacity={0.2 * glow(f)} style={{filter: 'blur(70px)'}} />
        ) : (
          <g>
            {/* guirlanda e bolas */}
            <path d="M80,300 C300,420 780,420 1000,300" stroke="#1e3a24" strokeWidth={40} fill="none" />
            {[200, 380, 540, 700, 880].map((x, i) => (
              <circle key={i} cx={x} cy={340 + Math.sin(i) * 30 + 40} r={22} fill={i % 2 ? '#b01a1a' : '#d8b24a'} />
            ))}
            <rect x={760} y={520} width={220} height={300} fill="#3a2a1c" />
            <text x={870} y={690} textAnchor="middle" fontFamily="Oswald" fontSize={34} fill="#c8b8a0">
              PREFEITURA
            </text>
          </g>
        )}
        <OttoFace smile={p.smile ?? 1} />
        {p.torch ? null : <rect y={1600} width={W} height={320} fill="#3a2414" />}
      </Svg>
    </Camera>
  );
};

/** Celeiro: máscaras penduradas; zoom até a do sangue. */
export const BarnMasks: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  return (
    <Camera duration={dur} zoom={p.zoom ?? [1.0, 1.6]} originY="42%" x={[0, -60]}>
      <Svg>
        <Planks dark={0.35} />
        <path d="M0,0 L1080,0 L1080,200 L0,200 Z" fill="#0a0705" />
        <rect x={0} y={420} width={W} height={18} fill="#0e0a07" />
        <path d="M200,0 L420,0 L760,1920 L280,1920 Z" fill="#b8c8d8" opacity={0.07} />
        {[[230, 720, 0.42, 0], [540, 680, 0.5, p.blood ?? 1], [850, 720, 0.42, 0]].map(([x, y, s, b], i) => (
          <g key={i}>
            <path d={`M${x},438 L${x},${y - 260 * (s as number)}`} stroke="#3a3a3a" strokeWidth={4} />
            <Mask x={x as number} y={y as number} s={s as number} light="#9ab0c8" eyes={0.2} blood={b as number} />
          </g>
        ))}
        {/* pelos pendurados embaixo */}
        {[230, 540, 850].map((x, i) => (
          <path key={i} d={`M${x - 120},900 C${x - 140},1150 ${x - 80},1300 ${x},1360 C${x + 80},1300 ${x + 140},1150 ${x + 120},900 Z`} fill="#0e0a08" />
        ))}
        <rect y={1500} width={W} height={420} fill="#120c08" />
      </Svg>
    </Camera>
  );
};

/** Close da máscara na luz de tocha; p.breath: bafo saindo; p.down: olhando pra baixo pelo assoalho. */
export const MaskClose: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const br = p.breath ? (Math.sin(f / 10) + 1) / 2 : 0;
  const lean = interpolate(f, [0, dur], [0.9, 1.15], clamp);
  return (
    <Camera duration={dur} zoom={[1.0, 1.1]} originY="50%" shake={p.shake ?? 1}>
      <Svg>
        <rect width={W} height={H} fill="#040302" />
        <circle cx={540} cy={1100} r={700} fill={p.cold ? '#9ab0c8' : TORCH} opacity={0.18 * glow(f)} style={{filter: 'blur(70px)'}} />
        <Mask x={540} y={900} s={1.25 * lean} light={p.cold ? '#9ab0c8' : TORCH} eyes={1} blood={p.blood ?? 0} />
        {br > 0 ? <ellipse cx={540} cy={1260} rx={160 + br * 120} ry={60 + br * 50} fill="#c8d0d8" opacity={0.25 * br} style={{filter: 'blur(20px)'}} /> : null}
      </Svg>
    </Camera>
  );
};

/** Porão: lanterna achando o Davi encolhido no canto; p.both: Clara e Davi escondidos, luz entre tábuas lá em cima. */
export const Basement: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const sweep = interpolate(f, [0, dur * 0.6], [200, 720], {...clamp, easing: Easing.inOut(Easing.sin)});
  const both = p.both ?? false;
  return (
    <Camera duration={dur} zoom={[1.0, 1.2]} originY="60%">
      <Svg>
        <rect width={W} height={H} fill="#030304" />
        {/* tábuas do teto com frestas de luz */}
        {new Array(12).fill(0).map((_, i) => (
          <rect key={i} x={i * 92} y={0} width={88} height={180} fill="#0e0a08" />
        ))}
        {new Array(11).fill(0).map((_, i) => {
          const shadow = both && Math.abs(i * 92 + 90 - (300 + f * 6) % 1200) < 140;
          return <rect key={i} x={i * 92 + 88} y={0} width={4} height={180} fill={both ? TORCH : '#8a9ab0'} opacity={shadow ? 0.05 : both ? 0.7 : 0.25} />;
        })}
        {both
          ? new Array(11).fill(0).map((_, i) => (
              <path key={i} d={`M${i * 92 + 90},180 L${i * 92 + 60},1500 L${i * 92 + 120},1500 Z`} fill={TORCH} opacity={0.05} />
            ))
          : null}
        <rect y={1500} width={W} height={420} fill="#0a0908" />
        {/* caixas e prateleiras */}
        <rect x={40} y={1100} width={260} height={400} fill="#0c0a08" />
        <rect x={820} y={1000} width={240} height={500} fill="#0c0a08" />
        {/* Davi encolhido */}
        <g transform="translate(680,1500)">
          <path d="M-120,0 C-140,-140 -100,-240 0,-250 C100,-240 140,-140 120,0 Z" fill="#26303e" />
          <ellipse cx={0} cy={-300} rx={66} ry={74} fill={SKIN.davi} />
          <path d="M-66,-320 C-70,-390 70,-394 66,-320 C40,-350 -40,-352 -66,-320 Z" fill="#8a6a3a" />
          <ellipse cx={-22} cy={-300} rx={8} ry={5} fill="#1a0f0a" />
          <ellipse cx={22} cy={-300} rx={8} ry={5} fill="#1a0f0a" />
        </g>
        {both ? (
          <g transform="translate(440,1500)">
            <path d="M-130,0 C-150,-200 -110,-320 0,-330 C110,-320 150,-200 130,0 Z" fill="#3a1e1a" />
            <ellipse cx={0} cy={-390} rx={76} ry={88} fill={SKIN.clara} />
            <path d="M-80,-400 C-100,-300 -90,-260 -70,-230 L-60,-400 Z M80,-400 C100,-300 90,-260 70,-230 L60,-400 Z" fill="#2a170d" />
            <path d="M-80,-410 C-84,-490 84,-494 80,-410 C50,-450 -50,-452 -80,-410 Z" fill="#2a170d" />
            {/* mão tapando a boca do Davi */}
            <ellipse cx={210} cy={-270} rx={50} ry={34} fill={SKIN.clara} />
          </g>
        ) : (
          <g>
            {/* facho da lanterna */}
            <path d={`M540,1920 L${sweep - 220},1100 L${sweep + 220},1100 Z`} fill="#e8eef8" opacity={0.12} />
            <circle cx={sweep} cy={1200} r={230} fill="#e8eef8" opacity={0.18} style={{filter: 'blur(20px)'}} />
          </g>
        )}
      </Svg>
    </Camera>
  );
};

/** POV de baixo do alçapão: frestas, a máscara se abaixando, bafo. */
export const TrapdoorPOV: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const down = interpolate(f, [dur * 0.1, dur * 0.7], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const br = (Math.sin(f / 9) + 1) / 2;
  return (
    <Camera duration={dur} zoom={[1.0, 1.1]} originY="50%" shake={1.5}>
      <Svg>
        <rect width={W} height={H} fill="#020202" />
        <g style={{clipPath: 'inset(0 0 0 0)'}}>
          <rect width={W} height={H} fill={TORCH} opacity={0.18} />
          <Mask x={540} y={700 + down * 300} s={0.9 + down * 0.5} eyes={1} />
          <ellipse cx={540} cy={1250 + down * 120} rx={200 + br * 100} ry={70} fill="#c8d0d8" opacity={0.2 * br * down} style={{filter: 'blur(18px)'}} />
        </g>
        {/* tábuas do alçapão: só frestas abertas */}
        {new Array(7).fill(0).map((_, i) => (
          <rect key={i} x={0} y={i * 290 + 110} width={W} height={180} fill="#0a0705" />
        ))}
        {new Array(7).fill(0).map((_, i) => (
          <rect key={`h${i}`} x={0} y={i * 290 + 110} width={W} height={6} fill={TORCH} opacity={0.35} />
        ))}
      </Svg>
    </Camera>
  );
};

/** Estrada da mata: Clara correndo com o Davi no colo, sinos ao longe; p.bridge mostra a curva com tochas. */
export const ForestRoad: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const bob = Math.abs(Math.sin(f / 3.2)) * 14;
  const torches = p.torches ?? 0;
  return (
    <Camera duration={dur} zoom={[1.0, 1.18]} originY="60%" shake={2}>
      <Svg>
        <Sky top="#04060a" bottom="#1a2430" />
        <Pines y={1200} h={700} n={10} seed="fr" fill="#05070a" />
        <path d="M440,1200 L640,1200 L1000,1920 L80,1920 Z" fill="#1a1e24" />
        {torches
          ? new Array(14).fill(0).map((_, i) => (
              <g key={i} opacity={torches}>
                <circle cx={420 + i * 18 + (i % 3) * 4} cy={1180 - (i % 4) * 10} r={8 * glow(f, i)} fill="#ffd08a" />
                <circle cx={420 + i * 18} cy={1180} r={50} fill={TORCH} opacity={0.15} style={{filter: 'blur(10px)'}} />
              </g>
            ))
          : null}
        {/* Clara de costas, Davi no colo olhando pra trás */}
        <g transform={`translate(540,${1820 - bob}) scale(1.1)`}>
          <path d="M-60,0 L-40,-260 L40,-260 L60,0 L20,0 L0,-200 L-20,0 Z" fill="#0b0a0a" />
          <path d="M-110,-260 C-130,-420 -110,-520 0,-540 C110,-520 130,-420 110,-260 Z" fill="#1a0f0d" />
          <ellipse cx={0} cy={-600} rx={62} ry={74} fill="#1a0f09" />
          <path d="M-64,-610 C-90,-500 -80,-440 -60,-400 L60,-400 C80,-440 90,-500 64,-610 Z" fill="#1a0f09" />
          {/* Davi por cima do ombro */}
          <ellipse cx={70} cy={-560} rx={50} ry={56} fill={SKIN.davi} />
          <path d="M20,-580 C18,-640 122,-640 120,-580 C100,-610 40,-612 20,-580 Z" fill="#8a6a3a" />
          <ellipse cx={56} cy={-556} rx={6} ry={4} fill="#1a0f0a" />
          <ellipse cx={86} cy={-556} rx={6} ry={4} fill="#1a0f0a" />
          <path d="M20,-500 C60,-520 120,-500 140,-440 L100,-380 L40,-420 Z" fill="#26303e" />
        </g>
      </Svg>
      <Fog y={1300} opacity={0.45} color={FOG} seed="ff" speed={1.2} />
    </Camera>
  );
};

/** A ponte tomada de tochas e máscaras. */
export const BridgeTorches: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  return (
    <Camera duration={dur} zoom={[1.0, 1.25]} originY="55%">
      <Svg>
        <Sky top="#05070a" bottom="#20160f" />
        <rect y={1250} width={W} height={670} fill="#0a0c10" />
        <path d="M0,1250 C300,1180 780,1180 1080,1250 L1080,1320 C780,1260 300,1260 0,1320 Z" fill="#1e1610" />
        {new Array(9).fill(0).map((_, i) => (
          <rect key={i} x={40 + i * 125} y={1150} width={10} height={130} fill="#1e1610" />
        ))}
        <circle cx={540} cy={1150} r={600} fill={TORCH} opacity={0.2 * glow(f)} style={{filter: 'blur(70px)'}} />
        {new Array(13).fill(0).map((_, i) => {
          const x = 60 + i * 80 + (random(`bt${i}`) - 0.5) * 30;
          const s = 0.2 + random(`bs${i}`) * 0.05;
          return (
            <g key={i} transform={`translate(${x},${1250 + (i % 2) * 20}) scale(${s})`}>
              <KrampusBody step={i} torch={i % 3 !== 1} lightO={0.8 * glow(f, i)} />
            </g>
          );
        })}
        <path d="M0,1400 C300,1500 780,1500 1080,1400 L1080,1920 L0,1920 Z" fill="#05070a" />
      </Svg>
      <Fog y={1450} opacity={0.3} color="#8a6a5a" seed="bf" />
    </Camera>
  );
};

/** A cédula aberta: dois nomes em letras diferentes. p.reveal 0..1 escreve o segundo nome. */
export const Ballot: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const second = p.full ? 1 : interpolate(f, [dur * 0.35, dur * 0.65], [0, 1], clamp);
  const blank = p.blank ?? false;
  return (
    <Camera duration={dur} zoom={[1.0, 1.3]} originY="50%">
      <Svg>
        <rect width={W} height={H} fill="#080504" />
        <circle cx={540} cy={960} r={700} fill={TORCH} opacity={0.2 * glow(f)} style={{filter: 'blur(70px)'}} />
        <g transform="translate(540,940) rotate(-3)">
          <rect x={-380} y={-260} width={760} height={520} fill="#e8e0cc" />
          <rect x={-380} y={-260} width={760} height={520} fill={TORCH} opacity={0.12} />
          <text x={-330} y={-180} fontFamily="Oswald" fontSize={36} fill="#6a5a4a" letterSpacing={6}>
            5 DE DEZEMBRO
          </text>
          {blank ? (
            <path d="M-300,40 L300,40" stroke="#6a5a4a" strokeWidth={3} strokeDasharray="12 10" />
          ) : (
            <g>
              <text x={-300} y={-40} fontFamily="Caveat, cursive" fontSize={110} fill="#1a1a2a" style={{fontStyle: 'italic'}}>
                Davi
              </text>
              <g style={{clipPath: `inset(0 ${(1 - second) * 100}% 0 0)`}}>
                <text x={-300} y={150} fontFamily="Georgia, serif" fontSize={86} fill="#5a1010" style={{fontStyle: 'italic'}}>
                  a professora
                </text>
              </g>
            </g>
          )}
        </g>
        {/* mão (do Otto) segurando */}
        <path d="M120,1400 C180,1300 260,1260 330,1240 L380,1300 C320,1340 260,1400 230,1500 Z" fill={SKIN.otto} />
        <path d="M0,1600 L230,1500 L160,1920 L0,1920 Z" fill="#2a2a30" />
      </Svg>
    </Camera>
  );
};

/** Clareira com círculo de tochas; Clara e Davi no centro, Otto estendendo a caneta. */
export const Clearing: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  return (
    <Camera duration={dur} zoom={[1.0, 1.25]} originY="62%">
      <Svg>
        <Sky top="#020305" bottom="#120d0a" />
        <Pines y={1150} h={600} n={9} seed="cl" fill="#030405" />
        <ellipse cx={540} cy={1500} rx={620} ry={260} fill="#1a120c" />
        <circle cx={540} cy={1400} r={700} fill={TORCH} opacity={0.16 * glow(f)} style={{filter: 'blur(80px)'}} />
        {new Array(12).fill(0).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const x = 540 + Math.cos(a) * 520;
          const y = 1480 + Math.sin(a) * 200;
          if (Math.sin(a) > 0.3) return null;
          return (
            <g key={i} transform={`translate(${x},${y}) scale(${0.26 + Math.sin(a) * 0.04})`}>
              <KrampusBody step={i} torch lightO={0.8 * glow(f, i)} />
            </g>
          );
        })}
        {/* Clara e Davi */}
        <g transform="translate(470,1620) scale(0.9)">
          <path d="M-90,0 C-110,-200 -80,-300 0,-310 C80,-300 110,-200 90,0 Z" fill="#14090a" />
          <ellipse cx={0} cy={-370} rx={60} ry={70} fill="#14090a" />
          <path d="M-62,-380 C-80,-300 -70,-260 -60,-230 L60,-230 C70,-260 80,-300 62,-380 Z" fill="#14090a" />
          <path d="M80,0 C70,-110 90,-170 150,-176 C210,-170 230,-110 220,0 Z" fill="#0c0e12" />
          <ellipse cx={150} cy={-220} rx={42} ry={48} fill="#0c0e12" />
        </g>
        {/* Otto de lado, braço estendido */}
        <g transform="translate(760,1640)">
          <path d="M-90,0 C-110,-240 -90,-360 0,-370 C90,-360 110,-240 90,0 Z" fill="#0a0a0c" />
          <ellipse cx={0} cy={-430} rx={66} ry={76} fill="#0a0a0c" />
          <path d="M-60,-300 L-200,-250 L-196,-230 L-50,-270 Z" fill="#0a0a0c" />
          <rect x={-232} y={-254} width={40} height={8} fill="#e8e0cc" />
        </g>
      </Svg>
      <Fog y={1700} opacity={0.3} color="#6a5040" seed="cf" />
    </Camera>
  );
};

/** Mãos: a da Clara com a caneta sobre o papel, a do Davi apertando a outra. p.write: a caneta escreve. */
export const PenHand: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const tremble = Math.sin(f * 1.7) * 3;
  const write = p.write ? interpolate(f, [dur * 0.3, dur * 0.85], [0, 1], clamp) : 0;
  return (
    <Camera duration={dur} zoom={[1.05, 1.3]} originY="55%">
      <Svg>
        <rect width={W} height={H} fill="#060403" />
        <circle cx={540} cy={1000} r={700} fill={TORCH} opacity={0.2 * glow(f)} style={{filter: 'blur(70px)'}} />
        <g transform="translate(540,1080) rotate(-4)">
          <rect x={-360} y={-220} width={720} height={440} fill="#e8e0cc" />
          <path d="M-300,60 L300,60" stroke="#6a5a4a" strokeWidth={3} strokeDasharray="12 10" />
          {write > 0 ? (
            <path
              d={`M-280,40 C-240,-20 -220,60 -180,10 C-140,-40 -120,60 -80,20 C-40,-20 -10,50 30,0 C70,-40 100,50 140,10`}
              stroke="#1a1a2a"
              strokeWidth={8}
              fill="none"
              strokeDasharray={900}
              strokeDashoffset={900 * (1 - write)}
            />
          ) : null}
        </g>
        {/* mão da Clara com a caneta */}
        <g transform={`translate(${520 + write * 420 - 210},${1040 + tremble})`}>
          <path d="M0,0 L180,-260" stroke="#1a1a1a" strokeWidth={16} strokeLinecap="round" />
          <path d="M120,-200 C200,-240 300,-220 360,-150 C400,-80 360,0 300,20 C220,40 140,-20 110,-90 Z" fill={SKIN.clara} />
          <path d="M300,20 L520,120 L540,40 L360,-60 Z" fill="#5b2f2a" />
        </g>
        {/* mãozinha do Davi apertando a outra mão */}
        {p.write ? null : (
          <g transform="translate(220,1500)">
            <ellipse cx={0} cy={0} rx={120} ry={80} fill={SKIN.clara} />
            <ellipse cx={30} cy={-20} rx={80} ry={56} fill={SKIN.davi} />
            <path d="M-120,0 L-400,60 L-400,180 L-80,80 Z" fill="#5b2f2a" />
            <path d="M80,-40 L340,-200 L360,-120 L110,20 Z" fill="#3a4a5e" />
          </g>
        )}
      </Svg>
    </Camera>
  );
};

/** Gancho final: a cédula em branco, caneta, texto. */
export const MetaHook: React.FC<SceneProps> = ({dur}) => <Ballot dur={dur} p={{blank: true}} />;

export const SCENES: Record<string, React.FC<SceneProps>> = {
  VillageFog,
  Parade,
  Drawings,
  ClassPhotos,
  Urn,
  Classroom,
  ClaraClose,
  DaviClose,
  DoorCrack,
  WindowShadow,
  BirchDoor,
  OttoOffice,
  BarnMasks,
  MaskClose,
  Basement,
  TrapdoorPOV,
  ForestRoad,
  BridgeTorches,
  Ballot,
  Clearing,
  PenHand,
  MetaHook,
};
