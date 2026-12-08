import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, Easing} from 'remotion';
import {Camera, Fog, Svg, W, H, clamp} from '../lib/style';
import {Dog, Drips, INK, JuliaBack, Renato, Teo} from './figures';

export type SceneProps = {dur: number; p: Record<string, any>};

const STORM = '#9fc3e6';
const LAMP = '#e8a23a';
const WOOD = ['#140d08', '#120b07'];

/** Relâmpago: brilho (0..1) em quadros escolhidos, com rebatida dupla. */
export const flash = (f: number, at: number[]) =>
  at.reduce((s, a) => {
    const d = f - a;
    if (d < 0 || d > 14) return s;
    const v = d < 2 ? 1 : d < 4 ? 0.25 : d < 6 ? 0.8 : Math.max(0, 0.8 - (d - 6) * 0.1);
    return Math.max(s, v);
  }, 0);

/** Chuva em diagonal. */
const Rain: React.FC<{f: number; n?: number; o?: number; x?: number; y?: number; w?: number; h?: number}> = ({
  f,
  n = 90,
  o = 0.35,
  x = 0,
  y = 0,
  w = W,
  h = H,
}) => (
  <g opacity={o}>
    {new Array(n).fill(0).map((_, i) => {
      const sp = 60 + random(`rs${i}`) * 40;
      const yy = y + ((random(`ry${i}`) * h + f * sp) % h);
      const xx = x + ((random(`rx${i}`) * w - f * 6) % w + w) % w;
      return <line key={i} x1={xx} y1={yy} x2={xx - 10} y2={yy + 70} stroke={STORM} strokeWidth={2} />;
    })}
  </g>
);

const Planks: React.FC<{x?: number; y?: number; w?: number; h?: number; vertical?: boolean}> = ({x = 0, y = 0, w = W, h = H, vertical = true}) => (
  <g>
    {new Array(16).fill(0).map((_, i) =>
      vertical ? (
        <rect key={i} x={x + i * 76} y={y} width={74} height={h} fill={WOOD[i % 2]} />
      ) : (
        <rect key={i} x={x} y={y + i * 60} width={w} height={58} fill={WOOD[i % 2]} />
      ),
    )}
  </g>
);

