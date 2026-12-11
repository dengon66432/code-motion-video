import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { theme } from '../theme';
import { prog, easeOutCubic, lerp } from './lib';

// Recipe: brand-frame-snap — a thick brand-colour frame grows around the screen,
// then hard-flips colour as the label arrives.
export const BrandFrameSnap: React.FC<{ label?: string }> = ({ label = 'YOUR PRODUCT' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const grow = easeOutCubic(prog(frame, 0, fps * 0.7));
  const flip = frame > fps * 1.1;
  const inset = lerp(46, 1.5, grow);
  const border = lerp(2, 20, grow);
  const color = flip ? theme.ink : theme.cyan;
  return (
    <AbsoluteFill style={{ background: theme.bg, fontFamily: theme.font, alignItems: 'center', justifyContent: 'center' }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, ${theme.cyan}12, transparent 60%)` }} />
      <div style={{
        position: 'absolute', inset: `${inset}%`, border: `${border}px solid ${color}`,
        borderRadius: lerp(30, 6, grow), boxShadow: `inset 0 0 60px ${color}33`,
      }} />
      <div style={{ color, fontSize: 84, fontWeight: 800, letterSpacing: 4, opacity: grow, transform: `scale(${lerp(0.9, 1, grow)})` }}>{label}</div>
    </AbsoluteFill>
  );
};
