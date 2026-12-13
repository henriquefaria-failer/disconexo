import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '@fontsource/caveat/700.css';
import {MC} from '../colors';
import {Night, Big, Page, display, hand} from '../BrandV2';
import {StudentBody, Mood} from '../Character';

/**
 * Mente Composta, ep. 1: "Você esquece 2/3 do que lê em 24 horas".
 * Vídeo longo 1920x1080. Cada "beat" começa num tempo (s) da narração
 * (tempos tirados do alinhamento de palavras do ElevenLabs até 228 s e
 * estimados por proporção de texto depois disso).
 */
export const FPS = 30;
const EP1_SECONDS_CLONE = 327;
export const EP1_SECONDS = 327;
export const EP1_FRAMES = EP1_SECONDS * FPS;
// Versão com a voz real do Henrique (gravação editada): início de cada beat no novo tempo
export const EP1R_SECONDS = 378;
export const EP1R_FRAMES = EP1R_SECONDS * FPS;
const REAL_STARTS = [0, 6.8, 18.0, 30.0, 41.7, 59.1, 69.6, 82.2, 88.6, 108.1, 117.8, 123.7, 132.0, 146.8, 155.3, 169.9, 183.6, 189.7, 209.0, 230.8, 241.3, 249.3, 268.7, 283.8, 316.2, 342.3, 357.2];
const W = 1920;
const H = 1080;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** 0..1 com easing, começando em `s` segundos (tempo relativo ao beat). */
const ease = (t: number, s: number, d = 0.45) => interpolate(t, [s, s + d], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
/** Grupo que aparece com pop a partir de s (em segundos relativos ao beat). */
const Pop: React.FC<{t: number; s: number; x: number; y: number; children: React.ReactNode}> = ({t, s, x, y, children}) => {
  const p = ease(t, s, 0.35);
  const k = 0.7 + 0.3 * interpolate(p, [0, 0.7, 1], [0, 1.08, 1]);
  return (
    <g transform={`translate(${x},${y}) scale(${k})`} opacity={p}>
      {children}
    </g>
  );
};

const Hand: React.FC<{x: number; y: number; size: number; fill?: string; children: React.ReactNode; anchor?: 'start' | 'middle' | 'end'}> = ({x, y, size, fill = MC.yellow, children, anchor = 'start'}) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={hand} fontWeight={700} fontSize={size} fill={fill}>
    {children}
  </text>
);

const Line: React.FC<{d: string; p: number; color?: string; w?: number; dash?: string}> = ({d, p, color = MC.yellow, w = 10, dash}) => (
  <path d={d} pathLength={1} strokeDasharray={dash ?? `${p} 1`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
);

const Paper: React.FC<{x: number; y: number; w: number; h: number; r?: number; children?: React.ReactNode}> = ({x, y, w, h, r = 0, children}) => (
  <g transform={`translate(${x},${y}) rotate(${r})`}>
    <rect x={0} y={0} width={w} height={h} rx={14} fill={MC.paper} />
    {Array.from({length: Math.floor(h / 36)}).map((_, i) => (
      <line key={i} x1={0} y1={36 * (i + 1)} x2={w} y2={36 * (i + 1)} stroke={MC.grid} strokeWidth={2} />
    ))}
    <line x1={70} y1={0} x2={70} y2={h} stroke={MC.margin} strokeWidth={3} />
    {children}
  </g>
);

/** Eixos de gráfico simples (retenção x tempo). */
const Axes: React.FC<{x: number; y: number; w: number; h: number; p?: number; xl?: string}> = ({x, y, w, h, p = 1, xl = 'tempo'}) => (
  <g opacity={p}>
    <line x1={x} y1={y} x2={x} y2={y + h} stroke="#c9d1ee" strokeWidth={5} strokeLinecap="round" />
    <line x1={x} y1={y + h} x2={x + w} y2={y + h} stroke="#c9d1ee" strokeWidth={5} strokeLinecap="round" />
    <Hand x={x - 20} y={y - 24} size={46} fill="#c9d1ee">memória</Hand>
    <Hand x={x + w} y={y + h + 64} size={46} fill="#c9d1ee" anchor="end">
      {xl}
    </Hand>
  </g>
);

/** Curva do esquecimento: retenção ~ 0.21 + 0.79*exp(-k x), x de 0 a 1. */
const forgetPath = (x: number, y: number, w: number, h: number, k = 7, from = 1, n = 80) => {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const r = 0.21 + 0.79 * Math.exp(-k * u);
    pts.push(`${(x + u * w).toFixed(1)},${(y + h - r * from * h).toFixed(1)}`);
  }
  return 'M' + pts.join(' L');
};
const forgetY = (u: number, y: number, h: number, k = 7) => y + h - (0.21 + 0.79 * Math.exp(-k * u)) * h;

/** Psicólogo do séc. XIX em traço simples (genérico, sem retrato). */
const OldMan: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={MC.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
    <path d="M-90,300 Q-80,170 0,160 Q80,170 90,300 Z" fill="#3a3f55" />
    <path d="M-20,170 L0,230 L20,170" fill="#fff" />
    <circle cx={0} cy={80} r={70} fill="#e8c4a0" />
    <path d="M-62,96 Q-58,190 0,196 Q58,190 62,96 Q40,130 0,132 Q-40,130 -62,96 Z" fill="#6b5a4a" />
    <path d="M-66,60 Q-60,2 0,0 Q60,2 66,60 Q50,30 0,26 Q-50,30 -66,60 Z" fill="#6b5a4a" />
    <circle cx={-26} cy={78} r={6} fill={MC.ink} />
    <circle cx={26} cy={78} r={6} fill={MC.ink} />
    <circle cx={-26} cy={78} r={20} fill="none" strokeWidth={4} />
    <circle cx={26} cy={78} r={20} fill="none" strokeWidth={4} />
    <line x1={-6} y1={78} x2={6} y2={78} strokeWidth={4} />
  </g>
);

