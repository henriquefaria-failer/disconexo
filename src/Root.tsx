import React from 'react';
import {Composition} from 'remotion';
import '@fontsource/oswald/500.css';
import '@fontsource/oswald/600.css';
import '@fontsource/caveat/600.css';
import {Episode1, EP1_FRAMES} from './ep1/Episode';
import {Avatar, Banner, Cover, LongThumb} from './brand/Brand';
import {ScenePreview} from './assobio/ScenePreview';
import {AssobioEpisode, episodeFrames} from './assobio/Episode';
import {EVCover, EV_COVERS} from './elevoltou/Cover';
import {EleVoltouPart, PARTS, partFrames} from './elevoltou/Episode';
import {KrampusPart, PARTS as KR_PARTS, partFrames as krFrames} from './krampus/Episode';
import {SCENES as KR_SCENES} from './krampus/scenes';
import {KRCover, KR_COVERS} from './krampus/Cover';
import {NaoOlhePart, PARTS as NO_PARTS, partFrames as noFrames} from './naoolhe/Episode';
import {SCENES as NO_SCENES} from './naoolhe/scenes';
import {NOCover, NO_COVERS} from './naoolhe/Cover';
import {SCENE_MAP as EV_SCENES} from './elevoltou/scenes';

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
    {Object.entries(EV_COVERS).map(([k, v]) => (
      <Composition key={`evc${k}`} id={`Capa-EV-P${k}`} component={EVCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={v} />
    ))}
    {PARTS.map((part) => (
      <Composition key={`ev${part}`} id={`EleVoltou-P${part}`} component={EleVoltouPart} durationInFrames={partFrames(part)} fps={30} width={1080} height={1920} defaultProps={{part}} />
    ))}
    {Object.entries(KR_COVERS).map(([k, v]) => (
      <Composition key={`krc${k}`} id={`Capa-KR-P${k}`} component={KRCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={v} />
    ))}
    {KR_PARTS.map((part) => (
      <Composition key={`kr${part}`} id={`Krampus-P${part}`} component={KrampusPart} durationInFrames={krFrames(part)} fps={30} width={1080} height={1920} defaultProps={{part}} />
    ))}
    {NO_PARTS.map((part) => (
      <Composition key={`no${part}`} id={`NaoOlhe-P${part}`} component={NaoOlhePart} durationInFrames={noFrames(part)} fps={30} width={1080} height={1920} defaultProps={{part}} />
    ))}
    {Object.entries(NO_COVERS).map(([k, v]) => (
      <Composition key={`noc${k}`} id={`Capa-NO-P${k}`} component={NOCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={v} />
    ))}
    <Composition id="NO-Cena" component={({scene, dur, p}: {scene: string; dur: number; p: any}) => { const S = NO_SCENES[scene]; return <S dur={dur} p={p ?? {}} />; }} durationInFrames={150} fps={30} width={1080} height={1920} defaultProps={{scene: 'Stairs', dur: 150, p: {}}} />
    <Composition id="KR-Cena" component={({scene, dur, p}: {scene: string; dur: number; p: any}) => { const S = KR_SCENES[scene]; return <S dur={dur} p={p ?? {}} />; }} durationInFrames={150} fps={30} width={1080} height={1920} defaultProps={{scene: 'VillageFog', dur: 150, p: {}}} />
    <Composition id="EV-Cena" component={({scene, dur}: {scene: string; dur: number}) => { const S = EV_SCENES[scene]; return <S dur={dur} p={{}} />; }} durationInFrames={150} fps={30} width={1080} height={1920} defaultProps={{scene: 'KitchenDoor', dur: 150}} />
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
