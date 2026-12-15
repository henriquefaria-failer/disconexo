import React from 'react';
import {Easing, interpolate, random, useCurrentFrame} from 'remotion';
import {Camera, Fog, Svg, W, H, clamp} from '../lib/style';

/* Não Olhe Para Trás (7 partes). Barracão de seda em Bastos-SP e a escada para Yomi.
   Quase tudo no escuro: luz de lanterna âmbar, fios de seda brancos, água verde-escura.
   A Emi morta nunca aparece de frente: só a mão, a voz e, no fim, de costas. */

export type SceneProps = {dur: number; p: Record<string, any>};

export const LANTERN = '#f0a548';
export const SILK = '#e9e3d3';
export const WATER = '#16302c';
const DEAD = '#b9c4bd';
const SKIN = {haruo: '#c79a74', fumi: '#bf9577'};

const rnd = (s: string) => random(s);

/** Halo de lanterna: gradiente radial em volta de (x,y). */
const Glow: React.FC<{x: number; y: number; r: number; o?: number; id: string; color?: string}> = ({x, y, r, o = 1, id, color = LANTERN}) => (
  <g>
    <defs>
      <radialGradient id={id} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={color} stopOpacity={0.55 * o} />
        <stop offset="45%" stopColor={color} stopOpacity={0.18 * o} />
        <stop offset="100%" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </g>
);

const flick = (f: number, seed = 1) => 0.88 + 0.08 * Math.sin(f * 0.9 + seed) + 0.04 * Math.sin(f * 2.3 + seed * 2);

/** Lanterna de papel japonesa (chōchin) com alça. */
const Lantern: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${Math.sin(f / 18) * 3})`}>
    <path d="M0,-120 L0,-60" stroke="#2a1c10" strokeWidth={6} />
    <rect x={-34} y={-66} width={68} height={14} rx={4} fill="#2a1c10" />
    <ellipse cx={0} cy={0} rx={56} ry={72} fill="#f6c06a" />
    {[-44, -22, 0, 22, 44].map((yy) => (
      <path key={yy} d={`M${-Math.sqrt(1 - (yy / 72) ** 2) * 56},${yy} L${Math.sqrt(1 - (yy / 72) ** 2) * 56},${yy}`} stroke="#b9732c" strokeWidth={3} opacity={0.7} />
    ))}
    <rect x={-34} y={52} width={68} height={14} rx={4} fill="#2a1c10" />
  </g>
);

/* ------------------------------------------------ rostos */
/** Rosto de traço nipo-brasileiro: olhos amendoados, sobrancelhas retas. */
const NFace: React.FC<{
  x: number;
  y: number;
  r: number;
  skin: string;
  eyes?: string;
  old?: boolean;
  light?: number;
  tear?: number;
  wide?: number;
  mouth?: number;
}> = ({x, y, r, skin, eyes = 'normal', old = false, light = 1, tear = 0, wide = 0, mouth = 0}) => (
  <g transform={`translate(${x},${y}) scale(${r / 100})`}>
    <ellipse cx={0} cy={0} rx={88} ry={110} fill={skin} />
    {/* luz de baixo para cima da lanterna */}
    <defs>
      <linearGradient id={`under${x}${y}`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stopColor={LANTERN} stopOpacity={0.45 * light} />
        <stop offset="60%" stopColor={LANTERN} stopOpacity={0} />
      </linearGradient>
    </defs>
    <ellipse cx={0} cy={0} rx={88} ry={110} fill={`url(#under${x}${y})`} />
    <path d="M-88,10 C-80,90 -40,112 0,112 C-30,90 -60,60 -70,0 Z" fill="#000" opacity={0.22} />
    {old ? (
      <g stroke="#7a5640" strokeWidth={2.5} fill="none" opacity={0.8}>
        <path d="M-58,-46 C-30,-52 30,-52 58,-46" />
        <path d="M-52,-60 C-26,-66 26,-66 52,-60" />
        <path d="M-66,14 C-62,24 -54,30 -46,32 M66,14 C62,24 54,30 46,32" />
        <path d="M-40,52 C-46,64 -44,76 -36,86 M40,52 C46,64 44,76 36,86" />
      </g>
    ) : null}
    {eyes === 'closed' ? (
      <path d="M-56,0 C-44,8 -28,8 -16,0 M16,0 C28,8 44,8 56,0" stroke="#1a0f0a" strokeWidth={5} fill="none" strokeLinecap="round" />
    ) : eyes === 'shadow' ? (
      <rect x={-74} y={-28} width={148} height={44} rx={18} fill="#000" opacity={0.85} />
    ) : (
      <g>
        <path d={`M-58,0 C-46,${-12 - wide * 8} -26,${-12 - wide * 8} -14,0 C-26,${6 + wide * 6} -46,${6 + wide * 6} -58,0 Z`} fill="#efe6d6" />
        <path d={`M14,0 C26,${-12 - wide * 8} 46,${-12 - wide * 8} 58,0 C46,${6 + wide * 6} 26,${6 + wide * 6} 14,0 Z`} fill="#efe6d6" />
        <circle cx={-36} cy={-2} r={wide ? 4 : 6} fill="#120a06" />
        <circle cx={36} cy={-2} r={wide ? 4 : 6} fill="#120a06" />
        <path d="M-60,-2 C-46,-14 -26,-14 -12,-2 M12,-2 C26,-14 46,-14 60,-2" stroke="#120a06" strokeWidth={4} fill="none" />
      </g>
    )}
    <path d={`M-60,${-26 - wide * 8} L-16,${-24 - wide * 6} M16,${-24 - wide * 6} L60,${-26 - wide * 8}`} stroke={old ? '#9a948c' : '#0e0a08'} strokeWidth={7} strokeLinecap="round" />
    <path d="M-4,10 C-8,30 -10,40 -2,44 L8,42" stroke="#7a4e36" strokeWidth={3} fill="none" />
    <path d={`M-24,66 C-8,${68 + mouth * 14} 8,${68 + mouth * 14} 24,66`} stroke="#5a2a1c" strokeWidth={5} fill={mouth > 0.4 ? '#2a0e08' : 'none'} strokeLinecap="round" />
    {tear > 0 ? <path d="M40,8 C42,30 40,48 42,64" stroke="#d8f0ff" strokeWidth={5} opacity={tear} strokeLinecap="round" /> : null}
  </g>
);

