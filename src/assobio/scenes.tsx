import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, useCurrentFrame} from 'remotion';
import '@fontsource/caveat/600.css';
import {C, Camera, Fog, Svg, W, H, clamp} from '../lib/style';
import {Bird, Defs, Lamp, Palm, StiltHouse, Tree, Dico} from '../lib/figures';
import {S3Interior, S5Village, S7Shadow} from '../ep1/scenes';
import {Cup, DeadHen, Feather, Footprint, FumoRoll, Hand, LuciaFace, OldWoman, OldWomanFace, Scribble} from './figures';

export type Lang = 'pt' | 'en';
export type SceneProps = {dur: number; lang: Lang; p: Record<string, any>};

const DAY = '#f1d9a6';
const hand = 'Caveat, cursive';

/** Tremida curta de impacto (batida na porta). */
const knockShake = (f: number, at: number[]) => at.reduce((s, a) => s + (f >= a && f < a + 8 ? Math.sin((f - a) * 3) * (8 - (f - a)) : 0), 0);

/* ---------------------------------------------------- porta por dentro, de manhã */
export const DoorKnock: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const knocks = p.hook ? [6, 13, 20, 30, 37, 44] : [dur - 15, dur - 9, dur - 3];
  const k = knockShake(f, knocks);
  return (
    <Camera duration={dur} zoom={p.hook ? [1.15, 1.25] : [1.0, 1.12]} originY="50%">
      <AbsoluteFill style={{background: '#100a06'}} />
      <AbsoluteFill style={{transform: 'translateY(-260px)'}}>
      <AbsoluteFill style={{background: '#120c08'}} />
      <Svg>
        {new Array(14).fill(0).map((_, i) => (
          <rect key={i} x={i * 80} y={0} width={78} height={H} fill={i % 2 ? '#1a120c' : '#17100a'} />
        ))}
        <g transform={`translate(${k * 0.6},0)`}>
          {/* frestas de luz em volta da porta */}
          <rect x={300} y={420} width={480} height={980} fill={DAY} opacity={0.9} />
          <rect x={306} y={426} width={468} height={968} fill="#2a1c12" />
          {new Array(6).fill(0).map((_, i) => (
            <rect key={i} x={306 + i * 78} y={426} width={74} height={968} fill={i % 2 ? '#2e1f14' : '#281a10'} />
          ))}
          {new Array(6).fill(0).map((_, i) => (
            <rect key={`g${i}`} x={378 + i * 78} y={426} width={4} height={968} fill={DAY} opacity={0.5} />
          ))}
          <rect x={330} y={700} width={420} height={26} fill="#1f150d" />
          <rect x={330} y={1100} width={420} height={26} fill="#1f150d" />
          <circle cx={720} cy={920} r={14} fill="#6a5034" />
        </g>
        {/* luz por baixo da porta, cortada pela sombra de dois pés */}
        <rect x={300} y={1400} width={480} height={10} fill={DAY} />
        <ellipse cx={540} cy={1500} rx={360} ry={70} fill={DAY} opacity={0.18} style={{filter: 'blur(20px)'}} />
        <rect x={470} y={1400} width={50} height={10} fill="#120c08" />
        <rect x={560} y={1400} width={50} height={10} fill="#120c08" />
        <path d="M470,1410 L420,1600 L510,1600 L520,1410 Z M560,1410 L570,1600 L660,1600 L610,1410 Z" fill="#000" opacity={0.35} style={{filter: 'blur(6px)'}} />
      </Svg>
      </AbsoluteFill>
    </Camera>
  );
};

/* ------------------------------------------------- a velha na porta, contra a luz */
export const OldWomanDoor: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const sway = Math.sin(f * 0.05) * 3;
  return (
    <Camera duration={dur} zoom={[1.0, 1.1]} originY="45%">
      <AbsoluteFill style={{background: '#100a07'}} />
      <Svg>
        {/* lá fora: manhã estourada */}
        <rect x={250} y={300} width={580} height={1160} fill={DAY} />
        <clipPath id="doorOpen"><rect x={250} y={300} width={580} height={1160} /></clipPath>
        <rect x={250} y={1000} width={580} height={460} fill="#d9b880" />
        <g opacity={0.5} clipPath="url(#doorOpen)">
          {new Array(5).fill(0).map((_, i) => (
            <g key={i} transform={`translate(${280 + i * 130},1010)`}>
              <Tree seed={`od${i}`} h={300} fill="#b89a6a" />
            </g>
          ))}
        </g>
        {/* poeira na luz */}
        {new Array(40).fill(0).map((_, i) => (
          <circle
            key={i}
            cx={260 + ((random(`px${i}`) * 560 + f * (0.3 + random(`pv${i}`))) % 560)}
            cy={320 + random(`py${i}`) * 1100 - f * 0.2}
            r={1.5 + random(`pr${i}`) * 2.5}
            fill="#fff3d6"
            opacity={0.5}
          />
        ))}
        <g transform={`translate(560,760) scale(1.05) rotate(${sway * 0.3})`}>
          <OldWoman holding={!!p.holding} />
        </g>
        {/* batente */}
        <rect x={220} y={270} width={34} height={1200} fill="#1c130c" />
        <rect x={826} y={270} width={34} height={1200} fill="#1c130c" />
        <rect x={220} y={270} width={640} height={34} fill="#1c130c" />
        {/* luz entrando no chão */}
        <path d="M250,1460 L830,1460 L1080,1920 L0,1920 Z" fill={DAY} opacity={0.18} />
      </Svg>
    </Camera>
  );
};

