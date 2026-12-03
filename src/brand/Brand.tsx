import React from 'react';
import {AbsoluteFill, Freeze, random} from 'remotion';
import {C} from '../lib/style';
import {Bird, StiltHouse, Palm, Tree} from '../lib/figures';
import {S7Shadow} from '../ep1/scenes';
import {SCENE_MAP} from '../assobio/scenes';

const font = 'Oswald, sans-serif';

/** Céu noturno com lua e brilho, comum ao avatar e ao banner. */
const Sky: React.FC<{w: number; h: number; mx: number; my: number; r: number}> = ({w, h, mx, my, r}) => (
  <>
    <defs>
      <radialGradient id="sky" cx={mx / w} cy={my / h} r="0.9">
        <stop offset="0" stopColor="#1a2a3d" />
        <stop offset="0.5" stopColor={C.night} />
        <stop offset="1" stopColor={C.night2} />
      </radialGradient>
      <radialGradient id="halo">
        <stop offset="0" stopColor={C.moon} stopOpacity="0.45" />
        <stop offset="1" stopColor={C.moon} stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width={w} height={h} fill="url(#sky)" />
    {Array.from({length: Math.round((w * h) / 9000)}).map((_, i) => (
      <circle key={i} cx={random(`sx${i}`) * w} cy={random(`sy${i}`) * h * 0.7} r={random(`sr${i}`) * 1.8 + 0.4} fill={C.bone} opacity={random(`so${i}`) * 0.5 + 0.1} />
    ))}
    <circle cx={mx} cy={my} r={r * 3.2} fill="url(#halo)" />
    <circle cx={mx} cy={my} r={r} fill="#dfe7ee" />
    <circle cx={mx - r * 0.3} cy={my - r * 0.2} r={r * 0.18} fill="#c9d3dc" />
    <circle cx={mx + r * 0.35} cy={my + r * 0.3} r={r * 0.12} fill="#c9d3dc" />
  </>
);

/** Foto de perfil 800x800: a lua entre parênteses, com a Matinta passando. */
export const Avatar: React.FC = () => (
  <AbsoluteFill style={{background: C.night2}}>
    <svg viewBox="0 0 800 800" width={800} height={800}>
      <Sky w={800} h={800} mx={400} my={400} r={150} />
      <g transform="translate(430,430) scale(0.8) rotate(-10)">
        <Bird open={1} fill={C.ink} eye={1} />
      </g>
      {['(', ')'].map((ch, i) => (
        <text key={ch} x={i ? 650 : 150} y={555} textAnchor="middle" fontFamily={font} fontWeight={500} fontSize={520} fill={i ? C.amber : C.bone}>
          {ch}
        </text>
      ))}
    </svg>
  </AbsoluteFill>
);

