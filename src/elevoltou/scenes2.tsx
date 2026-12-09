import React from 'react';
import {AbsoluteFill, Easing, Sequence, interpolate, random, useCurrentFrame} from 'remotion';
import {Camera, Svg, W, H, clamp} from '../lib/style';
import {Dog, Drips, INK, JuliaBack, Renato, Teo} from './figures';
import {Face, KidBed, Planks, Rain, STORM, LAMP, flash, SceneProps, SCENE_MAP} from './scenes';

/* Cenas das partes 4 a 7 de Ele Voltou. Noite de lua: tudo azul-prata; casa: luz de lampião. */

const MOON = '#bcd3ea';
const GREEN = '#1fd45a';

/* ------------------------------------------------ peças comuns */
const NightSky: React.FC<{moon?: [number, number]; top?: string; bottom?: string}> = ({moon = [800, 360], top = '#05080f', bottom = '#1a2a40'}) => (
  <g>
    <defs>
      <linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={top} />
        <stop offset="100%" stopColor={bottom} />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#nsky)" />
    {new Array(40).fill(0).map((_, i) => (
      <circle key={i} cx={random(`sx${i}`) * W} cy={random(`sy${i}`) * 900} r={1.5 + random(`sr${i}`) * 2} fill="#dfe9f5" opacity={0.3 + random(`so${i}`) * 0.4} />
    ))}
    <circle cx={moon[0]} cy={moon[1]} r={260} fill={MOON} opacity={0.12} style={{filter: 'blur(40px)'}} />
    <circle cx={moon[0]} cy={moon[1]} r={70} fill="#e6eef7" />
  </g>
);

/** Fileira de árvores em silhueta, de x0 a x1, base em y. */
const Trees: React.FC<{y: number; h?: number; fill?: string; seed?: string; n?: number}> = ({y, h = 520, fill = '#03050a', seed = 't', n = 9}) => (
  <g fill={fill}>
    {new Array(n).fill(0).map((_, i) => {
      const x = (i / (n - 1)) * (W + 200) - 100 + (random(`${seed}x${i}`) - 0.5) * 80;
      const th = h * (0.7 + random(`${seed}h${i}`) * 0.5);
      const r = 90 + random(`${seed}r${i}`) * 80;
      return (
        <g key={i}>
          <rect x={x - 14} y={y - th} width={28} height={th} />
          <ellipse cx={x} cy={y - th} rx={r} ry={r * 1.3} />
          <ellipse cx={x - r * 0.6} cy={y - th + r * 0.7} rx={r * 0.8} ry={r} />
          <ellipse cx={x + r * 0.6} cy={y - th + r * 0.6} rx={r * 0.8} ry={r} />
        </g>
      );
    })}
    <rect x={0} y={y} width={W} height={H - y} />
  </g>
);

/** Faixa de rio com o reflexo da lua tremendo. */
const River: React.FC<{f: number; y: number; h: number; mx?: number}> = ({f, y, h, mx = 800}) => (
  <g>
    <rect x={0} y={y} width={W} height={h} fill="#0b1626" />
    {new Array(14).fill(0).map((_, i) => {
      const yy = y + 20 + i * (h / 14);
      const w = 40 + (14 - i) * 6 + Math.sin(f / 6 + i) * 18;
      return <rect key={i} x={mx - w / 2 + Math.sin(f / 9 + i * 2) * 14} y={yy} width={w} height={5} fill={MOON} opacity={0.5 - i * 0.025} />;
    })}
    {new Array(10).fill(0).map((_, i) => (
      <path key={`w${i}`} d={`M${((random(`rw${i}`) * W + f * 2) % W)},${y + random(`rv${i}`) * h} l60,0`} stroke={MOON} strokeWidth={2} opacity={0.18} />
    ))}
  </g>
);

/** A casa de palafita, de longe, com janelas acesas. */
const House: React.FC<{x: number; y: number; s?: number; lit?: number}> = ({x, y, s = 1, lit = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-150} y={-40} width={14} height={40} fill="#05070b" />
    <rect x={136} y={-40} width={14} height={40} fill="#05070b" />
    <rect x={-170} y={-260} width={340} height={220} fill="#0a0d14" />
    <path d="M-200,-250 L0,-380 L200,-250 Z" fill="#06080d" />
    <rect x={-120} y={-200} width={70} height={70} fill={LAMP} opacity={0.85 * lit} />
    <rect x={50} y={-200} width={70} height={70} fill={LAMP} opacity={0.85 * lit} />
    <ellipse cx={0} cy={-170} rx={260} ry={140} fill={LAMP} opacity={0.12 * lit} style={{filter: 'blur(30px)'}} />
  </g>
);

/** Onça em silhueta, de lado, andando pra direita. step = fase da passada. */
const Jaguar: React.FC<{step?: number; eyes?: number; fill?: string}> = ({step = 0, eyes = 1, fill = '#020306'}) => {
  const a = Math.sin(step) * 22;
  return (
    <g fill={fill}>
      <path d={`M-150,-150 L${-170 + a},0 L${-140 + a},0 L-110,-130 Z`} />
      <path d={`M-90,-150 L${-80 - a},0 L${-50 - a},0 L-50,-140 Z`} />
      <path d={`M130,-150 L${110 - a},0 L${140 - a},0 L170,-140 Z`} />
      <path d={`M190,-150 L${200 + a},0 L${230 + a},0 L220,-150 Z`} />
      <path d="M-200,-150 C-220,-230 -150,-280 -40,-276 L140,-270 C220,-270 250,-230 240,-150 C200,-120 -150,-110 -200,-150 Z" />
      <path d="M-200,-200 C-290,-190 -330,-120 -300,-40 C-300,-100 -270,-160 -200,-170 Z" />
      <path d="M200,-250 C220,-320 300,-340 350,-300 C380,-280 384,-240 370,-220 C340,-190 260,-200 220,-200 Z" />
      <path d="M250,-318 L262,-350 L282,-322 Z M300,-330 L318,-356 L330,-322 Z" />
      <ellipse cx={330} cy={-276} rx={10} ry={6} fill={GREEN} opacity={eyes} />
      <ellipse cx={330} cy={-276} rx={34} ry={22} fill={GREEN} opacity={eyes * 0.25} style={{filter: 'blur(6px)'}} />
    </g>
  );
};

