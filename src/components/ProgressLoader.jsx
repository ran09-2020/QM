import React, { useState, useEffect } from 'react';

/**
 * Circular percentage progress indicator for loading states.
 * If `progress` (0-100) is omitted, smoothly eases up to 92% while mounted.
 */
export default function ProgressLoader({ label = 'טוען...', progress, size = 76 }) {
  const [autoProgress, setAutoProgress] = useState(8);

  useEffect(() => {
    if (typeof progress === 'number') return;
    const timer = setInterval(() => {
      setAutoProgress((prev) => {
        if (prev >= 92) return prev;
        const step = Math.max(1, Math.round((95 - prev) * 0.14));
        return Math.min(92, prev + step);
      });
    }, 120);
    return () => clearInterval(timer);
  }, [progress]);

  const pct = Math.min(100, Math.max(0, Math.round(typeof progress === 'number' ? progress : autoProgress)));
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--accent-color, #588157)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 150ms ease-out' }}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: Math.round(size * 0.22),
            fontWeight: 700,
            color: 'var(--text-primary, #344e41)',
            direction: 'ltr',
          }}
        >
          {pct}%
        </div>
      </div>
      {label && (
        <span style={{ fontSize: '0.95rem', color: '#64748b', fontWeight: 500 }}>
          {label}
        </span>
      )}
    </div>
  );
}