/** Haruo: 40 anos, cabelo preto curto, camisa escura; suor na testa. */
export const HaruoFigure: React.FC<{x?: number; y?: number; r?: number; eyes?: string; wide?: number; tear?: number; mouth?: number}> = ({
  x = 540,
  y = 860,
  r = 300,
  eyes = 'normal',
  wide = 0,
  tear = 0,
  mouth = 0,
}) => (
  <g>
    <path d={`M${x - r * 1.5},1920 C${x - r * 1.5},${y + r * 1.6} ${x - r * 0.8},${y + r * 1.12} ${x},${y + r * 1.08} C${x + r * 0.8},${y + r * 1.12} ${x + r * 1.5},${y + r * 1.6} ${x + r * 1.5},1920 Z`} fill="#1c2226" />
    <path d={`M${x - r * 0.3},${y + r * 1.08} L${x},${y + r * 1.4} L${x + r * 0.3},${y + r * 1.08}`} stroke="#0c0f12" strokeWidth={r * 0.05} fill="none" />
    <rect x={x - r * 0.32} y={y + r * 0.8} width={r * 0.64} height={r * 0.4} fill={SKIN.haruo} />
    <NFace x={x} y={y} r={r} skin={SKIN.haruo} eyes={eyes} wide={wide} tear={tear} mouth={mouth} />
    <g transform={`translate(${x},${y}) scale(${r / 100})`}>
      <path d="M-90,-20 C-100,-118 -40,-136 6,-132 C60,-130 100,-104 92,-18 C84,-62 58,-84 20,-86 C-20,-88 -66,-78 -90,-20 Z" fill="#0b0908" />
      <path d="M-60,96 C-30,112 30,112 60,96" stroke="#3a2a22" strokeWidth={14} opacity={0.35} fill="none" />
      {[-30, 10, 40].map((sx, i) => (
        <ellipse key={i} cx={sx} cy={-60 + i * 6} rx={4} ry={7} fill="#fff8e8" opacity={0.55} />
      ))}
    </g>
  </g>
);

/** Fumi: 70 anos, cabelo grisalho em coque, quimono escuro por cima do vestido. */
export const FumiFigure: React.FC<{x?: number; y?: number; r?: number; eyes?: string; mouth?: number}> = ({x = 540, y = 860, r = 290, eyes = 'normal', mouth = 0}) => (
  <g>
    <path d={`M${x - r * 1.4},1920 C${x - r * 1.4},${y + r * 1.6} ${x - r * 0.8},${y + r * 1.1} ${x},${y + r * 1.06} C${x + r * 0.8},${y + r * 1.1} ${x + r * 1.4},${y + r * 1.6} ${x + r * 1.4},1920 Z`} fill="#1a1420" />
    <path d={`M${x - r * 0.4},${y + r * 1.06} L${x + r * 0.15},${y + r * 1.9} M${x + r * 0.4},${y + r * 1.06} L${x - r * 0.05},${y + r * 1.6}`} stroke="#3a2c40" strokeWidth={r * 0.08} />
    <rect x={x - r * 0.28} y={y + r * 0.8} width={r * 0.56} height={r * 0.34} fill={SKIN.fumi} />
    <g transform={`translate(${x},${y}) scale(${r / 100})`}>
      <circle cx={0} cy={-128} r={40} fill="#a29c94" />
      <path d="M-30,-150 L36,-110" stroke="#3a2416" strokeWidth={5} />
    </g>
    <NFace x={x} y={y} r={r} skin={SKIN.fumi} eyes={eyes} old mouth={mouth} />
    <g transform={`translate(${x},${y}) scale(${r / 100})`}>
      <path d="M-90,-10 C-98,-110 -40,-128 0,-126 C40,-128 98,-110 90,-10 C82,-60 50,-82 0,-84 C-50,-82 -82,-60 -90,-10 Z" fill="#a29c94" />
    </g>
  </g>
);

