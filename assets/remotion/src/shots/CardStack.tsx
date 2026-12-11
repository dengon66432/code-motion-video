import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { theme } from '../theme';
import { prog, easeOutCubic, lerp } from './lib';

// Recipe: card-stack — cards spring up from below into a stack, then fan out
// into a 3D arc.
export const CardStack: React.FC<{ cards?: string[] }> = ({
  cards = ['01', '02', '03', '04', '05', '06', '07', '08'],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = cards.length;
  const fanStart = fps * 1.3;
  const fe = easeOutCubic(prog(frame, fanStart, fanStart + fps * 0.9));
  return (
    <AbsoluteFill style={{ background: theme.bg, fontFamily: theme.font }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 60%, ${theme.cyan}14, transparent 60%)` }} />
      {cards.map((c, i) => {
        const enter = spring({ frame: frame - i * 3.2, fps, config: { damping: 18, stiffness: 120 } });
        const col = i - (n - 1) / 2;
        const x = lerp(col * 8, col * 150, fe);
        const rot = lerp(col * 1.2, col * 5, fe);
        const y = lerp(0, -Math.abs(col) * 6, fe);
        return (
          <div key={i} style={{
            position: 'absolute', left: '50%', top: '50%', width: 240, height: 320, marginLeft: -120, marginTop: -160,
            transform: `translate(${x}px, ${y + (1 - enter) * 420}px) rotate(${rot}deg)`, opacity: enter,
            background: 'linear-gradient(160deg,#0d2530,#081820)', border: `1px solid ${theme.cyan}66`, borderRadius: 18,
            boxShadow: `0 20px 50px rgba(0,0,0,.5), inset 0 0 30px ${theme.cyan}22`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: theme.ink, fontSize: 34, fontWeight: 700,
          }}>{c}</div>
        );
      })}
    </AbsoluteFill>
  );
};
