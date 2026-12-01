import {Cue} from '../lib/captions';
import timing from './timing.json';
export type Lang = 'pt' | 'en';

const BASE: Record<Lang, {title: string; part: string; next: string; cues: Cue[]}> = {
  pt: {
    title: 'O ASSOBIO',
    part: 'PARTE 1',
    next: 'PARTE 2 AMANHÃ',
    cues: [
      {from: 66, to: 160, text: 'A Lúcia voltou pra vila só pra vender a casa da avó.'},
      {from: 162, to: 238, text: 'Uma noite. Era o *plano*.'},
      {from: 262, to: 440, text: 'Ninguém tinha avisado sobre o *assobio*.'},
      {from: 520, to: 640, text: '[ assobio ao longe ]'},
      {from: 672, to: 752, text: 'Primeiro longe.'},
      {from: 760, to: 842, text: 'Depois na beira do rio.'},
      {from: 848, to: 900, text: 'Depois no *quintal*.'},
      {from: 912, to: 1012, text: 'Menina! *Promete* alguma coisa pra ela!', speaker: 'Seu Dico'},
      {from: 1018, to: 1132, text: 'Café, fumo... qualquer coisa!', speaker: 'Seu Dico'},
      {from: 1150, to: 1245, text: 'E então o assobio *parou*.'},
      {from: 1252, to: 1345, text: 'Bem do lado da *janela*.'},
      {from: 1362, to: 1440, text: 'Tá bom... amanhã eu te dou um *café*.', speaker: 'Lúcia'},
    ],
  },
  en: {
    title: 'THE WHISTLE',
    part: 'PART 1',
    next: 'PART 2 TOMORROW',
    cues: [
      {from: 66, to: 160, text: "Lúcia went back to the village only to sell her grandmother's house."},
      {from: 162, to: 238, text: 'One night. That was the *plan*.'},
      {from: 262, to: 440, text: 'Nobody had warned her about the *whistle*.'},
      {from: 520, to: 640, text: '[ distant whistle ]'},
      {from: 672, to: 752, text: 'First far away.'},
      {from: 760, to: 842, text: 'Then by the river.'},
      {from: 848, to: 900, text: 'Then in the *backyard*.'},
      {from: 912, to: 1012, text: 'Girl! *Promise* her something!', speaker: 'Seu Dico'},
      {from: 1018, to: 1132, text: 'Coffee, tobacco... anything!', speaker: 'Seu Dico'},
      {from: 1150, to: 1245, text: 'And then the whistling *stopped*.'},
      {from: 1252, to: 1345, text: 'Right outside her *window*.'},
      {from: 1362, to: 1440, text: "Fine... I'll give you some *coffee* tomorrow.", speaker: 'Lúcia'},
    ],
  },
};

// Legendas seguem o tempo real de cada fala gravada (timing.json, gerado por audio/split_voice.py)
const T = timing as Record<Lang, Record<string, {from: number; to: number}>>;
export const TEXT = Object.fromEntries(
  (Object.keys(BASE) as Lang[]).map((lang) => [
    lang,
    {
      ...BASE[lang],
      cues: BASE[lang].cues
        .map((c, i) => (T[lang][i] ? {...c, from: T[lang][i].from, to: T[lang][i].to} : c))
        // nunca duas legendas ao mesmo tempo
        .map((c, i, all) => (all[i + 1] ? {...c, to: Math.min(c.to, all[i + 1].from - 2)} : c)),
    },
  ]),
) as typeof BASE;
