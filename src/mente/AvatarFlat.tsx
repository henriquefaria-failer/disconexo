import React from 'react';
import {AbsoluteFill} from 'remotion';
import {MC} from './colors';

/**
 * Avatar "humanizado" do Mente Composta (22/12): mesmo estilo da Dora do Moodei
 * (vetor chapado, sem contorno, círculo, poucos traços, blush), com os traços do Henrique:
 * cabelo cacheado preto, óculos finos, cavanhaque, camiseta vinho. Sem bigode e sem brinco.
 * Desenho em quadro 120x120, escalado.
 */
const HAIR = '#231a18';
const HAIR_HI = '#3b2d29';
const SKIN = '#c98d63';
const SKIN_DARK = '#ad7350';
const CHEEK = '#e0866b';
const SHIRT = '#7a3f38';
const SHIRT_DARK = '#63322c';
const FRAME = '#2a2220';

export const FlatHead: React.FC<{bg?: string; smile?: 'oi' | 'feliz'}> = ({bg = MC.yellow, smile = 'oi'}) => {
  const curls: [number, number, number][] = [
    [33, 46, 11], [38, 34, 12], [48, 26, 12], [60, 23, 13], [72, 26, 12], [82, 34, 12], [87, 46, 11],
    [44, 36, 11], [56, 31, 12], [68, 31, 12], [77, 38, 10],
  ];
  return (
    <g>
      <rect width={120} height={120} fill={bg} />
      {/* ombros e camiseta */}
      <path d="M14 124 Q16 93 60 89 Q104 93 106 124 Z" fill={SHIRT} />
      <path d="M50 90 Q60 99 70 90 Z" fill={SHIRT_DARK} />
      <rect x={52} y={74} width={16} height={19} rx={6} fill={SKIN_DARK} />
      {/* orelhas */}
      <ellipse cx={36} cy={60} rx={5} ry={6.5} fill={SKIN_DARK} />
      <ellipse cx={84} cy={60} rx={5} ry={6.5} fill={SKIN_DARK} />
      {/* rosto */}
      <ellipse cx={60} cy={57} rx={24} ry={26.5} fill={SKIN} />
      {/* cabelo cacheado: cachos por cima da testa */}
      {curls.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={HAIR} />)}
      {[[46, 28], [62, 22], [76, 30]].map(([x, y], i) => (
        <path key={i} d={`M${x - 4} ${y + 2} Q${x} ${y - 3} ${x + 4} ${y + 2}`} stroke={HAIR_HI} strokeWidth={1.8} fill="none" strokeLinecap="round" />
      ))}
      {/* sobrancelhas */}
      <path d="M44 48.5 Q50 45.5 55 47.5" stroke={HAIR} strokeWidth={2.8} fill="none" strokeLinecap="round" />
      <path d="M65 47.5 Q70 45.5 76 48.5" stroke={HAIR} strokeWidth={2.8} fill="none" strokeLinecap="round" />
      {/* olhos */}
      <circle cx={50} cy={56} r={2.7} fill={HAIR} />
      <circle cx={70} cy={56} r={2.7} fill={HAIR} />
      <circle cx={50.9} cy={55.1} r={0.8} fill="#fff" />
      <circle cx={70.9} cy={55.1} r={0.8} fill="#fff" />
      {/* óculos finos */}
      <rect x={41} y={50} width={17} height={12} rx={4} fill="#ffffff" fillOpacity={0.12} stroke={FRAME} strokeWidth={1.6} />
      <rect x={62} y={50} width={17} height={12} rx={4} fill="#ffffff" fillOpacity={0.12} stroke={FRAME} strokeWidth={1.6} />
      <path d="M58 55 Q60 53.6 62 55" stroke={FRAME} strokeWidth={1.6} fill="none" />
      <path d="M41 54 L36.5 53 M79 54 L83.5 53" stroke={FRAME} strokeWidth={1.6} strokeLinecap="round" />
      {/* nariz */}
      <path d="M59 60 Q57.5 65 60.5 65.5" stroke={SKIN_DARK} strokeWidth={2} fill="none" strokeLinecap="round" />
      {/* blush */}
      <ellipse cx={45} cy={66} rx={5} ry={3.2} fill={CHEEK} opacity={0.45} />
      <ellipse cx={75} cy={66} rx={5} ry={3.2} fill={CHEEK} opacity={0.45} />
      {/* boca fechada, sorriso */}
      {smile === 'oi' ? (
        <path d="M52 70 Q60 76.5 68 70" stroke="#5a2e26" strokeWidth={2.8} fill="none" strokeLinecap="round" />
      ) : (
        <path d="M51 69.5 Q60 80 69 69.5 Z" fill="#5a2e26" />
      )}
      {/* cavanhaque (sem bigode) */}
      <path d="M56.5 78.2 Q60 77.2 63.5 78.2 Q63 84.5 60 85.5 Q57 84.5 56.5 78.2 Z" fill={HAIR} />
    </g>
  );
};

/** Avatar do canal, 800x800 (o YouTube recorta em círculo). */
export const MCAvatar3: React.FC<{bg?: string; smile?: 'oi' | 'feliz'}> = ({bg, smile}) => (
  <AbsoluteFill>
    <svg viewBox="0 0 120 120" width={800} height={800}>
      <FlatHead bg={bg} smile={smile} />
    </svg>
  </AbsoluteFill>
);