/* ------------------------------------------------------------- rosto da velha */
export const OldWomanClose: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const smile = p.smile ? interpolate(f, [dur * 0.25, dur * 0.8], [0, 1], clamp) : 0;
  const eyes = p.eyes ? interpolate(f, [dur * 0.55, dur * 0.8], [0, 1], clamp) : 0;
  return (
    <Camera duration={dur} zoom={[1.0, 1.18]} originY="40%" shake={p.eyes ? 1.5 : 0.6}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 70%, #3a2a1c 0%, #0b0807 60%)'}} />
      <Svg>
        <g transform="translate(540,820) scale(1.45)">
          <OldWomanFace smile={smile} eyes={eyes} />
        </g>
      </Svg>
    </Camera>
  );
};

/* ------------------------------------------------------------ Lúcia na porta */
export const LuciaDoor: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const firm = p.mood === 'firm';
  return (
    <Camera duration={dur} zoom={[1.05, 1.15]} originY="40%" shake={firm ? 0.8 : 1.2}>
      <AbsoluteFill style={{background: 'linear-gradient(90deg,#120c08 0%,#2a1d12 55%,#d9b880 100%)'}} />
      <Svg>
        <rect x={900} y={0} width={180} height={H} fill={DAY} opacity={0.6} />
        <g transform="translate(500,920) scale(1.25)">
          <LuciaFace light={DAY} brow={firm ? -0.5 : -1} mouth="flat" frame={f} />
        </g>
        {firm ? (
          <g transform="translate(860,1250)">
            <Cup steam={0.6} frame={f} />
          </g>
        ) : null}
      </Svg>
    </Camera>
  );
};

/* --------------------------------------------- quintal de manhã, penas no chão */
export const YardFeathers: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  return (
    <Camera duration={dur} zoom={[1.08, 1.0]} x={[30, -30]} originY="70%">
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#8a9aa6 0%,#b7b2a2 38%,#4a4236 46%,#2a231b 100%)'}} />
      <Fog y={760} opacity={0.5} color="#d8d6cc" seed="yf" speed={0.3} />
      <Svg>
        {new Array(8).fill(0).map((_, i) => (
          <g key={i} transform={`translate(${i * 150 - 20},880)`}>
            <Tree seed={`yt${i}`} h={300 + random(`yh${i}`) * 140} fill="#3c4038" />
          </g>
        ))}
        {/* galinheiro */}
        <path d="M640,880 L640,700 L760,620 L880,700 L880,880 Z" fill="#2a2219" />
        <rect x={690} y={760} width={60} height={120} fill="#0d0a07" />
        {/* cerca */}
        {new Array(14).fill(0).map((_, i) => (
          <rect key={i} x={i * 80} y={800 + (i % 3) * 8} width={14} height={140} fill="#2a2219" />
        ))}
        <rect x={0} y={840} width={W} height={10} fill="#2a2219" />
        {/* terra */}
        <rect x={0} y={900} width={W} height={1100} fill="#30271d" />
        {/* galinhas caídas */}
        <g transform="translate(300,1080) rotate(-8)"><DeadHen /></g>
        <g transform="translate(720,1180) rotate(12) scale(0.9)"><DeadHen /></g>
        <g transform="translate(520,1000) rotate(4) scale(0.7)"><DeadHen /></g>
        {/* penas espalhadas, algumas levadas pelo vento */}
        {new Array(34).fill(0).map((_, i) => {
          const drift = i % 4 === 0 ? f * (0.8 + random(`fd${i}`)) : 0;
          const x = 80 + random(`fx${i}`) * 920 + drift;
          const y = 960 + random(`fy${i}`) * 420 - (i % 4 === 0 ? Math.sin(f * 0.08 + i) * 20 : 0);
          return (
            <g key={i} transform={`translate(${x},${y}) rotate(${random(`fr${i}`) * 360 + (i % 4 === 0 ? f * 2 : 0)})`}>
              <Feather len={40 + random(`fl${i}`) * 50} fill={i % 3 ? '#cfc6b4' : '#7a6a58'} />
            </g>
          );
        })}
      </Svg>
    </Camera>
  );
};

/* ------------------------------------------------- a pegada do tamanho da mão */
export const Footprint_: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const handIn = p.hook ? 1 : interpolate(f, [dur * 0.35, dur * 0.65], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <Camera duration={dur} zoom={p.hook ? [1.35, 1.1] : [1.0, 1.2]} originY="45%" shake={p.hook ? 2 : 0.8}>
      <AbsoluteFill style={{background: '#2b2017'}} />
      <Svg>
        {/* textura de terra */}
        {new Array(160).fill(0).map((_, i) => (
          <ellipse
            key={i}
            cx={random(`mx${i}`) * W}
            cy={random(`my${i}`) * H}
            rx={6 + random(`mr${i}`) * 30}
            ry={3 + random(`mq${i}`) * 12}
            fill={i % 2 ? '#3a2c20' : '#221911'}
            opacity={0.7}
          />
        ))}
        <g transform="translate(470,900) scale(1.5) rotate(-14)">
          <Footprint />
        </g>
        <g transform={`translate(${830 + (1 - handIn) * 400},${960 + (1 - handIn) * 300}) rotate(-20) scale(1.6)`}>
          <Hand />
        </g>
      </Svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 45% 45%, rgba(200,180,150,0.12) 0%, rgba(0,0,0,0) 50%)'}} />
    </Camera>
  );
};

