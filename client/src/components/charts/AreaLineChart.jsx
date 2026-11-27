import { useState, useId } from 'react';

export default function AreaLineChart({
  data = [],
  title = 'Trend overview',
  subtitle = '',
  color = '#0f766e',
  valuePrefix = '',
  height = 240,
  timeRanges = ['7D', '30D', '12M'],
  onRangeChange,
}) {
  const [selectedRange, setSelectedRange] = useState(timeRanges[0] || '30D');
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const gradientId = useId();

  if (!data || data.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 text-center text-muted text-sm">
        No data available for chart
      </div>
    );
  }

  const paddingX = 48;
  const paddingY = 28;
  const width = 600;
  const chartWidth = width - paddingX * 2;
  const chartHeight = height - paddingY * 2;

  const values = data.map((d) => Number(d.value) || 0);
  const maxVal = Math.max(...values, 10);
  const minVal = 0;

  const points = data.map((d, index) => {
    const x = paddingX + (index / Math.max(data.length - 1, 1)) * chartWidth;
    const y = paddingY + chartHeight - ((d.value - minVal) / (maxVal - minVal)) * chartHeight;
    return { x, y, label: d.label, value: d.value };
  });

  function createBezierPath(pts) {
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;

    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i === 0 ? i : i - 1];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    return d;
  }

  const pathD = createBezierPath(points);
  const areaD = points.length
    ? `${pathD} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`
    : '';

  const yTicks = [0, 0.5, 1].map((pct) => {
    const val = minVal + pct * (maxVal - minVal);
    const y = paddingY + chartHeight - pct * chartHeight;
    return { val: Math.round(val), y };
  });

  function handleRangeClick(range) {
    setSelectedRange(range);
    if (onRangeChange) onRangeChange(range);
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5 card-rest space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-ink">{title}</h3>
          {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
        </div>

        {timeRanges.length > 0 && (
          <div className="flex items-center gap-1 rounded-lg border border-border bg-surface p-1">
            {timeRanges.map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => handleRangeClick(range)}
                className={`px-2.5 py-1 font-mono text-xs rounded-md transition-colors duration-150 ${
                  selectedRange === range
                    ? 'bg-card text-ink border border-border font-medium'
                    : 'text-muted hover:text-ink border border-transparent'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="relative w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
          onMouseLeave={() => setHoveredPoint(null)}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.18" />
              <stop offset="100%" stopColor={color} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {yTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={paddingX}
                y1={tick.y}
                x2={width - paddingX}
                y2={tick.y}
                stroke="rgba(31, 27, 22, 0.08)"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <text
                x={paddingX - 8}
                y={tick.y + 3}
                fill="#6b6257"
                fontSize="11"
                textAnchor="end"
                className="font-mono tabular-nums"
              >
                {valuePrefix}
                {tick.val >= 1000 ? `${(tick.val / 1000).toFixed(1)}k` : tick.val}
              </text>
            </g>
          ))}

          <path d={areaD} fill={`url(#${gradientId})`} />

          <path
            d={pathD}
            fill="none"
            stroke={color}
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {hoveredPoint && (
            <line
              x1={hoveredPoint.x}
              y1={paddingY}
              x2={hoveredPoint.x}
              y2={height - paddingY}
              stroke={color}
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          )}

          {points.map((pt, i) => {
            const isHovered = hoveredPoint?.x === pt.x;
            return (
              <g
                key={i}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredPoint(pt)}
              >
                <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                {isHovered && (
                  <circle cx={pt.x} cy={pt.y} r="7" fill={color} opacity="0.16" />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? '4.5' : '3'}
                  fill={isHovered ? '#fdfbf7' : color}
                  stroke={color}
                  strokeWidth={isHovered ? '2.5' : '1.5'}
                />

                {(i === 0 || i === points.length - 1 || i % Math.ceil(points.length / 6) === 0) && (
                  <text
                    x={pt.x}
                    y={height - 6}
                    fill="#6b6257"
                    fontSize="11"
                    textAnchor="middle"
                    className="font-mono"
                  >
                    {pt.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {hoveredPoint && (
          <div
            className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-full rounded-lg bg-ink px-3 py-1.5 text-xs text-[#fdfbf7] popover-shadow border border-border-strong z-20"
            style={{
              left: `${(hoveredPoint.x / width) * 100}%`,
              top: `${(hoveredPoint.y / height) * 100 - 12}%`,
            }}
          >
            <p className="text-xs text-[#d6cfc3]">{hoveredPoint.label}</p>
            <p className="font-mono font-medium text-sm tabular-nums text-[#fdfbf7]">
              {valuePrefix}
              {typeof hoveredPoint.value === 'number'
                ? hoveredPoint.value.toLocaleString()
                : hoveredPoint.value}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