/* ------------------------------------------------ cenários */
/** Escada que desce para o escuro, vista de cima; o kanji de Yomi (黄泉) aparece no fundo. */
export const Stairs: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const down = p.descend ? 1 : 0;
  const up = p.up ? 1 : 0;
  const k = interpolate(f, [0, dur], [0, 1], clamp);
  const stepShift = (down ? k * 160 : up ? -k * 160 : k * 40) % 160;
  const fl = flick(f);
  return (
    <Camera duration={dur} zoom={down ? [1.0, 1.25] : [1.08, 1.0]} originY={up ? '30%' : '70%'} shake={1.5}>
      <Svg>
        <rect width={W} height={H} fill="#030303" />
        {/* paredes de terra */}
        <path d="M0,0 L340,0 L470,1920 L0,1920 Z" fill="#0d0a08" />
        <path d="M1080,0 L740,0 L610,1920 L1080,1920 Z" fill="#0b0907" />
        {new Array(14).fill(0).map((_, i) => {
          const t = (i * 160 + stepShift) / 2240;
          const yy = 200 + Math.pow(t, 1.6) * 1900;
          const half = 120 + t * 360;
          const o = Math.max(0, 1 - Math.abs(t - (up ? 0.35 : 0.75)) * 1.3) * fl;
          return (
            <g key={i} opacity={Math.max(0.05, o)}>
              <rect x={540 - half} y={yy} width={half * 2} height={14 + t * 36} fill="#3a2a1a" />
              <rect x={540 - half} y={yy} width={half * 2} height={4 + t * 6} fill="#6a4e30" />
            </g>
          );
        })}
        {/* fios de seda pendurados */}
        {new Array(12).fill(0).map((_, i) => (
          <path
            key={i}
            d={`M${80 + i * 85 + Math.sin(i) * 20},0 C${90 + i * 85},${300 + rnd(`st${i}`) * 300} ${70 + i * 85},${500 + rnd(`su${i}`) * 400} ${85 + i * 85 + Math.sin(f / 30 + i) * 6},${700 + rnd(`sv${i}`) * 700}`}
            stroke={SILK}
            strokeWidth={1.6}
            opacity={0.25}
            fill="none"
          />
        ))}
        {p.kanji ? (
          <text x={540} y={560} textAnchor="middle" fontSize={260} fill="#5a1210" opacity={p.kanji === 2 ? 0.55 : interpolate(f, [10, 60], [0, 0.55], clamp)} style={{fontFamily: 'serif'}}>
            黄泉
          </text>
        ) : null}
        <Glow x={540} y={up ? 1500 : 1150} r={620} o={fl} id="stairglow" />
        <Lantern x={up ? 470 : 600} y={up ? 1560 : 1100} s={up ? 1.1 : 0.7} f={f} />
      </Svg>
      <Fog y={1500} opacity={0.2} color="#3a4a44" seed="sf" speed={0.3} />
    </Camera>
  );
};

/** Exterior do barracão de seda em Bastos à noite: telhado alto com lanternim, lua. */
export const BarnExt: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const empty = p.empty ? 1 : 0;
  return (
    <Camera duration={dur} zoom={[1.0, 1.12]} originY="60%">
      <Svg>
        <defs>
          <linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#05070c" />
            <stop offset="100%" stopColor="#18202a" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#bsky)" />
        <circle cx={820} cy={360} r={70} fill="#d9dccf" opacity={0.85} />
        <circle cx={820} cy={360} r={150} fill="#d9dccf" opacity={0.08} />
        {/* eucaliptos ao fundo */}
        {new Array(9).fill(0).map((_, i) => (
          <path key={i} d={`M${i * 130 - 20},1100 L${i * 130 + 10},${640 + rnd(`eu${i}`) * 160} L${i * 130 + 40},1100 Z`} fill="#0b1014" />
        ))}
        {/* barracão: corpo comprido, telhado de duas águas e lanternim */}
        <g transform="translate(540,1240)">
          <path d="M-480,0 L-480,-260 L0,-470 L480,-260 L480,0 Z" fill="#21170f" />
          <path d="M-520,-250 L0,-490 L520,-250 L520,-226 L0,-460 L-520,-226 Z" fill="#3a2c20" />
          <path d="M-160,-410 L-160,-470 L0,-540 L160,-470 L160,-410 Z" fill="#1a120c" />
          <path d="M-180,-466 L0,-552 L180,-466" stroke="#3a2c20" strokeWidth={16} fill="none" />
          {new Array(16).fill(0).map((_, i) => (
            <rect key={i} x={-470 + i * 59} y={-250} width={50} height={250} fill={i % 2 ? '#1d140d' : '#24190f'} />
          ))}
          {[-330, -110, 110, 330].map((wx, i) => (
            <rect key={i} x={wx - 40} y={-200} width={80} height={60} fill={empty ? '#090605' : '#0e0a07'} stroke="#3a2c20" strokeWidth={4} />
          ))}
          <rect x={-60} y={-180} width={120} height={180} fill="#050302" />
          {empty ? (
            /* boca escura da porta, e algo que se mexe lá dentro */
            <g opacity={interpolate(f, [20, 80], [0, 0.6], clamp)}>
              {new Array(5).fill(0).map((_, i) => (
                <path key={i} d={`M${-40 + i * 20},-10 C${-44 + i * 20},-60 ${-30 + i * 20},-90 ${-36 + i * 20 + Math.sin(f / 6 + i) * 6},-120`} stroke={DEAD} strokeWidth={6} fill="none" strokeLinecap="round" />
              ))}
            </g>
          ) : null}
        </g>
        <rect y={1240} width={W} height={H - 1240} fill="#0d0f0e" />
        <path d="M480,1240 L600,1240 L760,1920 L320,1920 Z" fill="#161816" />
        {p.figures ? (
          <g>
            {/* Fumi com a lanterna e Haruo, de costas, indo para a porta */}
            <g transform="translate(470,1500) scale(0.5)">
              <path d="M-70,0 L-60,-420 C-60,-480 60,-480 60,-420 L70,0 Z" fill="#06070a" />
              <circle cx={0} cy={-520} r={58} fill="#06070a" />
            </g>
            <g transform="translate(640,1470) scale(0.42)">
              <path d="M-60,0 L-54,-380 C-54,-440 54,-440 54,-380 L60,0 Z" fill="#06070a" />
              <circle cx={0} cy={-470} r={50} fill="#06070a" />
              <circle cx={0} cy={-520} r={24} fill="#06070a" />
            </g>
            <Glow x={710} y={1300} r={260} o={flick(f)} id="bgl" />
            <Lantern x={710} y={1300} s={0.35} f={f} />
          </g>
        ) : null}
      </Svg>
      <Fog y={1300} opacity={0.3} color="#5a6a78" seed="bf" />
    </Camera>
  );
};

