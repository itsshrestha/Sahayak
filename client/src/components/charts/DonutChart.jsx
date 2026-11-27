import { useState } from 'react';

const DEFAULT_PALETTE = ['#0f766e', '#5e554a', '#b45309', '#9b8f80', '#1f1b16'];

export default function DonutChart({
  data = [],
  title = 'Breakdown',
  subtitle = '',
  centerMetric = '',
  centerLabel = '',
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  if (!data || data.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 text-center text-muted text-sm">
        No data available
      </div>
    );
  }

  const total = data.reduce((acc, item) => acc + (Number(item.value) || 0), 0);
  const size = 192;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let accumulatedPercent = 0;
  const slices = data.map((item, index) => {
    const value = Number(item.value) || 0;
    const percent = total > 0 ? value / total : 0;
    const strokeDasharray = `${percent * circumference} ${circumference}`;
    const strokeDashoffset = -accumulatedPercent * circumference;
    accumulatedPercent += percent;

    return {
      ...item,
      value,
      percent,
      strokeDasharray,
      strokeDashoffset,
      color: item.color || DEFAULT_PALETTE[index % DEFAULT_PALETTE.length],
    };
  });

  const activeSlice = hoveredIndex !== null ? slices[hoveredIndex] : null;

  return (
    <div className="rounded-xl border border-border bg-card p-5 card-rest space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-2">
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="transform -rotate-90 overflow-visible"
          >
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke="rgba(31, 27, 22, 0.08)"
              strokeWidth={strokeWidth}
            />

            {slices.map((slice, index) => {
              const isHovered = hoveredIndex === index;
              return (
                <circle
                  key={index}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="transparent"
                  stroke={slice.color}
                  strokeWidth={isHovered ? strokeWidth + 3 : strokeWidth}
                  strokeDasharray={slice.strokeDasharray}
                  strokeDashoffset={slice.strokeDashoffset}
                  strokeLinecap="butt"
                  className="transition-opacity duration-150 cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  opacity={hoveredIndex === null || isHovered ? 1 : 0.4}
                />
              );
            })}
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none p-4">
            <span className="font-mono text-xl font-medium tabular-nums text-ink leading-none">
              {activeSlice
                ? `${Math.round(activeSlice.percent * 100)}%`
                : centerMetric || total.toLocaleString()}
            </span>
            <span className="text-xs text-muted mt-1 max-w-[110px] truncate">
              {activeSlice ? activeSlice.label : centerLabel || 'Total'}
            </span>
          </div>
        </div>

        <div className="flex-1 w-full space-y-1.5">
          {slices.map((slice, index) => {
            const isHovered = hoveredIndex === index;
            const pct = Math.round(slice.percent * 100);
            return (
              <div
                key={index}
                className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-colors duration-150 ${isHovered ? 'bg-surface' : 'hover:bg-surface/60'
                  }`}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-2.5 w-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: slice.color }}
                  />
                  <span className="text-ink truncate font-medium">{slice.label}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                  <span className="font-medium text-ink">{slice.value.toLocaleString()}</span>
                  <span className="text-muted">({pct}%)</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