/** Olhos verdes no escuro. */
const Eyes: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <ellipse cx={-34} cy={0} rx={60} ry={40} fill={GREEN} opacity={0.25} style={{filter: 'blur(14px)'}} />
    <ellipse cx={34} cy={0} rx={60} ry={40} fill={GREEN} opacity={0.25} style={{filter: 'blur(14px)'}} />
    <ellipse cx={-34} cy={0} rx={18} ry={11} fill={GREEN} />
    <ellipse cx={34} cy={0} rx={18} ry={11} fill={GREEN} />
    <ellipse cx={-34} cy={0} rx={3} ry={9} fill="#02140a" />
    <ellipse cx={34} cy={0} rx={3} ry={9} fill="#02140a" />
  </g>
);

const Gun: React.FC<{x: number; y: number; r?: number; s?: number}> = ({x, y, r = 0, s = 1}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={0} y={-14} width={620} height={22} rx={6} fill="#1b1e24" />
    <rect x={0} y={8} width={520} height={14} rx={5} fill="#15171c" />
    <path d="M0,-20 L-60,-24 L-240,40 L-250,110 L-170,110 L-60,40 L0,30 Z" fill="#4a2c18" />
    <path d="M620,-14 L620,8" stroke="#000" strokeWidth={6} />
    <path d="M10,-12 L600,-12" stroke={MOON} strokeWidth={3} opacity={0.5} />
  </g>
);

/** Rosto de frente, grande, na luz da lua. */
const MoonFace: React.FC<{tears?: number; eyes?: string; long?: boolean; mouth?: number; skin?: string; shirt?: string; f: number}> = ({
  tears = 0,
  eyes = 'normal',
  long = false,
  mouth = 0,
  skin = '#6e4a34',
  shirt = '#2c3a2c',
  f,
}) => (
  <g>
    <path d="M120,1920 C120,1420 300,1260 540,1250 C780,1260 960,1420 960,1920 Z" fill={shirt} />
    <Face x={540} y={900} r={300} skin={skin} hair="#0c0806" eyes={eyes} long={long} mouth={mouth} />
    {/* luz da lua pela esquerda, sombra na direita */}
    <ellipse cx={720} cy={900} rx={240} ry={360} fill="#000" opacity={0.35} style={{filter: 'blur(30px)'}} />
    {tears > 0
      ? [-108, 108].map((dx, i) => {
          const ph = ((f + i * 17) % 50) / 50;
          return (
            <g key={i} opacity={tears}>
              <path d={`M${540 + dx},${910} C${540 + dx - 4},${980} ${540 + dx + 4},${1040} ${540 + dx},${1080}`} stroke={MOON} strokeWidth={7} opacity={0.5} fill="none" />
              <ellipse cx={540 + dx} cy={920 + ph * 180} rx={7} ry={11} fill={MOON} opacity={0.8 * (1 - ph)} />
            </g>
          );
        })
      : null}
  </g>
);

/* ================================================= PARTE 4 */

/* gancho: a onça no mato, de noite; ao passar pela árvore, sai do outro lado uma silhueta de gente */
export const JaguarWoods: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, dur], [-260, 1180]);
  const morph = interpolate(x, [440, 600], [0, 1], clamp);
  return (
    <Camera duration={dur} zoom={[1.08, 1.0]} originY="60%">
      <AbsoluteFill style={{background: '#03050a'}} />
      <Svg>
        <NightSky moon={[260, 340]} />
        <Trees y={1300} h={700} fill="#060a12" seed="jw1" n={7} />
        <rect y={1300} width={W} height={620} fill="#04060a" />
        <ellipse cx={540} cy={1380} rx={700} ry={60} fill={MOON} opacity={0.06} />
        <g transform={`translate(${x},1420)`}>
          <g opacity={1 - morph}>
            <Jaguar step={f / 3} />
          </g>
          <g opacity={morph} transform="translate(60,0) scale(0.6)">
            <Renato rim={MOON} rimO={0.5} />
          </g>
        </g>
        {/* tronco grosso no meio: a troca acontece atrás dele */}
        <rect x={470} y={600} width={150} height={900} fill="#010205" />
        <ellipse cx={545} cy={600} rx={260} ry={280} fill="#010205" />
        <path d="M0,1700 C200,1600 300,1650 420,1580 L420,1920 L0,1920 Z M700,1920 C760,1700 900,1640 1080,1660 L1080,1920 Z" fill="#000" />
      </Svg>
    </Camera>
  );
};

/* a sombra da onça na parede da cozinha, à luz do fogo, vira sombra de gente */
export const ShadowWall: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const m = interpolate(f, [dur * 0.3, dur * 0.7], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
  const flick = 0.85 + Math.sin(f / 2.2) * 0.08 + Math.sin(f / 5.3) * 0.06;
  return (
    <Camera duration={dur} zoom={[1.0, 1.12]} originY="45%">
      <AbsoluteFill style={{background: '#1e140c'}} />
      <Svg>
        {new Array(16).fill(0).map((_, i) => (
          <rect key={i} x={i * 76} y={0} width={74} height={H} fill={i % 2 ? '#4a3220' : '#432c1c'} />
        ))}
        <ellipse cx={540} cy={1500} rx={900} ry={900} fill={LAMP} opacity={0.22 * flick} style={{filter: 'blur(60px)'}} />
        <g transform={`translate(${520 + Math.sin(f / 3) * 6},1320) scale(1.5)`} opacity={0.82}>
          <g opacity={1 - m}>
            <Jaguar step={0} eyes={0} fill="#0d0805" />
          </g>
          <g opacity={m} transform="translate(80,40) scale(0.62)">
            <Renato rimO={0} fill="#0d0805" />
          </g>
        </g>
        {/* mãos da Ramona fazendo a sombra, em primeiro plano, embaixo */}
        <path d="M300,1920 C320,1760 400,1700 460,1720 C520,1740 520,1820 500,1920 Z" fill="#5a3a28" />
        <path d="M640,1920 C620,1780 680,1700 740,1710 C800,1730 820,1820 800,1920 Z" fill="#5a3a28" />
        <rect y={1860} width={W} height={60} fill="#120c08" />
      </Svg>
    </Camera>
  );
};