/* ------------------------------------------------ 1. o pai na porta da cozinha */
export const KitchenDoor: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const lf = flash(f, [2, 70, 150]);
  const open = interpolate(f, [0, 18], [0.55, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const puddle = interpolate(f, [0, dur], [40, 150], clamp);
  return (
    <Camera duration={dur} zoom={[1.0, 1.18]} originY="52%">
      <AbsoluteFill style={{background: '#07090c'}} />
      <Svg>
        <Planks />
        {/* vão da porta: tempestade lá fora */}
        <rect x={300} y={430} width={480} height={1060} fill={`rgb(${20 + lf * 160},${30 + lf * 175},${45 + lf * 190})`} />
        <Rain f={f} x={300} y={430} w={480} h={1060} n={50} o={0.4 + lf * 0.4} />
        {/* mato lá fora */}
        <path d="M300,1200 C360,1120 420,1180 470,1110 C520,1170 600,1090 660,1160 C700,1120 750,1150 780,1130 L780,1490 L300,1490 Z" fill="#050807" />
        {/* folha da porta abrindo pra dentro */}
        <g transform={`translate(780,430) scale(${1 - open * 0.82},1)`}>
          <rect x={-480} y={0} width={480} height={1060} fill="#1c130c" />
          <rect x={-470} y={10} width={460} height={1040} fill="#24180f" />
        </g>
        {/* Renato no vão */}
        <g transform="translate(540,1490) scale(1.12)">
          <Renato rim={STORM} rimO={0.35 + lf * 0.65} />
          <Drips f={f} x0={-110} x1={110} y0={-820} y1={0} n={22} />
        </g>
        {/* poça crescendo */}
        <ellipse cx={540} cy={1530} rx={puddle * 2.2} ry={puddle * 0.35} fill={STORM} opacity={0.14 + lf * 0.25} />
        {/* piso */}
        <rect x={0} y={1490} width={W} height={430} fill="#0d0806" />
        <ellipse cx={540} cy={1540} rx={300 + puddle} ry={30 + puddle * 0.2} fill={STORM} opacity={0.08 + lf * 0.2} style={{filter: 'blur(8px)'}} />
        {/* luz do relâmpago entrando no chão */}
        <path d="M300,1490 L780,1490 L1000,1920 L80,1920 Z" fill={STORM} opacity={lf * 0.22} />
      </Svg>
      <AbsoluteFill style={{background: '#cfe3f7', opacity: lf * 0.12, mixBlendMode: 'screen'}} />
    </Camera>
  );
};

/* ------------------------------------------------ 2. barco virado e Júlia na margem */
export const RiverFlip: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const cut = dur * 0.5;
  const dawn = interpolate(f, [cut - 8, cut + 8], [0, 1], clamp);
  const lf = flash(f, [12, cut - 30]);
  const bob = Math.sin(f / 9) * 10;
  return (
    <AbsoluteFill style={{background: '#05080c'}}>
      {/* noite de tempestade */}
      <AbsoluteFill style={{opacity: 1 - dawn}}>
        <Camera duration={cut} zoom={[1.12, 1.0]}>
          <Svg>
            <rect width={W} height={H} fill={`rgb(${8 + lf * 120},${12 + lf * 140},${20 + lf * 160})`} />
            <path d="M0,820 C200,780 400,840 600,800 C800,770 950,810 1080,790 L1080,900 L0,900 Z" fill="#040605" />
            {new Array(9).fill(0).map((_, i) => (
              <path
                key={i}
                d={`M-40,${930 + i * 110 + Math.sin(f / 7 + i) * 14} C300,${900 + i * 110} 700,${960 + i * 110} 1120,${920 + i * 110 + Math.sin(f / 5 + i) * 18}`}
                stroke={STORM}
                strokeWidth={3}
                opacity={0.12 + lf * 0.3}
                fill="none"
              />
            ))}
            {/* casco emborcado */}
            <g transform={`translate(540,${1200 + bob}) rotate(${Math.sin(f / 13) * 4})`}>
              <path d="M-300,0 C-240,-110 240,-110 300,0 Z" fill="#1a1410" />
              <path d="M-300,0 C-240,-110 240,-110 300,0" stroke={STORM} strokeWidth={4} fill="none" opacity={0.3 + lf * 0.6} />
              <path d="M-200,-40 L200,-40" stroke="#0e0a07" strokeWidth={6} />
            </g>
            <Rain f={f} n={120} o={0.45} />
          </Svg>
        </Camera>
      </AbsoluteFill>
      {/* amanhecer: Júlia deitada na margem */}
      <AbsoluteFill style={{opacity: dawn}}>
        <Camera duration={dur - cut} zoom={[1.0, 1.12]} originY="62%">
          <Svg>
            <defs>
              <linearGradient id="dawnSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b4a5a" />
                <stop offset="70%" stopColor="#a89a8a" />
                <stop offset="100%" stopColor="#c9b49a" />
              </linearGradient>
            </defs>
            <rect width={W} height={900} fill="url(#dawnSky)" />
            <path d="M0,760 C200,720 400,770 600,740 C800,710 950,750 1080,730 L1080,900 L0,900 Z" fill="#26302b" />
            <rect y={880} width={W} height={300} fill="#6c7378" />
            <path d="M0,1100 C300,1060 700,1120 1080,1080 L1080,1920 L0,1920 Z" fill="#2a2018" />
            <path d="M0,1100 C300,1060 700,1120 1080,1080" stroke="#c9b49a" strokeWidth={3} opacity={0.5} fill="none" />
            {/* Júlia de lado, imóvel na lama, sem um arranhão */}
            <g transform="translate(560,1330)">
              <ellipse cx={0} cy={40} rx={360} ry={30} fill="#000" opacity={0.35} />
              <path d="M-300,10 C-200,-40 120,-50 250,-10 L260,30 C120,40 -200,50 -300,40 Z" fill="#0b0d10" />
              <ellipse cx={-320} cy={0} rx={56} ry={50} fill="#0b0d10" />
              <path d="M-370,-10 C-420,40 -440,90 -400,120 C-380,60 -350,40 -330,30 Z" fill="#0b0d10" />
              <path d="M-300,10 C-200,-40 120,-50 250,-10" stroke="#e7d6bc" strokeWidth={4} fill="none" opacity={0.55} />
              <path d="M-90,-20 C-60,-80 -10,-90 20,-70" stroke="#0b0d10" strokeWidth={26} strokeLinecap="round" fill="none" />
            </g>
          </Svg>
          <Fog y={1000} opacity={0.35} color="#d9d0c2" seed="dawn" />
        </Camera>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------ 3. Téo corre pro abraço; Júlia não se mexe */
export const Hug: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const run = interpolate(f, [0, 24], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const tx = interpolate(run, [0, 1], [-260, 470]);
  const step = run < 1 ? Math.abs(Math.sin(f / 2.2)) * 14 : 0;
  const hug = interpolate(f, [22, 30], [0, 1], clamp);
  const lamp = 0.85 + Math.sin(f / 3.1) * 0.05 + (random(`l${Math.floor(f / 3)}`) - 0.5) * 0.06;
  return (
    <Camera duration={dur} zoom={[1.02, 1.1]} x={[0, -30]}>
      <AbsoluteFill style={{background: '#0b0705'}} />
      <Svg>
        <Planks />
        {/* lampião na mesa */}
        <ellipse cx={180} cy={980} rx={420} ry={420} fill={LAMP} opacity={0.14 * lamp} style={{filter: 'blur(60px)'}} />
        <rect x={60} y={1050} width={360} height={24} fill="#1d130c" />
        <path d="M170,1050 L170,990 C150,980 150,940 180,930 C210,940 210,980 190,990 L190,1050 Z" fill="#3a2a18" />
        <circle cx={180} cy={960} r={14} fill="#ffd18a" opacity={lamp} />
        {/* porta aberta ao fundo, chuva */}
        <rect x={720} y={470} width={300} height={1010} fill="#0d141c" />
        <Rain f={f} x={720} y={470} w={300} h={1010} n={30} o={0.3} />
        <rect y={1480} width={W} height={440} fill="#0d0806" />
        {/* Renato */}
        <g transform="translate(700,1500) scale(1.0)">
          <Renato rim={LAMP} rimO={0.35} />
          <Drips f={f} x0={-100} x1={100} y0={-800} y1={0} n={14} color="#c9a26a" />
        </g>
        {/* Téo */}
        <g transform={`translate(${tx},${1500 - step})`}>
          <Teo lean={run < 1 ? 12 : 4} arms={hug} />
        </g>
      </Svg>
      {/* Júlia em primeiro plano, de costas, fora de foco */}
      <AbsoluteFill style={{filter: 'blur(6px)'}}>
        <Svg>
          <g transform="translate(180,2240) scale(1.9)">
            <JuliaBack rim={LAMP} rimO={0.45} />
          </g>
        </Svg>
      </AbsoluteFill>
    </Camera>
  );
};

/* ------------------------------------------------ 4. o cachorro debaixo da mesa */
export const DogTable: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const enter = interpolate(f, [0, 20], [-260, 0], {...clamp, easing: Easing.out(Easing.cubic)});
  const growl = f > 20 ? Math.sin(f * 2.7) * 2.5 : 0;
  const snarl = interpolate(f, [18, 30], [0, 1], clamp);
  return (
    <Camera duration={dur} zoom={[1.05, 1.18]} originY="66%">
      <AbsoluteFill style={{background: '#080504'}} />
      <Svg>
        <Planks vertical={false} y={0} />
        {/* luz quente vinda da cozinha, à direita */}
        <path d="M1080,700 L1080,1500 L500,1500 Z" fill={LAMP} opacity={0.12} style={{filter: 'blur(30px)'}} />
        {/* tampo e pernas da mesa */}
        <rect x={-40} y={760} width={1160} height={70} fill="#050302" />
        <rect x={60} y={830} width={46} height={700} fill="#050302" />
        <rect x={950} y={830} width={46} height={700} fill="#050302" />
        <path d="M-40,830 L1120,830 L1120,860 L-40,860 Z" fill="#000" opacity={0.6} />
        <rect y={1530} width={W} height={400} fill="#0a0604" />
        {/* Pipoca recuando e rosnando pra direita (a cozinha) */}
        <g transform={`translate(${380 + enter + growl},1530) scale(1.4)`}>
          <Dog snarl={snarl} />
        </g>
      </Svg>
    </Camera>
  );
};

/* ------------------------------------------------ 5. rosto do pai: "Oi, filha." */
export const FatherFace: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const lamp = 0.9 + (random(`fl${Math.floor(f / 3)}`) - 0.5) * 0.1;
  return (
    <Camera duration={dur} zoom={[1.0, 1.22]} originY="40%">
      <AbsoluteFill style={{background: '#050302'}} />
      <Svg>
        <defs>
          <radialGradient id="faceLight" cx="0.25" cy="0.45" r="0.7">
            <stop offset="0%" stopColor="#c48a4a" />
            <stop offset="45%" stopColor="#5a3820" />
            <stop offset="100%" stopColor="#0a0604" />
          </radialGradient>
        </defs>
        <g transform="translate(540,820)" opacity={lamp}>
          {/* ombros */}
          <path d="M-420,700 C-380,500 -240,440 -120,420 L120,420 C240,440 380,500 420,700 L420,1200 L-420,1200 Z" fill="#0a0705" />
          <rect x={-90} y={300} width={180} height={160} fill="#1a110a" />
          {/* rosto */}
          <ellipse cx={0} cy={0} rx={250} ry={330} fill="url(#faceLight)" />
          {/* cabelo molhado */}
          <path d="M-260,-60 C-270,-300 -120,-380 0,-370 C140,-372 270,-300 258,-60 C230,-200 120,-260 0,-262 C-120,-262 -220,-200 -260,-60 Z" fill="#060403" />
          <path d="M-260,-60 C-270,-300 -120,-380 0,-370 C60,-371 110,-360 150,-340" stroke="#7a5030" strokeWidth={5} fill="none" opacity={0.7} />
          <path d="M-150,-250 C-168,-200 -164,-170 -156,-150" stroke="#060403" strokeWidth={18} strokeLinecap="round" />
          {/* sobrancelhas retas, olhos fixos, sem piscar */}
          <path d="M-170,-70 L-60,-64 M60,-64 L170,-70" stroke="#120a05" strokeWidth={18} strokeLinecap="round" />
          <ellipse cx={-112} cy={-12} rx={46} ry={22} fill="#e4d6c0" opacity={0.85} />
          <ellipse cx={112} cy={-12} rx={46} ry={22} fill="#7a6650" opacity={0.6} />
          <circle cx={-112} cy={-12} r={17} fill="#130c07" />
          <circle cx={112} cy={-12} r={17} fill="#130c07" />
          <circle cx={-106} cy={-18} r={4} fill="#fff" opacity={0.8} />
          {/* nariz, boca reta */}
          <path d="M-10,0 L-30,120 L20,126" stroke="#2a1a0e" strokeWidth={8} fill="none" />
          <path d="M-70,200 L70,200" stroke="#1a0f07" strokeWidth={10} strokeLinecap="round" />
          {/* sombra do lado direito */}
          <path d="M40,-330 C200,-300 260,-100 250,40 C240,200 160,320 0,330 C120,200 140,-100 40,-330 Z" fill="#000" opacity={0.55} />
        </g>
        {/* água escorrendo pelo rosto */}
        {new Array(7).fill(0).map((_, i) => {
          const per = 40 + random(`fw${i}`) * 30;
          const ph = ((f + random(`fo${i}`) * per) % per) / per;
          const x = 540 - 200 + random(`fx${i}`) * 400;
          return <ellipse key={i} cx={x} cy={560 + ph * 520} rx={4} ry={10} fill="#e8d2b0" opacity={0.5 * (1 - ph)} />;
        })}
      </Svg>
    </Camera>
  );
};