/* ------------------------------------------------------- Seu Dico de dia, na cerca */
export const DicoDay: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const nod = Math.sin(f * 0.15) * 2;
  return (
    <Camera duration={dur} zoom={[1.0, 1.12]} originY="50%">
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#c9b590 0%,#e8d6ac 45%,#5a5040 52%,#2a241b 100%)'}} />
      <Svg>
        {new Array(9).fill(0).map((_, i) => (
          <g key={i} transform={`translate(${i * 130 - 40},1000)`}>
            <Tree seed={`dd${i}`} h={340 + random(`ddh${i}`) * 140} fill="#6a6450" />
          </g>
        ))}
        <rect x={0} y={1000} width={W} height={920} fill="#2a241b" />
        <g transform={`translate(430,${900 + nod}) scale(1.6)`}>
          <Dico armAngle={60} />
        </g>
        {/* cerca em primeiro plano */}
        {new Array(8).fill(0).map((_, i) => (
          <rect key={i} x={i * 150 - 10} y={1080 + (i % 2) * 20} width={30} height={500} fill="#1a150f" />
        ))}
        <rect x={0} y={1140} width={W} height={20} fill="#1a150f" />
        <rect x={0} y={1300} width={W} height={20} fill="#1a150f" />
      </Svg>
    </Camera>
  );
};

/* -------------------------------------- mesa à noite: papéis da casa e o diário */
export const InteriorPapers: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const rise = interpolate(f, [dur * 0.3, dur * 0.75], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
  return (
    <Camera duration={dur} zoom={[1.0, 1.15]} originY="55%">
      <AbsoluteFill style={{background: '#0d0907'}} />
      <Svg>
        <Defs />
        <rect x={0} y={900} width={W} height={1020} fill="#2a1c12" />
        {new Array(8).fill(0).map((_, i) => (
          <rect key={i} x={0} y={900 + i * 120} width={W} height={3} fill="#1a110a" />
        ))}
        <g transform="translate(820,880)">
          <Lamp frame={f} scale={1.3} />
        </g>
        {/* caixa de papelão com papéis */}
        <path d="M120,1000 L520,980 L560,1300 L140,1320 Z" fill="#5a4024" />
        {new Array(6).fill(0).map((_, i) => (
          <rect key={i} x={150 + i * 8} y={960 - i * 6} width={340} height={40} fill="#d8cdb6" opacity={0.7} transform={`rotate(${-4 + i * 2} 300 980)`} />
        ))}
        {/* diário saindo da caixa */}
        <g transform={`translate(${360 + rise * 180},${1050 - rise * 120}) rotate(${-10 + rise * 14})`}>
          <rect x={-130} y={-90} width={260} height={180} rx={10} fill="#3a1a12" />
          <rect x={-120} y={-80} width={240} height={160} rx={8} fill="none" stroke="#8a5a2a" strokeWidth={4} />
          <rect x={110} y={-90} width={20} height={180} fill="#2a120c" />
        </g>
        {/* mãos da Lúcia */}
        <g transform={`translate(${300 + rise * 160},${1260 - rise * 60}) rotate(-15) scale(0.9)`}>
          <Hand fill="#2a1d16" light={C.amber} />
        </g>
      </Svg>
    </Camera>
  );
};

/* -------------------------------------------------------------- páginas do diário */
const Page: React.FC<{x: number; seed: string; lines: number; words?: [number, string][]; date?: string}> = ({x, seed, lines, words = [], date}) => (
  <g transform={`translate(${x},0)`}>
    {date ? (
      <text x={30} y={60} fontFamily={hand} fontSize={44} fill="#3a2a1c">
        {date}
      </text>
    ) : null}
    {new Array(lines).fill(0).map((_, i) => {
      const w = words.find(([li]) => li === i);
      return (
        <g key={i} transform={`translate(30,${110 + i * 58})`}>
          {w ? (
            <text x={0} y={8} fontFamily={hand} fontSize={46} fill="#2a2018">
              {w[1]}
            </text>
          ) : (
            <Scribble w={300 + random(`${seed}${i}`) * 60} seed={`${seed}${i}`} />
          )}
        </g>
      );
    })}
  </g>
);