/* Júlia de frente, em close, assustada (cozinha da Ramona ou noite) */
export const JuliaClose: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const night = !!p.night;
  return (
    <Camera duration={dur} zoom={p.zoom ?? [1.0, 1.1]} originY="45%">
      <AbsoluteFill style={{background: night ? '#060a12' : '#2a1c12'}} />
      <Svg>
        {night ? (
          <ellipse cx={300} cy={600} rx={500} ry={500} fill={MOON} opacity={0.1} style={{filter: 'blur(60px)'}} />
        ) : (
          <g>
            {new Array(16).fill(0).map((_, i) => (
              <rect key={i} x={i * 76} y={0} width={74} height={H} fill={i % 2 ? '#2a1c12' : '#241810'} />
            ))}
            <ellipse cx={160} cy={1300} rx={400} ry={400} fill={LAMP} opacity={0.15} style={{filter: 'blur(50px)'}} />
          </g>
        )}
        <MoonFace f={f} long eyes={p.eyes ?? 'normal'} mouth={p.mouth ?? -0.5} tears={p.tears ?? 0} skin={night ? '#6e4a34' : '#8a5a3c'} shirt={night ? '#26384a' : '#3f5a6e'} />
        {p.glint ? <Eyes x={540} y={899} s={2.6} o={interpolate(f, [dur * 0.5, dur * 0.8], [0, 0.55], clamp)} /> : null}
      </Svg>
    </Camera>
  );
};

/* quem sai do mato depois da tempestade: uma figura sai das árvores, de frente */
export const StormEdge: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const lf = flash(f, [Math.floor(dur * 0.2), Math.floor(dur * 0.7)]);
  const s = interpolate(f, [0, dur], [0.45, 0.7]);
  return (
    <Camera duration={dur} zoom={[1.0, 1.1]} originY="65%">
      <AbsoluteFill style={{background: '#05080d'}} />
      <Svg>
        <rect width={W} height={H} fill={`rgb(${34 + lf * 120},${48 + lf * 140},${70 + lf * 160})`} />
        <ellipse cx={540} cy={900} rx={500} ry={600} fill={STORM} opacity={0.12} style={{filter: 'blur(60px)'}} />
        <Trees y={1320} h={760} fill="#050912" seed="se" n={8} />
        <path d="M380,1320 C420,900 660,900 700,1320 Z" fill="#1a2840" opacity={0.7} />
        <Rain f={f} n={120} o={0.4} />
        <rect y={1320} width={W} height={600} fill="#04070c" />
        <g transform={`translate(540,1500) scale(${s})`}>
          <Renato rim={STORM} rimO={0.4 + lf * 0.6} />
        </g>
        <Drips f={f} x0={480} x1={600} y0={1500 - 860 * s} y1={1500} n={10} />
      </Svg>
    </Camera>
  );
};

/* o Téo brincando no quintal, de dia, visto do meio do mato: alguém está olhando */
export const WatchedTeo: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const sway = Math.sin(f / 14) * 10;
  return (
    <Camera duration={dur} zoom={[1.0, 1.25]} originY="55%">
      <AbsoluteFill style={{background: '#8ea6b6'}} />
      <Svg>
        <rect width={W} height={1100} fill="#9fb4c2" />
        <path d="M0,960 C300,900 700,980 1080,930 L1080,1920 L0,1920 Z" fill="#5a7048" />
        <House x={760} y={1080} s={0.8} lit={0} />
        <rect y={1080} width={W} height={840} fill="#7a6a48" />
        <g transform={`translate(${520 + Math.sin(f / 10) * 30},1320) scale(0.7)`}>
          <Teo arms={0.5 + Math.sin(f / 5) * 0.3} fill="#2a2420" rim="#fff3d0" />
        </g>
        <circle cx={600 + Math.sin(f / 10) * 30} cy={1300 - Math.abs(Math.sin(f / 5)) * 120} r={22} fill="#c8402a" />
        {/* folhas escuras em primeiro plano: a câmera está escondida no mato */}
        <g fill="#0b120a" transform={`translate(${sway},0)`}>
          <path d="M-100,0 C200,200 320,600 260,1000 C200,1300 80,1500 -100,1600 Z" />
          <path d="M1180,0 C860,260 760,620 820,1000 C880,1340 1000,1600 1180,1700 Z" />
          <path d="M-100,1920 C200,1700 500,1640 720,1720 C900,1780 1100,1760 1180,1700 L1180,1920 Z" />
          <path d="M0,300 L300,420 L0,520 Z M1080,500 L760,640 L1080,720 Z" />
        </g>
        <Eyes x={540} y={1760} s={0.8} o={interpolate(f, [dur * 0.6, dur * 0.85], [0, 1], clamp)} />
      </Svg>
    </Camera>
  );
};

/* ================================================= PARTE 5 */

