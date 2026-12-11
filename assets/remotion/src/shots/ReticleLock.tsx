import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { theme } from '../theme';
import { prog, easeOutCubic, easeOutBack, lerp } from './lib';

// Recipe: fui-hud-moves — a reticle assembles itself around a target and locks.
export const ReticleLock: React.FC<{ label?: string }> = ({ label = 'TARGET LOCKED / 目标锁定' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const draw = easeOutCubic(prog(frame, 0, fps * 0.8));
  const lock = prog(frame, fps * 0.8, fps * 1.4);
  const ls = lerp(1.4, 1, easeOutBack(lock));
  const cx = 960, cy = 540, R = 300, C = 2 * Math.PI * R;
  const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  const b = 250, arm = 46;
  return (
    <AbsoluteFill style={{ background: theme.bg, fontFamily: theme.font }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, ${theme.cyan}18, transparent 60%)` }} />
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={theme.cyan} strokeWidth={3}
          strokeDasharray={C} strokeDashoffset={(1 - draw) * C} opacity={0.9}
          style={{ filter: `drop-shadow(0 0 10px ${theme.cyan})` }} />
        <circle cx={cx} cy={cy} r={R * 0.72} fill="none" stroke={theme.cyan} strokeWidth={2}
          strokeDasharray={C * 0.72} strokeDashoffset={(1 - easeOutCubic(prog(frame, fps * 0.2, fps * 1.0))) * C * 0.72} opacity={0.5} />
        <g transform={`translate(${cx} ${cy}) scale(${ls}) translate(${-cx} ${-cy})`} opacity={lock}>
          {corners.map(([sx, sy], i) => {
            const x = cx + sx * b, y = cy + sy * b;
            return <path key={i} d={`M ${x - sx * arm} ${y} L ${x} ${y} L ${x} ${y - sy * arm}`} fill="none"
              stroke={theme.cyan} strokeWidth={4} style={{ filter: `drop-shadow(0 0 10px ${theme.cyan})` }} />;
          })}
          <line x1={cx - 26} y1={cy} x2={cx - 8} y2={cy} stroke={theme.cyan} strokeWidth={2} />
          <line x1={cx + 8} y1={cy} x2={cx + 26} y2={cy} stroke={theme.cyan} strokeWidth={2} />
          <line x1={cx} y1={cy - 26} x2={cx} y2={cy - 8} stroke={theme.cyan} strokeWidth={2} />
          <line x1={cx} y1={cy + 8} x2={cx} y2={cy + 26} stroke={theme.cyan} strokeWidth={2} />
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: cy - 128, textAlign: 'center', color: theme.orange, fontSize: 44, fontWeight: 800, letterSpacing: 5, opacity: lock }}>{label}</div>
    </AbsoluteFill>
  );
};