/** Close da Fumi iluminada pela lanterna. */
export const FumiClose: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const fl = flick(f, 3);
  return (
    <Camera duration={dur} zoom={[1.0, 1.1]} originY="42%">
      <Svg>
        <rect width={W} height={H} fill="#050404" />
        <Glow x={420} y={1500} r={900} o={fl} id="fgl" />
        <FumiFigure x={540} y={860} r={290} eyes={p.soft ? 'closed' : 'normal'} mouth={0} />
        {p.lantern || true ? <Lantern x={250} y={1500} s={1.3} f={f} /> : null}
      </Svg>
    </Camera>
  );
};

/** Close do Haruo; eyes: closed / normal / shadow; wide: susto; tear. */
export const HaruoClose: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const fl = flick(f, 5);
  return (
    <Camera duration={dur} zoom={p.wide ? [1.0, 1.25] : [1.0, 1.1]} originY="42%" shake={p.wide ? 3 : 1}>
      <Svg>
        <rect width={W} height={H} fill="#040404" />
        <Glow x={760} y={1500} r={900} o={fl} id="hgl" />
        <HaruoFigure x={540} y={860} r={300} eyes={p.eyes ?? 'normal'} wide={p.wide ? 1 : 0} tear={p.tear ? interpolate(f, [10, 40], [0, 1], clamp) : 0} />
        {/* a mão dele estendida para trás, para fora do quadro */}
        <path d="M900,1920 C900,1700 980,1560 1080,1520 L1080,1920 Z" fill="#1c2226" />
      </Svg>
    </Camera>
  );
};

