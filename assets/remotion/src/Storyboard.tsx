import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { REGISTRY } from './shots/registry';
import { theme } from './theme';

export type Shot = { recipe: string; durationInFrames: number; props?: Record<string, unknown> };

const Missing: React.FC<{ recipe: string }> = ({ recipe }) => (
  <AbsoluteFill style={{ background: theme.bg, alignItems: 'center', justifyContent: 'center', color: theme.orange, fontFamily: theme.font, fontSize: 40 }}>
    unknown recipe: {recipe}
  </AbsoluteFill>
);

// Render a storyboard of library shots in order. Pick slugs from
// references/shot-library.md; each is a component in ./shots/registry.ts.
export const Storyboard: React.FC<{ shots: Shot[] }> = ({ shots }) => {
  let from = 0;
  return (
    <AbsoluteFill style={{ background: theme.bg }}>
      {shots.map((s, i) => {
        const start = from;
        from += s.durationInFrames;
        const Comp = REGISTRY[s.recipe];
        return (
          <Sequence key={i} from={start} durationInFrames={s.durationInFrames}>
            {Comp ? <Comp {...(s.props || {})} /> : <Missing recipe={s.recipe} />}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