/* a porta do quarto trancada por dentro; luz e sombra de pés na fresta */
export const LockedDoor: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const knock = (p.knocks ?? []).reduce((s: number, k: number) => Math.max(s, interpolate(f - k * dur, [0, 2, 8], [1, 1, 0], clamp)), 0);
  const feet = 0.5 + Math.sin(f / 18) * 0.5;
  return (
    <Camera duration={dur} zoom={p.zoom ?? [1.0, 1.18]} originY="70%" shake={knock * 8}>
      <AbsoluteFill style={{background: '#030406'}} />
      <Svg>
        <Planks />
        <rect width={W} height={H} fill="#04060a" opacity={0.65} />
        {/* porta */}
        <rect x={260} y={300} width={560} height={1420} fill="#1c130c" />
        {new Array(4).fill(0).map((_, i) => (
          <rect key={i} x={272 + i * 136} y={310} width={128} height={1400} fill={i % 2 ? '#22170e' : '#1e140c'} />
        ))}
        <rect x={250} y={290} width={580} height={20} fill="#0b0805" />
        {/* tranca de madeira atravessada */}
        <rect x={230} y={960} width={620} height={60} fill="#3a2414" />
        <rect x={210} y={940} width={40} height={100} fill="#120c08" />
        <rect x={830} y={940} width={40} height={100} fill="#120c08" />
        {/* fresta embaixo, com luz do lampião e sombra de dois pés */}
        <rect x={260} y={1716} width={560} height={14} fill={LAMP} />
        <rect x={420 + feet * 20} y={1716} width={70} height={14} fill="#000" />
        <rect x={560 + feet * 20} y={1716} width={70} height={14} fill="#000" />
        <path d="M260,1730 L820,1730 L980,1920 L100,1920 Z" fill={LAMP} opacity={0.12} />
        <rect y={1730} width={W} height={190} fill="#06080b" opacity={0.7} />
      </Svg>
    </Camera>
  );
};

/* debaixo da cama: a espingarda velha do avô */
export const UnderBed: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const pull = interpolate(f, [dur * 0.55, dur * 0.9], [0, 220], {...clamp, easing: Easing.inOut(Easing.cubic)});
  return (
    <Camera duration={dur} zoom={[1.0, 1.15]} originY="60%">
      <AbsoluteFill style={{background: '#030406'}} />
      <Svg>
        <rect width={W} height={H} fill="#05070b" />
        {/* estrado da cama, em cima */}
        <rect y={600} width={W} height={120} fill="#0d0a08" />
        {new Array(7).fill(0).map((_, i) => (
          <rect key={i} x={i * 170} y={720} width={20} height={40} fill="#0a0806" />
        ))}
        {/* chão, com faixa de luar entrando */}
        <rect y={1300} width={W} height={620} fill="#0c0a08" />
        <path d="M500,760 L1080,760 L1080,1500 L100,1500 Z" fill={MOON} opacity={0.1} />
        <ellipse cx={600} cy={1260} rx={500} ry={120} fill={MOON} opacity={0.12} style={{filter: 'blur(30px)'}} />
        <path d="M0,1300 L1080,1300" stroke="#1a1410" strokeWidth={4} />
        <g transform={`translate(${200 + pull},1240) rotate(-4)`}>
          <Gun x={0} y={0} />
        </g>
        {/* mão da Júlia puxando */}
        <path d={`M${1080},1180 C${960 - pull * 0.2},1190 ${870 + pull * 0.4},1220 ${830 + pull},1250`} stroke="#6e4a34" strokeWidth={50} strokeLinecap="round" fill="none" opacity={interpolate(f, [dur * 0.4, dur * 0.55], [0, 1], clamp)} />
      </Svg>
    </Camera>
  );
};

/* a Júlia sentada na cama abraçando o Téo, de frente pra porta (silhuetas contra a janela) */
export const BedHold: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const breath = Math.sin(f / 10) * 4;
  return (
    <Camera duration={dur} zoom={[1.0, 1.15]} originY="55%">
      <AbsoluteFill style={{background: '#04060a'}} />
      <Svg>
        <Planks />
        <rect width={W} height={H} fill="#04060a" opacity={0.6} />
        <rect x={340} y={360} width={400} height={480} fill="#1e3048" />
        <circle cx={640} cy={460} r={44} fill="#e6eef7" />
        <circle cx={640} cy={460} r={160} fill={MOON} opacity={0.15} style={{filter: 'blur(30px)'}} />
        <path d="M540,360 L540,840 M340,600 L740,600" stroke="#06080c" strokeWidth={16} />
        <path d="M340,840 L740,840 L900,1700 L180,1700 Z" fill={MOON} opacity={0.06} />
        <rect x={120} y={1380} width={840} height={300} rx={16} fill="#0b0d12" />
        <g transform={`translate(470,${1480 + breath})`}>
          <JuliaBack rim={MOON} rimO={0.7} />
        </g>
        <g transform={`translate(600,${1480 + breath * 0.6}) scale(1.1)`}>
          <Teo rim={MOON} />
        </g>
        <g transform="translate(560,1300) rotate(80) scale(0.6)">
          <Gun x={0} y={0} />
        </g>
      </Svg>
    </Camera>
  );
};