/** Mão do Haruo segurando, para trás, uma mão pálida e molhada. grip: aperta; long: dedos crescem; drip. */
export const Hand: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const fl = flick(f, 7);
  const long = p.long ? interpolate(f, [0, dur], [0.2, 1], clamp) : 0;
  const grip = p.grip ? interpolate(f, [0, dur * 0.6], [0, 1], {...clamp, easing: Easing.in(Easing.quad)}) : 0;
  return (
    <Camera duration={dur} zoom={[1.05, 1.2]} originY="55%" shake={grip * 3}>
      <Svg>
        <rect width={W} height={H} fill="#030303" />
        <Glow x={300} y={800} r={760} o={fl} id="hdgl" />
        <g transform="translate(540,960) scale(1.75) translate(-520,-960)">
        {/* braço do Haruo entra pela esquerda */}
        <path d="M-40,620 C200,700 360,820 470,900 L440,1010 C320,930 180,860 -40,820 Z" fill="#1c2226" />
        <path d="M460,880 C520,880 580,900 610,940 C620,980 600,1020 560,1030 L450,1010 Z" fill={SKIN.haruo} />
        {/* mão da morta vindo da direita, do escuro */}
        <g transform={`translate(600,960) scale(${1 + grip * 0.04})`}>
          <path d="M600,140 C400,120 200,80 40,40 L20,-40 C200,-20 420,10 640,30 Z" fill="#0c1110" />
          <path d="M60,-40 C20,-50 -30,-40 -40,-10 C-50,20 -30,50 10,56 L80,44 Z" fill={DEAD} />
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M${-20 - i * 4},${-30 + i * 22} C${-80 - long * 120},${-50 + i * 24} ${-110 - long * 200},${-10 + i * 26} ${-60 - long * 160 + grip * 30},${10 + i * 22}`}
              stroke={DEAD}
              strokeWidth={22 - i * 2}
              fill="none"
              strokeLinecap="round"
            />
          ))}
          {/* unhas escuras */}
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={-60 - long * 160 + grip * 30} cy={10 + i * 22} r={8} fill="#2a3430" />
          ))}
        </g>
        {/* gotas caindo */}
        {new Array(p.drip ? 8 : 4).fill(0).map((_, i) => {
          const t = ((f + i * 11) % 40) / 40;
          return <ellipse key={i} cx={560 + (i % 4) * 30} cy={1010 + t * 700} rx={5} ry={9} fill="#9fc0b8" opacity={(1 - t) * 0.8} />;
        })}
        </g>
        <ellipse cx={600} cy={1760} rx={300} ry={40} fill={WATER} opacity={0.6} />
      </Svg>
    </Camera>
  );
};

/** Paredes cobertas de casulos e bichos-da-seda; o barulho parece chuva. */
export const Silkworms: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const fl = flick(f, 2);
  return (
    <Camera duration={dur} zoom={[1.0, 1.18]} originY="50%">
      <Svg>
        <rect width={W} height={H} fill="#0a0806" />
        {new Array(160).fill(0).map((_, i) => {
          const x = rnd(`cx${i}`) * W;
          const y = rnd(`cy${i}`) * H;
          const s = 0.6 + rnd(`cs${i}`) * 0.8;
          return <ellipse key={i} cx={x} cy={y} rx={22 * s} ry={13 * s} fill={SILK} opacity={0.25 + rnd(`co${i}`) * 0.4} transform={`rotate(${rnd(`cr${i}`) * 180} ${x} ${y})`} />;
        })}
        {new Array(40).fill(0).map((_, i) => {
          const x = rnd(`wx${i}`) * W;
          const y = (rnd(`wy${i}`) * H + f * (0.5 + rnd(`wv${i}`))) % H;
          const wig = Math.sin(f / 4 + i) * 6;
          return (
            <path key={i} d={`M${x},${y} c10,${-6 + wig} 20,${6 - wig} 30,0 c10,${-6 + wig} 20,${6 - wig} 30,0`} stroke="#cfc6ae" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.7} />
          );
        })}
        <rect width={W} height={H} fill="#000" opacity={0.35} />
        <Glow x={540} y={1100} r={700} o={fl} id="swgl" />
      </Svg>
    </Camera>
  );
};

/** A mão pálida oferece um bolinho de arroz quente; vapor. close: mais perto. */
export const Onigiri: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const fl = flick(f, 4);
  return (
    <Camera duration={dur} zoom={p.close ? [1.3, 1.5] : [1.0, 1.2]} originY="52%">
      <Svg>
        <rect width={W} height={H} fill="#040404" />
        <Glow x={540} y={980} r={600} o={fl} id="ongl" />
        <path d="M1100,1300 C900,1200 760,1120 640,1080 L600,1180 C720,1220 880,1300 1100,1420 Z" fill="#0c1110" />
        <path d="M640,1060 C560,1040 460,1060 420,1110 C400,1160 430,1200 520,1210 L640,1190 Z" fill={DEAD} />
        {/* bolinho triangular com alga */}
        <path d="M400,1050 L540,820 L680,1050 Q540,1090 400,1050 Z" fill="#f2efe4" />
        <rect x={480} y={960} width={120} height={95} rx={8} fill="#141c14" />
        {new Array(3).fill(0).map((_, i) => (
          <path
            key={i}
            d={`M${500 + i * 40},800 C${480 + i * 40 + Math.sin(f / 10 + i) * 20},720 ${520 + i * 40},660 ${500 + i * 40 + Math.sin(f / 8 + i) * 26},${560 - ((f * 2) % 80)}`}
            stroke="#e9e3d3"
            strokeWidth={10}
            opacity={0.18}
            fill="none"
            strokeLinecap="round"
          />
        ))}
        {new Array(4).fill(0).map((_, i) => {
          const t = ((f + i * 13) % 45) / 45;
          return <ellipse key={i} cx={480 + i * 30} cy={1210 + t * 500} rx={5} ry={9} fill="#9fc0b8" opacity={(1 - t) * 0.7} />;
        })}
      </Svg>
    </Camera>
  );
};

/** Degrau alagado: no reflexo da água, mãos demais segurando a dele. */
export const Reflection: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const n = Math.floor(interpolate(f, [0, dur * 0.8], [1, 7], clamp));
  const ripple = Math.sin(f / 6) * 4;
  return (
    <Camera duration={dur} zoom={[1.0, 1.22]} originY="60%" shake={1}>
      <Svg>
        <rect width={W} height={H} fill="#030303" />
        <rect x={0} y={700} width={W} height={1220} fill={WATER} />
        <Glow x={540} y={1000} r={600} id="rfgl" color="#6fa89a" o={0.7} />
        {/* reflexo da mão do Haruo, de ponta-cabeça */}
        <g transform={`translate(0,${ripple})`} opacity={0.8}>
          <path d="M-40,1500 C200,1420 360,1300 470,1220 L440,1110 C320,1190 180,1260 -40,1300 Z" fill="#0f1a18" />
          <path d="M460,1240 C520,1240 580,1220 610,1180 C620,1140 600,1100 560,1090 L450,1110 Z" fill="#8a7a62" />
          {new Array(n).fill(0).map((_, i) => {
            const a = (i / 7) * Math.PI * 1.4 - 0.7;
            const L = 260 + (i % 3) * 60;
            return (
              <path
                key={i}
                d={`M600,1160 C${600 + Math.cos(a) * L * 0.5},${1160 + Math.sin(a) * L * 0.5} ${600 + Math.cos(a) * L},${1160 + Math.sin(a) * L} ${1100},${1160 + Math.sin(a) * L * 1.2}`}
                stroke={DEAD}
                strokeWidth={34}
                opacity={0.65}
                fill="none"
                strokeLinecap="round"
              />
            );
          })}
        </g>
        {new Array(5).fill(0).map((_, i) => {
          const t = ((f + i * 9) % 50) / 50;
          return <ellipse key={i} cx={540} cy={1160} rx={60 + t * 500} ry={(60 + t * 500) * 0.25} stroke="#9fc0b8" strokeWidth={3} fill="none" opacity={(1 - t) * 0.5} />;
        })}
        {/* borda do degrau por cima */}
        <rect x={0} y={640} width={W} height={80} fill="#2a1e14" />
      </Svg>
    </Camera>
  );
};

/** O açude de noite. still: água parada; struggle: a Emi se debatendo; shore: Haruo na margem; rise: mão sai da água. */
export const Dam: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const shore = p.shore ? 1 : 0;
  const strug = p.struggle ? 1 : 0;
  const rise = p.rise ? interpolate(f, [10, dur], [0, 1], clamp) : 0;
  return (
    <Camera duration={dur} zoom={shore ? [1.15, 1.0] : [1.0, 1.15]} originY="55%">
      <Svg>
        <rect width={W} height={H} fill="#04070b" />
        <circle cx={300} cy={300} r={60} fill="#dfe3d8" opacity={0.85} />
        {/* margem distante e eucaliptos */}
        <path d="M0,820 L1080,820 L1080,880 L0,880 Z" fill="#070a0c" />
        {new Array(10).fill(0).map((_, i) => (
          <path key={i} d={`M${i * 115},840 L${i * 115 + 30},${560 + rnd(`dt${i}`) * 140} L${i * 115 + 60},840 Z`} fill="#06080a" />
        ))}
        <rect x={0} y={860} width={W} height={1060} fill="#0b1a1c" />
        {/* reflexo da lua */}
        {new Array(10).fill(0).map((_, i) => (
          <rect key={i} x={240 + Math.sin(f / 8 + i) * 20} y={900 + i * 40} width={120 - i * 6} height={6} fill="#dfe3d8" opacity={0.4 - i * 0.03} />
        ))}
        {strug ? (
          <g transform={`translate(640,${1150 + Math.sin(f / 3) * 14})`}>
            <circle cx={0} cy={-30} r={40} fill="#0a0d0e" />
            <path d={`M-20,-10 C-80,${-120 + Math.sin(f / 2) * 40} -90,-160 -70,-200`} stroke="#0a0d0e" strokeWidth={24} fill="none" strokeLinecap="round" />
            <path d={`M20,-10 C70,${-100 + Math.cos(f / 2) * 50} 90,-150 60,-190`} stroke="#0a0d0e" strokeWidth={24} fill="none" strokeLinecap="round" />
            {new Array(6).fill(0).map((_, i) => (
              <circle key={i} cx={Math.cos(f / 4 + i) * 90} cy={10 + Math.sin(f / 3 + i) * 10} r={10} fill="#cfe0de" opacity={0.5} />
            ))}
          </g>
        ) : null}
        {rise > 0 ? (
          <g transform={`translate(560,${1300 - rise * 260})`}>
            {[0, 1, 2, 3, 4].map((i) => (
              <path key={i} d={`M${-40 + i * 20},260 L${-50 + i * 24},${40 - (i === 2 ? 30 : 0)}`} stroke={DEAD} strokeWidth={22} strokeLinecap="round" />
            ))}
            <rect x={-60} y={200} width={130} height={120} fill={DEAD} />
          </g>
        ) : null}
        {new Array(4).fill(0).map((_, i) => {
          const t = ((f + i * 15) % 60) / 60;
          return <ellipse key={i} cx={640} cy={1180} rx={40 + t * 340} ry={(40 + t * 340) * 0.2} stroke="#8fb0b0" strokeWidth={3} fill="none" opacity={(1 - t) * (strug ? 0.6 : 0.25)} />;
        })}
        {/* margem de perto: capim */}
        <path d="M0,1600 C200,1560 400,1580 600,1620 C800,1660 950,1640 1080,1600 L1080,1920 L0,1920 Z" fill="#050806" />
        {new Array(40).fill(0).map((_, i) => (
          <path key={i} d={`M${i * 28},1640 l${-10 + Math.sin(f / 20 + i) * 6},${-60 - (i % 5) * 16}`} stroke="#0c120c" strokeWidth={5} />
        ))}
        {shore ? (
          /* Haruo de pé na margem, mãos no bolso, de costas */
          <g transform="translate(300,1700) scale(0.9)">
            <path d="M-70,0 L-60,-480 C-60,-560 60,-560 60,-480 L70,0 Z" fill="#020303" />
            <circle cx={0} cy={-610} r={62} fill="#020303" />
            <path d="M-60,-420 C-80,-360 -74,-300 -50,-280 M60,-420 C80,-360 74,-300 50,-280" stroke="#020303" strokeWidth={34} fill="none" />
          </g>
        ) : null}
      </Svg>
      <Fog y={900} opacity={0.25} color="#6a7a88" seed="df" speed={0.4} />
    </Camera>
  );
};

/** O sino de ferro que a sogra deu, na mão do Haruo. */
export const Bell: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const sw = Math.sin(f / 7) * 8;
  const fl = flick(f, 8);
  return (
    <Camera duration={dur} zoom={[1.05, 1.25]} originY="50%">
      <Svg>
        <rect width={W} height={H} fill="#040404" />
        <Glow x={540} y={900} r={620} o={fl} id="blgl" />
        <g transform={`translate(540,760) rotate(${sw})`}>
          <path d="M0,-180 L0,-60" stroke="#c8b48a" strokeWidth={6} />
          <path d="M-20,-60 L20,-60 L24,-30 L-24,-30 Z" fill="#2a2420" />
          <path d="M-24,-30 C-120,-10 -150,180 -170,260 L170,260 C150,180 120,-10 24,-30 Z" fill="#2c2a28" />
          <path d="M-170,260 L170,260 L176,286 L-176,286 Z" fill="#3a3632" />
          <path d="M-80,40 C-96,120 -110,180 -116,240" stroke="#5a5650" strokeWidth={10} opacity={0.6} />
          {[0, 1, 2].map((i) => (
            <text key={i} x={-40 + i * 40} y={170} fontSize={42} fill="#151412" style={{fontFamily: 'serif'}}>
              {'封印鈴'[i]}
            </text>
          ))}
          <circle cx={0} cy={300} r={24} fill="#1a1816" />
        </g>
        {/* dedos segurando o cordão */}
        <path d="M480,560 C500,520 560,510 590,540 C610,570 590,610 560,610 L500,600 Z" fill={SKIN.haruo} />
        <path d="M-40,420 C200,470 360,520 490,560 L470,620 C340,600 180,560 -40,540 Z" fill="#1c2226" />
      </Svg>
    </Camera>
  );
};

/** Olhando escada acima: a porta do barracão clara no topo. fumi: silhueta com lanterna; voice: a voz vem de lá. */
export const ExitLight: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const fumi = p.fumi ? interpolate(f, [0, 20], [0, 1], clamp) : 0;
  const voice = p.voice ? 1 : 0;
  return (
    <Camera duration={dur} zoom={[1.0, 1.15]} originY="25%" shake={voice ? 2 : 1}>
      <Svg>
        <rect width={W} height={H} fill="#030303" />
        <path d="M0,0 L380,420 L380,1920 L0,1920 Z" fill="#0b0907" />
        <path d="M1080,0 L700,420 L700,1920 L1080,1920 Z" fill="#0a0806" />
        {new Array(12).fill(0).map((_, i) => {
          const t = i / 12;
          const yy = 1900 - Math.pow(t, 0.7) * 1400;
          const half = 380 - t * 230;
          return <rect key={i} x={540 - half} y={yy} width={half * 2} height={40 - t * 30} fill={i % 2 ? '#2a1e14' : '#33251a'} opacity={1 - t * 0.5} />;
        })}
        {/* porta no topo */}
        <rect x={440} y={300} width={200} height={260} fill="#c8c0a8" opacity={0.75} />
        <Glow x={540} y={430} r={520} id="exgl" color="#d8d2bc" o={0.8} />
        {fumi > 0 ? (
          <g transform="translate(540,560) scale(0.32)" opacity={fumi}>
            <path d="M-80,0 L-70,-480 C-70,-560 70,-560 70,-480 L80,0 Z" fill="#050404" />
            <circle cx={0} cy={-610} r={62} fill="#050404" />
            <circle cx={0} cy={-680} r={30} fill="#050404" />
            <Glow x={160} y={-300} r={260} id="exfl" o={flick(f)} />
            <Lantern x={160} y={-300} s={1} f={f} />
          </g>
        ) : null}
        {voice
          ? new Array(4).fill(0).map((_, i) => {
              const t = ((f + i * 10) % 40) / 40;
              return <ellipse key={i} cx={540} cy={430} rx={80 + t * 400} ry={60 + t * 300} stroke="#e8e0c8" strokeWidth={4} fill="none" opacity={(1 - t) * 0.4} />;
            })
          : null}
        {/* a mão do Haruo no corrimão, em primeiro plano */}
        <path d="M-40,1700 C120,1640 220,1600 300,1560 L330,1640 C240,1680 130,1730 -40,1800 Z" fill="#1c2226" />
        <path d="M290,1540 C340,1520 380,1540 390,1580 C392,1620 360,1650 320,1650 Z" fill={SKIN.haruo} />
      </Svg>
    </Camera>
  );
};

/** Perfil do Haruo; atrás dele, colada no ouvido, uma forma escura de dedos compridos. */
export const BehindEar: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const near = interpolate(f, [0, dur], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
  const fl = flick(f, 9);
  return (
    <Camera duration={dur} zoom={[1.0, 1.2]} originY="40%" shake={1.5}>
      <Svg>
        <rect width={W} height={H} fill="#020202" />
        <Glow x={300} y={1100} r={760} o={fl} id="begl" />
        {/* Haruo de perfil, olhando para a esquerda, olhos fechados */}
        <g transform="translate(420,860)">
          <path d="M-60,-160 C40,-200 140,-150 150,-40 C156,40 120,120 70,160 L60,240 L-120,240 C-140,120 -150,-80 -60,-160 Z" fill={SKIN.haruo} />
          <path d="M-60,-160 C40,-210 150,-160 156,-60 C110,-120 40,-140 -20,-120 C-60,-100 -90,-60 -100,0 C-120,-60 -110,-130 -60,-160 Z" fill="#0b0908" />
          <path d="M150,-40 L190,10 L150,30" fill={SKIN.haruo} />
          <path d="M90,-20 C104,-14 118,-14 128,-20" stroke="#120a06" strokeWidth={5} fill="none" />
          <path d="M120,96 L160,90" stroke="#5a2a1c" strokeWidth={5} />
          <ellipse cx={-40} cy={10} rx={26} ry={40} fill="#b58a66" />
          <path d="M-200,240 C-200,600 -100,900 -80,1100 L400,1100 C380,800 300,500 100,240 Z" fill="#1c2226" />
        </g>
        {/* a coisa: cabelo molhado e dedos, vindo do escuro atrás */}
        <g transform={`translate(${60 + near * 140},860)`}>
          <path d="M-400,-300 C-200,-360 -80,-240 -60,-60 C-50,80 -120,240 -200,400 L-400,400 Z" fill="#050807" />
          {new Array(9).fill(0).map((_, i) => (
            <path
              key={i}
              d={`M${-220 + i * 18},${-260 + i * 6} C${-200 + i * 20},${-40 + i * 10} ${-240 + i * 18},${200 + i * 8} ${-210 + i * 20 + Math.sin(f / 10 + i) * 8},${420 + i * 10}`}
              stroke="#1c2a26"
              strokeWidth={12}
              fill="none"
            />
          ))}
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M-80,${120 + i * 26} C0,${110 + i * 30} 80,${80 + i * 34} ${140 + near * 40},${60 + i * 36}`} stroke={DEAD} strokeWidth={16} fill="none" strokeLinecap="round" />
          ))}
          <ellipse cx={-70} cy={-20} rx={10} ry={6} fill="#cfe0dc" opacity={0.5 + 0.5 * Math.sin(f / 5)} />
        </g>
      </Svg>
    </Camera>
  );
};

