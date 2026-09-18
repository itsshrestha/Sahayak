import { useState } from 'react';

/**
 * Interactive SVG Horizontal/Vertical Bar Chart with rounded bars,
 * gradient fill, gridlines, hover highlights, and axis labels.
 */
export default function BarChart({
  data = [],
  title = 'Category Popularity',
  subtitle = '',
  horizontal = true,
  height = 240,
  valuePrefix = '',
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  if (!data || data.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 text-center text-muted text-sm">
        No data available.
      </div>
    );
  }

  const maxVal = Math.max(...data.map((d) => Number(d.value) || 0), 10);

  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
      {/* Header */}
      <div>
        <h3 className="text-sm font-bold text-ink">{title}</h3>
        {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
      </div>

      {horizontal ? (
        /* Horizontal Bars */
        <div className="space-y-3 py-1">
          {data.map((item, index) => {
            const val = Number(item.value) || 0;
            const pct = Math.min(100, Math.max(4, (val / maxVal) * 100));
            const isHovered = hoveredIndex === index;
            const barColor = item.color || '#4f46e5';

            return (
              <div
                key={index}
                className="space-y-1 cursor-pointer"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className={`font-medium text-ink truncate ${isHovered ? 'font-bold text-brand' : ''}`}>
                    {item.label}
                  </span>
                  <span className="font-bold text-ink shrink-0 ml-2">
                    {valuePrefix}{val.toLocaleString()}
                  </span>
                </div>

                <div className="h-3.5 w-full rounded-full bg-surface overflow-hidden p-0.5">
                  <div
                    className="h-full rounded-full transition-all duration-300 relative"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: barColor,
                      opacity: hoveredIndex === null || isHovered ? 1 : 0.6,
                    }}
                  >
                    {isHovered && (
                      <div className="absolute inset-0 bg-white/20 rounded-full animate-pulse" />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Vertical Bars */
        <div className="relative w-full pt-4" style={{ height }}>
          <div className="h-full flex items-end justify-between gap-3 pb-6 border-b border-border">
            {data.map((item, index) => {
              const val = Number(item.value) || 0;
              const pct = Math.min(100, Math.max(4, (val / maxVal) * 100));
              const isHovered = hoveredIndex === index;
              const barColor = item.color || '#4f46e5';

              return (
                <div
                  key={index}
                  className="flex-1 h-full flex flex-col justify-end items-center group cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  <span
                    className={`text-[10px] font-bold mb-1 transition-opacity ${
                      isHovered ? 'opacity-100 text-brand' : 'opacity-0 group-hover:opacity-100 text-muted'
                    }`}
                  >
                    {valuePrefix}{val}
                  </span>

                  <div className="w-full max-w-[40px] bg-surface rounded-t-lg overflow-hidden flex flex-col justify-end" style={{ height: '100%' }}>
                    <div
                      className="w-full rounded-t-lg transition-all duration-300"
                      style={{
                        height: `${pct}%`,
                        backgroundColor: barColor,
                        opacity: hoveredIndex === null || isHovered ? 1 : 0.6,
                      }}
                    />
                  </div>

                  <span className="text-[10px] font-medium text-muted mt-2 truncate w-full text-center">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