/* ------------------------------------------------ 6. Júlia acordada na cama */
export const JuliaBed: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const lf = flash(f, [Math.floor(dur * 0.55)]);
  return (
    <Camera duration={dur} zoom={[1.0, 1.16]} originY="55%">
      <AbsoluteFill style={{background: '#04060a'}} />
      <Svg>
        <Planks />
        <rect width={W} height={H} fill="#04060a" opacity={0.55} />
        {/* janela com luar e chuva */}
        <rect x={620} y={320} width={340} height={440} fill={`rgb(${30 + lf * 150},${44 + lf * 160},${62 + lf * 170})`} />
        <Rain f={f} x={620} y={320} w={340} h={440} n={20} o={0.35} />
        <path d="M790,320 L790,760 M620,540 L960,540" stroke="#0a0c10" strokeWidth={14} />
        {/* faixa de luar na cama */}
        <path d="M620,760 L960,760 L700,1500 L240,1500 Z" fill={STORM} opacity={0.07 + lf * 0.25} />
        {/* cama */}
        <rect x={120} y={1180} width={840} height={360} rx={20} fill="#0b0d12" />
        <path d="M120,1200 C400,1120 700,1160 960,1200 L960,1320 L120,1320 Z" fill="#141a24" />
        {/* travesseiro e cabeça de lado, olhos abertos */}
        <ellipse cx={300} cy={1170} rx={150} ry={60} fill="#1c2330" />
        <g transform="translate(330,1120)">
          <ellipse cx={0} cy={0} rx={70} ry={80} fill="#0a0c10" />
          <path d="M-70,0 C-90,80 -60,140 30,150 L-40,40 Z" fill="#0a0c10" />
          <ellipse cx={18} cy={-6} rx={14} ry={6} fill="#c8d6e6" opacity={0.75} />
          <circle cx={18} cy={-6} r={5} fill="#05070a" />
        </g>
      </Svg>
      <AbsoluteFill style={{background: '#cfe3f7', opacity: lf * 0.1, mixBlendMode: 'screen'}} />
    </Camera>
  );
};

