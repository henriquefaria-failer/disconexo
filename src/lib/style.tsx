import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, Easing} from 'remotion';

// Paleta do guia de estilo (Passo 3)
export const C = {
  night: '#0B1420',
  night2: '#060B12',
  forest: '#142A22',
  forestDark: '#0A1712',
  moon: '#9FB4C8',
  amber: '#E8A23A',
  blood: '#8E1B1B',
  bone: '#EDE6D6',
  ink: '#03060A',
};

export const W = 1080;
export const H = 1920;

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Câmera: escala, deslocamento e tremor de mão. */
export const Camera: React.FC<{
  children: React.ReactNode;
  zoom?: [number, number];
  x?: [number, number];
  y?: [number, number];
  duration: number;
  shake?: number; // pixels
  originY?: string;
}> = ({children, zoom = [1, 1], x = [0, 0], y = [0, 0], duration, shake = 0, originY = '50%'}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, duration], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
  const s = zoom[0] + (zoom[1] - zoom[0]) * p;
  const tx = x[0] + (x[1] - x[0]) * p;
  const ty = y[0] + (y[1] - y[0]) * p;
  // tremor suave: soma de senos com fase aleatória fixa
  const sx = shake * (Math.sin(f * 0.37 + 1.3) * 0.6 + Math.sin(f * 0.91 + 0.2) * 0.4);
  const sy = shake * (Math.sin(f * 0.29 + 2.1) * 0.6 + Math.sin(f * 1.13 + 0.7) * 0.4);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          transform: `translate(${tx + sx}px, ${ty + sy}px) scale(${s})`,
          transformOrigin: `50% ${originY}`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Camada com paralaxe: desloca proporcionalmente à profundidade. */
export const Layer: React.FC<{children: React.ReactNode; dx?: number; dy?: number; style?: React.CSSProperties}> = ({
  children,
  dx = 0,
  dy = 0,
  style,
}) => <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px)`, ...style}}>{children}</AbsoluteFill>;

/** SVG em tela cheia 1080x1920. */
export const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', inset: 0, ...style}}>
    {children}
  </svg>
);

/** Granulação de filme animada. */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.13}) => {
  const f = useCurrentFrame();
  const seed = f % 12;
  return (
    <AbsoluteFill style={{mixBlendMode: 'overlay', opacity, pointerEvents: 'none'}}>
      <svg width={W} height={H}>
        <filter id={`grain${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter={`url(#grain${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Vinheta escura nas bordas. */
export const Vignette: React.FC<{strength?: number}> = ({strength = 0.85}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,${strength}) 100%)`,
      pointerEvents: 'none',
    }}
  />
);

/** Leve tremular global (luz instável), multiplicativo. */
export const Flicker: React.FC<{amount?: number}> = ({amount = 0.06}) => {
  const f = useCurrentFrame();
  const v = (random(`fl${Math.floor(f / 2)}`) - 0.5) * amount;
  return <AbsoluteFill style={{background: v > 0 ? `rgba(0,0,0,${v})` : `rgba(255,200,140,${-v * 0.3})`}} />;
};

/** Névoa: elipses desfocadas que derivam lentamente. */
export const Fog: React.FC<{y: number; opacity?: number; speed?: number; color?: string; seed?: string; height?: number}> = ({
  y,
  opacity = 0.35,
  speed = 0.6,
  color = C.moon,
  seed = 'fog',
  height = 260,
}) => {
  const f = useCurrentFrame();
  const blobs = new Array(7).fill(0).map((_, i) => {
    const bx = ((random(`${seed}x${i}`) * 1600 + f * speed * (0.6 + random(`${seed}s${i}`))) % 1800) - 400;
    const by = y + (random(`${seed}y${i}`) - 0.5) * height;
    const rx = 280 + random(`${seed}r${i}`) * 260;
    return <ellipse key={i} cx={bx} cy={by} rx={rx} ry={rx * 0.28} fill={color} opacity={0.5 + random(`${seed}o${i}`) * 0.5} />;
  });
  return (
    <Svg style={{opacity, filter: 'blur(38px)'}}>
      <g>{blobs}</g>
    </Svg>
  );
};

/** Aberração cromática simples para sustos: duplica o conteúdo com deslocamento colorido. */
export const ChromaKick: React.FC<{children: React.ReactNode; amount: number}> = ({children, amount}) => {
  if (amount < 0.05) return <>{children}</>;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `translateX(${-amount}px)`, mixBlendMode: 'screen', filter: 'url(#none)', opacity: 0.6}}>
        <AbsoluteFill style={{background: 'transparent', filter: 'sepia(1) hue-rotate(-50deg) saturate(6)'}}>{children}</AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill>{children}</AbsoluteFill>
      <AbsoluteFill style={{transform: `translateX(${amount}px)`, mixBlendMode: 'screen', opacity: 0.5}}>
        <AbsoluteFill style={{filter: 'sepia(1) hue-rotate(150deg) saturate(6)'}}>{children}</AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