export const DiaryPages: React.FC<SceneProps> = ({dur, lang, p}) => {
  const f = useCurrentFrame();
  const flip = interpolate(f, [0, 14], [1, -1], clamp);
  const flicker = 0.85 + 0.15 * Math.sin(f * 0.9) * random(`fl${Math.floor(f / 3)}`);
  const pt = lang === 'pt';
  const left: [number, string][] = p.last ? [] : [[1, pt ? 'café — Dona Ceci' : 'café — Dona Ceci'], [4, pt ? 'fumo — Zé do barco' : 'fumo — Zé do barco'], [7, pt ? 'noite de lua' : 'full moon night']];
  const right: [number, string][] = p.last ? [] : [[2, pt ? 'café — Raimundo' : 'café — Raimundo'], [5, pt ? 'prometeu e não deu' : 'promised, never paid'], [9, 'fumo']];
  return (
    <Camera duration={dur} zoom={[1.05, 1.2]} originY="45%" x={[0, -20]}>
      <AbsoluteFill style={{background: '#0b0806'}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 60% 40%, rgba(232,162,58,${0.35 * flicker}) 0%, rgba(0,0,0,0) 60%)`}} />
      <Svg>
        <g transform="translate(90,420) rotate(-3)">
          <rect x={-20} y={-20} width={940} height={800} rx={14} fill="#3a1a12" />
          <rect x={0} y={0} width={450} height={760} fill="#e4d6b8" />
          <rect x={450} y={0} width={450} height={760} fill="#ddd0b0" />
          <rect x={445} y={0} width={10} height={760} fill="#b8a884" />
          <Page x={0} seed={`l${p.last ? 'x' : 'a'}`} lines={p.last ? 4 : 11} words={left} date={p.last ? (pt ? '9 de outubro' : 'October 9') : undefined} />
          {p.last ? null : <Page x={450} seed="r" lines={11} words={right} />}
          {/* página virando */}
          {!p.last && flip > -1 ? (
            <g transform={`translate(450,0) scale(${flip},1)`}>
              <rect x={0} y={0} width={450} height={760} fill="#e8dcc0" opacity={0.95} />
            </g>
          ) : null}
        </g>
      </Svg>
      <AbsoluteFill style={{background: `rgba(0,0,0,${0.15 + (1 - flicker) * 0.6})`}} />
    </Camera>
  );
};

/* ------------------------------------------------ o bilhete: "eu já te passei" */
export const DiaryNote: React.FC<SceneProps> = ({dur, lang, p}) => {
  const f = useCurrentFrame();
  const text = lang === 'pt' ? ['Se você está lendo isso,', 'Lúcia, eu já te passei.'] : ["If you're reading this,", 'Lúcia, I already passed it to you.'];
  const write = p.static ? 1 : interpolate(f, [6, dur * 0.85], [0, 1], clamp);
  const flicker = 0.8 + 0.2 * random(`nf${Math.floor(f / 4)}`);
  return (
    <Camera duration={dur} zoom={p.static ? [1.2, 1.1] : [1.0, 1.25]} originY="42%" shake={p.static ? 0.5 : 1.2}>
      <AbsoluteFill style={{background: '#0b0806'}} />
      <Svg>
        <defs>
          <clipPath id="w1">
            <rect x={0} y={560} width={120 + Math.min(1, write * 2) * 860} height={120} />
          </clipPath>
          <clipPath id="w2">
            <rect x={0} y={680} width={120 + Math.max(0, write * 2 - 1) * 860} height={140} />
          </clipPath>
        </defs>
        <rect x={60} y={380} width={960} height={760} fill="#e2d4b4" transform="rotate(-2 540 760)" />
        <g transform="rotate(-2 540 760)" fill="#2a1a10" fontFamily={hand} fontSize={text[1].length > 26 ? 60 : 72}>
          <text x={120} y={640} clipPath="url(#w1)">
            {text[0]}
          </text>
          <text x={120} y={760} clipPath="url(#w2)">
            {text[1]}
          </text>
          <path d="M120,800 C300,812 500,800 700,808" stroke="#6a1a12" strokeWidth={3} fill="none" opacity={write > 0.98 ? 0.6 : 0} />
        </g>
      </Svg>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, rgba(232,162,58,${0.12 * flicker}) 0%, rgba(0,0,0,${0.55 - 0.2 * flicker}) 75%)`}} />
    </Camera>
  );
};

/* --------------------------------------------------- café e fumo prontos na mesa */
export const CoffeeTable: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const knocks = p.hook ? [12, 18, 24, 36, 42, 48] : [dur - 15, dur - 9, dur - 3];
  const k = knockShake(f, knocks);
  return (
    <Camera duration={dur} zoom={p.hook ? [1.2, 1.3] : [1.0, 1.1]} originY="55%">
      <AbsoluteFill style={{background: 'linear-gradient(160deg,#3a2a1a 0%,#140e09 60%)'}} />
      <Svg>
        {/* janela com luz da manhã */}
        <rect x={680} y={200} width={300} height={500} fill={DAY} opacity={0.75} />
        <rect x={826} y={200} width={8} height={500} fill="#1a120c" />
        <path d="M680,700 L980,700 L700,1100 L300,1100 Z" fill={DAY} opacity={0.12} />
        {/* mesa */}
        <path d="M0,980 L1080,940 L1080,1920 L0,1920 Z" fill="#3a2616" />
        {new Array(6).fill(0).map((_, i) => (
          <path key={i} d={`M0,${1010 + i * 140} L1080,${970 + i * 140}`} stroke="#2a1a0e" strokeWidth={4} />
        ))}
        <g transform={`translate(${380 + k * 0.4},1060)`}>
          <ellipse cx={0} cy={94} rx={90} ry={16} fill="#000" opacity={0.4} />
          <Cup frame={f} />
          {/* ondinhas no café com cada batida */}
          <ellipse cx={0} cy={-70} rx={30 + Math.abs(k) * 4} ry={5 + Math.abs(k)} fill="none" stroke="#6a4a2a" strokeWidth={3} opacity={Math.min(1, Math.abs(k) / 4)} />
        </g>
        <g transform="translate(700,1150)">
          <FumoRoll />
        </g>
      </Svg>
    </Camera>
  );
};

