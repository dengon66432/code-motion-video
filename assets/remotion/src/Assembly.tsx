import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { theme } from './theme';

export type Segment = { src: string; durationInFrames: number; startFrom?: number };

// Final assembly: place pre-rendered segments from ANY engine (HTML renderer,
// Manim, Blender) on one timeline. Drop the files into ./public and reference
// them with staticFile('...'). Remotion handles crossfades and overlays here.
export const Assembly: React.FC<{ segments: Segment[] }> = ({ segments }) => {
  let cursor = 0;
  return (
    <AbsoluteFill style={{ background: theme.bg }}>
      {segments.map((s, i) => {
        const from = cursor;
        cursor += s.durationInFrames;
        return (
          <Sequence key={i} from={from} durationInFrames={s.durationInFrames}>
            <OffthreadVideo src={staticFile(s.src)} startFrom={s.startFrom ?? 0} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
