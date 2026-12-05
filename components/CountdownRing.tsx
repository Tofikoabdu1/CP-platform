import React from 'react';

interface CountdownRingProps {
  secondsRemaining: number;
  totalSeconds: number;
  size?: 'sm' | 'lg';
  isActive?: boolean;
}

export function formatMmSs(seconds: number, padMinutes = false): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  const minStr = padMinutes ? String(mins).padStart(2, '0') : String(mins);
  return `${minStr}:${String(secs).padStart(2, '0')}`;
}

export function CountdownRing({
  secondsRemaining,
  totalSeconds,
  size = 'sm',
  isActive = true,
}: CountdownRingProps) {
  const isLg = size === 'lg';
  const viewBox = isLg ? 64 : 56;
  const center = viewBox / 2;
  const radius = isLg ? 28 : 24;
  const strokeWidth = isLg ? 5 : 4;
  const circumference = 2 * Math.PI * radius;
  const ratio =
    totalSeconds > 0
      ? Math.max(0, Math.min(1, secondsRemaining / totalSeconds))
      : 0;
  const dashOffset = circumference * (1 - ratio);

  return (
    <div
      className={`relative shrink-0 flex items-center justify-center ${
        isLg ? 'w-16 h-16' : 'w-14 h-14'
      }`}
    >
      <svg
        className={`${isLg ? 'w-16 h-16' : 'w-14 h-14'} -rotate-90`}
        viewBox={`0 0 ${viewBox} ${viewBox}`}
        aria-hidden="true"
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#262636"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={isActive ? '#22F57A' : '#5F5D64'}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference.toFixed(1)}
          strokeDashoffset={dashOffset.toFixed(1)}
          strokeLinecap="round"
          className="transition-[stroke-dashoffset] duration-300 ease-linear"
        />
      </svg>
      <span
        className={`absolute font-code text-on-surface tabular-nums ${
          isLg ? 'text-code-md' : 'text-label-sm'
        }`}
      >
        {isActive ? formatMmSs(secondsRemaining) : '0:00'}
      </span>
    </div>
  );
}
