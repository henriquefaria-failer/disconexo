import React from 'react';
import {AbsoluteFill} from 'remotion';
import {MC} from '../colors';
import {Night, Big, display} from '../BrandV2';
import {Student, Mood} from '../Character';

/**
 * Capa vertical dos Shorts do Mente Composta (22/12): rosto grande do boneco v7 com emoção forte,
 * 1 a 3 palavras gigantes, alto contraste. Tudo importante fica entre y 180 e 1500,
 * longe dos botões do feed de Shorts.
 */
export type ShortCoverProps = {
  l1: string; // linha de cima (menor, branca)
  l2: string; // linha principal (gigante, colorida)
  c2?: 'yellow' | 'coral';
  mood: Mood;
  tag?: string; // selo pequeno acima do rosto
};

export const MCShortCover: React.FC<ShortCoverProps> = ({l1, l2, c2 = 'yellow', mood, tag}) => {
  const W = 1080;
  const H = 1920;
  const col = c2 === 'yellow' ? MC.yellow : MC.coral;
  const size2 = l2.length <= 4 ? 330 : l2.length <= 6 ? 270 : l2.length <= 8 ? 215 : 175;
  const ty = 300 + size2 * 0.95 + 50;
  const tw = Math.max(360, (tag?.length ?? 0) * 30 + 90);
  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <Night w={W} h={H} step={60} cx={0.5} cy={0.62} />
        {/* disco de cor atrás do rosto, para destacar no feed */}
        <circle cx={540} cy={1180} r={430} fill={col} opacity={0.95} />
        <circle cx={540} cy={1180} r={430} fill="none" stroke={MC.night2} strokeWidth={14} />
        <Student mood={mood} x={540 - 400 * 1.95 / 2} y={1180 - 470 * 1.95 / 2 + 40} scale={1.95} />
        {/* faixa escura embaixo do rosto, para o texto não brigar com o feed */}
        <Big x={540} y={300} size={120} fill="#ffffff" anchor="middle">{l1}</Big>
        <Big x={540} y={300 + size2 * 0.95} size={size2} fill={col} anchor="middle">{l2}</Big>
        {tag && (
          <g>
            <rect x={540 - tw / 2} y={ty} width={tw} height={74} rx={37} fill={MC.night2} stroke={col} strokeWidth={5} />
            <text x={540} y={ty + 52} textAnchor="middle" fontFamily={display} fontWeight={600} fontSize={44} fill="#ffffff" letterSpacing={3}>{tag}</text>
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

export const SHORT_COVERS: {id: string; props: ShortCoverProps}[] = [
  {id: 'mc1a', props: {l1: 'VOCÊ ESQUECE', l2: '2/3', mood: 'shock', tag: 'EM 24 HORAS'}},
  {id: 'mc1b', props: {l1: 'PARE DE', l2: 'RELER', c2: 'coral', mood: 'smug', tag: 'FAÇA ISSO'}},
  {id: 'mc1c', props: {l1: 'ESQUECI', l2: '60%', c2: 'coral', mood: 'sad', tag: 'EM 1 DIA'}},
  {id: 'mc1d', props: {l1: 'TESTE DE', l2: '7 DIAS', mood: 'happy', tag: '5 MIN POR DIA'}},
  {id: 'mc2a', props: {l1: 'A PIOR', l2: 'TÉCNICA', c2: 'coral', mood: 'shock', tag: 'DE ESTUDO'}},
  {id: 'mc2b', props: {l1: 'ACHA QUE', l2: 'SABE?', mood: 'smug', tag: 'NA PROVA, NÃO'}},
  {id: 'mc2c', props: {l1: 'SE TESTE', l2: '3 JEITOS', mood: 'happy', tag: 'SOZINHO'}},
  {id: 'mc2d', props: {l1: 'O TEXTÃO', l2: 'QUE MUDOU', c2: 'coral', mood: 'shock', tag: 'MEU JEITO DE ESTUDAR'}},
];
