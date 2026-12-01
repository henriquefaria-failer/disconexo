import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, Easing} from 'remotion';
import {C, Camera, Fog, Layer, Svg, W, H, clamp, Flicker} from '../lib/style';
import {Bird, Dico, Defs, Hammock, Lamp, LuciaFront, LuciaProfile, LuciaStanding, Palm, StiltHouse, Tree} from '../lib/figures';

const Stars: React.FC<{n?: number; maxY?: number}> = ({n = 70, maxY = 900}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {new Array(n).fill(0).map((_, i) => {
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(f * 0.05 + i));
        return (
          <circle key={i} cx={random(`sx${i}`) * W} cy={random(`sy${i}`) * maxY} r={0.8 + random(`sr${i}`) * 1.8} fill="#dfe8f2" opacity={tw * 0.7} />
        );
      })}
    </g>
  );
};

/* ---------------- S1: abertura fria, pássaro pousa na janela (60f) -------- */
export const S1Window: React.FC = () => {
  const f = useCurrentFrame();
  const bx = interpolate(f, [0, 34], [980, 560], {...clamp, easing: Easing.out(Easing.cubic)});
  const by = interpolate(f, [0, 34], [520, 1040], {...clamp, easing: Easing.out(Easing.quad)});
  const open = interpolate(f, [0, 26, 40], [1, 1, 0.05], clamp) * (0.75 + 0.25 * Math.sin(f * 1.6));
  const eye = interpolate(f, [42, 50], [0, 1], clamp);
  return (
    <Camera duration={60} zoom={[1.02, 1.1]} shake={1.5}>
      <AbsoluteFill style={{background: C.night2}} />
      <Svg>
        <Defs />
        {/* céu visto pela janela */}
        <clipPath id="win1">
          <rect x={260} y={560} width={560} height={620} />
        </clipPath>
        <g clipPath="url(#win1)">
          <rect x={260} y={560} width={560} height={620} fill="#13243a" />
          <circle cx={700} cy={680} r={260} fill="url(#moonGlow)" />
          <circle cx={700} cy={680} r={46} fill="#dfe8f2" />
          <g transform="translate(330,1180)">
            <Tree seed="w1" h={520} fill="#07110d" />
          </g>
          <g transform="translate(560,1180)">
            <Palm h={460} fill="#07110d" sway={10} />
          </g>
          <g transform="translate(800,1180)">
            <Tree seed="w2" h={380} fill="#07110d" />
          </g>
        </g>
        {/* pássaro (fora do clip, entra pela janela até o parapeito) */}
        <g transform={`translate(${bx},${by}) scale(${interpolate(f, [0, 34], [0.6, 1.05], clamp)}) scale(-1,1)`}>
          <Bird open={open} eye={eye} />
        </g>
        {/* moldura de madeira */}
        <rect x={230} y={530} width={620} height={30} fill="#1c130c" />
        <rect x={230} y={1180} width={620} height={46} fill="#24180f" />
        <rect x={230} y={530} width={30} height={680} fill="#1c130c" />
        <rect x={820} y={530} width={30} height={680} fill="#1c130c" />
        <rect x={535} y={560} width={14} height={620} fill="#1c130c" />
        {/* venezianas abertas */}
        <path d="M230,530 L60,470 L60,1300 L230,1210 Z" fill="#140d08" />
        <path d="M850,530 L1020,470 L1020,1300 L850,1210 Z" fill="#140d08" />
        {/* luz da lua no parapeito */}
        <rect x={260} y={1180} width={560} height={6} fill={C.moon} opacity={0.4} />
      </Svg>
    </Camera>
  );
};

