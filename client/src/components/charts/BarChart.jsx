import { useState } from 'react';

export default function BarChart({
  data = [],
  title = 'Category breakdown',
  subtitle = '',
  horizontal = true,
  height = 240,
  valuePrefix = '',
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  if (!data || data.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 text-center text-muted text-sm">
        No data available
      </div>
    );
  }

  const maxVal = Math.max(...data.map((d) => Number(d.value) || 0), 10);

  return (
    <div className="rounded-xl border border-border bg-card p-5 card-rest space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
      </div>

      {horizontal ? (
        <div className="space-y-3 py-1">
          {data.map((item, index) => {
            const val = Number(item.value) || 0;
            const pct = Math.min(100, Math.max(4, (val / maxVal) * 100));
            const isHovered = hoveredIndex === index;
            const barColor = item.color || (index === 0 ? '#0f766e' : '#5e554a');

            return (
              <div
                key={index}
                className="space-y-1.5 cursor-pointer"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={`truncate transition-colors duration-150 ${
                      isHovered ? 'font-medium text-brand' : 'font-medium text-ink'
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="font-mono font-medium tabular-nums text-ink shrink-0 ml-2">
                    {valuePrefix}
                    {val.toLocaleString()}
                  </span>
                </div>

                <div className="h-2.5 w-full rounded-sm bg-surface overflow-hidden">
                  <div
                    className="h-full rounded-sm transition-opacity duration-150"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: barColor,
                      opacity: hoveredIndex === null || isHovered ? 1 : 0.45,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="relative w-full pt-4" style={{ height }}>
          <div className="h-full flex items-end justify-between gap-3 pb-6 border-b border-border">
            {data.map((item, index) => {
              const val = Number(item.value) || 0;
              const pct = Math.min(100, Math.max(4, (val / maxVal) * 100));
              const isHovered = hoveredIndex === index;
              const barColor = item.color || (index === 0 ? '#0f766e' : '#5e554a');

              return (
                <div
                  key={index}
                  className="flex-1 h-full flex flex-col justify-end items-center group cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  <span
                    className={`font-mono text-[11px] font-medium tabular-nums mb-1 transition-opacity duration-150 ${
                      isHovered ? 'opacity-100 text-brand' : 'opacity-0 group-hover:opacity-100 text-muted'
                    }`}
                  >
                    {valuePrefix}
                    {val}
                  </span>

                  <div
                    className="w-full max-w-[40px] bg-surface rounded-t-md overflow-hidden flex flex-col justify-end"
                    style={{ height: '100%' }}
                  >
                    <div
                      className="w-full rounded-t-md transition-opacity duration-150"
                      style={{
                        height: `${pct}%`,
                        backgroundColor: barColor,
                        opacity: hoveredIndex === null || isHovered ? 1 : 0.45,
                      }}
                    />
                  </div>

                  <span className="text-[11px] font-mono text-muted mt-2 truncate w-full text-center">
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
