import { useState } from 'react';

/**
 * Interactive SVG Donut Breakdown Chart with center summary,
 * hover slice animation, percentages, and interactive legend.
 */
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
        No data available.
      </div>
    );
  }

  const total = data.reduce((acc, item) => acc + (Number(item.value) || 0), 0);
  const size = 200;
  const strokeWidth = 28;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  // Compute slice angles & dash offsets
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
      color: item.color || ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][index % 5],
    };
  });

  const activeSlice = hoveredIndex !== null ? slices[hoveredIndex] : null;

  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
      {/* Header */}
      <div>
        <h3 className="text-sm font-bold text-ink">{title}</h3>
        {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-2">
        {/* SVG Donut */}
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="transform -rotate-90 overflow-visible"
          >
            {/* Background ring */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke="var(--color-border, #f3f4f6)"
              strokeWidth={strokeWidth}
            />

            {/* Slices */}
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
                  strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={slice.strokeDasharray}
                  strokeDashoffset={slice.strokeDashoffset}
                  strokeLinecap="butt"
                  className="transition-all duration-200 cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  opacity={hoveredIndex === null || isHovered ? 1 : 0.4}
                />
              );
            })}
          </svg>

          {/* Center text overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none p-4">
            <span className="text-xl font-extrabold text-ink leading-none">
              {activeSlice
                ? `${Math.round(activeSlice.percent * 100)}%`
                : centerMetric || total.toLocaleString()}
            </span>
            <span className="text-[11px] font-medium text-muted mt-1 max-w-[100px] truncate">
              {activeSlice ? activeSlice.label : centerLabel || 'Total'}
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex-1 w-full space-y-2">
          {slices.map((slice, index) => {
            const isHovered = hoveredIndex === index;
            const pct = Math.round(slice.percent * 100);
            return (
              <div
                key={index}
                className={`flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer transition-colors ${
                  isHovered ? 'bg-surface font-semibold' : 'hover:bg-surface/60'
                }`}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-3 w-3 rounded-full shrink-0"
                    style={{ backgroundColor: slice.color }}
                  />
                  <span className="text-ink truncate font-medium">{slice.label}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-bold text-ink">{slice.value.toLocaleString()}</span>
                  <span className="text-muted text-[11px]">({pct}%)</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