/* --------------------------------------------- casa à venda, mala na varanda */
export const SaleSign: React.FC<SceneProps> = ({dur, lang}) => {
  const f = useCurrentFrame();
  return (
    <Camera duration={dur} zoom={[1.1, 1.0]} originY="55%">
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#9fb4c8 0%,#e8d6ac 50%,#5a5040 56%,#2a241b 100%)'}} />
      <Svg>
        <circle cx={850} cy={620} r={90} fill="#fff2c8" opacity={0.7} />
        {new Array(8).fill(0).map((_, i) => (
          <g key={i} transform={`translate(${i * 150 - 30},1060)`}>
            <Tree seed={`ss${i}`} h={260 + random(`ssh${i}`) * 120} fill="#5a5a48" />
          </g>
        ))}
        <rect x={0} y={1060} width={W} height={900} fill="#3a3326" />
        <g transform="translate(540,1080) scale(2.2)">
          <StiltHouse w={300} fill="#2a2018" light={0} />
        </g>
        {/* placa */}
        <g transform={`translate(240,1120) rotate(${Math.sin(f * 0.1) * 1.5})`}>
          <rect x={-8} y={0} width={16} height={260} fill="#4a3620" />
          <rect x={-150} y={-30} width={300} height={110} fill="#e9e0c8" stroke="#4a3620" strokeWidth={8} />
          <text x={0} y={42} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={600} fontSize={58} fill="#8e1b1b">
            {lang === 'pt' ? 'VENDE-SE' : 'FOR SALE'}
          </text>
        </g>
        {/* mala */}
        <g transform="translate(760,1180)">
          <rect x={-90} y={-60} width={180} height={130} rx={12} fill="#5a2a1a" />
          <rect x={-30} y={-84} width={60} height={28} rx={10} fill="none" stroke="#3a1a10" strokeWidth={10} />
          <rect x={-90} y={-10} width={180} height={8} fill="#3a1a10" />
        </g>
      </Svg>
    </Camera>
  );
};

/* -------------------------------------------- o porto: a velha esperando no fim */
export const DockWaiting: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f * 0.1) * 5;
  return (
    <Camera duration={dur} zoom={[1.0, 1.35]} originY="47%">
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#b8c4cc 0%,#d8d2c0 42%,#8a8a80 50%,#4a4e50 100%)'}} />
      <Fog y={760} opacity={0.7} color="#e8e6dc" seed="dk1" speed={0.25} height={320} />
      <Svg>
        {new Array(12).fill(0).map((_, i) => (
          <g key={i} transform={`translate(${i * 100 - 40},950)`}>
            <Tree seed={`dw${i}`} h={180 + random(`dwh${i}`) * 80} fill="#8a9088" />
          </g>
        ))}
        <rect x={0} y={950} width={W} height={1000} fill="#5a6064" />
        {new Array(20).fill(0).map((_, i) => (
          <rect key={i} x={(random(`dwx${i}`) * W + f * 0.5) % W} y={980 + i * 40} width={120} height={2} fill="#dfe4e6" opacity={0.25} />
        ))}
        {/* trapiche em perspectiva */}
        <path d="M470,930 L610,930 L900,1920 L180,1920 Z" fill="#2a2420" />
        {new Array(16).fill(0).map((_, i) => {
          const y = 940 + Math.pow(i / 16, 1.8) * 980;
          const half = 70 + (y - 930) * 0.37;
          return <rect key={i} x={540 - half} y={y} width={half * 2} height={3 + i * 0.6} fill="#1a1612" />;
        })}
        {/* barco esperando */}
        <g transform={`translate(760,${980 + bob})`}>
          <path d="M-120,0 L120,0 L90,36 L-90,36 Z" fill="#1a1612" />
        </g>
        {/* a velha no fim do trapiche */}
        <g transform="translate(540,880) scale(0.16)">
          <OldWoman fill="#14100c" rim="#ffffff" />
        </g>
      </Svg>
      <Fog y={1100} opacity={0.35} color="#e8e6dc" seed="dk2" speed={0.4} />
    </Camera>
  );
};

/* ------------------------------------------------------------- hospital (memória) */
export const HospitalPhone: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const beat = (f % 30) / 30;
  const ecg = (x: number) => {
    const ph = ((x / 60 + f / 10) % 6) / 6;
    return ph > 0.48 && ph < 0.52 ? -80 * Math.sin((ph - 0.48) * Math.PI * 25) : ph > 0.55 && ph < 0.6 ? 14 : 0;
  };
  let d = 'M0,0';
  for (let x = 0; x <= 380; x += 4) d += ` L${x},${ecg(x)}`;
  return (
    <Camera duration={dur} zoom={p.close ? [1.3, 1.45] : [1.0, 1.1]} originY={p.close ? '40%' : '50%'}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#0a1416 0%,#0e1c1e 60%,#060c0d 100%)'}} />
      <Svg>
        {/* monitor */}
        <g transform="translate(600,420)">
          <rect x={-20} y={-20} width={420} height={260} rx={14} fill="#121a1c" />
          <rect x={0} y={0} width={380} height={220} fill="#03100c" />
          <g transform="translate(0,120)">
            <path d={d} stroke="#4ee08a" strokeWidth={4} fill="none" />
          </g>
          <circle cx={350} cy={30} r={8} fill="#4ee08a" opacity={beat < 0.2 ? 1 : 0.2} />
        </g>
        {/* leito com a avó */}
        <path d="M80,1000 L900,960 L900,1180 L80,1220 Z" fill="#c8d4d6" opacity={0.25} />
        <path d="M120,980 C180,880 300,880 340,960 L860,930 L860,990 L120,1030 Z" fill="#0b1214" />
        <ellipse cx={230} cy={930} rx={80} ry={60} fill="#0b1214" />
        <path d="M80,1220 L80,1400 M900,1180 L900,1380" stroke="#1a2426" strokeWidth={16} />
        {/* telefone com a tela acesa na mão dela */}
        <g transform={`translate(${p.close ? 330 : 360},${p.close ? 880 : 900}) rotate(-20)`}>
          <rect x={-34} y={-60} width={68} height={120} rx={10} fill="#0a0a0a" />
          <rect x={-28} y={-52} width={56} height={98} rx={6} fill="#9fd4e8" opacity={0.85} />
          <circle cx={0} cy={0} r={120} fill="#9fd4e8" opacity={0.12} />
        </g>
      </Svg>
      <AbsoluteFill style={{background: 'rgba(120,160,170,0.06)', mixBlendMode: 'screen'}} />
    </Camera>
  );
};