/* close das mãos: a mãozinha do Téo segurando a mão gelada dela */
export const ColdHands: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const frost = interpolate(f, [0, dur], [0.2, 0.7], clamp);
  return (
    <Camera duration={dur} zoom={[1.0, 1.2]} originY="50%">
      <AbsoluteFill style={{background: '#05070c'}} />
      <Svg>
        <rect width={W} height={H} fill="#0a0e16" />
        <ellipse cx={540} cy={960} rx={600} ry={500} fill={MOON} opacity={0.08} style={{filter: 'blur(40px)'}} />
        {/* mão dela, vindo de cima, pálida e úmida */}
        <path d="M640,0 C640,400 620,700 600,820 C680,860 720,940 700,1040 C660,1100 520,1110 450,1060 C420,980 450,860 500,820 C500,600 470,300 460,0 Z" fill="#66707c" />
        <path d="M640,0 C640,400 620,700 600,820" stroke="#b9c8d6" strokeWidth={6} opacity={0.5} fill="none" />
        {new Array(4).fill(0).map((_, i) => (
          <path key={i} d={`M${470 + i * 52},1040 C${466 + i * 52},1120 ${474 + i * 52},1170 ${500 + i * 52},1190`} stroke="#66707c" strokeWidth={42} strokeLinecap="round" fill="none" />
        ))}
        <rect x={420} y={760} width={300} height={560} fill="#9fc3e6" opacity={frost * 0.18} style={{filter: 'blur(20px)'}} />
        {/* mão pequena do Téo, vindo de baixo, morna */}
        <path d="M380,1920 C400,1600 430,1420 460,1300 C520,1260 640,1260 690,1300 C700,1420 690,1640 680,1920 Z" fill="#a8704a" />
        {new Array(4).fill(0).map((_, i) => (
          <path key={i} d={`M${480 + i * 50},1300 C${478 + i * 50},1240 ${486 + i * 50},1190 ${496 + i * 50},1160`} stroke="#a8704a" strokeWidth={30} strokeLinecap="round" fill="none" />
        ))}
        <Drips f={f} x0={460} x1={700} y0={800} y1={1150} n={8} color="#b9c8d6" />
      </Svg>
    </Camera>
  );
};

/* o Pipoca latindo pro mato escuro, no quintal; de repente, silêncio */
export const DogNight: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const cut = Math.floor(dur * 0.72);
  const bark = f < cut ? Math.abs(Math.sin(f / 4)) : 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {f < cut ? (
        <Camera duration={dur} zoom={[1.0, 1.15]} originY="70%">
          <Svg>
            <NightSky moon={[200, 300]} />
            <Trees y={1250} h={640} fill="#03050a" seed="dn" n={8} />
            <rect y={1250} width={W} height={670} fill="#0a0e14" />
            <ellipse cx={540} cy={1260} rx={700} ry={50} fill={MOON} opacity={0.07} />
            <g transform={`translate(300,1380) scale(1.6) translate(0,${-bark * 10})`}>
              <Dog snarl={1} eyes={0.8} fill="#1c2230" />
            </g>
            <Eyes x={860} y={1100} s={0.5} o={interpolate(f, [cut * 0.5, cut], [0, 0.9], clamp)} />
          </Svg>
        </Camera>
      ) : null}
    </AbsoluteFill>
  );
};

/* de manhã: o pai sentado ao lado do cachorro morto, olhando pra janela dela */
export const DeadDogDawn: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  return (
    <Camera duration={dur} zoom={[1.0, 1.2]} originY="70%">
      <AbsoluteFill style={{background: '#5a6a7a'}} />
      <Svg>
        <defs>
          <linearGradient id="ddsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4a5e74" />
            <stop offset="70%" stopColor="#c89a7a" />
            <stop offset="100%" stopColor="#e8c09a" />
          </linearGradient>
        </defs>
        <rect width={W} height={1200} fill="url(#ddsky)" />
        <ellipse cx={540} cy={1100} rx={900} ry={160} fill="#f0d8b0" opacity={0.25} style={{filter: 'blur(30px)'}} />
        <Trees y={1200} h={420} fill="#1c2430" seed="dd" n={9} />
        <rect y={1200} width={W} height={720} fill="#4a3c2e" />
        <ellipse cx={540} cy={1660} rx={600} ry={160} fill="#2e241c" opacity={0.6} />
        {/* Pipoca deitado de lado, imóvel */}
        <g transform="translate(360,1700) scale(1.1,-1) rotate(180)">
          <Dog snarl={0} eyes={0} fill="#1a1612" />
        </g>
        {/* Renato sentado no chão, joelhos dobrados, cabeça erguida pra janela (fora de quadro, à direita alta) */}
        <g transform="translate(760,1700)" fill="#141a22">
          <path d="M-120,0 C-130,-80 -60,-140 40,-130 L160,-120 L180,-20 L100,0 Z" />
          <path d="M-70,-120 C-90,-240 -80,-360 -40,-420 L60,-420 C90,-360 100,-240 80,-120 Z" />
          <path d="M60,-400 C120,-320 150,-220 160,-130" stroke="#141a22" strokeWidth={36} strokeLinecap="round" fill="none" />
          <rect x={-10} y={-470} width={34} height={56} />
          <ellipse cx={14} cy={-520} rx={48} ry={58} />
          <path d="M40,-560 C70,-560 80,-530 66,-510" stroke="#f0c8a0" strokeWidth={5} fill="none" opacity={0.7} />
        </g>
        <path d="M960,0 L1080,0 L1080,700 L960,760 Z" fill="#1a1410" />
        <rect x={980} y={240} width={80} height={140} fill="#3a2c20" />
        <circle cx={540 + f * 0.2} cy={900} r={0} />
      </Svg>
    </Camera>
  );
};

