import React from 'react';

interface SparklineProps {
  data: number[];
  color?: string; // e.g. '#F59E0B' (Amber), '#06B6D4' (Cyan), '#10B981' (Emerald)
  height?: number;
  width?: number;
  strokeWidth?: number;
  fillOpacity?: number;
  className?: string;
}

export const Sparkline: React.FC<SparklineProps> = ({
  data,
  color = '#F59E0B',
  height = 24,
  width = 80,
  strokeWidth = 1.75,
  fillOpacity = 0.15,
  className = ''
}) => {
  if (!data || data.length < 2) {
    return (
      <div
        style={{ width, height }}
        className={`bg-slate-950/40 rounded border border-slate-800/40 flex items-center justify-center ${className}`}
      >
        <span className="text-[10px] text-slate-600 font-mono">--</span>
      </div>
    );
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min === 0 ? 1 : max - min;
  const padding = 2;
  const innerHeight = height - padding * 2;
  const step = (width - padding * 2) / (data.length - 1);

  const points = data.map((val, idx) => {
    const x = padding + idx * step;
    const y = height - padding - ((val - min) / range) * innerHeight;
    return { x, y };
  });

  const pathD = points.reduce((acc, pt, idx) => {
    return idx === 0 ? `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}` : `${acc} L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
  }, '');

  const areaD = `${pathD} L ${(padding + (data.length - 1) * step).toFixed(1)} ${height} L ${padding} ${height} Z`;

  const gradientId = `spark-grad-${Math.abs(
    data.reduce((a, b) => (a * 31 + b) % 100000, 7)
  )}-${color.replace('#', '')}`;

  return (
    <svg
      width={width}
      height={height}
      className={`overflow-visible select-none shrink-0 ${className}`}
      viewBox={`0 0 ${width} ${height}`}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity={fillOpacity} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#${gradientId})`} />
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {points.length > 0 && (
        <circle
          cx={points[points.length - 1].x}
          cy={points[points.length - 1].y}
          r={2}
          fill={color}
          className="animate-pulse"
        />
      )}
    </svg>
  );
};
