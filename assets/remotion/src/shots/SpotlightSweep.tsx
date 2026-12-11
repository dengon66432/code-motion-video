import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { theme } from '../theme';

// Recipe: spotlight-sweep — a stage light sweeps across the title twice and locks lit.
export const SpotlightSweep: React.FC<{ text?: string; subtitle?: string }> = ({
  text = 'Spotlight',
  subtitle = '',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cycle = (frame / (fps * 1.2)) % 1;
  const x = 18 + 64 * (0.5 - 0.5 * Math.cos(cycle * Math.PI * 2));
  const base = { position: 'absolute' as const, fontSize: 150, fontWeight: 800, fontFamily: theme.font, whiteSpace: 'nowrap' as const };
  return (
    <AbsoluteFill style={{ background: theme.bg, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ ...base, color: theme.ink, opacity: 0.18 }}>{text}</div>
      <div style={{
        ...base, color: theme.ink, textShadow: `0 0 40px ${theme.cyan}`,
        WebkitMaskImage: `radial-gradient(circle at ${x}% 50%, #000 0 16%, transparent 34%)`,
        maskImage: `radial-gradient(circle at ${x}% 50%, #000 0 16%, transparent 34%)`,
      }}>{text}</div>
      {subtitle ? (
        <div style={{ position: 'absolute', top: '64%', color: theme.cyan, fontSize: 30, letterSpacing: 6, fontFamily: theme.font }}>{subtitle}</div>
      ) : null}
    </AbsoluteFill>
  );
};
