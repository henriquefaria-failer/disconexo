import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {C, Grain, Vignette} from '../lib/style';
import {SCENE_MAP} from './scenes';
import {SCENE_MAP2} from './scenes2';

const font = 'Oswald, sans-serif';

/** Capa 9:16 de cada parte de Ele Voltou: cena congelada, título em cima, gancho embaixo. */
export type EVCoverProps = {part: string; hook: string; scene: string; sp?: Record<string, any>; dur?: number; at?: number};
export const EVCover: React.FC<EVCoverProps> = ({part, hook, scene, sp = {}, dur = 120, at = 60}) => {
  const S = SCENE_MAP[scene] ?? SCENE_MAP2[scene];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{filter: 'brightness(1.5) saturate(1.15)'}}>
        <Freeze frame={at}>
          <S dur={dur} p={sp} />
        </Freeze>
      </AbsoluteFill>
      <Vignette strength={0.5} />
      <Grain />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 32%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.9) 100%)'}} />
      <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 220, fontFamily: font, color: C.bone, textAlign: 'center'}}>
        <div style={{fontSize: 150, fontWeight: 600, letterSpacing: 18, textShadow: '0 0 30px rgba(0,0,0,0.9)'}}>ELE VOLTOU</div>
        <div style={{fontSize: 54, letterSpacing: 14, color: '#3ee07a', marginTop: 10, textShadow: '0 0 18px #000, 0 0 36px #000'}}>{part}</div>
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 380, fontFamily: font, color: C.bone, textAlign: 'center'}}>
        <div style={{fontSize: 72, fontWeight: 500, maxWidth: 880, lineHeight: 1.15, textShadow: '0 0 20px #000, 0 0 40px #000'}}>{hook}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const EV_COVERS: Record<string, EVCoverProps> = {
  '1': {part: 'PARTE 1', hook: 'Ele morreu no rio. Nove dias depois, bateu na porta.', scene: 'KitchenDoor', dur: 150, at: 40},
  '2': {part: 'PARTE 2', hook: '3 da manhã. Ele, o facão e a cama do Téo.', scene: 'TeoRoomMachete', dur: 120, at: 80},
  '3': {part: 'PARTE 3', hook: 'Na foto com flash, alguém tinha olho de bicho.', scene: 'SelfieEyes', sp: {zoom: [1.3, 1.3]}, dur: 90, at: 40},
  '4': {part: 'PARTE 4', hook: 'Ela pega o rosto da pessoa... e volta pra casa.', scene: 'ShadowWall', dur: 150, at: 0},
  '5': {part: 'PARTE 5', hook: '"Abre, filha. Deixa o Téo comigo."', scene: 'LockedDoor', dur: 120, at: 60},
  '6': {part: 'PARTE 6', hook: 'Ela apontou a espingarda pro próprio pai.', scene: 'GunPOV', sp: {zoom: [1.1, 1.1]}, dur: 100, at: 50},
  '7': {part: 'PARTE 7 · FINAL', hook: 'Os olhos da foto eram de quem?', scene: 'SelfieEyes', sp: {zoom: [2.3, 2.3]}, dur: 90, at: 40},
};
