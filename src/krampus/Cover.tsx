import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Grain, Vignette} from '../lib/style';
import {SCENES} from './scenes';

const font = 'Oswald, sans-serif';

/** Capa 9:16 de cada parte do Krampus: cena no quadro 0 (Freeze não funciona aqui), título em cima, gancho embaixo. */
export type KRCoverProps = {part: string; hook: string; scene: string; sp?: Record<string, any>};
export const KRCover: React.FC<KRCoverProps> = ({part, hook, scene, sp = {}}) => {
  const S = SCENES[scene];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{filter: 'brightness(1.5) saturate(1.15)'}}>
        <S dur={120} p={sp} />
      </AbsoluteFill>
      <Vignette strength={0.5} />
      <Grain />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 32%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.9) 100%)'}} />
      <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 220, fontFamily: font, color: C.bone, textAlign: 'center'}}>
        <div style={{fontSize: 160, fontWeight: 600, letterSpacing: 20, textShadow: '0 0 30px rgba(0,0,0,0.9)'}}>KRAMPUS</div>
        <div style={{fontSize: 54, letterSpacing: 14, color: '#ff8a3a', marginTop: 10, textShadow: '0 0 18px #000, 0 0 36px #000'}}>{part}</div>
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 380, fontFamily: font, color: C.bone, textAlign: 'center'}}>
        <div style={{fontSize: 72, fontWeight: 500, maxWidth: 880, lineHeight: 1.15, textShadow: '0 0 20px #000, 0 0 40px #000'}}>{hook}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const KR_COVERS: Record<string, KRCoverProps> = {
  '1': {part: 'PARTE 1', hook: 'Na vila, a criança que o Krampus leva é escolhida por votação.', scene: 'VillageFog', sp: {parade: 1}},
  '2': {part: 'PARTE 2', hook: 'Todo ano, uma carteira fica vazia. Esse ano é a dele.', scene: 'DaviClose', sp: {arm: true, pulled: true}},
  '3': {part: 'PARTE 3', hook: 'As máscaras do desfile tinham sangue de verdade.', scene: 'BarnMasks', sp: {zoom: [1.3, 1.3]}},
  '4': {part: 'PARTE 4', hook: 'Quem veste a máscara todo ano é o pai dele.', scene: 'Basement'},
  '5': {part: 'PARTE 5', hook: 'Escondidos no porão. E os sinos lá em cima.', scene: 'MaskClose', sp: {breath: true}},
  '6': {part: 'PARTE 6', hook: 'Na cédula, dois nomes. O segundo era o dela.', scene: 'Ballot', sp: {full: true}},
  '7': {part: 'PARTE 7 · FINAL', hook: 'Escreva um nome e volte pra casa.', scene: 'PenHand'},
};