/* ---------------- S2: chegada de barco ao entardecer (180f) ---------------- */
export const S2Arrival: React.FC = () => {
  const f = useCurrentFrame();
  const boatX = interpolate(f, [0, 180], [-120, 430], {...clamp, easing: Easing.out(Easing.sin)});
  const bob = Math.sin(f * 0.12) * 6;
  const pan = interpolate(f, [0, 180], [0, -1], clamp);
  return (
    <Camera duration={180} zoom={[1.0, 1.08]} originY="60%">
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#0e1626 0%,#2a2236 35%,#6b3c34 58%,#b8683a 66%,#2a1a1a 70%)'}} />
      {/* sol baixo */}
      <Layer dx={pan * 20}>
        <Svg>
          <circle cx={760} cy={1250} r={300} fill="#e8a23a" opacity={0.18} />
          <circle cx={760} cy={1270} r={70} fill="#f0b45a" opacity={0.85} />
        </Svg>
      </Layer>
      {/* mata distante */}
      <Layer dx={pan * 40}>
        <Svg>
          {new Array(16).fill(0).map((_, i) => (
            <g key={i} transform={`translate(${-60 + i * 80},${1300 + random(`fd${i}`) * 20})`}>
              <Tree seed={`far${i}`} h={220 + random(`fh${i}`) * 120} fill="#1a1820" />
            </g>
          ))}
          <rect x={-100} y={1290} width={1300} height={40} fill="#1a1820" />
        </Svg>
      </Layer>
      {/* palafitas à direita */}
      <Layer dx={pan * 80}>
        <Svg>
          <g transform="translate(860,1300)">
            <StiltHouse w={260} fill="#120e12" light={0.4} />
          </g>
          <g transform="translate(1100,1310)">
            <StiltHouse w={220} fill="#120e12" />
          </g>
          <g transform="translate(640,1310)">
            <Palm h={420} fill="#120e12" sway={6} />
          </g>
        </Svg>
      </Layer>
      {/* água */}
      <AbsoluteFill style={{top: 1340, background: 'linear-gradient(180deg,#3a2426 0%,#141016 40%,#080a10 100%)'}} />
      <Svg>
        {new Array(30).fill(0).map((_, i) => {
          const y = 1360 + i * 18;
          const x = (random(`wv${i}`) * W + f * (0.4 + i * 0.03)) % (W + 200) - 100;
          return <rect key={i} x={x} y={y} width={80 + random(`ww${i}`) * 140} height={2} fill="#e8a23a" opacity={0.25 - i * 0.007} />;
        })}
        {/* reflexo do sol */}
        <rect x={720} y={1350} width={80} height={300} fill="#f0b45a" opacity={0.12} />
      </Svg>
      {/* barco com Lúcia */}
      <Svg>
        <g transform={`translate(${boatX},${1370 + bob})`}>
          <path d="M-220,0 C-160,50 160,50 240,-10 L220,10 C150,60 -150,60 -210,14 Z" fill="#0a0708" />
          <path d="M-230,-4 L250,-14 L240,4 L-220,10 Z" fill="#1a1210" />
          <g transform="translate(40,-245) scale(0.7)">
            <LuciaStanding rim="#e8a23a" breathe={Math.sin(f * 0.08) * 2} />
          </g>
          {/* barqueiro */}
          <g transform="translate(-170,-200) scale(0.62)">
            <Dico />
          </g>
          {/* reflexo */}
          <g transform="translate(0,80) scale(1,-0.5)" opacity={0.25}>
            <path d="M-220,0 C-160,50 160,50 240,-10 L220,10 C150,60 -150,60 -210,14 Z" fill="#0a0708" />
          </g>
        </g>
      </Svg>
    </Camera>
  );
};