const Card: React.FC<{x: number; y: number; r: number; label: string; o?: number}> = ({x, y, r, label, o = 1}) => (
  <g transform={`translate(${x},${y}) rotate(${r})`} opacity={o}>
    <rect x={-120} y={-80} width={240} height={160} rx={12} fill={MC.paper} stroke={MC.ink} strokeWidth={5} />
    <text x={0} y={26} textAnchor="middle" fontFamily={display} fontWeight={600} fontSize={84} fill={MC.ink}>
      {label}
    </text>
  </g>
);

const Clock: React.FC<{x: number; y: number; r: number; a: number}> = ({x, y, r, a}) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={r} fill={MC.paper} stroke={MC.ink} strokeWidth={10} />
    {Array.from({length: 12}).map((_, i) => (
      <line key={i} x1={0} y1={-r + 16} x2={0} y2={-r + 36} stroke={MC.ink} strokeWidth={6} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-r * 0.55} stroke={MC.ink} strokeWidth={10} strokeLinecap="round" transform={`rotate(${a / 12})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.8} stroke={MC.coral} strokeWidth={7} strokeLinecap="round" transform={`rotate(${a})`} />
    <circle r={10} fill={MC.ink} />
  </g>
);

const Check: React.FC<{x: number; y: number; p: number}> = ({x, y, p}) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-28} y={-28} width={56} height={56} rx={10} fill="none" stroke={MC.paper} strokeWidth={5} />
    <Line d="M-16,0 L-4,14 L20,-16" p={p} color={MC.yellow} w={9} />
  </g>
);

const Chapter: React.FC<{t: number; n: string; title: string}> = ({t, n, title}) => {
  const p = ease(t, 0, 0.5);
  const out = interpolate(t, [2.6, 3.2], [1, 0], clamp);
  return (
    <g opacity={p * out}>
      <rect x={0} y={0} width={W} height={H} fill={MC.night2} opacity={0.55} />
      <Big x={W / 2} y={470} size={120} fill={MC.yellow} anchor="middle">
        {n}
      </Big>
      <Big x={W / 2} y={620} size={92} fill="#fff" anchor="middle">
        {title}
      </Big>
    </g>
  );
};

type BeatFn = (t: number, d: number) => React.ReactNode;
type Beat = {at: number; chapter?: string; el: BeatFn};

const Char = ({t, mood, x, y, s = 0.62, flip}: {t: number; mood: Mood; x: number; y: number; s?: number; flip?: boolean}) => {
  const p = ease(t, 0, 0.5);
  const bob = Math.sin(t * 2.2) * 4;
  return (
    <g opacity={p} transform={`translate(0,${(1 - p) * 60 + bob})`}>
      <StudentBody mood={mood} x={x} y={y} scale={s} flip={flip} />
    </g>
  );
};

// ---- os beats -------------------------------------------------------------------
const CX = 360;
const CY = 230;
const CW = 1200;
const CH = 600;

const BASE_BEATS: Beat[] = [
  {
    at: 0,
    el: (t) => (
      <>
        <Axes x={CX} y={CY} w={CW} h={CH} p={ease(t, 0, 0.4)} />
        <Line d={forgetPath(CX, CY, CW, CH)} p={interpolate(t, [0.3, 4], [0, 1], clamp)} color={MC.coral} w={14} />
        <Pop t={t} s={2.6} x={1180} y={330}>
          <Big x={0} y={0} size={210} fill={MC.yellow} anchor="middle">
            -66%
          </Big>
        </Pop>
        <Pop t={t} s={3.4} x={1180} y={430}>
          <Big x={0} y={0} size={70} fill="#fff" anchor="middle">
            EM 24 HORAS
          </Big>
        </Pop>
        <Pop t={t} s={6.4} x={760} y={980}>
          <Hand x={0} y={0} size={70} anchor="middle">
            não é falta de inteligência: é matemática
          </Hand>
        </Pop>
      </>
    ),
  },
  {
    at: 7.9,
    el: (t) => (
      <>
        <Pop t={t} s={0} x={560} y={540}>
          <Paper x={-330} y={-260} w={660} h={520} r={-3}>
            <OldMan x={330} y={90} s={0.95} />
          </Paper>
        </Pop>
        <Pop t={t} s={1.3} x={560} y={900}>
          <Big x={0} y={0} size={140} fill={MC.yellow} anchor="middle">
            1885
          </Big>
        </Pop>
        <Pop t={t} s={2.8} x={1380} y={420}>
          <Hand x={0} y={0} size={64} anchor="middle" fill="#fff">
            DAX · BOK · YAT · ZUP
          </Hand>
        </Pop>
        <Pop t={t} s={7.7} x={1380} y={760}>
          <g>
            <rect x={-300} y={-200} width={600} height={300} rx={16} fill={MC.night2} stroke="#c9d1ee" strokeWidth={4} />
            <Line d={forgetPath(-260, -170, 520, 230)} p={interpolate(t, [8, 10], [0, 1], clamp)} color={MC.coral} w={8} />
            <Big x={0} y={170} size={90} fill="#fff" anchor="middle">
              2015: A MESMA CURVA
            </Big>
          </g>
        </Pop>
      </>
    ),
  },
  {
    at: 19.7,
    el: (t) => (
      <>
        <Char t={t} mood="happy" x={170} y={170} s={0.88} />
        <Pop t={t} s={1.5} x={600} y={330}>
          <Big x={0} y={0} size={140} fill="#fff">
            MENTE <tspan fill={MC.yellow}>COMPOSTA</tspan>
          </Big>
        </Pop>
        {[
          {s: 3.0, l: 'por que o cérebro apaga quase tudo'},
          {s: 8.3, l: 'um teste de 7 dias'},
          {s: 10.6, l: 'para o que você aprende render juros'},
        ].map((b, i) => (
          <Pop key={i} t={t} s={b.s} x={620} y={500 + i * 130}>
            <Check x={0} y={-22} p={ease(t, b.s + 0.2, 0.4)} />
            <Hand x={60} y={0} size={68} fill="#fff">
              {b.l}
            </Hand>
          </Pop>
        ))}
      </>
    ),
  },
  {
    at: 33.0,
    el: (t) => (
      <>
        <Pop t={t} s={0} x={W / 2} y={200}>
          <Big x={0} y={0} size={130} fill={MC.yellow} anchor="middle">
            BERLIM, 1879
          </Big>
        </Pop>
        <Pop t={t} s={2.6} x={520} y={640}>
          <Paper x={-300} y={-280} w={600} h={560} r={2}>
            <OldMan x={300} y={110} s={0.9} />
            <rect x={60} y={430} width={480} height={30} rx={6} fill="#8a6a4a" />
          </Paper>
        </Pop>
        <Pop t={t} s={5.3} x={1340} y={560}>
          <Big x={0} y={0} size={130} fill="#fff" anchor="middle">
            MEMÓRIA = ?
          </Big>
        </Pop>
        <Pop t={t} s={10.2} x={1340} y={730}>
          <Hand x={0} y={0} size={72} anchor="middle">
            ninguém tinha posto um número nela
          </Hand>
        </Pop>
      </>
    ),
  },
  {
    at: 44.6,
    el: (t) => {
      const labels = ['DAX', 'BOK', 'YAT', 'ZUP', 'KEF', 'MIB'];
      return (
        <>
          {labels.map((l, i) => {
            const s = 4.8 + i * 0.35;
            const p = ease(t, s, 0.4);
            return <Card key={l} x={330 + (i % 3) * 300} y={380 + Math.floor(i / 3) * 220} r={(i % 2 ? 4 : -5) + (1 - p) * 30} label={l} o={p} />;
          })}
          <Pop t={t} s={1.6} x={1480} y={330}>
            <Big x={0} y={0} size={160} fill={MC.yellow} anchor="middle">
              2.000+
            </Big>
            <Hand x={0} y={80} size={58} fill="#fff" anchor="middle">
              sílabas sem sentido
            </Hand>
          </Pop>
          <Pop t={t} s={8.7} x={1480} y={620}>
            <Hand x={0} y={0} size={64} fill="#fff" anchor="middle">
              decora tudo ✓
            </Hand>
          </Pop>
          <Pop t={t} s={11.3} x={1480} y={740}>
            <Hand x={0} y={0} size={64} fill="#fff" anchor="middle">
              espera...
            </Hand>
          </Pop>
          <Pop t={t} s={13.0} x={1480} y={860}>
            <Hand x={0} y={0} size={64} anchor="middle">
              quanto leva para reaprender?
            </Hand>
          </Pop>
        </>
      );
    },
  },
  {
    at: 59.6,
    el: (t) => {
      const n = Math.floor(interpolate(t, [0, 9], [0, 12480], clamp));
      return (
        <>
          <Pop t={t} s={0} x={600} y={520}>
            <Clock x={0} y={0} r={240} a={t * 360} />
          </Pop>
          <Pop t={t} s={2.6} x={1340} y={460}>
            <Big x={0} y={0} size={170} fill={MC.yellow} anchor="middle">
              {n.toLocaleString('pt-BR')}
            </Big>
            <Hand x={0} y={80} size={60} fill="#fff" anchor="middle">
              repetições cronometradas
            </Hand>
          </Pop>
          <Pop t={t} s={5.7} x={1340} y={800}>
            <Hand x={0} y={0} size={62} anchor="middle" fill={MC.coral}>
              o experimento mais chato da ciência
            </Hand>
          </Pop>
        </>
      );
    },
  },
  {
    at: 70.2,
    el: (t) => {
      const pts = [
        {u: 0, r: 1, l: '', s: 0},
        {u: 0.06, r: 0.58, l: '20 min: 58%', s: 0.2},
        {u: 0.3, r: 0.34, l: '1 dia: 33%', s: 3.6},
        {u: 0.95, r: 0.21, l: '1 mês: 21%', s: 6.3},
      ];
      return (
        <>
          <Axes x={CX} y={CY} w={CW} h={CH} />
          {pts.map((q, i) => {
            const p = ease(t, q.s, 0.35);
            const px = CX + q.u * CW;
            const py = CY + CH - q.r * CH;
            return (
              <g key={i} opacity={p}>
                <circle cx={px} cy={py} r={20 * p} fill={MC.coral} stroke={MC.night2} strokeWidth={5} />
                {q.l && (
                  <Hand x={px + 30} y={py - 30} size={60} fill="#fff">
                    {q.l}
                  </Hand>
                )}
              </g>
            );
          })}
          <Line d={forgetPath(CX, CY, CW, CH, 6.5)} p={interpolate(t, [6.6, 8.2], [0, 1], clamp)} color={MC.coral} w={8} />
        </>
      );
    },
  },
  {
    at: 78.8,
    el: (t) => (
      <>
        <Pop t={t} s={0} x={W / 2} y={520}>
          <g transform={`rotate(${Math.sin(t * 2) * 8})`}>
            <circle r={190} fill="none" stroke="#fff" strokeWidth={22} />
            <circle r={170} fill="#ffffff" opacity={0.08} />
            <line x1={140} y1={140} x2={300} y2={300} stroke="#fff" strokeWidth={40} strokeLinecap="round" />
            <Big x={0} y={60} size={190} fill={MC.yellow} anchor="middle">
              ?
            </Big>
          </g>
        </Pop>
        <Pop t={t} s={4.3} x={W / 2} y={930}>
          <Big x={0} y={0} size={90} fill="#fff" anchor="middle">
            UM DETALHE QUE MUDA TUDO
          </Big>
        </Pop>
      </>
    ),
  },
  {
    at: 86.3,
    chapter: '1|O esquecimento é rápido no começo',
    el: (t) => {
      const band = ease(t, 8.7, 0.6);
      return (
        <>
          <Axes x={CX} y={CY} w={CW} h={CH} p={ease(t, 2.8, 0.4)} />
          <rect x={CX} y={CY} width={CW * 0.14 * band} height={CH} fill={MC.yellow} opacity={0.16} />
          <Line d={forgetPath(CX, CY, CW, CH)} p={interpolate(t, [3.2, 6.6], [0, 1], clamp)} color={MC.coral} w={14} />
          <Pop t={t} s={3.6} x={CX + 260} y={CY + 60}>
            <Hand x={0} y={0} size={64} fill="#fff">
              despenca nas primeiras horas
            </Hand>
          </Pop>
          <Pop t={t} s={5.8} x={CX + 820} y={forgetY(0.7, CY, CH) - 60}>
            <Hand x={0} y={0} size={64} fill="#fff">
              ...e quase para
            </Hand>
          </Pop>
          <Pop t={t} s={8.9} x={CX + 90} y={CY + CH - 40}>
            <Big x={0} y={0} size={80} fill={MC.yellow} anchor="middle">
              24H
            </Big>
          </Pop>
          <Pop t={t} s={10.8} x={W / 2 + 200} y={1010}>
            <Hand x={0} y={0} size={64} anchor="middle">
              o pior momento é logo depois de aprender
            </Hand>
          </Pop>
        </>
      );
    },
  },
  {
    at: 102.9,
    el: (t) => {
      const hp = interpolate(t, [5.2, 7.5], [0, 1], clamp);
      return (
        <>
          <Pop t={t} s={0} x={700} y={560}>
            <Paper x={-380} y={-300} w={760} h={600} r={-2}>
              {Array.from({length: 7}).map((_, i) => (
                <g key={i}>
                  <rect x={100} y={60 + i * 72} width={560 * Math.min(1, Math.max(0, hp * 7 - i))} height={34} fill={MC.yellow} opacity={0.75} />
                  <line x1={110} y1={78 + i * 72} x2={650 - (i % 3) * 70} y2={78 + i * 72} stroke={MC.soft} strokeWidth={10} strokeLinecap="round" />
                </g>
              ))}
            </Paper>
          </Pop>
          <Char t={t - 3.4} mood="shock" x={1400} y={170} s={0.82} />
          <Pop t={t} s={3.5} x={1220} y={250}>
            <Big x={0} y={0} size={120} fill={MC.coral} anchor="middle">
              NADA.
            </Big>
          </Pop>
          <Pop t={t} s={5.3} x={700} y={970}>
            <Hand x={0} y={0} size={70} anchor="middle">
              relê, sublinha... e acha que aprendeu
            </Hand>
          </Pop>
        </>
      );
    },
  },
  {
    at: 110.9,
    el: (t) => (
      <>
        <Pop t={t} s={0} x={540} y={520}>
          <Big x={0} y={0} size={130} fill="#fff" anchor="middle">
            RECONHECER
          </Big>
        </Pop>
        <Pop t={t} s={1.0} x={W / 2} y={520}>
          <Big x={0} y={0} size={160} fill={MC.coral} anchor="middle">
            ≠
          </Big>
        </Pop>
        <Pop t={t} s={2.8} x={1380} y={520}>
          <Big x={0} y={0} size={130} fill={MC.yellow} anchor="middle">
            LEMBRAR
          </Big>
        </Pop>
        <Pop t={t} s={1.2} x={W / 2} y={760}>
          <Hand x={0} y={0} size={66} fill="#fff" anchor="middle">
            a sensação de familiaridade engana
          </Hand>
        </Pop>
      </>
    ),
  },
  {
    at: 115.7,
    el: (t) => (
      <>
        {[0, 1, 2, 3].map((i) => (
          <Pop key={i} t={t} s={1 + i * 0.7} x={420 + i * 360} y={520}>
            <Paper x={-130} y={-170} w={260} h={340} r={(i % 2 ? 5 : -4)}>
              <Hand x={150} y={120} size={58} fill={MC.ink} anchor="middle">
                lista
              </Hand>
              <Hand x={150} y={200} size={58} fill={MC.coral} anchor="middle">
                {`${i + 1}ª vez`}
              </Hand>
            </Paper>
          </Pop>
        ))}
        <Pop t={t} s={4.4} x={W / 2} y={900}>
          <Big x={0} y={0} size={90} fill={MC.yellow} anchor="middle">
            E AÍ APARECEU O DETALHE
          </Big>
        </Pop>
      </>
    ),
  },
  {
    at: 122.4,
    chapter: '2|Cada revisão achata a curva',
    el: (t) => {
      // curva em degraus: cada revisão volta ao topo e cai mais devagar
      const segs = [
        {x0: 0, x1: 0.18, k: 22},
        {x0: 0.18, x1: 0.42, k: 9},
        {x0: 0.42, x1: 1, k: 2.2},
      ];
      const d = segs
        .map((s, i) => {
          const pts: string[] = [];
          for (let j = 0; j <= 30; j++) {
            const u = j / 30;
            const x = CX + (s.x0 + (s.x1 - s.x0) * u) * CW;
            const r = 0.25 + 0.75 * Math.exp(-s.k * u * (s.x1 - s.x0));
            pts.push(`${x.toFixed(1)},${(CY + CH - r * CH).toFixed(1)}`);
          }
          return (i ? 'L' : 'M') + pts.join(' L');
        })
        .join(' ');
      const labels = [
        {s: 4.2, u: 0.09, l: 'horas'},
        {s: 6.6, u: 0.3, l: 'dias'},
        {s: 9.0, u: 0.72, l: 'semanas'},
      ];
      return (
        <>
          <Axes x={CX} y={CY} w={CW} h={CH} p={ease(t, 2.8, 0.4)} />
          <Line d={d} p={interpolate(t, [3.2, 10], [0, 1], clamp)} color={MC.yellow} w={12} />
          {labels.map((b) => (
            <Pop key={b.l} t={t} s={b.s} x={CX + b.u * CW} y={CY + CH + 70}>
              <Hand x={0} y={0} size={62} fill="#fff" anchor="middle">
                {b.l}
              </Hand>
            </Pop>
          ))}
          {[0.18, 0.42].map((u, i) => (
            <Pop key={u} t={t} s={5.5 + i * 2.4} x={CX + u * CW} y={CY - 10}>
              <Hand x={0} y={0} size={52} fill={MC.yellow} anchor="middle">
                revisão
              </Hand>
            </Pop>
          ))}
        </>
      );
    },
  },
  {
    at: 133.0,
    el: (t) => (
      <>
        <Pop t={t} s={0} x={W / 2} y={420}>
          <Big x={0} y={0} size={100} fill="#fff" anchor="middle">
            CADA REVISÃO MUDA
          </Big>
        </Pop>
        <Pop t={t} s={3.0} x={W / 2} y={600}>
          <Big x={0} y={0} size={140} fill={MC.yellow} anchor="middle">
            A VELOCIDADE
          </Big>
        </Pop>
        <Pop t={t} s={4.5} x={W / 2} y={760}>
          <Hand x={0} y={0} size={70} fill="#fff" anchor="middle">
            com que você esquece daí para frente
          </Hand>
        </Pop>
      </>
    ),
  },
  {
    at: 139.5,
    el: (t) => {
      const coins = Math.floor(interpolate(t, [4.5, 11], [0, 12], clamp));
      return (
        <>
          <Pop t={t} s={2.9} x={560} y={330}>
            <Hand x={0} y={0} size={150} anchor="middle">
              juros compostos
            </Hand>
          </Pop>
          {Array.from({length: coins}).map((_, i) => (
            <ellipse key={i} cx={560 + (i % 2) * 6} cy={900 - i * 34} rx={130} ry={30} fill={MC.yellow} stroke={MC.night2} strokeWidth={5} />
          ))}
          <Pop t={t} s={5.6} x={1380} y={480}>
            <Big x={0} y={0} size={110} fill={MC.yellow} anchor="middle">
              1 HOJE
            </Big>
          </Pop>
          <Pop t={t} s={6.6} x={1380} y={620}>
            <Big x={0} y={0} size={110} fill="#fff" anchor="middle">
              {'>'} 10 NA VÉSPERA
            </Big>
          </Pop>
          <Pop t={t} s={9.8} x={1380} y={780}>
            <Hand x={0} y={0} size={62} fill="#fff" anchor="middle">
              cada uma se apoia na anterior
            </Hand>
          </Pop>
        </>
      );
    },
  },
  {
    at: 151.7,
    el: (t) => {
      const shown = Math.floor(interpolate(t, [1.2, 4], [0, 400], clamp));
      return (
        <>
          <Pop t={t} s={0} x={420} y={260}>
            <Big x={0} y={0} size={140} fill={MC.yellow} anchor="middle">
              2008
            </Big>
          </Pop>
          {Array.from({length: shown}).map((_, i) => (
            <circle key={i} cx={760 + (i % 40) * 26} cy={180 + Math.floor(i / 40) * 26} r={9} fill={i % 7 === 3 ? MC.coral : '#c9d1ee'} />
          ))}
          <Pop t={t} s={3.1} x={420} y={440}>
            <Hand x={0} y={0} size={64} fill="#fff" anchor="middle">
              +1.000 pessoas
            </Hand>
          </Pop>
          <Pop t={t} s={6.6} x={W / 2 + 100} y={600}>
            <Big x={0} y={0} size={100} fill="#fff" anchor="middle">
              O INTERVALO CERTO EXISTIA
            </Big>
          </Pop>
          <Pop t={t} s={8.4} x={W / 2 + 100} y={720}>
            <Hand x={0} y={0} size={66} anchor="middle">
              e não era o que as pessoas faziam
            </Hand>
          </Pop>
        </>
      );
    },
  },
  {
    at: 162.0,
    el: (t) => (
      <>
        <Char t={t} mood="smug" x={300} y={160} s={0.86} />
        <Pop t={t} s={0.2} x={1200} y={500}>
          <Big x={0} y={0} size={180} fill={MC.yellow} anchor="middle">
            QUAL ERA?
          </Big>
        </Pop>
        <Pop t={t} s={1.3} x={1200} y={660}>
          <Hand x={0} y={0} size={66} fill="#fff" anchor="middle">
            depende de uma pergunta...
          </Hand>
        </Pop>
      </>
    ),
  },
  {
    at: 167.4,
    chapter: '3|Revisar é se testar, no intervalo certo',
    el: (t) => {
      const x0 = 260;
      const x1 = 1660;
      const y = 560;
      return (
        <>
          <Pop t={t} s={2.6} x={W / 2} y={260}>
            <Big x={0} y={0} size={96} fill="#fff" anchor="middle">
              QUANDO VOCÊ VAI PRECISAR DISSO?
            </Big>
          </Pop>
          <Line d={`M${x0},${y} L${x1},${y}`} p={interpolate(t, [3.5, 5], [0, 1], clamp)} color="#c9d1ee" w={8} />
          <Pop t={t} s={3.5} x={x0} y={y}>
            <circle r={18} fill={MC.yellow} />
            <Hand x={0} y={80} size={56} fill="#fff" anchor="middle">
              hoje
            </Hand>
          </Pop>
          <Pop t={t} s={4.4} x={x0 + 250} y={y}>
            <circle r={14} fill={MC.coral} />
            <Hand x={0} y={-40} size={48} fill={MC.coral} anchor="middle">
              revisão: 1-2 dias
            </Hand>
          </Pop>
          <Pop t={t} s={4.4} x={x0 + 560} y={y}>
            <circle r={18} fill="#fff" />
            <Hand x={0} y={80} size={56} fill="#fff" anchor="middle">
              prova em 1 semana
            </Hand>
          </Pop>
          <Pop t={t} s={9.8} x={x0 + 1000} y={y}>
            <circle r={14} fill={MC.coral} />
            <Hand x={0} y={-40} size={48} fill={MC.coral} anchor="middle">
              revisão: semanas
            </Hand>
          </Pop>
          <Pop t={t} s={9.6} x={x1} y={y}>
            <circle r={18} fill="#fff" />
            <Hand x={0} y={80} size={56} fill="#fff" anchor="middle">
              1 ano
            </Hand>
          </Pop>
          <Pop t={t} s={13.1} x={W / 2} y={880}>
            <Big x={0} y={0} size={80} fill={MC.yellow} anchor="middle">
              MAIS LONGE = MAIS ESPAÇADO
            </Big>
          </Pop>
        </>
      );
    },
  },
  {
    at: 184.7,
    el: (t) => (
      <>
        <Pop t={t} s={1.3} x={W / 2} y={220}>
          <Big x={0} y={0} size={120} fill="#fff" anchor="middle">
            REVISAR <tspan fill={MC.coral}>≠</tspan> RELER
          </Big>
        </Pop>
        <Pop t={t} s={3.6} x={W / 2} y={340}>
          <Hand x={0} y={0} size={62} anchor="middle">
            2008 · palavras em suaíli
          </Hand>
        </Pop>
        <Pop t={t} s={9.5} x={560} y={680}>
          <Paper x={-260} y={-200} w={520} h={340} r={-3}>
            <Hand x={290} y={150} size={72} fill={MC.ink} anchor="middle">
              relendo
            </Hand>
            <Hand x={290} y={250} size={56} fill={MC.soft} anchor="middle">
              kitabu = livro
            </Hand>
          </Paper>
        </Pop>
        <Pop t={t} s={11.3} x={1360} y={680}>
          <Paper x={-260} y={-200} w={520} h={340} r={3}>
            <Hand x={290} y={150} size={72} fill={MC.ink} anchor="middle">
              tentando lembrar
            </Hand>
            <Hand x={290} y={250} size={56} fill={MC.coral} anchor="middle">
              kitabu = ?
            </Hand>
          </Paper>
        </Pop>
      </>
    ),
  },
  {
    at: 199.0,
    el: (t) => {
      const a = ease(t, 3.0, 0.9) * 0.8;
      const b = ease(t, 6.2, 0.9) * 0.35;
      const base = 860;
      const hh = 600;
      return (
        <>
          <line x1={360} y1={base} x2={1560} y2={base} stroke="#c9d1ee" strokeWidth={5} />
          <rect x={520} y={base - hh * a} width={300} height={hh * a} rx={10} fill={MC.yellow} />
          <rect x={1100} y={base - hh * b} width={300} height={hh * b} rx={10} fill="#8a93b8" />
          <Pop t={t} s={3.2} x={670} y={base - hh * 0.8 - 30}>
            <Big x={0} y={0} size={110} fill={MC.yellow} anchor="middle">
              80%
            </Big>
          </Pop>
          <Pop t={t} s={6.4} x={1250} y={base - hh * 0.35 - 30}>
            <Big x={0} y={0} size={110} fill="#fff" anchor="middle">
              35%
            </Big>
          </Pop>
          <Hand x={670} y={base + 80} size={60} fill="#fff" anchor="middle">
            se testou
          </Hand>
          <Hand x={1250} y={base + 80} size={60} fill="#fff" anchor="middle">
            só releu
          </Hand>
          <Pop t={t} s={8.0} x={W / 2} y={180}>
            <Big x={0} y={0} size={80} fill="#fff" anchor="middle">
              MESMO TEMPO · <tspan fill={MC.yellow}>O DOBRO</tspan>
            </Big>
          </Pop>
        </>
      );
    },
  },
  {
    at: 210.1,
    el: (t) => (
      <>
        <Char t={t} mood="smug" x={1380} y={170} s={0.82} />
        <Pop t={t} s={0} x={700} y={420}>
          <Big x={0} y={0} size={110} fill="#fff" anchor="middle">
            O ESFORÇO DE LEMBRAR
          </Big>
        </Pop>
        <Pop t={t} s={3.0} x={700} y={570}>
          <Big x={0} y={0} size={120} fill={MC.yellow} anchor="middle">
            É O QUE FORTALECE
          </Big>
        </Pop>
        <Pop t={t} s={4.4} x={700} y={760}>
          <Hand x={0} y={0} size={68} fill={MC.coral} anchor="middle">
            se está fácil, não está funcionando
          </Hand>
        </Pop>
      </>
    ),
  },
  {
    at: 218.6,
    chapter: '★|Diário do experimento',
    el: (t) => (
      <>
        <Pop t={t} s={2.8} x={760} y={560}>
          <Paper x={-460} y={-380} w={920} h={760} r={-2}>
            <Hand x={110} y={90} size={52} fill={MC.soft}>
              diário · 10/12
            </Hand>
            <Hand x={110} y={210} size={64} fill={MC.ink}>
              {t > 4.0 ? 'ontem: li o roteiro inteiro' : ''}
            </Hand>
            <Hand x={110} y={310} size={64} fill={MC.ink}>
              {t > 7.4 ? 'anotei cada ajuste' : ''}
            </Hand>
            <Hand x={110} y={410} size={64} fill={MC.ink}>
              {t > 11.2 ? 'hoje lembro de...' : ''}
            </Hand>
            <g opacity={ease(t, 14.0, 0.4)}>
              <Hand x={110} y={560} size={130} fill={MC.coral}>
                30-40%
              </Hand>
            </g>
          </Paper>
        </Pop>
        <Char t={t - 0.5} mood={t > 11 ? 'shock' : 'happy'} x={1400} y={170} s={0.82} />
      </>
    ),
  },
  {
    at: 236.5,
    el: (t) => {
      const strike = ease(t, 1.8, 0.5);
      return (
        <>
          <Pop t={t} s={0} x={620} y={520}>
            <Big x={0} y={0} size={240} fill="#fff" anchor="middle">
              100%
            </Big>
            <line x1={-260} y1={-70} x2={-260 + 520 * strike} y2={-70 - 0 * strike} stroke={MC.coral} strokeWidth={26} strokeLinecap="round" />
          </Pop>
          <Pop t={t} s={2.4} x={1300} y={560}>
            <Big x={0} y={0} size={300} fill={MC.yellow} anchor="middle">
              40%
            </Big>
          </Pop>
          <Pop t={t} s={6.4} x={W / 2} y={830}>
            <Big x={0} y={0} size={86} fill="#fff" anchor="middle">
              EM UM DIA.
            </Big>
          </Pop>
          <Pop t={t} s={7.2} x={W / 2} y={950}>
            <Hand x={0} y={0} size={64} anchor="middle">
              a curva pegou até quem está fazendo o vídeo sobre ela
            </Hand>
          </Pop>
        </>
      );
    },
  },
  {
    at: 251.5,
    chapter: '✓|Teste de 7 dias',
    el: (t) => {
      const items = [
        {s: 6.7, d: 'DIA 0', l: 'estude e escreva 3 perguntas'},
        {s: 12.3, d: 'DIA 1', l: 'responda sem olhar, depois confira'},
        {s: 17.3, d: 'DIA 3', l: 'responda de novo (com o que errou)'},
        {s: 20.5, d: 'DIA 7', l: 'última vez + explique em voz alta'},
      ];
      return (
        <>
          <Pop t={t} s={2.8} x={W / 2} y={170}>
            <Hand x={0} y={0} size={70} fill="#fff" anchor="middle">
              escolha algo que você quer lembrar
            </Hand>
          </Pop>
          {items.map((it, i) => (
            <Pop key={it.d} t={t} s={it.s} x={360} y={340 + i * 170}>
              <Check x={0} y={-30} p={ease(t, it.s + 0.4, 0.4)} />
              <Big x={70} y={0} size={86} fill={MC.yellow}>
                {it.d}
              </Big>
              <Hand x={350} y={-6} size={66} fill="#fff">
                {it.l}
              </Hand>
            </Pop>
          ))}
          <Char t={t - 6} mood="happy" x={1560} y={330} s={0.62} />
        </>
      );
    },
  },
  {
    at: 278.2,
    el: (t) => (
      <>
        <Pop t={t} s={0} x={560} y={420}>
          <Big x={0} y={0} size={180} fill={MC.yellow} anchor="middle">
            5 MIN
          </Big>
          <Hand x={0} y={90} size={64} fill="#fff" anchor="middle">
            por dia, 4 dias na semana
          </Hand>
        </Pop>
        {[0, 1, 2].map((i) => (
          <Pop key={i} t={t} s={3.4 + i * 0.4} x={1320 + i * 40} y={420 - i * 40}>
            <rect x={-200} y={-120} width={400} height={240} rx={18} fill={MC.paper} stroke={MC.ink} strokeWidth={5} />
            <Hand x={0} y={20} size={64} fill={MC.ink} anchor="middle">
              {['pergunta?', 'resposta', 'de novo em 3 dias'][i]}
            </Hand>
          </Pop>
        ))}
        <Pop t={t} s={4.2} x={1360} y={760}>
          <Hand x={0} y={0} size={58} fill="#fff" anchor="middle">
            app de repetição espaçada
          </Hand>
        </Pop>
        <Pop t={t} s={16.6} x={W / 2} y={960}>
          <Big x={0} y={0} size={76} fill="#fff" anchor="middle">
            ME CONTA NOS <tspan fill={MC.yellow}>COMENTÁRIOS</tspan>
          </Big>
        </Pop>
      </>
    ),
  },
  {
    at: 298.1,
    el: (t) => (
      <>
        <Axes x={CX} y={CY} w={CW} h={CH} p={ease(t, 0, 0.4)} />
        <Line d={forgetPath(CX, CY, CW, CH)} p={interpolate(t, [0.5, 4], [0, 1], clamp)} color={MC.coral} w={12} />
        <Pop t={t} s={8.0} x={CX + CW - 20} y={forgetY(0.95, CY, CH) + 90}>
          <Hand x={0} y={0} size={66} fill={MC.coral} anchor="end">
            o que você não revisa, você perde
          </Hand>
        </Pop>
        <Line
          d={`M${CX},${CY + 40} Q${CX + CW * 0.5},${CY + 110} ${CX + CW},${CY + 20}`}
          p={interpolate(t, [10.4, 12.5], [0, 1], clamp)}
          color={MC.yellow}
          w={14}
        />
        <Pop t={t} s={11.0} x={CX + CW / 2} y={CY - 30}>
          <Hand x={0} y={0} size={70} anchor="middle">
            o que você revisa no tempo certo, rende juros
          </Hand>
        </Pop>
      </>
    ),
  },
  {
    at: 311.6,
    el: (t) => (
      <>
        <Pop t={t} s={0.2} x={W / 2} y={150}>
          <Big x={0} y={0} size={90} fill="#fff" anchor="middle">
            PRÓXIMO VÍDEO
          </Big>
        </Pop>
        <g opacity={ease(t, 1.5, 0.5)} transform={`translate(${W / 2 - 560},${230 + (1 - ease(t, 1.5, 0.5)) * 40})`}>
          <rect x={-10} y={-10} width={1140} height={650} rx={22} fill={MC.yellow} />
          <foreignObject x={0} y={0} width={1120} height={630}>
            <Img src={staticFile('mente/capa_ep2.png')} style={{width: 1120, height: 630, borderRadius: 14}} />
          </foreignObject>
        </g>
        <Pop t={t} s={9.5} x={W / 2} y={1000}>
          <Big x={0} y={0} size={70} fill={MC.yellow} anchor="middle">
            INSCREVA-SE · VÍDEO NOVO QUARTA E DOMINGO
          </Big>
        </Pop>
      </>
    ),
  },
];

const FADE = 0.3;

export const MenteEp1: React.FC<{withAudio?: boolean; voz?: 'clone' | 'real'}> = ({withAudio = true, voz = 'clone'}) => {
  const real = voz === 'real';
  const BEATS = real ? BASE_BEATS.map((b, i) => ({...b, at: REAL_STARTS[i]})) : BASE_BEATS;
  const EP1_SECONDS = real ? EP1R_SECONDS : EP1_SECONDS_CLONE;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = frame / fps;
  let idx = 0;
  for (let i = 0; i < BEATS.length; i++) if (sec >= BEATS[i].at) idx = i;
  const beat = BEATS[idx];
  const end = idx + 1 < BEATS.length ? BEATS[idx + 1].at : EP1_SECONDS;
  const t = sec - beat.at;
  const d = end - beat.at;
  const out = interpolate(sec, [end - FADE, end], [1, 0], clamp);
  // capítulo: vale do beat com chapter até o próximo beat com chapter
  let chap: {at: number; n: string; title: string} | null = null;
  for (let i = 0; i <= idx; i++) {
    const c = BEATS[i].chapter;
    if (c) {
      const [n, title] = c.split('|');
      chap = {at: BEATS[i].at, n, title};
    }
  }
  const drift = Math.sin(sec / 9) * 10;
  return (
    <AbsoluteFill style={{backgroundColor: MC.night2}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <Night w={W} h={H} step={60} cx={0.5} cy={0.45} />
        <g transform={`translate(${drift},0)`} opacity={out}>
          {beat.el(t, d)}
        </g>
        {chap && sec - chap.at < 3.3 && <Chapter t={sec - chap.at} n={chap.n} title={chap.title} />}
        {chap && sec - chap.at >= 3.3 && (
          <g opacity={0.85}>
            <Hand x={60} y={70} size={44} fill="#c9d1ee">
              {chap.n !== '★' && chap.n !== '✓' ? `${chap.n}. ${chap.title}` : chap.title}
            </Hand>
          </g>
        )}
        {/* barra de progresso fina */}
        <rect x={0} y={H - 8} width={W * (sec / EP1_SECONDS)} height={8} fill={MC.yellow} opacity={0.8} />
      </svg>
      {withAudio && <Audio src={staticFile(real ? 'mente/ep1_mix_real.wav' : 'mente/ep1_mix.wav')} />}
    </AbsoluteFill>
  );
};