/* ------------------------------------------- Lúcia em São Paulo, ao telefone */
export const CityPhone: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  return (
    <Camera duration={dur} zoom={[1.0, 1.12]} originY="45%">
      <AbsoluteFill style={{background: '#070a12'}} />
      <Svg>
        {/* janela com a cidade */}
        <rect x={120} y={260} width={840} height={1040} fill="#101a2c" />
        {new Array(16).fill(0).map((_, b) => {
          const bx = 120 + b * 56;
          const bh = 300 + random(`bh${b}`) * 500;
          return (
            <g key={b}>
              <rect x={bx} y={1300 - bh} width={50} height={bh} fill="#0a0f1a" />
              {new Array(Math.floor(bh / 40)).fill(0).map((_, k) => (
                <rect
                  key={k}
                  x={bx + 8 + (k % 2) * 20}
                  y={1300 - bh + 14 + Math.floor(k / 2) * 40}
                  width={12}
                  height={14}
                  fill="#e8c27a"
                  opacity={random(`lw${b}${k}${Math.floor(f / 45)}`) > 0.55 ? 0.7 : 0.05}
                />
              ))}
            </g>
          );
        })}
        <rect x={530} y={260} width={20} height={1040} fill="#05070c" />
        <rect x={100} y={240} width={880} height={30} fill="#05070c" />
        {/* Lúcia de costas, com o telefone */}
        <g transform="translate(560,1100)">
          <path d="M-150,600 C-160,380 -120,250 -70,210 L70,210 C120,250 160,380 150,600 Z" fill="#020305" />
          <ellipse cx={0} cy={130} rx={90} ry={110} fill="#020305" />
          <path d="M-90,90 C-110,180 -100,260 -70,300 L-40,200 Z" fill="#020305" />
          <path d="M70,250 C110,200 110,140 90,100" stroke="#020305" strokeWidth={46} strokeLinecap="round" fill="none" />
          <rect x={78} y={70} width={26} height={60} rx={6} fill="#9fd4e8" opacity={0.5} />
        </g>
      </Svg>
    </Camera>
  );
};

/* ---------------------------------------------------------------- Lúcia chorando */
export const LuciaTear: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const tear = interpolate(f, [dur * 0.3, dur * 0.9], [0, 1], clamp);
  return (
    <Camera duration={dur} zoom={[1.1, 1.25]} originY="38%">
      <AbsoluteFill style={{background: 'linear-gradient(90deg,#0a0f1a 0%,#1a2236 100%)'}} />
      <Svg>
        <g transform="translate(540,920) scale(1.3)">
          <LuciaFace light="#9fb4c8" brow={0.6} mouth="tremble" tear={tear} frame={f} />
        </g>
      </Svg>
    </Camera>
  );
};

/* -------------------------------------------------------- o telhado e a lua */
export const RoofMoon: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const arms = p.hook ? interpolate(f, [0, dur], [0.2, 1], clamp) : 0;
  return (
    <Camera duration={dur} zoom={p.hook ? [1.3, 1.1] : [1.0, 1.15]} originY="40%" shake={p.hook ? 1.5 : 0.6}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#05080f 0%,#0b1420 70%,#060b12 100%)'}} />
      <Svg>
        <Defs />
        <circle cx={540} cy={620} r={520} fill="url(#moonGlow)" />
        <circle cx={540} cy={620} r={230} fill="#dfe8f2" />
        <circle cx={470} cy={560} r={40} fill="#c8d4de" />
        <circle cx={620} cy={700} r={26} fill="#c8d4de" />
        {/* vila lá embaixo */}
        {new Array(6).fill(0).map((_, i) => (
          <g key={i} transform={`translate(${i * 200 - 40},1320) scale(0.6)`}>
            <StiltHouse w={200} fill="#05080c" light={i === 2 ? 0.6 : 0} />
          </g>
        ))}
        <g transform="translate(900,1330)"><Palm h={360} fill="#04070a" sway={4} /></g>
        {/* telhado em primeiro plano */}
        <path d="M-40,1200 L540,980 L1120,1200 L1120,1920 L-40,1920 Z" fill="#05070b" />
        <path d="M-40,1200 L540,980 L1120,1200" stroke="#9fb4c8" strokeWidth={4} opacity={0.35} fill="none" />
        {/* Lúcia sentada (ou de pé, no gancho) na cumeeira, contra a lua */}
        {p.hook ? (
          <g transform="translate(540,850)">
            <path d="M-40,130 L-30,0 L30,0 L40,130 Z" fill="#020305" />
            <ellipse cx={0} cy={-40} rx={34} ry={42} fill="#020305" />
            <path d={`M-30,10 L${-120 - arms * 60},${40 - arms * 120} M30,10 L${120 + arms * 60},${40 - arms * 120}`} stroke="#020305" strokeWidth={22} strokeLinecap="round" />
            <path d="M-34,-60 C-60,0 -50,60 -30,90 L-20,0 Z" fill="#020305" />
          </g>
        ) : (
          <g transform="translate(540,900)">
            <path d="M-50,80 C-60,30 -40,-20 0,-30 C40,-20 60,30 50,80 Z" fill="#020305" />
            <path d="M-40,80 L-110,170 M40,80 L110,170" stroke="#020305" strokeWidth={24} strokeLinecap="round" />
            <ellipse cx={0} cy={-80} rx={38} ry={46} fill="#020305" />
            <path d="M-38,-100 C-70,-30 -60,30 -40,60 L-20,-40 Z" fill="#020305" />
          </g>
        )}
      </Svg>
    </Camera>
  );
};