/* ---------------- S3: interior, rede e lamparina (210f) -------------------- */
export const S3Interior: React.FC = () => {
  const f = useCurrentFrame();
  const sway = Math.sin(f * 0.05) * 10;
  return (
    <Camera duration={210} zoom={[1.0, 1.12]} originY="55%">
      <AbsoluteFill style={{background: '#160f0b'}} />
      <Svg>
        <Defs />
        {/* tábuas da parede */}
        {new Array(14).fill(0).map((_, i) => (
          <rect key={i} x={i * 80} y={0} width={78} height={1500} fill={i % 2 ? '#1d140e' : '#1a120c'} />
        ))}
        {new Array(14).fill(0).map((_, i) => (
          <rect key={`l${i}`} x={i * 80 + 77} y={0} width={3} height={1500} fill="#0b0705" />
        ))}
        {/* chão */}
        <rect x={0} y={1500} width={W} height={420} fill="#0e0906" />
        {/* fotos antigas */}
        {[
          [190, 420, 150, 190, 'a'],
          [400, 380, 120, 150, 'b'],
          [600, 440, 170, 130, 'c'],
          [850, 400, 120, 160, 'd'],
        ].map(([x, y, w, h, k]) => (
          <g key={k as string} transform={`translate(${x},${y}) rotate(${(random(`ph${k}`) - 0.5) * 6})`}>
            <rect x={-(w as number) / 2 - 10} y={-(h as number) / 2 - 10} width={(w as number) + 20} height={(h as number) + 20} fill="#2a1d12" />
            <rect x={-(w as number) / 2} y={-(h as number) / 2} width={w as number} height={h as number} fill="#6b5a44" opacity={0.6} />
            {/* figura desbotada */}
            <ellipse cx={0} cy={-(h as number) * 0.12} rx={(w as number) * 0.14} ry={(h as number) * 0.13} fill="#2a2018" opacity={0.7} />
            <path d={`M${-(w as number) * 0.25},${(h as number) / 2} C${-(w as number) * 0.25},0 ${(w as number) * 0.25},0 ${(w as number) * 0.25},${(h as number) / 2} Z`} fill="#2a2018" opacity={0.7} />
          </g>
        ))}
        {/* santo / crucifixo pequeno */}
        <path d="M540,250 L540,330 M515,275 L565,275" stroke="#2a1d12" strokeWidth={10} />
        {/* rede */}
        <g transform={`translate(540,${1000})`}>
          <Hammock sway={sway} />
        </g>
        {/* mesa e lamparina */}
        <rect x={760} y={1420} width={260} height={24} fill="#24180f" />
        <rect x={780} y={1444} width={18} height={200} fill="#1a110a" />
        <rect x={980} y={1444} width={18} height={200} fill="#1a110a" />
        <g transform="translate(880,1400)">
          <Lamp frame={f} scale={1.3} />
        </g>
      </Svg>
      {/* luz quente da lamparina sobre a cena */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at 81% 70%, rgba(232,162,58,0.35) 0%, rgba(232,162,58,0.08) 35%, rgba(0,0,0,0.55) 75%)',
          mixBlendMode: 'soft-light',
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 81% 70%, rgba(0,0,0,0) 20%, rgba(0,0,0,0.6) 80%)'}} />
      <Flicker amount={0.1} />
    </Camera>
  );
};

/* ---------------- S4: close no rosto, olhos abertos (210f) ----------------- */
export const S4Close: React.FC = () => {
  const f = useCurrentFrame();
  const eye = interpolate(f, [0, 20, 26, 30, 36], [0.05, 0.05, 1, 0.1, 1], clamp);
  const lampDim = interpolate(f, [0, 210], [1, 0.5], clamp);
  return (
    <Camera duration={210} zoom={[1.0, 1.35]} originY="38%" x={[0, -60]} shake={1}>
      <AbsoluteFill style={{background: '#07090d'}} />
      {/* luz das frestas da parede */}
      <Svg>
        {new Array(6).fill(0).map((_, i) => (
          <rect key={i} x={-200 + i * 70} y={0} width={10} height={H} fill={C.moon} opacity={0.05} transform="skewX(-12)" />
        ))}
      </Svg>
      <Svg>
        <g transform="translate(460,1020)">
          <LuciaProfile eyeOpen={eye} light={`rgba(232,162,58,${0.55 * lampDim})`} />
        </g>
      </Svg>
      <AbsoluteFill style={{background: `radial-gradient(circle at 75% 55%, rgba(232,162,58,${0.12 * lampDim}) 0%, rgba(0,0,0,0) 45%)`}} />
      <Flicker amount={0.08} />
    </Camera>
  );
};

