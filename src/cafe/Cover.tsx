import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Shot} from './Episode';
import {P} from './sets';
import DATA from '../../series/aurora.json';

const D = DATA as any;
const PICK: Record<string, [number, string]> = {
  '1': [4, 'ELE VEIO PARA DEMITIR A EQUIPE DELA'],
  '2': [5, '3 DA MANHÃ. SÓ NÓS DOIS NO ANDAR.'],
  '3': [7, 'ELA ACHOU MINHA ASSINATURA'],
  '4': [0, 'SEIS ANOS. E EU TRAÍ ELA.'],
  '5': [4, 'SEXTA, 9H. O PROJETOR LIGOU.'],
};

/** Capa vertical 1080x1920 de cada parte: cena da própria parte + selo do crachá + frase de impacto. */
export const AuroraCover: React.FC<{part: string}> = ({part}) => {
  const [i, hook] = PICK[part];
  const shot = D.parts[part].lines[i][2];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Shot shot={{...shot, zoom: [shot.zoom[1], shot.zoom[1]], people: shot.people.map((p: any) => ({...p, talk: false}))}} dur={1} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(20,10,12,0.85) 100%)'}} />
      <AbsoluteFill style={{padding: '170px 70px', alignItems: 'flex-start'}}>
        <div style={{transform: 'rotate(-3deg)', background: P.cream, borderRadius: 20, overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.5)'}}>
          <div style={{background: P.black, color: P.cream, fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: 64, letterSpacing: 14, padding: '10px 34px'}}>PROJETO AURORA</div>
          <div style={{color: P.red, fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: 52, letterSpacing: 10, padding: '8px 34px'}}>PARTE {part}{part === '5' ? ' · FINAL' : ''}</div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 300}}>
        <div style={{width: 940, textAlign: 'center', fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: 104, lineHeight: 1.05, color: P.cream, textShadow: '0 6px 30px rgba(0,0,0,0.9)'}}>
          {hook.split(' ').map((w, k) => (
            <span key={k} style={{color: k === hook.split(' ').length - 1 ? '#ff4a3d' : P.cream}}>{w} </span>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
