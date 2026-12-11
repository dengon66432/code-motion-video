import React from 'react';
import { Composition } from 'remotion';
import { TitleCard } from './TitleCard';
import { Assembly, Segment } from './Assembly';
import { Storyboard, Shot } from './Storyboard';
import { theme } from './theme';

// Edit defaultProps.spans to match your real cut. Durations are in frames.
const segments: Segment[] = [
  // { src: 'segments/intro.mp4', durationInFrames: 90 },
  // { src: 'segments/body.mp4', durationInFrames: 240 },
  // { src: 'segments/math.mp4', durationInFrames: 180 },
  // { src: 'segments/outro.mp4', durationInFrames: 90 },
];

// Storyboard built from references/shot-library.md slugs. Swap recipes/copy here.
const exampleShots: Shot[] = [
  { recipe: 'brand-frame-snap', durationInFrames: 45, props: { label: 'YOUR PRODUCT' } },
  { recipe: 'assemble-then-type-flyin', durationInFrames: 60, props: { text: 'MOTION', subtitle: '用代码做动效' } },
  { recipe: 'card-stack', durationInFrames: 75, props: { cards: ['Capture', 'Storyboard', 'Animate', 'Render', 'QA', 'Ship'] } },
  { recipe: 'spotlight-sweep', durationInFrames: 45, props: { text: 'Ship it', subtitle: '全程代码生成' } },
  { recipe: 'fui-hud-moves', durationInFrames: 60, props: { label: 'TARGET LOCKED / 目标锁定' } },
];

export const Root: React.FC = () => (
  <>
    <Composition id="Cover" component={TitleCard} width={theme.width} height={theme.height} fps={theme.fps}
      durationInFrames={1} defaultProps={{ variant: 'cover' as const }} />
    <Composition id="Intro" component={TitleCard} width={theme.width} height={theme.height} fps={theme.fps}
      durationInFrames={90} defaultProps={{ variant: 'intro' as const }} />
    <Composition id="Outro" component={TitleCard} width={theme.width} height={theme.height} fps={theme.fps}
      durationInFrames={90} defaultProps={{ variant: 'outro' as const, subtitle: 'THANKS FOR WATCHING' }} />
    <Composition id="Storyboard" component={Storyboard} width={theme.width} height={theme.height} fps={theme.fps}
      durationInFrames={exampleShots.reduce((a, s) => a + s.durationInFrames, 0)}
      defaultProps={{ shots: exampleShots } as any} />
    <Composition id="Assembly" component={Assembly} width={theme.width} height={theme.height} fps={theme.fps}
      durationInFrames={Math.max(1, segments.reduce((a, s) => a + s.durationInFrames, 0)) || 300}
      defaultProps={{ segments }} />
  </>
);