/* close do pai, de manhã, decidido */
export const FatherDawn: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  return (
    <Camera duration={dur} zoom={[1.05, 1.25]} originY="45%">
      <AbsoluteFill style={{background: '#3a3430'}} />
      <Svg>
        <rect width={W} height={H} fill="#5a4a44" />
        <ellipse cx={220} cy={500} rx={600} ry={500} fill="#f0c8a0" opacity={0.25} style={{filter: 'blur(60px)'}} />
        <path d="M120,1920 C120,1400 300,1250 540,1240 C780,1250 960,1400 960,1920 Z" fill="#3a4a3a" />
        <g transform="translate(540,880) scale(3)">
          <ellipse cx={0} cy={0} rx={92} ry={112} fill="#7a5038" />
          <path d="M-96,-20 C-104,-130 104,-140 98,-16 C70,-80 -60,-86 -96,-20 Z" fill="#140c08" />
          <path d="M-50,-26 L-18,-20 M18,-20 L50,-26" stroke="#140c08" strokeWidth={7} strokeLinecap="round" />
          <ellipse cx={-36} cy={-2} rx={16} ry={6} fill="#e8dccc" />
          <ellipse cx={36} cy={-2} rx={16} ry={6} fill="#e8dccc" />
          <circle cx={-34} cy={-2} r={5.5} fill="#1a0f0a" />
          <circle cx={38} cy={-2} r={5.5} fill="#1a0f0a" />
          <path d="M-22,60 L22,60" stroke="#4a2418" strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={40} cy={10} rx={70} ry={110} fill="#000" opacity={0.25} style={{filter: 'blur(10px)'}} />
        </g>
        <circle cx={0} cy={0} r={f * 0} />
      </Svg>
    </Camera>
  );
};

/* ================================================= PARTE 6 */

/* gancho e confronto: o cano da espingarda apontado pro pai na beira do rio, Téo atrás */
export const GunPOV: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const shake = p.shake ?? 4;
  const sx = Math.sin(f * 0.9) * shake + Math.sin(f * 2.3) * shake * 0.5;
  return (
    <Camera duration={dur} zoom={p.zoom ?? [1.0, 1.15]} originY="50%">
      <AbsoluteFill style={{background: '#05080f'}} />
      <Svg>
        <NightSky moon={[820, 300]} />
        <Trees y={980} h={360} fill="#04060c" seed="gp" n={10} />
        <River f={f} y={980} h={420} mx={820} />
        <rect y={1400} width={W} height={520} fill="#0a0d12" />
        {/* barco encostado */}
        <path d="M60,1420 L420,1420 L380,1480 L100,1480 Z" fill="#1a140e" />
        <g transform="translate(560,1560) scale(0.9)">
          <Renato rim={MOON} rimO={0.8} machete={!!p.machete} />
        </g>
        <g transform="translate(470,1560) scale(0.8)">
          <Teo rim={MOON} />
        </g>
        {/* espingarda vindo de baixo, à direita, tremendo */}
        <g transform={`translate(${sx},${sx * 0.6})`}>
          <Gun x={1150} y={1960} r={-118} s={2.1} />
        </g>
      </Svg>
    </Camera>
  );
};

/* dois da manhã: a cama do Téo vazia, cobertor jogado */
export const EmptyBed: React.FC<SceneProps> = ({dur}) => {
  return (
    <Camera duration={dur} zoom={[1.0, 1.18]} originY="60%">
      <AbsoluteFill style={{background: '#04060a'}} />
      <Svg>
        <Planks />
        <rect width={W} height={H} fill="#04060a" opacity={0.55} />
        <rect x={600} y={340} width={360} height={440} fill="#1e3048" />
        <path d="M780,340 L780,780 M600,560 L960,560" stroke="#06080c" strokeWidth={14} />
        <path d="M600,780 L960,780 L800,1500 L260,1500 Z" fill={MOON} opacity={0.08} />
        <g transform="translate(540,1280) scale(1.3)">
          <rect x={-300} y={-40} width={600} height={180} rx={14} fill="#1a1d26" />
          <rect x={-320} y={-140} width={30} height={290} fill="#120c08" />
          <ellipse cx={-200} cy={-50} rx={100} ry={40} fill="#2a3242" />
          {/* lençol jogado pro lado, caindo no chão */}
          <path d="M-60,-40 C40,-70 200,-40 300,-30 C330,40 320,140 300,240 C200,210 120,180 40,160 C0,100 -40,40 -60,-40 Z" fill="#3a5a7a" />
          <path d="M150,-70 C160,-110 200,-112 210,-80 L232,-90 L222,-66 C210,-54 170,-52 150,-70 Z" fill="#4e7a4a" transform="translate(120,320) rotate(70)" />
        </g>
      </Svg>
    </Camera>
  );
};

/* da janela: o pai carregando o Téo até o barco, lá embaixo */
export const WindowView: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, dur], [700, 330]);
  return (
    <Camera duration={dur} zoom={[1.0, 1.1]} originY="50%">
      <AbsoluteFill style={{background: '#04060a'}} />
      <Svg>
        <NightSky moon={[300, 520]} />
        <Trees y={1000} h={300} fill="#04060c" seed="wv" n={12} />
        <River f={f} y={1000} h={340} mx={300} />
        <rect y={1340} width={W} height={580} fill="#0b0e14" />
        <path d="M200,1350 L460,1350 L430,1390 L230,1390 Z" fill="#1a140e" />
        {/* pai com o Téo no colo, de costas, pequeno */}
        <g transform={`translate(${x},1560) scale(0.32)`}>
          <Renato rim={MOON} rimO={0.7} />
          <g transform="translate(40,-560) rotate(-70)">
            <Teo rim={MOON} />
          </g>
        </g>
        {/* moldura da janela, por dentro do quarto */}
        <path d="M0,0 L1080,0 L1080,1920 L0,1920 Z M120,260 L120,1700 L960,1700 L960,260 Z" fill="#06080b" fillRule="evenodd" />
        <path d="M540,260 L540,1700 M120,980 L960,980" stroke="#06080b" strokeWidth={26} />
        {/* mão dela no vidro */}
        <path d="M700,1920 C700,1760 720,1680 760,1650 C800,1640 840,1670 840,1720 L860,1920 Z" fill="#2a1c14" />
      </Svg>
    </Camera>
  );
};

