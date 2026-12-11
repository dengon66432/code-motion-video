import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { theme } from '../theme';

// Recipe: blur-slide — title words rise into place on one shared ease,
// offset + blur + opacity converge together; subtitle follows.
export const BlurSlide: React.FC<{ text?: string; subtitle?: string }> = ({
  text = 'MAKE IT MOVE',
  subtitle = '动效影片 · CODE-MADE FILM',
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const words = text.split(' ');
  return (
    <AbsoluteFill style={{ background: theme.bg, alignItems: 'center', justifyContent: 'center', fontFamily: theme.font }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, ${theme.cyan}1f, transparent 60%)` }} />
      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 1500, padding: '0 8%' }}>
        {words.map((w, i) => {
          const s = spring({ frame: frame - i * 4, fps, config: { damping: 200, stiffness: 100 } });
          return (
            <span key={i} style={{
              fontSize: 118, fontWeight: 800, color: theme.ink, opacity: s,
              transform: `translateY(${(1 - s) * 60}px)`, filter: `blur(${(1 - s) * 10}px)`,
              textShadow: `0 0 30px ${theme.cyan}80`,
            }}>{w}</span>
          );
        })}
      </div>
      <div style={{
        marginTop: 34, fontSize: 30, letterSpacing: 8, color: theme.cyan,
        opacity: interpolate(frame, [durationInFrames * 0.35, durationInFrames * 0.55], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
      }}>{subtitle}</div>
    </AbsoluteFill>
  );
};
