import React from 'react';
import {Composition} from 'remotion';
import '@fontsource/oswald/500.css';
import '@fontsource/oswald/600.css';
import {Episode1, EP1_FRAMES} from './ep1/Episode';
import {Avatar, Banner, Cover, LongThumb} from './brand/Brand';
import {CafePreview} from './cafe/Preview';
import {AuroraEpisode, auroraFrames} from './cafe/Episode';
import {AuroraCover} from './cafe/Cover';
import {CafeAvatar, CafeAvatarB, CafeAvatarC, CafeBanner, CafeBannerB} from './cafe/Brand';
import {ScenePreview} from './assobio/ScenePreview';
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
    <Composition id="Cafe-Avatar" component={CafeAvatar} durationInFrames={1} fps={30} width={800} height={800} />
    <Composition id="Cafe-Avatar-B" component={CafeAvatarB} durationInFrames={1} fps={30} width={800} height={800} />
    <Composition id="Cafe-Avatar-C" component={CafeAvatarC} durationInFrames={1} fps={30} width={800} height={800} />
    {['1', '2', '3', '4', '5'].map((p) => (
      <Composition key={`aurora${p}`} id={`Aurora-P${p}`} component={AuroraEpisode} durationInFrames={auroraFrames(p)} fps={30} width={1080} height={1920} defaultProps={{part: p, withAudio: true}} />
    ))}
    {['1', '2', '3', '4', '5'].map((p) => (
      <Composition key={`auroracover${p}`} id={`Aurora-Capa-P${p}`} component={AuroraCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{part: p}} />
    ))}
    <Composition id="Cafe-Preview" component={CafePreview} durationInFrames={60} fps={30} width={1080} height={1920} defaultProps={{k: 'a'}} />
    <Composition id="Cafe-Banner-B" component={CafeBannerB} durationInFrames={1} fps={30} width={2560} height={1440} />
    <Composition id="Cafe-Banner" component={CafeBanner} durationInFrames={1} fps={30} width={2560} height={1440} />
    <Composition id="Canal-Avatar" component={Avatar} durationInFrames={1} fps={30} width={800} height={800} />
    <Composition id="Canal-Banner" component={Banner} durationInFrames={1} fps={30} width={2560} height={1440} />
    <Composition id="Capa-EP1-PT" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{title: 'O ASSOBIO', part: 'PARTE 1', hook: 'Se ouvir esse assobio, prometa alguma coisa.'}} />
    <Composition id="Capa-EP1-EN" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{title: 'THE WHISTLE', part: 'PART 1', hook: 'If you hear this whistle, promise her something.'}} />
    <Composition id="Capa-EP2-PT" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{title: 'O ASSOBIO', part: 'PARTE 2', hook: 'Ela veio buscar o café.', scene: 'OldWomanDoor', at: 60}} />
    <Composition id="Capa-EP2-EN" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{title: 'THE WHISTLE', part: 'PART 2', hook: 'She came for the coffee.', scene: 'OldWomanDoor', at: 60}} />
    <Composition id="Capa-EP3-PT" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{"title": "O ASSOBIO", "part": "PARTE 3", "hook": "Promessa negada se paga em dobro.", "scene": "DicoDay", "sp": {}, "dur": 90, "at": 60, "lang": "pt"}} />
    <Composition id="Capa-EP3-EN" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{"title": "THE WHISTLE", "part": "PART 3", "hook": "A broken promise is paid twice.", "scene": "DicoDay", "sp": {}, "dur": 90, "at": 60, "lang": "en"}} />
    <Composition id="Capa-EP4-PT" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{"title": "O ASSOBIO", "part": "PARTE 4", "hook": "Tá pago, sim.", "scene": "OldWomanClose", "sp": {"smile": 1, "eyes": true}, "dur": 90, "at": 80, "lang": "pt"}} />
    <Composition id="Capa-EP4-EN" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{"title": "THE WHISTLE", "part": "PART 4", "hook": "It's paid, all right.", "scene": "OldWomanClose", "sp": {"smile": 1, "eyes": true}, "dur": 90, "at": 80, "lang": "en"}} />
    <Composition id="Capa-EP5-PT" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{"title": "O ASSOBIO", "part": "PARTE 5 · FINAL", "hook": "Quem quer?", "scene": "RoofMoon", "sp": {"hook": true}, "dur": 120, "at": 110, "lang": "pt"}} />
    <Composition id="Capa-EP5-EN" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{"title": "THE WHISTLE", "part": "PART 5 · FINALE", "hook": "Who wants it?", "scene": "RoofMoon", "sp": {"hook": true}, "dur": 120, "at": 110, "lang": "en"}} />
    <Composition id="Miniatura-Serie-PT" component={LongThumb} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{title: 'O ASSOBIO', sub: 'A SÉRIE COMPLETA', scene: 'OldWomanClose', sp: {smile: 1, eyes: true}, dur: 90, at: 80, scale: 0.62, x: 565, y: -150}} />
    <Composition id="Miniatura-Serie-EN" component={LongThumb} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{title: 'THE WHISTLE', sub: 'THE FULL SERIES', scene: 'OldWomanClose', sp: {smile: 1, eyes: true}, dur: 90, at: 80, scale: 0.62, x: 565, y: -150, lang: 'en'}} />
    <Composition id="Cena" component={ScenePreview} durationInFrames={120} fps={30} width={1080} height={1920} defaultProps={{scene: 'VillageWatching', dur: 120, lang: 'pt' as const, p: {}}} />
  </>
);
