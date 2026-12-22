import React from 'react';
import {Composition} from 'remotion';
import '@fontsource/oswald/500.css';
import '@fontsource/oswald/600.css';
import '@fontsource/oswald/700.css';
import {Episode1, EP1_FRAMES} from './ep1/Episode';
import {Avatar, Banner, Cover, LongThumb} from './brand/Brand';
import {MCAvatar, MCBanner, MCThumb} from './mente/Brand';
import {MCAvatar2, MCBanner2, MCThumb2} from './mente/BrandV2';
import {MCShortCover, SHORT_COVERS} from './mente/shorts/Cover';
import {MCAvatar3} from './mente/AvatarFlat';
import {MenteEp2, EP2_FRAMES as MC_EP2_FRAMES} from './mente/ep2/Ep2';
import {MenteEp1, EP1_FRAMES as MC_EP1_FRAMES, EP1R_FRAMES as MC_EP1R_FRAMES} from './mente/ep1/Ep1';
import {ScenePreview}from './assobio/ScenePreview';
import {MenteShort} from './mente/shorts/Short';
import {MENTE_SHORTS} from './mente/shorts';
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
    <Composition id="MC-Avatar" component={MCAvatar} durationInFrames={1} fps={30} width={800} height={800} />
    <Composition id="MC-Banner" component={MCBanner} durationInFrames={1} fps={30} width={2560} height={1440} />
    <Composition id="MC-Thumb-EP1" component={MCThumb} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{kind: 'esquece' as const}} />
    <Composition id="MC-Thumb-EP2" component={MCThumb} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{kind: 'reler' as const}} />
    <Composition id="MC-Thumb-EP3" component={MCThumb} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{kind: 'desiste' as const}} />
    <Composition id="MC-Ep1" component={MenteEp1} durationInFrames={MC_EP1_FRAMES} fps={30} width={1920} height={1080} />
    {MENTE_SHORTS.map((d) => (
      <Composition key={d.id} id={`MC-Short-${d.id}`} component={MenteShort} durationInFrames={Math.ceil(d.dur * 30)} fps={30} width={1080} height={1920} defaultProps={{data: d}} />
    ))}
    <Composition id="MC-Ep2" component={MenteEp2} durationInFrames={MC_EP2_FRAMES} fps={30} width={1920} height={1080} defaultProps={{withAudio: false}} />
    <Composition id="MC-Ep1-VozReal" component={MenteEp1} durationInFrames={MC_EP1R_FRAMES} fps={30} width={1920} height={1080} defaultProps={{voz: 'real' as const}} />
    <Composition id="MC2-Avatar" component={MCAvatar2} durationInFrames={1} fps={30} width={800} height={800} />
    <Composition id="MC2-Banner" component={MCBanner2} durationInFrames={1} fps={30} width={2560} height={1440} />
    <Composition id="MC3-Avatar-amarelo" component={MCAvatar3} durationInFrames={1} fps={30} width={800} height={800} defaultProps={{bg: '#ffd84a', smile: 'oi' as const}} />
    <Composition id="MC3-Avatar-coral" component={MCAvatar3} durationInFrames={1} fps={30} width={800} height={800} defaultProps={{bg: '#ff7a5c', smile: 'oi' as const}} />
    <Composition id="MC3-Avatar-noite" component={MCAvatar3} durationInFrames={1} fps={30} width={800} height={800} defaultProps={{bg: '#24306a', smile: 'oi' as const}} />
    {SHORT_COVERS.map((c) => (
      <Composition key={c.id} id={`MC-Capa-${c.id}`} component={MCShortCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={c.props} />
    ))}
    <Composition id="MC2-Thumb-EP1" component={MCThumb2} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{kind: 'esquece' as const}} />
    <Composition id="MC2-Thumb-EP2" component={MCThumb2} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{kind: 'reler' as const}} />
    <Composition id="MC2-Thumb-EP3" component={MCThumb2} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{kind: 'desiste' as const}} />
    <Composition id="Cena" component={ScenePreview} durationInFrames={120} fps={30} width={1080} height={1920} defaultProps={{scene: 'VillageWatching', dur: 120, lang: 'pt' as const, p: {}}} />
  </>
);
