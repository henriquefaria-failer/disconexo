import React from 'react';
import {SCENE_MAP} from './scenes';

/** Pré-visualização de uma cena isolada (uso no Studio e em testes de quadro). */
export const ScenePreview: React.FC<{scene: string; dur: number; lang: 'pt' | 'en'; p: Record<string, any>}> = ({scene, dur, lang, p}) => {
  const Scene = SCENE_MAP[scene];
  return <Scene dur={dur} lang={lang} p={p} />;
};