/* ela corre no mato escuro sem tropeçar: árvores passando rápido; os olhos dela brilham de leve */
export const ForestRun: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#020306'}}>
      <Svg>
        <rect width={W} height={H} fill="#03050a" />
        <ellipse cx={540} cy={800} rx={300} ry={200} fill={MOON} opacity={0.08} style={{filter: 'blur(40px)'}} />
        {new Array(10).fill(0).map((_, i) => {
          const sp = 26 + random(`fr${i}`) * 30;
          const x = ((random(`fx${i}`) * 1600 - f * sp) % 1600 + 1600) % 1600 - 260;
          const w = 60 + random(`fw${i}`) * 140;
          return <rect key={i} x={x} y={0} width={w} height={H} fill={i % 3 ? '#06090f' : '#0a0f18'} />;
        })}
        {new Array(6).fill(0).map((_, i) => {
          const x = ((random(`fy${i}`) * 1800 - f * 70) % 1800 + 1800) % 1800 - 360;
          return <rect key={`n${i}`} x={x} y={0} width={180 + i * 20} height={H} fill="#000" />;
        })}
        <Eyes x={540} y={820} s={1.1} o={interpolate(f, [dur * 0.5, dur * 0.8], [0, 0.85], clamp)} />
        <path d="M0,1920 C300,1820 800,1840 1080,1900 L1080,1920 Z" fill="#000" />
      </Svg>
    </AbsoluteFill>
  );
};

/* o pai na beira do rio, Téo escondido atrás das pernas dele, facão baixo */
export const RiverStand: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  return (
    <Camera duration={dur} zoom={[1.0, 1.22]} originY="55%">
      <AbsoluteFill style={{background: '#05080f'}} />
      <Svg>
        <NightSky moon={[300, 380]} />
        <River f={f} y={900} h={500} mx={300} />
        <rect y={1400} width={W} height={520} fill="#0a0d12" />
        <g transform="translate(660,1640) scale(1.2) translate(-150,0)">
          <g transform="translate(120,0) scale(0.95)">
            <Teo rim={MOON} fill="#0d1420" />
          </g>
          <Renato rim={MOON} rimO={0.9} machete />
        </g>
      </Svg>
    </Camera>
  );
};

/* close do pai à noite, cansado (com lágrimas na parte 7) */
export const FatherNight: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  return (
    <Camera duration={dur} zoom={p.zoom ?? [1.05, 1.2]} originY="45%">
      <AbsoluteFill style={{background: '#05080f'}} />
      <Svg>
        <ellipse cx={240} cy={500} rx={600} ry={600} fill={MOON} opacity={0.12} style={{filter: 'blur(60px)'}} />
        <MoonFace f={f} tears={p.tears ?? 0} mouth={p.mouth ?? -0.2} shirt="#223022" />
      </Svg>
    </Camera>
  );
};

/* ele estende o celular com a foto: na tela, os olhos verdes */
export const PhoneOffer: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const y = interpolate(f, [0, dur * 0.4], [400, 0], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <Camera duration={dur} zoom={[1.0, 1.3]} originY="45%">
      <AbsoluteFill style={{background: '#05080f'}} />
      <Svg>
        <NightSky moon={[880, 260]} />
        <rect y={1200} width={W} height={720} fill="#0a0d12" />
        <g transform={`translate(0,${y})`}>
          <path d="M1080,1500 C900,1400 760,1300 640,1180" stroke="#4a3426" strokeWidth={90} strokeLinecap="round" fill="none" />
          <rect x={390} y={560} width={360} height={680} rx={36} fill="#0b0c0f" />
          <rect x={410} y={600} width={320} height={600} fill="#e9dcc6" />
          <rect x={410} y={600} width={320} height={600} fill="#3a2818" opacity={0.6} />
          <ellipse cx={570} cy={880} rx={110} ry={130} fill="#c8a080" opacity={0.6} />
          <Eyes x={570} y={870} s={0.55} />
          <rect x={410} y={600} width={320} height={600} fill="#fff" opacity={0.08} />
        </g>
      </Svg>
    </Camera>
  );
};

/* ================================================= PARTE 7 */

/* montagem rápida das pistas (cenas anteriores), com estalo branco entre elas */
export const Montage: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const list: string[] = p.list ?? [];
  const seg = Math.max(1, Math.floor(dur / Math.max(1, list.length)));
  const k = Math.min(list.length - 1, Math.floor(f / seg));
  const local = f - k * seg;
  const white = interpolate(local, [0, 3], [0.7, 0], clamp);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {list.map((c, i) => {
        const S = ALL[c];
        return (
          <Sequence key={i} from={i * seg} durationInFrames={i === list.length - 1 ? dur - i * seg : seg}>
            <S dur={seg} p={(p.props ?? {})[c] ?? {}} />
          </Sequence>
        );
      })}
      <AbsoluteFill style={{background: '#000', opacity: 0.25}} />
      <AbsoluteFill style={{background: '#fff', opacity: k > 0 ? white : 0}} />
    </AbsoluteFill>
  );
};