/* ---------------- S5: a vila à noite, o som dá a volta (240f) -------------- */
// Passagens do pássaro sincronizadas com os assobios (quadros locais)
const flights = [
  {at: 58, x0: 120, x1: 300, y: 980, s: 0.18},
  {at: 148, x0: 980, x1: 720, y: 1250, s: 0.3},
  {at: 222, x0: 300, x1: 560, y: 1480, s: 0.5},
];
export const S5Village: React.FC<{quiet?: boolean}> = ({quiet = false}) => {
  const f = useCurrentFrame();
  const lamp = 0.6 + 0.4 * Math.sin(f * 0.9) * (f > 180 ? 1 : 0.3);
  return (
    <Camera duration={240} zoom={[1.0, 1.25]} y={[0, -40]} originY="78%">
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#05080f 0%,#0b1420 45%,#132236 70%,#0b1420 100%)'}} />
      <Svg>
        <Defs />
        <Stars />
        <circle cx={800} cy={420} r={320} fill="url(#moonGlow)" />
        <circle cx={800} cy={420} r={58} fill="#e4ecf4" />
        {/* mata de fundo */}
        {new Array(18).fill(0).map((_, i) => (
          <g key={i} transform={`translate(${-40 + i * 66},${1150 + random(`vb${i}`) * 30})`}>
            <Tree seed={`vb${i}`} h={300 + random(`vh${i}`) * 180} fill="#0a1712" />
          </g>
        ))}
        <rect x={0} y={1030} width={W} height={180} fill="#0a1712" />
      </Svg>
      <Fog y={1160} opacity={0.3} seed="vf1" />
      <Svg>
        <Defs />
        {/* rio */}
        <rect x={0} y={1480} width={W} height={440} fill="#070c14" />
        <rect x={740} y={1490} width={120} height={300} fill={C.moon} opacity={0.07} />
        {/* casas */}
        <g transform="translate(170,1470)">
          <StiltHouse w={220} fill="#05090c" />
        </g>
        <g transform="translate(560,1490)">
          <StiltHouse w={300} fill="#05090c" light={lamp} />
        </g>
        <g transform="translate(930,1470)">
          <StiltHouse w={200} fill="#05090c" />
        </g>
        <g transform="translate(360,1480)">
          <Palm h={520} fill="#05090c" sway={Math.sin(f * 0.03) * 8} />
        </g>
        <g transform="translate(790,1490)">
          <Palm h={460} fill="#05090c" sway={Math.sin(f * 0.03 + 1) * 8} />
        </g>
        {/* passagens do pássaro */}
        {(quiet ? [] : flights).map((fl, i) => {
          const t = interpolate(f, [fl.at, fl.at + 22], [0, 1], clamp);
          if (t <= 0 || t >= 1) return null;
          const x = fl.x0 + (fl.x1 - fl.x0) * t;
          const y = fl.y - Math.sin(t * Math.PI) * 60;
          const dir = fl.x1 > fl.x0 ? -1 : 1;
          return (
            <g key={i} transform={`translate(${x},${y}) scale(${fl.s * dir},${fl.s})`}>
              <Bird open={0.5 + 0.5 * Math.sin(f * 1.4)} />
            </g>
          );
        })}
      </Svg>
      <Fog y={1500} opacity={0.35} seed="vf2" speed={0.9} />
    </Camera>
  );
};

/* ---------------- S6: Seu Dico do outro lado da cerca (240f) --------------- */
export const S6Dico: React.FC = () => {
  const f = useCurrentFrame();
  const beam = Math.sin(f * 0.035) * 14 - 8;
  return (
    <Camera duration={240} zoom={[1.0, 1.1]} shake={2.5} originY="55%">
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#05080f 0%,#0b1420 60%,#0a110e 100%)'}} />
      <Fog y={1150} opacity={0.4} seed="df1" speed={0.5} />
      <Svg>
        <Defs />
        {/* quintal e mato */}
        <rect x={0} y={1320} width={W} height={600} fill="#081009" />
        {new Array(10).fill(0).map((_, i) => (
          <g key={i} transform={`translate(${i * 120},${1330})`}>
            <Tree seed={`dk${i}`} h={420 + random(`dkh${i}`) * 200} fill="#060d0a" />
          </g>
        ))}
        {/* luar na névoa atrás de Seu Dico, para a silhueta ler */}
        <ellipse cx={470} cy={1060} rx={330} ry={260} fill={C.moon} opacity={0.16} style={{filter: 'blur(40px)'}} />
        {/* Seu Dico com feixe de lanterna */}
        <g transform="translate(400,1040) scale(1.25)">
          <g transform={`rotate(${beam} 188 29)`}>
            <path d="M188,29 L1000,-180 L1000,300 Z" fill="url(#beam)" opacity={0.6} />
          </g>
          <Dico armAngle={0} />
          <circle cx={188} cy={29} r={60} fill="url(#lampGlow)" opacity={0.9} />
        </g>
      </Svg>
      <Fog y={1300} opacity={0.3} seed="df2" speed={0.8} />
      {/* cerca em primeiro plano, desfocada, com vão central */}
      <Svg style={{filter: 'blur(7px)'}}>
        {[-30, 170, 820, 1000].map((x, i) => (
          <rect key={i} x={x} y={760 + (i % 2) * 50} width={70} height={1300} fill="#030504" />
        ))}
        <rect x={-20} y={1560} width={1120} height={30} fill="#030504" opacity={0.9} />
      </Svg>
    </Camera>
  );
};

