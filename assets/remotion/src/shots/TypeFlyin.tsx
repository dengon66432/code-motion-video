import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { theme } from '../theme';

// Recipe: assemble-then-type-flyin — each character arrives from deep 3D space
// with its own rotation and settles into position.
export const TypeFlyin: React.FC<{ text?: string; subtitle?: string }> = ({
  text = 'MOTION',
  subtitle = '用代码做动效',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chars = text.split('');
  return (
    <AbsoluteFill style={{ background: theme.bg, alignItems: 'center', justifyContent: 'center', fontFamily: theme.font, perspective: 1000, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 55%, ${theme.cyan}22, transparent 55%)` }} />
      <div style={{ display: 'flex', gap: 4 }}>
        {chars.map((ch, i) => {
          const s = spring({ frame: frame - i * 2.4, fps, config: { damping: 16, stiffness: 140 } });
          return (
            <span key={i} style={{
              fontSize: 160, fontWeight: 800, color: theme.ink, display: 'inline-block',
              opacity: s, transform: `translateZ(${(1 - s) * -700}px) rotateY(${(1 - s) * 60}deg)`,
              textShadow: `0 0 ${30 * s}px ${theme.cyan}`,
            }}>{ch}</span>
          );
        })}
      </div>
      <div style={{
        marginTop: 30, fontSize: 32, letterSpacing: 10, color: theme.cyan,
        opacity: spring({ frame: frame - chars.length * 2.4 - 4, fps, config: { damping: 200 } }),
      }}>{subtitle}</div>
    </AbsoluteFill>
  );
};