/* ------------------------------------------------ 7. três da manhã: passos molhados até o quarto do Téo */
export const WetSteps: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const steps = 7;
  const every = Math.max(8, Math.floor((dur - 30) / steps));
  return (
    <Camera duration={dur} zoom={[1.0, 1.2]} originY="38%">
      <AbsoluteFill style={{background: '#030406'}} />
      <Svg>
        {/* corredor em perspectiva */}
        <path d="M0,0 L380,520 L380,1060 L0,1920 Z" fill="#0d0907" />
        <path d="M1080,0 L700,520 L700,1060 L1080,1920 Z" fill="#0b0806" />
        <path d="M0,1920 L380,1060 L700,1060 L1080,1920 Z" fill="#100a07" />
        {new Array(10).fill(0).map((_, i) => {
          const t = i / 10;
          const y = 1060 + Math.pow(t, 1.6) * 860;
          const half = 160 + Math.pow(t, 1.6) * 380;
          return <line key={i} x1={540 - half} y1={y} x2={540 + half} y2={y} stroke="#070504" strokeWidth={4} />;
        })}
        {/* porta do Téo no fim do corredor, com desenho infantil */}
        <rect x={420} y={560} width={240} height={500} fill="#1a110a" />
        <rect x={470} y={640} width={140} height={100} fill="#d9cdb4" opacity={0.55} />
        <circle cx={510} cy={680} r={14} fill="none" stroke="#2a3a7a" strokeWidth={4} opacity={0.8} />
        <path d="M510,694 L510,724 M496,706 L524,706 M510,724 L498,738 M510,724 L522,738" stroke="#2a3a7a" strokeWidth={4} opacity={0.8} />
        <path d="M560,724 L580,690 L600,724 Z" fill="#a8402a" opacity={0.8} />
        {/* fresta de luz azul sob a porta */}
        <rect x={420} y={1052} width={240} height={8} fill={STORM} opacity={0.5} />
        {/* pegadas molhadas aparecendo, vindo do primeiro plano até a porta */}
        {new Array(steps).fill(0).map((_, i) => {
          const at = 6 + i * every;
          const o = interpolate(f, [at, at + 4], [0, 1], clamp);
          const t = 1 - (i + 0.5) / steps;
          const y = 1080 + Math.pow(t, 1.6) * 760;
          const s = 0.35 + Math.pow(t, 1.6) * 1.1;
          const x = 540 + (i % 2 ? 1 : -1) * 40 * s;
          return (
            <g key={i} transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
              <ellipse cx={0} cy={0} rx={34} ry={78} fill={STORM} opacity={0.35} />
              <ellipse cx={0} cy={0} rx={30} ry={72} fill="#1d2833" />
              {new Array(5).fill(0).map((_, k) => (
                <circle key={k} cx={-24 + k * 12} cy={-92 + Math.abs(k - 2) * 6} r={8} fill="#1d2833" />
              ))}
            </g>
          );
        })}
        {/* relógio de parede: 3h */}
        <g transform="translate(870,700)">
          <circle r={70} fill="#151009" stroke="#3a2a18" strokeWidth={8} />
          <path d="M0,0 L0,-50 M0,0 L40,0" stroke="#c9b48a" strokeWidth={7} strokeLinecap="round" />
        </g>
      </Svg>
      <Fog y={1500} opacity={0.06} color={STORM} seed="hall" />
    </Camera>
  );
};

/* ------------------------------------------------ cartela final */
export const SCENE_MAP: Record<string, React.FC<SceneProps>> = {
  KitchenDoor,
  RiverFlip,
  Hug,
  DogTable,
  FatherFace,
  JuliaBed,
  WetSteps,
};
export {INK};