/* ----------------------------------------------------- a boca abrindo, sem grito */
export const LuciaMouth: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const open = interpolate(f, [dur * 0.35, dur], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  return (
    <Camera duration={dur} zoom={[1.1, 1.45]} originY="45%" shake={interpolate(f, [0, dur], [0.5, 3], clamp)}>
      <AbsoluteFill style={{background: '#04070c'}} />
      <Svg>
        <g transform="translate(540,940) scale(1.3)">
          <LuciaFace light="#dfe8f2" brow={0.8} mouth="open" open={open} wide={1} frame={f} />
        </g>
      </Svg>
    </Camera>
  );
};

/* ------------------------------------- a sombra da Lúcia vira pássaro na parede */
export const ShadowMorph: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const m = interpolate(f, [dur * 0.15, dur * 0.65], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const open = interpolate(f, [dur * 0.5, dur * 0.9], [0.2, 1], clamp);
  return (
    <Camera duration={dur} zoom={[1.0, 1.2]} shake={interpolate(f, [0, dur], [1, 4], clamp)}>
      <AbsoluteFill style={{background: '#0a0f17'}} />
      <Svg>
        {new Array(14).fill(0).map((_, i) => (
          <rect key={i} x={i * 80 + 77} y={0} width={3} height={H} fill="#05080c" />
        ))}
        <rect x={140} y={360} width={800} height={1000} fill={C.moon} opacity={0.22} />
        {/* sombra humana se desfaz */}
        <g opacity={1 - m} transform="translate(540,1000)" style={{filter: 'blur(3px)'}}>
          <path d="M-160,400 C-170,180 -120,60 -70,30 L70,30 C120,60 170,180 160,400 Z" fill="#05070b" />
          <ellipse cx={0} cy={-70} rx={100} ry={120} fill="#05070b" />
          <ellipse cx={30} cy={-40} rx={40 * (1 - m)} ry={50 * (1 - m)} fill="#0a0f17" opacity={0.5} />
        </g>
        {/* sombra de pássaro toma o lugar */}
        <g opacity={m} transform={`translate(540,880) scale(${1.6 + m * 0.8})`} style={{filter: 'blur(3px)'}}>
          <g transform="scale(-1,1)">
            <Bird open={open} fill="#05070b" />
          </g>
        </g>
      </Svg>
      <AbsoluteFill style={{background: `rgba(0,0,0,${interpolate(f, [dur - 10, dur], [0, 0.6], clamp)})`}} />
    </Camera>
  );
};

/* ------------------------------------------------ cenas do ep. 1 reaproveitadas */
const WindowShadow: React.FC<SceneProps> = () => <S7Shadow />;
const VillageNight: React.FC<SceneProps> = () => <S5Village quiet />;
const HammockSleep: React.FC<SceneProps> = () => <S3Interior />;


/* ------------------------------------- do telhado: a vila inteira acordada, olhando pra cima */
const Watcher: React.FC<{lit: number; tilt: number}> = ({lit, tilt}) => (
  <g>
    <path d="M-34,0 C-40,-60 -36,-120 -26,-150 L26,-150 C36,-120 40,-60 34,0 Z" fill="#05070b" />
    <ellipse cx={0} cy={-176} rx={22} ry={26} fill="#05070b" />
    {/* rosto virado pra cima, pálido de lua */}
    <ellipse cx={tilt} cy={-190} rx={14} ry={10} fill="#c9d6e2" opacity={0.2 + 0.6 * lit} />
    <circle cx={tilt - 5} cy={-191} r={2.2} fill="#05070b" opacity={lit} />
    <circle cx={tilt + 5} cy={-191} r={2.2} fill="#05070b" opacity={lit} />
  </g>
);

export const VillageWatching: React.FC<SceneProps> = ({dur, p}) => {
  const f = useCurrentFrame();
  const houses = [
    {x: 170, y: 860, w: 180},
    {x: 540, y: 830, w: 170},
    {x: 900, y: 870, w: 190},
    {x: 300, y: 1170, w: 270},
    {x: 790, y: 1200, w: 290},
  ];
  // entrada: as luzes acendem uma a uma; com p.out, apagam uma a uma e os moradores entram
  const litAt = (i: number) =>
    p.out
      ? interpolate(f, [dur * 0.3 + i * 10, dur * 0.3 + i * 10 + 8], [1, 0], clamp)
      : interpolate(f, [8 + i * 9, 18 + i * 9], [0, 1], clamp);
  return (
    <Camera duration={dur} zoom={[1.08, 1.22]} originY="55%" shake={0.4}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#0a1220 0%,#0c1624 40%,#070b12 100%)'}} />
      <Svg>
        <Defs />
        <ellipse cx={540} cy={-200} rx={900} ry={700} fill="url(#moonGlow)" opacity={0.6} />
        {/* chão e passarela */}
        <rect x={0} y={820} width={W} height={1100} fill="#080c12" />
        {new Array(14).fill(0).map((_, i) => (
          <rect key={i} x={(random(`vw${i}`) * W) | 0} y={830 + i * 70} width={160} height={2} fill="#9fb4c8" opacity={0.08} />
        ))}
        {houses.map((h, i) => {
          const lit = litAt(i);
          return (
            <g key={i} transform={`translate(${h.x},${h.y})`}>
              <StiltHouse w={h.w} fill="#04060a" light={lit} />
              {/* luz da lamparina derramada no chão */}
              <ellipse cx={0} cy={h.w * 0.45} rx={h.w * 0.6} ry={h.w * 0.13} fill={C.amber} opacity={0.1 * lit} />
            </g>
          );
        })}
        {/* moradores na frente das casas, olhando pra cima, xícara no chão */}
        {houses.map((h, i) => {
          const lit = litAt(i);
          const gone = p.out ? lit : 1;
          const s = (h.w / 210) * 0.9;
          const x = h.x - h.w * 0.15;
          const y = h.y + h.w * 0.5;
          return (
            <g key={`w${i}`}>
              <g transform={`translate(${x},${y}) scale(${s})`} opacity={gone} style={{filter: 'drop-shadow(0 0 5px rgba(159,180,200,0.45))'}}>
                <Watcher lit={lit} tilt={Math.sin(i * 1.7) * 3} />
              </g>
              <g transform={`translate(${x + 60 * s},${y}) scale(${0.22 * s})`}>
                <Cup frame={f + i * 13} steam={p.out ? 1 : lit} />
              </g>
            </g>
          );
        })}
        {/* beira do telhado onde a Lúcia está, em primeiro plano */}
        <path d="M-40,1720 L1120,1640 L1120,1920 L-40,1920 Z" fill="#020305" />
        <path d="M-40,1720 L1120,1640" stroke="#9fb4c8" strokeWidth={3} opacity={0.3} />
      </Svg>
      <Fog y={1100} opacity={0.18} color="#9fb4c8" seed="vw1" speed={0.3} />
    </Camera>
  );
};

