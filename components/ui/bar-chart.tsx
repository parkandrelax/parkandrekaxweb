export interface Bar {
  /** 0–100, treated as a percentage of the chart height. */
  value: number;
  /** CSS background for the bar (design uses specific tints). */
  color: string;
}

/** Simple vertical bar chart matching the design's inline bar rows. */
export function BarChart({
  bars,
  labels,
  height = 180,
  maxBarWidth,
  radius = 6,
}: {
  bars: Bar[];
  labels?: string[];
  height?: number;
  maxBarWidth?: number;
  radius?: number;
}) {
  return (
    <div>
      <div className="flex items-end gap-2" style={{ height }}>
        {bars.map((b, i) => (
          <div
            key={i}
            className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
          >
            <div
              className="w-full"
              style={{
                maxWidth: maxBarWidth,
                height: `${b.value}%`,
                background: b.color,
                borderRadius: `${radius}px ${radius}px 0 0`,
              }}
            />
            {labels ? (
              <div className="text-[11px] font-semibold text-faint">
                {labels[i]}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Thin progress meter (occupancy, location share). */
export function ProgressBar({
  pct,
  className = "",
  height = 8,
}: {
  pct: number;
  className?: string;
  height?: number;
}) {
  return (
    <div
      className={`overflow-hidden rounded-full bg-line ${className}`}
      style={{ height }}
    >
      <div className="h-full bg-grad" style={{ width: `${pct}%` }} />
    </div>
  );
}
