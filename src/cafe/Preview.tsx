import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Person} from './cast';
import {OpenSpace, GlassRoom, Copa, Elevator, Desk} from './sets';

export const CafePreview: React.FC<{k: string}> = ({k}) => (
  <AbsoluteFill>
    {k === 'a' ? (
      <>
        <OpenSpace />
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}>
          <g transform="translate(300,1380) scale(1.05)"><Person who="caio" e="smirk" look={1} /></g>
          <g transform="translate(790,1400) scale(1.0) scale(-1,1)"><Person who="marina" e="angry" talk look={1} seed={3} /></g>
        </svg>
      </>
    ) : k === 'b' ? (
      <>
        <Copa />
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}>
          <g transform="translate(430,1500) scale(1.25)"><Person who="lu" e="smirk" talk arm="cup" /></g>
        </svg>
      </>
    ) : k === 'c' ? (
      <>
        <GlassRoom screen="real" crowd />
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}>
          <g transform="translate(540,1560) scale(0.9)"><Person who="vera" e="angry" talk /></g>
        </svg>
      </>
    ) : (
      <>
        <Elevator open={0.6} />
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}>
          <g transform="translate(540,1500) scale(1.2)"><Person who="marina" e="smile" arm="down" /></g>
        </svg>
      </>
    )}
  </AbsoluteFill>
);