/* ---------------------------------------- porto à noite: Dico vê a velha partir no barco */
export const DicoDockNight: React.FC<SceneProps> = ({dur}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], clamp);
  const boatX = 640 + t * 110;
  const boatY = 1010 - t * 50;
  const boatS = 1.7 - t * 0.7;
  const bob = Math.sin(f * 0.1) * 4;
  return (
    <Camera duration={dur} zoom={[1.0, 1.12]} originY="50%">
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#0a1220 0%,#1a2634 42%,#0e1620 50%,#05080c 100%)'}} />
      <Svg>
        <Defs />
        <circle cx={760} cy={430} r={260} fill="url(#moonGlow)" />
        <circle cx={760} cy={430} r={90} fill="#dfe8f2" />
        {new Array(12).fill(0).map((_, i) => (
          <g key={i} transform={`translate(${i * 100 - 40},900)`}>
            <Tree seed={`dn${i}`} h={150 + random(`dnh${i}`) * 70} fill="#0a1018" />
          </g>
        ))}
        <rect x={0} y={900} width={W} height={1020} fill="#0b121a" />
        {/* reflexo da lua */}
        {new Array(14).fill(0).map((_, i) => (
          <rect key={i} x={700 + Math.sin(f * 0.05 + i) * 30} y={920 + i * 26} width={120 - i * 5} height={3} fill="#dfe8f2" opacity={0.3 - i * 0.018} />
        ))}
        {/* barco indo embora com a velha */}
        <g transform={`translate(${boatX},${boatY + bob}) scale(${boatS})`}>
          <path d="M-130,0 L130,0 L100,34 L-100,34 Z" fill="#05080c" />
          <g transform="translate(-20,0) scale(0.17)">
            <OldWoman fill="#05080c" rim="#cfdbe6" />
          </g>
          <circle cx={90} cy={-30} r={7} fill={C.amber} />
          <circle cx={90} cy={-30} r={40} fill="url(#lampGlow)" opacity={0.6} />
        </g>
        {/* trapiche */}
        <path d="M80,1050 L420,1050 L620,1920 L-200,1920 Z" fill="#06090d" />
        {/* Seu Dico no fim do trapiche, de costas, lanterna baixa */}
        <g transform="translate(260,1160) scale(1.25)" style={{filter: 'drop-shadow(0 0 6px rgba(190,210,228,0.55))'}}>
          <Dico armAngle={70} />
        </g>
      </Svg>
      <Fog y={960} opacity={0.3} color="#9fb4c8" seed="dn1" speed={0.3} height={240} />
    </Camera>
  );
};

/* ------------------------------------------- gancho final: fala direto com quem assiste */
export const MetaHook: React.FC<SceneProps> = ({dur, lang}) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [4, 26], [0, 1], clamp);
  const shadow = interpolate(f, [0, dur], [0.05, 0.22], clamp);
  return (
    <Camera duration={dur} zoom={[1.0, 1.08]} originY="45%" shake={0.4}>
      <AbsoluteFill style={{background: '#030304'}} />
      <Svg>
        <g transform="translate(560,760) scale(4.2)" opacity={shadow}>
          <Bird open={0.8} fill="#2a3440" />
        </g>
      </Svg>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 380}}>
        <div style={{fontFamily: hand, fontSize: 96, color: '#d9d2c2', opacity: a, textAlign: 'center', lineHeight: 1.1, maxWidth: 900}}>
          {lang === 'pt' ? 'Se você ouviu até aqui...' : "If you've listened this far..."}
        </div>
      </AbsoluteFill>
    </Camera>
  );
};

export const SCENE_MAP: Record<string, React.FC<SceneProps>> = {
  MetaHook,
  VillageWatching,
  DicoDockNight,
  DoorKnock,
  OldWomanDoor,
  OldWomanClose,
  LuciaDoor,
  YardFeathers,
  Footprint: Footprint_,
  DicoDay,
  InteriorPapers,
  DiaryPages,
  DiaryNote,
  CoffeeTable,
  SaleSign,
  DockWaiting,
  HospitalPhone,
  CityPhone,
  LuciaTear,
  RoofMoon,
  LuciaMouth,
  ShadowMorph,
  WindowShadow,
  VillageNight,
  HammockSleep,
};
