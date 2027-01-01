import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {MC} from '../colors';
import {Night, Big} from '../BrandV2';
import {W, H, clamp, ease, Pop, Hand, Line, Paper, Check, Chapter, Char, Beat} from '../kit';
import WARP from './warp_v2.json';

/**
 * Mente Composta, ep. 2: "Reler é o pior jeito de estudar".
 * Tempos dos beats em segundos da narração (alinhamento de palavras do
 * ElevenLabs até ~233 s; depois, pausas detectadas no áudio).
 */
export const FPS = 30;
export const EP2_SECONDS = 314;
// Narração nova (01/01): mapa tempo novo -> tempo antigo, por âncoras de frase. As cenas seguem no tempo antigo.
export const EP2V2_SECONDS = WARP.total;
export const EP2_FRAMES = Math.round(EP2V2_SECONDS * FPS);
const toOld = (t: number) => interpolate(t, WARP.new, WARP.old, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const TEAL = '#4fd1c5';

/** Amiga em traço simples (sem rosto detalhado). */
const Friend: React.FC<{x: number; y: number; s?: number; color: string; hair: string; long?: boolean}> = ({x, y, s = 1, color, hair, long}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={MC.ink} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-95,330 Q-90,190 0,180 Q90,190 95,330 Z" fill={color} />
    {long && <path d="M-78,60 Q-96,170 -60,210 L60,210 Q96,170 78,60 Z" fill={hair} />}
    <circle cx={0} cy={90} r={78} fill="#e9b98f" />
    <path d={long ? 'M-82,96 Q-84,8 0,6 Q84,8 82,96 Q60,40 0,40 Q-60,40 -82,96 Z' : 'M-80,80 Q-76,4 0,4 Q76,4 80,80 Q70,46 20,44 Q-30,46 -80,80 Z'} fill={hair} />
    {!long && <circle cx={0} cy={-6} r={34} fill={hair} />}
    <circle cx={-26} cy={96} r={7} fill={MC.ink} stroke="none" />
    <circle cx={26} cy={96} r={7} fill={MC.ink} stroke="none" />
    <path d="M-20,130 Q0,142 20,130" fill="none" strokeWidth={5} />
  </g>
);

const Book: React.FC<{x: number; y: number; s?: number; open?: boolean}> = ({x, y, s = 1, open = true}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={MC.ink} strokeWidth={5} strokeLinejoin="round">
    {open ? (
      <>
        <path d="M0,0 Q-80,-20 -160,0 L-160,110 Q-80,90 0,110 Z" fill={MC.paper} />
        <path d="M0,0 Q80,-20 160,0 L160,110 Q80,90 0,110 Z" fill={MC.paper} />
        {[0, 1, 2].map((i) => (
          <g key={i} strokeWidth={4} stroke={MC.grid}>
            <line x1={-140} y1={24 + i * 26} x2={-20} y2={24 + i * 26} />
            <line x1={20} y1={24 + i * 26} x2={140} y2={24 + i * 26} />
          </g>
        ))}
      </>
    ) : (
      <rect x={-120} y={0} width={240} height={60} rx={8} fill={MC.coral} />
    )}
  </g>
);

/** Medidor vertical. */
const Meter: React.FC<{x: number; y: number; h?: number; v: number; color: string; label: string}> = ({x, y, h = 420, v, color, label}) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-50} y={-h} width={100} height={h} rx={18} fill="none" stroke="#c9d1ee" strokeWidth={6} />
    <rect x={-40} y={-10 - (h - 20) * v} width={80} height={(h - 20) * v} rx={12} fill={color} />
    <Hand x={0} y={70} size={54} fill="#fff" anchor="middle">
      {label}
    </Hand>
  </g>
);

/** Bolha de conversa. */
const Bubble: React.FC<{x: number; y: number; w: number; h: number; mine?: boolean; children?: React.ReactNode}> = ({x, y, w, h, mine, children}) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={0} y={0} width={w} height={h} rx={26} fill={mine ? '#2f6b4f' : '#26305a'} />
    {children}
  </g>
);