/** Ele vira: atrás, só a escada e milhares de mãos subindo. */
export const Turn: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const climb = interpolate(f, [0, dur], [0, 1], clamp);
  return (
    <Camera duration={dur} zoom={[1.15, 1.0]} originY="60%" shake={3}>
      <Svg>
        <rect width={W} height={H} fill="#020202" />
        {new Array(12).fill(0).map((_, i) => {
          const t = i / 12;
          const yy = 300 + Math.pow(t, 1.4) * 1600;
          const half = 140 + t * 420;
          return <rect key={i} x={540 - half} y={yy} width={half * 2} height={18 + t * 40} fill="#2a1e14" opacity={0.3 + t * 0.6} />;
        })}
        {new Array(90).fill(0).map((_, i) => {
          const bx = rnd(`hx${i}`) * W;
          const by = 1920 - ((rnd(`hy${i}`) * 1500 + climb * 700 + f * 2) % 1700);
          const a = -90 + (rnd(`ha${i}`) - 0.5) * 50;
          const L = 90 + rnd(`hl${i}`) * 90;
          const s = 0.5 + (by / 1920) * 0.8;
          return (
            <g key={i} transform={`translate(${bx},${by}) rotate(${a + 90}) scale(${s})`} opacity={0.4 + (by / 1920) * 0.6}>
              <rect x={-18} y={0} width={36} height={160} fill="#8f9a92" />
              {[0, 1, 2, 3].map((k) => (
                <path key={k} d={`M${-14 + k * 10},0 L${-20 + k * 14 + Math.sin(f / 3 + i + k) * 4},${-L + (k === 0 || k === 3 ? 20 : 0)}`} stroke="#aab4ac" strokeWidth={10} strokeLinecap="round" />
              ))}
            </g>
          );
        })}
        <rect width={W} height={H} fill="#000" opacity={0.25} />
      </Svg>
    </Camera>
  );
};

