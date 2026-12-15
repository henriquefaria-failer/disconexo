import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Grain, Vignette} from '../lib/style';
import {SCENES, LANTERN} from './scenes';

const font = 'Oswald, sans-serif';

/** Capa 9:16 de cada parte: cena, título em cima, gancho embaixo. */
export type NOCoverProps = {part: string; hook: string; scene: string; sp?: Record<string, any>};
export const NOCover: React.FC<NOCoverProps> = ({part, hook, scene, sp = {}}) => {
  const S = SCENES[scene];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{filter: 'brightness(1.5) saturate(1.15)'}}>
        <S dur={120} p={sp} />
      </AbsoluteFill>
      <Vignette strength={0.5} />
      <Grain />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.9) 100%)'}} />
      <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 200, fontFamily: font, color: C.bone, textAlign: 'center'}}>
        <div style={{fontSize: 118, fontWeight: 600, letterSpacing: 10, lineHeight: 1.05, textShadow: '0 0 30px rgba(0,0,0,0.9)'}}>NÃO OLHE<br />PARA TRÁS</div>
        <div style={{fontSize: 52, letterSpacing: 14, color: LANTERN, marginTop: 18, textShadow: '0 0 18px #000, 0 0 36px #000'}}>{part}</div>
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 380, fontFamily: font, color: C.bone, textAlign: 'center'}}>
        <div style={{fontSize: 72, fontWeight: 500, maxWidth: 880, lineHeight: 1.15, textShadow: '0 0 20px #000, 0 0 40px #000'}}>{hook}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const NO_COVERS: Record<string, NOCoverProps> = {
  '1': {part: 'PARTE 1', hook: 'Se ele olhar pra trás, fica no mundo dos mortos.', scene: 'Stairs', sp: {kanji: 1}},
  '2': {part: 'PARTE 2', hook: 'A esposa morta pediu: olha pra mim. Só uma vez.', scene: 'Hand', sp: {drip: 1}},
  '3': {part: 'PARTE 3', hook: 'Quem come a comida dos mortos não volta.', scene: 'Onigiri', sp: {close: 1}},
  '4': {part: 'PARTE 4', hook: 'Ela gritou o nome dele três vezes.', scene: 'Dam', sp: {shore: 1}},
  '5': {part: 'PARTE 5', hook: 'A voz dela veio da frente. Não de trás.', scene: 'ExitLight', sp: {voice: 1}},
  '6': {part: 'PARTE 6', hook: 'Então quem está segurando a mão dele?', scene: 'BehindEar'},
  '7': {part: 'PARTE 7 · FINAL', hook: 'No mundo dos mortos, quem olha pra trás, fica.', scene: 'Turn'},
};