/** Banner do YouTube 2560x1440 (área segura central 1546x423). */
export const Banner: React.FC = () => {
  const W = 2560;
  const H = 1440;
  return (
    <AbsoluteFill style={{background: C.night2}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <Sky w={W} h={H} mx={2120} my={430} r={95} />
        {/* mata ao fundo */}
        <g transform={`translate(0,${H * 0.62})`}>
          {Array.from({length: 26}).map((_, i) => (
            <g key={i} transform={`translate(${i * 105 - 20},${random(`ty${i}`) * 40})`}>
              <Tree seed={`b${i}`} h={170 + random(`th${i}`) * 90} fill="#0d1b18" />
            </g>
          ))}
        </g>
        <rect x={0} y={H * 0.62 + 30} width={W} height={H} fill="#0a1512" />
        {/* rio */}
        <rect x={0} y={H * 0.7} width={W} height={H * 0.3} fill="#070d14" />
        <ellipse cx={2120} cy={H * 0.74} rx={60} ry={8} fill={C.moon} opacity={0.35} />
        <ellipse cx={2120} cy={H * 0.77} rx={36} ry={5} fill={C.moon} opacity={0.22} />
        {/* casas de palafita e palmeiras */}
        <g transform={`translate(560,${H * 0.66})`}><StiltHouse w={190} fill="#05090c" light={1} /></g>
        <g transform={`translate(2150,${H * 0.665})`}><StiltHouse w={150} fill="#05090c" light={0} /></g>
        <g transform={`translate(380,${H * 0.66})`}><Palm h={260} fill="#05090c" /></g>
        <g transform={`translate(2330,${H * 0.665})`}><Palm h={220} fill="#05090c" /></g>
        {/* a Matinta cruzando a lua */}
        <g transform="translate(2140,450) scale(0.42) rotate(-8)"><Bird open={0.9} fill={C.ink} eye={1} /></g>
        {/* título dentro da área segura */}
        <text x={W / 2} y={H / 2 - 10} textAnchor="middle" fontFamily={font} fontWeight={600} fontSize={170} letterSpacing={26} fill={C.bone}>
          DISCO<tspan fill={C.amber}>(</tspan>NEXO<tspan fill={C.amber}>)</tspan>
        </text>
        <text x={W / 2} y={H / 2 + 75} textAnchor="middle" fontFamily={font} fontWeight={500} fontSize={44} letterSpacing={9} fill={C.moon}>
          LENDAS BRASILEIRAS · SUSPENSE EM PARTES
        </text>
        <text x={W / 2} y={H / 2 + 135} textAnchor="middle" fontFamily={font} fontWeight={500} fontSize={34} letterSpacing={8} fill={C.amber} opacity={0.9}>
          NOVA PARTE DE SEGUNDA A SEXTA · NEW PART MON–FRI
        </text>
      </svg>
    </AbsoluteFill>
  );
};

/** Capa vertical do episódio (TikTok e prévia), a partir da cena da sombra na janela. */
/** Cena de fundo da capa: 'shadow' (ep1) ou qualquer cena de SCENE_MAP congelada num quadro. */
const coverScene = (scene: string, sp: Record<string, any>, dur: number, lang: 'pt' | 'en') => {
  if (scene === 'shadow') return <S7Shadow />;
  const Scene = SCENE_MAP[scene];
  return <Scene dur={dur} lang={lang} p={sp} />;
};

type CoverProps = {title: string; part: string; hook: string; scene?: string; sp?: Record<string, any>; dur?: number; at?: number; lang?: 'pt' | 'en'};
export const Cover: React.FC<CoverProps> = ({title, part, hook, scene = 'shadow', sp = {}, dur = 120, at = 150, lang = 'pt'}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <Freeze frame={at}>
      {coverScene(scene, sp, dur, lang)}
    </Freeze>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.85) 100%)'}} />
    <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 230, fontFamily: font, color: C.bone, textAlign: 'center'}}>
      <div style={{fontSize: 150, fontWeight: 600, letterSpacing: 20, textShadow: '0 0 30px rgba(0,0,0,0.8)'}}>{title}</div>
      <div style={{fontSize: 54, letterSpacing: 14, color: C.amber, marginTop: 10, textShadow: '0 0 18px #000, 0 0 36px #000, 0 2px 4px #000'}}>{part}</div>
    </AbsoluteFill>
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 380, fontFamily: font, color: C.bone, textAlign: 'center'}}>
      <div style={{fontSize: 68, fontWeight: 500, maxWidth: 860, lineHeight: 1.15, textShadow: '0 0 20px #000'}}>{hook}</div>
    </AbsoluteFill>
  </AbsoluteFill>
);

/** Miniatura 16:9 do vídeo longo (série completa): cena congelada à direita, título à esquerda. */
type LongThumbProps = {title: string; sub: string; scene: string; sp?: Record<string, any>; dur?: number; at?: number; scale: number; x: number; y: number; lang?: 'pt' | 'en'};
export const LongThumb: React.FC<LongThumbProps> = ({title, sub, scene, sp = {}, dur = 90, at = 80, scale, x, y, lang = 'pt'}) => (
  <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${x}px, ${y}px) scale(${scale})`}}>
      <Freeze frame={at}>{coverScene(scene, sp, dur, lang)}</Freeze>
    </div>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 44%, rgba(0,0,0,0) 66%)'}} />
    <AbsoluteFill style={{justifyContent: 'center', paddingLeft: 70, fontFamily: font, color: C.bone}}>
      <div style={{fontSize: 118, fontWeight: 600, letterSpacing: 10, lineHeight: 1, textShadow: '0 0 30px #000'}}>{title}</div>
      <div style={{fontSize: 40, letterSpacing: 10, color: C.amber, marginTop: 22, textShadow: '0 0 18px #000'}}>{sub}</div>
    </AbsoluteFill>
  </AbsoluteFill>
);