/** A pedra rola e fecha a boca da escada; poeira. */
export const Stone: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, dur * 0.6], [-360, 540], {...clamp, easing: Easing.out(Easing.cubic)});
  const dust = interpolate(f, [dur * 0.5, dur], [0, 1], clamp);
  return (
    <Camera duration={dur} zoom={[1.0, 1.08]} originY="50%" shake={interpolate(f, [dur * 0.55, dur * 0.65, dur], [0, 10, 0], clamp)}>
      <Svg>
        <rect width={W} height={H} fill="#060504" />
        <ellipse cx={540} cy={960} rx={300} ry={360} fill="#000" />
        <Glow x={540} y={1400} r={600} o={0.6} id="stgl" />
        <g transform={`translate(${x},960) rotate(${x / 3})`}>
          <path d="M-330,-60 C-320,-260 -120,-370 60,-350 C260,-330 360,-160 340,40 C320,240 160,360 -40,350 C-240,340 -340,160 -330,-60 Z" fill="#3a332c" />
          <path d="M-200,-180 C-120,-220 0,-230 80,-200" stroke="#2a241e" strokeWidth={14} fill="none" />
          <path d="M-100,100 C0,140 120,120 200,60" stroke="#2a241e" strokeWidth={12} fill="none" />
          {/* corda shimenawa */}
          <path d="M-330,0 C-100,60 120,60 340,0" stroke="#c8b27a" strokeWidth={22} fill="none" />
          {[-160, 0, 160].map((sx) => (
            <path key={sx} d={`M${sx},40 l-16,60 l32,0 l-16,60`} stroke="#efe9da" strokeWidth={8} fill="none" />
          ))}
        </g>
        {new Array(30).fill(0).map((_, i) => (
          <circle key={i} cx={540 + (rnd(`dx${i}`) - 0.5) * 900 * dust} cy={1300 - rnd(`dy${i}`) * 500 * dust} r={6 + rnd(`dr${i}`) * 14} fill="#6a5a48" opacity={(1 - dust) * 0.6 + 0.1} />
        ))}
      </Svg>
    </Camera>
  );
};