/* a lembrança do rio: ela afundando, de olhos fechados, a luz se afastando */
export const Underwater: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const sink = interpolate(f, [0, dur], [0, 260]);
  return (
    <AbsoluteFill style={{background: '#020a10'}}>
      <Svg>
        <defs>
          <linearGradient id="uw" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2a5a6a" />
            <stop offset="45%" stopColor="#0a2430" />
            <stop offset="100%" stopColor="#01070b" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#uw)" />
        {new Array(6).fill(0).map((_, i) => (
          <path key={i} d={`M${200 + i * 140 + Math.sin(f / 20 + i) * 30},0 L${120 + i * 160},1100`} stroke="#9fd0e0" strokeWidth={30 + i * 6} opacity={0.05} />
        ))}
        <g transform={`translate(540,${780 + sink}) rotate(${-8 + Math.sin(f / 30) * 4})`}>
          {/* cabelo flutuando */}
          {new Array(7).fill(0).map((_, i) => (
            <path key={i} d={`M${-60 + i * 20},-110 C${-120 + i * 40 + Math.sin(f / 12 + i) * 30},-240 ${-80 + i * 30},-320 ${-100 + i * 36 + Math.sin(f / 10 + i) * 40},-420`} stroke="#05080a" strokeWidth={22} strokeLinecap="round" fill="none" />
          ))}
          <Face x={0} y={0} r={150} skin="#4e5a5a" hair="#05080a" eyes="closed" long mouth={-0.4} />
          <path d="M-140,140 C-160,300 -120,460 -100,600 L100,600 C120,460 160,300 140,140 Z" fill="#1a2c38" />
          <path d="M-130,180 C-260,240 -300,160 -330,60" stroke="#3e4a4a" strokeWidth={40} strokeLinecap="round" fill="none" />
          <path d="M130,180 C260,240 300,160 330,60" stroke="#3e4a4a" strokeWidth={40} strokeLinecap="round" fill="none" />
        </g>
        {new Array(16).fill(0).map((_, i) => {
          const ph = ((f * (1 + random(`bu${i}`)) + random(`bo${i}`) * 400) % 400) / 400;
          return <circle key={`b${i}`} cx={460 + random(`bx${i}`) * 160 + Math.sin(f / 6 + i) * 10} cy={760 - ph * 760} r={4 + random(`br${i}`) * 10} fill="none" stroke="#bfe6f0" strokeWidth={2} opacity={0.6 * (1 - ph)} />;
        })}
      </Svg>
    </AbsoluteFill>
  );
};

/* ela entra no rio: de longe, silhueta caminhando pra água, a espingarda largada na margem */
export const IntoRiver: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1]);
  const y = 1420 + t * 90;
  const s = 0.55 - t * 0.1;
  return (
    <Camera duration={dur} zoom={[1.0, 1.1]} originY="60%">
      <AbsoluteFill style={{background: '#05080f'}} />
      <Svg>
        <NightSky moon={[540, 380]} />
        <Trees y={1000} h={320} fill="#04060c" seed="ir" n={12} />
        <River f={f} y={1000} h={700} mx={540} />
        <path d="M0,1600 C300,1560 700,1580 1080,1620 L1080,1920 L0,1920 Z" fill="#0a0d12" />
        <Gun x={680} y={1740} r={6} s={0.5} />
        <defs>
          <clipPath id="above">
            <rect x={0} y={0} width={W} height={y - 20 - t * 260 * s} />
          </clipPath>
        </defs>
        <g clipPath="url(#above)">
          <g transform={`translate(540,${y}) scale(${s})`}>
            <JuliaBack rim={MOON} rimO={0.8} />
          </g>
        </g>
        <ellipse cx={540} cy={y - 20 - t * 260 * s} rx={70 + Math.sin(f / 5) * 8} ry={8} fill="none" stroke={MOON} strokeWidth={3} opacity={0.6 * (1 - t * 0.5)} />
        {/* pai segurando o Téo, de costas, em primeiro plano à esquerda */}
        <g transform="translate(210,1960) scale(0.9)">
          <Renato rim={MOON} rimO={0.5} />
        </g>
        <g transform="translate(300,1960) scale(0.85)">
          <Teo rim={MOON} arms={0.8} />
        </g>
      </Svg>
    </Camera>
  );
};

/* epílogo: noite de tempestade, olhos verdes na outra margem olhando as luzes da casa */
export const FarBank: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const lf = flash(f, [Math.floor(dur * 0.15), Math.floor(dur * 0.6)]);
  const eyes = interpolate(f, [dur * 0.35, dur * 0.6], [0, 1], clamp);
  return (
    <Camera duration={dur} zoom={[1.0, 1.35]} originY="62%">
      <AbsoluteFill style={{background: '#04070c'}} />
      <Svg>
        <rect width={W} height={H} fill={`rgb(${8 + lf * 120},${12 + lf * 140},${22 + lf * 160})`} />
        <Trees y={980} h={300} fill="#03050a" seed="fb" n={12} />
        <House x={720} y={980} s={0.5} lit={1} />
        <River f={f} y={980} h={560} mx={720} />
        <rect x={680} y={1000} width={80} height={300} fill={LAMP} opacity={0.08} />
        <Rain f={f} n={130} o={0.45} />
        {/* margem de cá, mato fechado; a onça entre as folhas, de frente pra casa */}
        <path d="M0,1500 C300,1460 700,1480 1080,1520 L1080,1920 L0,1920 Z" fill="#020306" />
        <g transform="translate(540,1700) scale(1.0)">
          <path d="M-90,-120 C-110,-220 -60,-280 0,-284 C60,-280 110,-220 90,-120 C60,-80 -60,-80 -90,-120 Z" fill="#020306" />
          <path d="M-70,-250 L-80,-300 L-40,-270 Z M70,-250 L80,-300 L40,-270 Z" fill="#020306" />
          <Eyes x={0} y={-190} s={0.7} o={eyes} />
        </g>
        <g fill="#010204">
          <path d="M-40,1920 C40,1700 160,1600 300,1560 C220,1660 200,1780 220,1920 Z" />
          <path d="M1120,1920 C1040,1700 920,1620 780,1580 C860,1680 880,1800 860,1920 Z" />
        </g>
      </Svg>
    </Camera>
  );
};

export const SCENE_MAP2: Record<string, React.FC<SceneProps>> = {
  JaguarWoods,
  ShadowWall,
  JuliaClose,
  StormEdge,
  WatchedTeo,
  LockedDoor,
  UnderBed,
  BedHold,
  ColdHands,
  DogNight,
  DeadDogDawn,
  FatherDawn,
  GunPOV,
  EmptyBed,
  WindowView,
  ForestRun,
  RiverStand,
  FatherNight,
  PhoneOffer,
  Montage,
  Underwater,
  IntoRiver,
  FarBank,
};

const ALL: Record<string, React.FC<SceneProps>> = {...SCENE_MAP, ...SCENE_MAP2};
export {INK, KidBed};