/* ---------------- S7: a sombra cresce na parede, silêncio (210f) ---------- */
export const S7Shadow: React.FC = () => {
  const f = useCurrentFrame();
  const grow = interpolate(f, [0, 200], [0.7, 2.2], {...clamp, easing: Easing.in(Easing.quad)});
  const open = interpolate(f, [0, 120, 200], [0.1, 0.2, 0.9], clamp);
  return (
    <Camera duration={210} zoom={[1.0, 1.15]} shake={interpolate(f, [0, 210], [0.5, 3], clamp)}>
      <AbsoluteFill style={{background: '#0a0f17'}} />
      <Svg>
        {/* tábuas */}
        {new Array(14).fill(0).map((_, i) => (
          <rect key={i} x={i * 80 + 77} y={0} width={3} height={H} fill="#05080c" />
        ))}
        {/* luz da lua projetada pela janela */}
        <g transform="translate(540,900) skewX(-14)">
          <rect x={-300} y={-360} width={600} height={720} fill={C.moon} opacity={0.22} />
          <rect x={-8} y={-360} width={16} height={720} fill="#0a0f17" />
          <rect x={-300} y={-10} width={600} height={14} fill="#0a0f17" />
        </g>
        {/* sombra do pássaro */}
        <g transform={`translate(560,960) scale(${grow})`} opacity={0.92} style={{filter: 'blur(3px)'}}>
          <g transform="scale(-1,1)">
            <Bird open={open} fill="#05070b" />
          </g>
        </g>
      </Svg>
    </Camera>
  );
};

/* ---------------- S8: meio sorriso + cartela final (210f) ----------------- */
// Corte seco para a cartela logo depois da fala da Lúcia (quadro local; global 1518 = 50,6 s)
export const S8_CUT = 168;
const CUT = S8_CUT;
export const S8Final: React.FC<{title: string; next: string}> = ({title, next}) => {
  const f = useCurrentFrame();
  const smile = interpolate(f, [110, 150], [0, 1], clamp);
  const cut = f >= CUT;
  const t = interpolate(f, [CUT + 4, CUT + 20], [0, 1], clamp);
  if (cut) {
    return (
      <AbsoluteFill style={{background: '#000', justifyContent: 'center', alignItems: 'center'}}>
        <div style={{opacity: t, textAlign: 'center', fontFamily: 'Oswald, sans-serif', color: C.bone}}>
          <div style={{fontSize: 120, letterSpacing: 22, fontWeight: 600, transform: `scale(${1 + (1 - t) * 0.06})`}}>{title}</div>
          <div style={{fontSize: 46, letterSpacing: 10, color: C.amber, marginTop: 24}}>{next}</div>
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <Camera duration={CUT} zoom={[1.05, 1.18]} originY="40%">
      <AbsoluteFill style={{background: '#07090d'}} />
      <Svg>
        <g transform="translate(540,980)">
          <LuciaFront smile={smile} light={C.moon} />
        </g>
      </Svg>
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0) 55%)'}} />
    </Camera>
  );
};