/** Amanhecer: Fumi sai do barracão de mãos dadas com a filha, pálida e molhada, de costas. */
export const Dawn: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const walk = interpolate(f, [0, dur], [0, 1], clamp);
  return (
    <Camera duration={dur} zoom={[1.0, 1.1]} originY="60%">
      <Svg>
        <defs>
          <linearGradient id="dwsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3a4a5e" />
            <stop offset="70%" stopColor="#c9a27a" />
            <stop offset="100%" stopColor="#e8c08a" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#dwsky)" />
        <circle cx={540} cy={1080} r={120} fill="#f8e0b0" opacity={0.9} />
        {new Array(9).fill(0).map((_, i) => (
          <path key={i} d={`M${i * 130 - 20},1120 L${i * 130 + 10},${720 + rnd(`ew${i}`) * 160} L${i * 130 + 40},1120 Z`} fill="#2a2a2a" />
        ))}
        <rect y={1100} width={W} height={820} fill="#3a3024" />
        <path d="M460,1100 L620,1100 L900,1920 L180,1920 Z" fill="#5a4a36" />
        {/* as duas, de costas, caminhando para longe */}
        <g transform={`translate(540,${1640 - walk * 160}) scale(${0.62 - walk * 0.12})`}>
          <g transform="translate(-110,0)">
            <path d="M-80,0 L-70,-460 C-70,-540 70,-540 70,-460 L80,0 Z" fill="#1a1420" />
            <circle cx={0} cy={-590} r={60} fill="#a29c94" />
            <circle cx={0} cy={-660} r={30} fill="#a29c94" />
          </g>
          <g transform="translate(110,0)">
            <path d="M-70,0 L-62,-480 C-62,-560 62,-560 62,-480 L70,0 Z" fill="#d8dcd4" />
            <path d="M-60,-520 C-80,-400 -70,-300 -40,-220 M60,-520 C80,-400 70,-300 40,-220" stroke="#0c0c0c" strokeWidth={30} fill="none" />
            <circle cx={0} cy={-600} r={56} fill="#0c0c0c" />
            {new Array(4).fill(0).map((_, i) => {
              const t = ((f + i * 12) % 40) / 40;
              return <ellipse key={i} cx={-20 + i * 14} cy={t * 120} rx={5} ry={9} fill="#9fc0b8" opacity={1 - t} />;
            })}
          </g>
          <path d="M-50,-300 C-20,-280 20,-280 50,-300" stroke="#0c0c0c" strokeWidth={22} fill="none" />
        </g>
      </Svg>
      <Fog y={1150} opacity={0.35} color="#e8d8c0" seed="dwf" />
    </Camera>
  );
};

export const SCENES: Record<string, React.FC<SceneProps>> = {
  Stairs,
  BarnExt,
  FumiClose,
  HaruoClose,
  Hand,
  Silkworms,
  Onigiri,
  Reflection,
  Dam,
  Bell,
  ExitLight,
  BehindEar,
  Turn,
  Stone,
  Dawn,
};
