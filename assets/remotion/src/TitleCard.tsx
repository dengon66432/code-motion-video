import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { theme } from './theme';

type Props = { title?: string; subtitle?: string; variant?: 'cover' | 'intro' | 'outro' };

// Cover / intro / outro title card. The same component serves all three so the
// film opens and closes with one identity.
export const TitleCard: React.FC<Props> = ({
  title = 'MOTION',
  subtitle = '动效影片 · CODE-MADE FILM',
  variant = 'intro',
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });
  const exit = variant === 'outro' ? interpolate(frame, [durationInFrames - 20, durationInFrames], [1, 0.85], { extrapolateLeft: 'clamp' }) : 1;
  const letters = title.split('');
  const alpha = variant === 'cover' ? 1 : Math.min(1, frame / 8);

  return (
    <AbsoluteFill style={{ background: theme.bg, fontFamily: theme.font, overflow: 'hidden' }}>
      {/* glow */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, ${theme.cyan}22 0%, transparent 55%)` }} />
      {/* grid */}
      <AbsoluteFill style={{ opacity: 0.10, backgroundImage: `linear-gradient(${theme.cyan}22 1px, transparent 1px), linear-gradient(90deg, ${theme.cyan}22 1px, transparent 1px)`, backgroundSize: '80px 80px' }} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 24 }}>
        <div style={{ display: 'flex', gap: 6, transform: `scale(${0.92 + enter * 0.08})`, opacity: alpha }}>
          {letters.map((ch, i) => {
            const s = spring({ frame: frame - i * 3, fps, config: { damping: 16, stiffness: 140 } });
            return (
              <span key={i} style={{ color: theme.ink, fontSize: 150, fontWeight: 800, display: 'inline-block', transform: `translateY(${(1 - s) * 40}px)`, textShadow: `0 0 ${24 * s}px ${theme.cyan}` }}>{ch}</span>
            );
          })}
        </div>
        <div style={{ color: theme.cyan, fontSize: 34, letterSpacing: 6, opacity: interpolate(frame, [12, 30], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) * exit }}>
          {subtitle}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
