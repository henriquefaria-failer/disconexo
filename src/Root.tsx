import React from 'react';
import {Composition} from 'remotion';
import '@fontsource/oswald/500.css';
import '@fontsource/oswald/600.css';
import {Episode1, EP1_FRAMES} from './ep1/Episode';
import {Avatar, Banner, Cover} from './brand/Brand';
import {AssobioEpisode, episodeFrames} from './assobio/Episode';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Assobio-EP1-PT" component={Episode1} durationInFrames={EP1_FRAMES} fps={30} width={1080} height={1920} defaultProps={{lang: 'pt' as const}} />
    <Composition id="Assobio-EP1-EN" component={Episode1} durationInFrames={EP1_FRAMES} fps={30} width={1080} height={1920} defaultProps={{lang: 'en' as const}} />
    {['2', '3', '4', '5'].flatMap((ep) =>
      (['pt', 'en'] as const).map((lang) => (
        <Composition
          key={`${ep}${lang}`}
          id={`Assobio-EP${ep}-${lang.toUpperCase()}`}
          component={AssobioEpisode}
          durationInFrames={episodeFrames(ep, lang)}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ep, lang}}
        />
      )),
    )}
    <Composition id="Canal-Avatar" component={Avatar} durationInFrames={1} fps={30} width={800} height={800} />
    <Composition id="Canal-Banner" component={Banner} durationInFrames={1} fps={30} width={2560} height={1440} />
    <Composition id="Capa-EP1-PT" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{title: 'O ASSOBIO', part: 'PARTE 1', hook: 'Se ouvir esse assobio, prometa alguma coisa.'}} />
    <Composition id="Capa-EP1-EN" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{title: 'THE WHISTLE', part: 'PART 1', hook: 'If you hear this whistle, promise her something.'}} />
    <Composition id="Capa-EP2-PT" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{title: 'O ASSOBIO', part: 'PARTE 2', hook: 'Ela veio buscar o café.', scene: 'door', at: 60}} />
    <Composition id="Capa-EP2-EN" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{title: 'THE WHISTLE', part: 'PART 2', hook: 'She came for the coffee.', scene: 'door', at: 60}} />
  </>
);