/** Ranking das 10 técnicas (barras). */
const RANK = ['se testar', 'espalhar no tempo', 'misturar assuntos', 'perguntar "por quê?"', 'explicar a si mesmo', 'palavra-chave', 'imagens mentais', 'resumir', 'sublinhar', 'reler'];
const Ranking: React.FC<{t: number; x: number; y: number; hi?: 'bottom' | 'top'; s0?: number}> = ({t, x, y, hi, s0 = 0}) => (
  <g transform={`translate(${x},${y})`}>
    {RANK.map((r, i) => {
      const p = ease(t, s0 + i * 0.12, 0.4);
      const bottom = i >= 8;
      const top = i <= 1;
      const color = hi === 'bottom' && bottom ? MC.coral : hi === 'top' && top ? MC.yellow : '#3a4472';
      const w = (900 - i * 70) * p;
      return (
        <g key={r} transform={`translate(0,${i * 74})`}>
          <rect x={0} y={0} width={w} height={56} rx={10} fill={color} />
          <text x={20} y={40} fontFamily="Caveat, cursive" fontWeight={700} fontSize={44} fill={color === MC.yellow ? MC.ink : '#fff'} opacity={p}>
            {i + 1}. {r}
          </text>
        </g>
      );
    })}
  </g>
);

const BASE_BEATS: Beat[] = [
  {
    // Marca-texto pinta a página
    at: 0,
    el: (t) => {
      const rows = 9;
      return (
        <>
          <Pop t={t} s={0} x={520} y={540}>
            <Paper x={-330} y={-400} w={660} h={800} r={-3}>
              {Array.from({length: rows}).map((_, i) => {
                const p = interpolate(t, [0.3 + i * 0.5, 0.75 + i * 0.5], [0, 1], clamp);
                return <rect key={i} x={95} y={52 + i * 76} width={480 * p} height={34} fill={MC.yellow} opacity={0.85} />;
              })}
            </Paper>
          </Pop>
          <Pop t={t} s={3.4} x={1400} y={400}>
            <Big x={0} y={0} size={110} fill="#fff" anchor="middle">
              RELER + SUBLINHAR
            </Big>
          </Pop>
          <Pop t={t} s={5.9} x={1400} y={560}>
            <Big x={0} y={0} size={130} fill={MC.coral} anchor="middle">
              AS MENOS ÚTEIS
            </Big>
          </Pop>
          <Pop t={t} s={6.4} x={1400} y={680}>
            <Hand x={0} y={0} size={64} anchor="middle">
              segundo a ciência
            </Hand>
          </Pop>
        </>
      );
    },
  },
  {
    // Revisão de centenas de estudos: ranking
    at: 8.6,
    el: (t) => (
      <>
        <Pop t={t} s={0.4} x={W / 2} y={130}>
          <Big x={0} y={0} size={84} fill="#fff" anchor="middle">
            CENTENAS DE ESTUDOS · <tspan fill={MC.yellow}>10 JEITOS DE ESTUDAR</tspan>
          </Big>
        </Pop>
        <Ranking t={t} x={510} y={200} s0={4.2} hi={t > 6.2 ? 'bottom' : undefined} />
        <Pop t={t} s={6.4} x={1560} y={900}>
          <Hand x={0} y={0} size={70} fill={MC.coral} anchor="middle">
            ← lá embaixo
          </Hand>
        </Pop>
      </>
    ),
  },
  {
    at: 19.2,
    el: (t) => (
      <>
        <Char t={t} mood="happy" x={170} y={170} s={0.88} />
        <Pop t={t} s={1.6} x={600} y={330}>
          <Big x={0} y={0} size={140} fill="#fff">
            MENTE <tspan fill={MC.yellow}>COMPOSTA</tspan>
          </Big>
        </Pop>
        {[
          {s: 5.7, l: 'por que o cérebro te engana quando você relê'},
          {s: 7.7, l: 'as 2 técnicas que ficaram no topo'},
          {s: 10.0, l: 'para começar a usar hoje'},
        ].map((b, i) => (
          <Pop key={i} t={t} s={b.s} x={620} y={500 + i * 130}>
            <Check x={0} y={-22} p={ease(t, b.s + 0.2, 0.4)} />
            <Hand x={60} y={0} size={64} fill="#fff">
              {b.l}
            </Hand>
          </Pop>
        ))}
      </>
    ),
  },
  {
    // Duas amigas, mesma prova
    at: 33.2,
    el: (t) => {
      const hl = interpolate(t, [6.2, 9.4], [0, 1], clamp);
      return (
        <>
          <Pop t={t} s={0} x={560} y={300}>
            <Friend x={0} y={0} color={MC.coral} hair="#3b2a20" long />
          </Pop>
          <Pop t={t} s={0.6} x={1360} y={300}>
            <Friend x={0} y={0} color={TEAL} hair="#1d1a18" />
          </Pop>
          <rect x={160} y={640} width={1600} height={30} rx={10} fill="#8a6a4a" opacity={ease(t, 0.2, 0.4)} />
          <Pop t={t} s={2.5} x={560} y={560}>
            <Book x={0} y={0} />
            <rect x={-140} y={20} width={120 * hl} height={22} fill={MC.yellow} opacity={0.8} />
            <rect x={20} y={46} width={120 * hl} height={22} fill={MC.yellow} opacity={0.8} />
          </Pop>
          <Pop t={t} s={3.4} x={1360} y={560}>
            <Book x={0} y={0} />
          </Pop>
          <Pop t={t} s={3.6} x={W / 2} y={190}>
            <Big x={0} y={0} size={80} fill="#fff" anchor="middle">
              MESMO LIVRO · MESMAS 3 HORAS
            </Big>
          </Pop>
          <Pop t={t} s={6.4} x={560} y={800}>
            <Big x={0} y={0} size={110} fill={MC.yellow} anchor="middle">
              3×
            </Big>
          </Pop>
          <Pop t={t} s={12.0} x={560} y={950}>
            <Hand x={0} y={0} size={64} fill="#fff" anchor="middle">
              "isso aqui eu sei"
            </Hand>
          </Pop>
        </>
      );
    },
  },
  {
    // A segunda: folha em branco
    at: 48.2,
    el: (t) => {
      const lines = interpolate(t, [4.5, 10], [0, 1], clamp);
      return (
        <>
          <Pop t={t} s={0} x={400} y={260}>
            <Friend x={0} y={0} color={TEAL} hair="#1d1a18" />
          </Pop>
          <Pop t={t} s={1.6} x={420} y={760}>
            <Book x={0} y={0} open={false} />
          </Pop>
          <Pop t={t} s={3.4} x={1220} y={540}>
            <Paper x={-330} y={-360} w={660} h={720} r={2}>
              {[0, 1, 2, 3, 4].map((i) => (
                <Line key={i} d={`M100,${80 + i * 110} q60,-30 120,0 t120,0 t120,0`} p={interpolate(lines, [i * 0.2, i * 0.2 + 0.2], [0, 1], clamp)} color={MC.ink} w={6} />
              ))}
              <Line d="M140,360 L520,470" p={ease(t, 8.9, 0.3)} color={MC.coral} w={10} />
            </Paper>
          </Pop>
          <Pop t={t} s={6.7} x={1220} y={140}>
            <Big x={0} y={0} size={90} fill={MC.coral} anchor="middle">
              FRUSTRANTE
            </Big>
          </Pop>
          <Pop t={t} s={7.8} x={1220} y={1000}>
            <Hand x={0} y={0} size={60} fill="#fff" anchor="middle">
              trava · erra · volta · tenta de novo
            </Hand>
          </Pop>
        </>
      );
    },
  },
  {
    // Confiança na saída
    at: 59.7,
    el: (t) => (
      <>
        <Pop t={t} s={0} x={W / 2} y={150}>
          <Big x={0} y={0} size={90} fill="#fff" anchor="middle">
            CONFIANÇA NA SAÍDA
          </Big>
        </Pop>
        <Friend x={520} y={330} s={0.8} color={MC.coral} hair="#3b2a20" long />
        <Friend x={1400} y={330} s={0.8} color={TEAL} hair="#1d1a18" />
        <Meter x={800} y={900} v={0.95 * ease(t, 1.2, 0.8)} color={MC.yellow} label="confiante" />
        <Meter x={1680} y={900} v={0.45 * ease(t, 2.8, 0.8)} color="#8c95b8" label="insegura" />
      </>
    ),
  },
  {
    // Na prova: o contrário
    at: 65.6,
    el: (t) => {
      const flip = ease(t, 1.6, 0.8);
      return (
        <>
          <Pop t={t} s={0} x={W / 2} y={150}>
            <Big x={0} y={0} size={110} fill={MC.yellow} anchor="middle">
              NA PROVA
            </Big>
          </Pop>
          <Friend x={520} y={330} s={0.8} color={MC.coral} hair="#3b2a20" long />
          <Friend x={1400} y={330} s={0.8} color={TEAL} hair="#1d1a18" />
          <Meter x={800} y={900} v={0.95 - 0.6 * flip} color={MC.coral} label="nota" />
          <Meter x={1680} y={900} v={0.45 + 0.5 * flip} color={MC.yellow} label="nota" />
          <Pop t={t} s={3.0} x={W / 2} y={1030}>
            <Hand x={0} y={0} size={62} anchor="middle">
              entender isso muda o jeito como você estuda
            </Hand>
          </Pop>
        </>
      );
    },
  },
  {
    at: 75.4,
    chapter: '1|Familiar não é o mesmo que saber',
    el: (t) => (
      <>
        <Pop t={t} s={2.6} x={560} y={500}>
          <circle r={230} fill="#2a3360" />
          <Friend x={0} y={-180} s={1.1} color="#8c95b8" hair="#5a4636" />
          <Big x={150} y={-150} size={200} fill={MC.yellow} anchor="middle">
            ?
          </Big>
        </Pop>
        <Pop t={t} s={4.0} x={560} y={900}>
          <Hand x={0} y={0} size={60} fill="#fff" anchor="middle">
            conhece o rosto, esquece o nome
          </Hand>
        </Pop>
        <Pop t={t} s={7.0} x={1380} y={420}>
          <Big x={0} y={0} size={110} fill="#fff" anchor="middle">
            RECONHECER = <tspan fill={TEAL}>FÁCIL</tspan>
          </Big>
        </Pop>
        <Pop t={t} s={8.5} x={1380} y={600}>
          <Big x={0} y={0} size={110} fill="#fff" anchor="middle">
            LEMBRAR = <tspan fill={MC.coral}>DIFÍCIL</tspan>
          </Big>
        </Pop>
      </>
    ),
  },
  {
    // Ilusão de fluência
    at: 85.8,
    el: (t) => {
      const reads = Math.min(4, Math.floor(interpolate(t, [10.3, 15], [0, 4], clamp)));
      return (
        <>
          <Pop t={t} s={0} x={480} y={300}>
            <Paper x={-260} y={-180} w={520} h={360} r={-4} />
          </Pop>
          <Pop t={t} s={2.6} x={560} y={620}>
            <rect x={-260} y={-70} width={520} height={120} rx={60} fill="#fff" />
            <Hand x={0} y={20} size={70} fill={MC.ink} anchor="middle">
              "já vi isso"
            </Hand>
          </Pop>
          <Pop t={t} s={6.8} x={1340} y={300}>
            <Big x={0} y={0} size={150} fill={MC.yellow} anchor="middle">
              ILUSÃO
            </Big>
            <Big x={0} y={130} size={100} fill="#fff" anchor="middle">
              DE FLUÊNCIA
            </Big>
          </Pop>
          <g opacity={ease(t, 10.3, 0.4)}>
            {Array.from({length: reads}).map((_, i) => (
              <rect key={i} x={1000 + i * 90} y={760 - i * 50} width={70} height={80 + i * 50} rx={10} fill={TEAL} />
            ))}
            <Hand x={1140} y={880} size={54} fill="#fff" anchor="middle">
              quanto mais relê, mais "fácil" parece
            </Hand>
          </g>
          <Pop t={t} s={16.3} x={560} y={950}>
            <Big x={0} y={0} size={80} fill={MC.coral} anchor="middle">
              A PROVA PEDE: LEMBRAR
            </Big>
          </Pop>
        </>
      );
    },
  },
  {
    // Marca-texto piora
    at: 106.0,
    el: (t) => {
      const p = interpolate(t, [0.4, 2.0], [0, 1], clamp);
      return (
        <>
          <Pop t={t} s={0} x={W / 2} y={420}>
            <Paper x={-600} y={-160} w={1200} h={320} r={-1}>
              <text x={110} y={170} fontFamily="Caveat, cursive" fontWeight={700} fontSize={84} fill={MC.ink}>
                uma frase importante do capítulo
              </text>
              <rect x={100} y={110} width={1000 * p} height={80} fill={MC.yellow} opacity={0.6} />
            </Paper>
          </Pop>
          <Pop t={t} s={2.4} x={W / 2} y={720}>
            <Hand x={0} y={0} size={70} fill="#fff" anchor="middle">
              sensação de estar fazendo algo...
            </Hand>
          </Pop>
          <Pop t={t} s={5.0} x={W / 2} y={880}>
            <Big x={0} y={0} size={110} fill={MC.coral} anchor="middle">
              PINTAR ≠ PENSAR
            </Big>
          </Pop>
        </>
      );
    },
  },
  {
    at: 115.2,
    el: (t) => (
      <>
        <Pop t={t} s={0} x={W / 2} y={470}>
          <Paper x={-300} y={-330} w={600} h={660} r={3} />
        </Pop>
        <Pop t={t} s={1.2} x={W / 2} y={960}>
          <Big x={0} y={0} size={90} fill={MC.yellow} anchor="middle">
            O QUE ELA FEZ DE DIFERENTE?
          </Big>
        </Pop>
      </>
    ),
  },
  {
    at: 120.6,
    chapter: '2|O esforço é o que grava',
    el: (t) => {
      const trail = interpolate(t, [3.2, 11], [0.15, 1], clamp);
      return (
        <>
          <rect x={0} y={560} width={W} height={520} fill="#24553a" opacity={ease(t, 3, 0.5)} />
          {Array.from({length: 40}).map((_, i) => (
            <line key={i} x1={(i * 53) % W} y1={600 + ((i * 97) % 420)} x2={(i * 53) % W + 8} y2={580 + ((i * 97) % 420)} stroke="#3f8a5c" strokeWidth={6} opacity={ease(t, 3, 0.5)} />
          ))}
          <path d="M-40,1040 C400,900 700,760 1000,720 S1700,640 1980,600" stroke="#c8a56a" strokeWidth={30 + 70 * trail} strokeOpacity={0.25 + 0.65 * trail} fill="none" strokeLinecap="round" />
          <Pop t={t} s={3.4} x={W / 2} y={260}>
            <Big x={0} y={0} size={96} fill="#fff" anchor="middle">
              CADA TENTATIVA DE LEMBRAR
            </Big>
            <Big x={0} y={120} size={96} fill={MC.yellow} anchor="middle">
              MARCA A TRILHA
            </Big>
          </Pop>
          <Pop t={t} s={12.6} x={W / 2} y={470}>
            <Hand x={0} y={0} size={66} fill="#fff" anchor="middle">
              reler = andar de carro na estrada dos outros
            </Hand>
          </Pop>
          <Pop t={t} s={16.5} x={W / 2} y={545}>
            <Hand x={0} y={0} size={66} anchor="middle">
              lembrar = abrir a trilha você mesmo
            </Hand>
          </Pop>
        </>
      );
    },
  },
  {
    at: 140.2,
    el: (t) => {
      const v = ease(t, 2.8, 3.5);
      return (
        <>
          <Char t={t} mood="sad" x={120} y={200} s={0.7} />
          <Meter x={1000} y={860} v={0.2 + 0.7 * v} color={MC.coral} label="difícil" />
          <Meter x={1300} y={860} v={0.15 + 0.75 * v} color={MC.yellow} label="aprendizado" />
          <Pop t={t} s={6.2} x={1300} y={170}>
            <Big x={0} y={0} size={80} fill="#fff" anchor="middle">
              PARECE QUE NÃO FUNCIONA
            </Big>
          </Pop>
          <Pop t={t} s={6.4} x={1300} y={270}>
            <Big x={0} y={0} size={80} fill={MC.yellow} anchor="middle">
              É O SINAL DE QUE FUNCIONA
            </Big>
          </Pop>
        </>
      );
    },
  },
  {
    at: 148.6,
    el: (t) => (
      <>
        <Ranking t={t} x={510} y={160} s0={0} hi={t > 3.4 ? 'top' : undefined} />
        <Pop t={t} s={5.3} x={1600} y={250}>
          <Big x={0} y={0} size={70} fill={MC.yellow} anchor="middle">
            ← SE TESTAR
          </Big>
        </Pop>
        <Pop t={t} s={9.0} x={1600} y={330}>
          <Hand x={0} y={0} size={56} fill="#fff" anchor="middle">
            ← o do ep. 1
          </Hand>
        </Pop>
        <Pop t={t} s={14.8} x={W / 2} y={1000}>
          <Big x={0} y={0} size={80} fill="#fff" anchor="middle">
            COMO SE TESTAR <tspan fill={MC.yellow}>SOZINHO?</tspan>
          </Big>
        </Pop>
      </>
    ),
  },
  {
    at: 167.2,
    chapter: '3|Três jeitos de se testar sozinho',
    el: (t) => {
      const cards = [
        {s: 0.6, n: '1', l: 'folha em branco', sub: '5 minutos'},
        {s: 10.8, n: '2', l: 'títulos viram perguntas', sub: 'responda antes de reler'},
        {s: 22.0, n: '3', l: 'explique em voz alta', sub: 'onde travar, é o buraco'},
      ];
      return (
        <>
          {cards.map((c, i) => (
            <Pop key={c.n} t={t} s={c.s + 3.2} x={360 + i * 600} y={430}>
              <rect x={-250} y={-230} width={500} height={460} rx={24} fill={MC.paper} />
              <Big x={0} y={-80} size={130} fill={MC.coral} anchor="middle">
                {c.n}
              </Big>
              <text x={0} y={40} textAnchor="middle" fontFamily="Caveat, cursive" fontWeight={700} fontSize={58} fill={MC.ink}>
                {c.l}
              </text>
              <text x={0} y={130} textAnchor="middle" fontFamily="Caveat, cursive" fontWeight={700} fontSize={44} fill={MC.soft}>
                {c.sub}
              </text>
            </Pop>
          ))}
          <Pop t={t} s={15.2} x={W / 2} y={830}>
            <Hand x={0} y={0} size={62} fill="#fff" anchor="middle">
              "Causas da Revolução Francesa" → "Quais foram as causas?"
            </Hand>
          </Pop>
        </>
      );
    },
  },
  {
    at: 196.9,
    el: (t) => (
      <>
        <Pop t={t} s={0.4} x={W / 2} y={380}>
          <Big x={0} y={0} size={170} fill={MC.yellow} anchor="middle">
            1º LEMBRAR
          </Big>
        </Pop>
        <Pop t={t} s={3.2} x={W / 2} y={580}>
          <Big x={0} y={0} size={170} fill="#fff" anchor="middle">
            2º CONFERIR
          </Big>
        </Pop>
        <Pop t={t} s={4.5} x={W / 2} y={800}>
          <Big x={0} y={0} size={90} fill={MC.coral} anchor="middle">
            NUNCA O CONTRÁRIO
          </Big>
        </Pop>
      </>
    ),
  },
  {
    at: 204.8,
    chapter: '★|Diário do experimento',
    el: (t) => {
      const more = [5.9, 6.3, 6.7].filter((s) => t > s + 3.2).length;
      return (
        <>
          <Pop t={t} s={3.2} x={420} y={130}>
            <Bubble x={-260} y={0} w={560} h={820}>
              {Array.from({length: 14}).map((_, i) => (
                <rect key={i} x={36} y={40 + i * 50} width={480 - (i % 3) * 60} height={20} rx={8} fill="#8c95b8" />
              ))}
              {Array.from({length: more}).map((_, i) => (
                <text key={i} x={36} y={[250, 500, 760][i]} fontFamily="Oswald, sans-serif" fontSize={40} fill={MC.yellow}>
                  mostrar mais ▾
                </text>
              ))}
            </Bubble>
          </Pop>
          {[13.0, 13.6, 14.2, 14.8].map((s, i) => (
            <Pop key={i} t={t} s={s} x={1180} y={200 + i * 180}>
              <Bubble x={-100} y={-70} w={720} h={140} mine>
                <rect x={30} y={36} width={600} height={20} rx={8} fill="#cfe9da" />
                <rect x={30} y={80} width={420} height={20} rx={8} fill="#cfe9da" />
              </Bubble>
            </Pop>
          ))}
          <Pop t={t} s={13.2} x={1220} y={1000}>
            <Hand x={0} y={0} size={62} anchor="middle">
              respondi linha por linha
            </Hand>
          </Pop>
        </>
      );
    },
  },
  {
    at: 222.6,
    el: (t) => (
      <>
        <Pop t={t} s={2.6} x={W / 2} y={460}>
          <Bubble x={-420} y={-90} w={840} h={180}>
            <text x={420} y={115} textAnchor="middle" fontFamily="Oswald, sans-serif" fontSize={84} fill="#fff">
              você não entendeu nada
            </text>
          </Bubble>
        </Pop>
        <Char t={t} mood="shock" x={1480} y={240} s={0.66} />
      </>
    ),
  },
  {
    at: 228.8,
    el: (t, d) => {
      const off = ease(t, 0, 0.5);
      const w = interpolate(t, [2.0, d * 0.6], [0, 1], clamp);
      return (
        <>
          <g opacity={1 - off}>
            <rect x={W / 2 - 200} y={140} width={400} height={760} rx={50} fill="#26305a" />
          </g>
          <Pop t={t} s={1.0} x={700} y={540}>
            <Paper x={-340} y={-400} w={680} h={800} r={-2}>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <Line key={i} d={`M100,${90 + i * 110} q50,-26 100,0 t100,0 t100,0 t100,0`} p={interpolate(w, [i / 6, (i + 1) / 6], [0, 1], clamp)} color={MC.ink} w={6} />
              ))}
            </Paper>
          </Pop>
          <Pop t={t} s={d * 0.62} x={1440} y={460}>
            <g transform="rotate(-10)">
              <rect x={-330} y={-90} width={660} height={160} rx={14} fill="none" stroke={MC.coral} strokeWidth={12} />
              <Big x={0} y={30} size={90} fill={MC.coral} anchor="middle">
                AUTODEFESA
              </Big>
            </g>
          </Pop>
          <Pop t={t} s={d * 0.82} x={1440} y={760}>
            <Hand x={0} y={0} size={60} fill="#fff" anchor="middle">
              só a folha em branco me mostrou isso
            </Hand>
          </Pop>
        </>
      );
    },
  },
  {
    // "Inclusive... (bipe) desculpa!"
    at: 247.2,
    el: (t, d) => (
      <>
        <Char t={t} mood="smug" x={180} y={190} s={0.8} />
        <Pop t={t} s={d * 0.25} x={1240} y={470}>
          <rect x={-420} y={-120} width={840} height={200} rx={20} fill="#000" />
          <Big x={0} y={40} size={120} fill="#fff" anchor="middle">
            BIIIIP
          </Big>
        </Pop>
        <Pop t={t} s={d * 0.65} x={1240} y={760}>
          <Big x={0} y={0} size={110} fill={MC.yellow} anchor="middle">
            DESCULPA!
          </Big>
        </Pop>
      </>
    ),
  },
  {
    at: 251.5,
    el: (t) => (
      <>
        <Pop t={t} s={0} x={W / 2} y={540}>
          <Big x={0} y={0} size={110} fill="#fff" anchor="middle">
            ...voltando ao assunto
          </Big>
        </Pop>
      </>
    ),
  },
  {
    at: 255.0,
    chapter: '✓|Protocolo de 7 dias',
    el: (t) => {
      const items = [
        'escolha um assunto ou livro',
        'fim da sessão: folha em branco (5 min)',
        'confira e marque em vermelho o que faltou',
        'no dia seguinte, comece pelo vermelho',
        'proibido reler sem tentar lembrar antes',
      ];
      return (
        <>
          <Pop t={t} s={3.4} x={W / 2} y={150}>
            <Big x={0} y={0} size={70} fill={MC.yellow} anchor="middle">
              TIRA UM PRINT 📸
            </Big>
          </Pop>
          {items.map((l, i) => {
            const s = [3.9, 8.2, 13.0, 18.1, 23.4][i];
            return (
              <Pop key={i} t={t} s={s} x={360} y={290 + i * 150}>
                <Check x={0} y={-22} p={ease(t, s + 0.3, 0.4)} />
                <Hand x={60} y={0} size={70} fill="#fff">
                  {i + 1}. {l}
                </Hand>
              </Pop>
            );
          })}
        </>
      );
    },
  },
  {
    at: 282.5,
    el: (t) => (
      <>
        <Char t={t} mood="happy" x={150} y={190} s={0.8} />
        <Pop t={t} s={0.6} x={1200} y={430}>
          <Big x={0} y={0} size={100} fill="#fff" anchor="middle">
            VOCÊ LEMBROU MAIS?
          </Big>
        </Pop>
        <Pop t={t} s={2.4} x={1200} y={590}>
          <Big x={0} y={0} size={100} fill={MC.yellow} anchor="middle">
            QUANTO TEMPO ECONOMIZOU?
          </Big>
        </Pop>
        <Pop t={t} s={3.6} x={1200} y={800}>
          <Big x={0} y={0} size={76} fill="#fff" anchor="middle">
            ME CONTA NOS <tspan fill={MC.yellow}>COMENTÁRIOS</tspan>
          </Big>
        </Pop>
      </>
    ),
  },
  {
    at: 290.0,
    el: (t, d) => (
      <>
        <Friend x={560} y={260} s={0.9} color={MC.coral} hair="#3b2a20" long />
        <Pop t={t} s={d * 0.25} x={1320} y={420}>
          <Hand x={0} y={0} size={70} fill="#fff" anchor="middle">
            não era menos inteligente
          </Hand>
        </Pop>
        <Pop t={t} s={d * 0.5} x={1320} y={600}>
          <Big x={0} y={0} size={110} fill={MC.coral} anchor="middle">
            A SENSAÇÃO MENTE
          </Big>
        </Pop>
      </>
    ),
  },
  {
    at: 302.0,
    el: (t) => (
      <>
        <Pop t={t} s={0.2} x={W / 2} y={150}>
          <Big x={0} y={0} size={90} fill="#fff" anchor="middle">
            PRÓXIMO VÍDEO
          </Big>
        </Pop>
        <g opacity={ease(t, 1.0, 0.5)} transform={`translate(${W / 2 - 560},${230 + (1 - ease(t, 1.0, 0.5)) * 40})`}>
          <rect x={-10} y={-10} width={1140} height={650} rx={22} fill={MC.yellow} />
          <foreignObject x={0} y={0} width={1120} height={630}>
            <Img src={staticFile('mente/capa_ep3.png')} style={{width: 1120, height: 630, borderRadius: 14}} />
          </foreignObject>
        </g>
        <Pop t={t} s={4} x={W / 2} y={1000}>
          <Big x={0} y={0} size={70} fill={MC.yellow} anchor="middle">
            INSCREVA-SE · VÍDEO NOVO QUARTA E DOMINGO
          </Big>
        </Pop>
      </>
    ),
  },
];

const FADE = 0.3;

export const MenteEp2: React.FC<{withAudio?: boolean; starts?: number[]; seconds?: number; warp?: boolean}> = ({withAudio = true, starts, seconds, warp = true}) => {
  const BEATS = starts ? BASE_BEATS.map((b, i) => ({...b, at: starts[i] ?? b.at})) : BASE_BEATS;
  const TOTAL = seconds ?? EP2_SECONDS;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = warp ? toOld(frame / fps) : frame / fps;
  let idx = 0;
  for (let i = 0; i < BEATS.length; i++) if (sec >= BEATS[i].at) idx = i;
  const beat = BEATS[idx];
  const end = idx + 1 < BEATS.length ? BEATS[idx + 1].at : TOTAL;
  const t = sec - beat.at;
  const d = end - beat.at;
  const out = interpolate(sec, [end - FADE, end], [1, 0], clamp);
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
        <rect x={0} y={H - 8} width={W * (sec / TOTAL)} height={8} fill={MC.yellow} opacity={0.8} />
      </svg>
      {withAudio && <Audio src={staticFile('mente/ep2_mix.wav')} />}
    </AbsoluteFill>
  );
};
