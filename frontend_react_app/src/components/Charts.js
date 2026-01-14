import React, { useMemo } from "react";

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

// PUBLIC_INTERFACE
export function BarChart({ values, labels, height = 140, color = "#3b82f6" }) {
  /** Simple SVG bar chart for small datasets (no external libraries). */
  const safeVals = Array.isArray(values) ? values : [];
  const max = Math.max(1, ...safeVals.map((v) => Number(v || 0)));

  const { bars } = useMemo(() => {
    const w = 520;
    const pad = 18;
    const innerW = w - pad * 2;
    const gap = 8;
    const bw = safeVals.length ? (innerW - gap * (safeVals.length - 1)) / safeVals.length : innerW;

    const barsCalc = safeVals.map((v, i) => {
      const h = (Number(v || 0) / max) * (height - pad * 2);
      const x = pad + i * (bw + gap);
      const y = height - pad - h;
      return { x, y, w: bw, h };
    });

    return { bars: barsCalc };
  }, [safeVals, max, height]);

  return (
    <div className="ChartWrap" role="img" aria-label="Bar chart">
      <svg viewBox={`0 0 520 ${height}`} width="100%" height={height}>
        <rect x="0" y="0" width="520" height={height} fill="transparent" />
        <line x1="18" y1={height - 18} x2="502" y2={height - 18} stroke="rgba(107,114,128,0.35)" />
        {bars.map((b, idx) => (
          <g key={idx}>
            <rect
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              rx="10"
              fill={color}
              opacity="0.9"
            />
          </g>
        ))}
      </svg>

      {labels?.length ? (
        <div className="ChartLegend">
          {labels.map((l, i) => (
            <span className="LegendItem" key={i}>
              <span className="LegendDot" style={{ background: color, opacity: clamp((i + 1) / labels.length, 0.35, 1) }} />
              {l}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

// PUBLIC_INTERFACE
export function LineChart({ points, height = 160, stroke = "#06b6d4" }) {
  /** Simple SVG line chart; points = [{xLabel, y}] */
  const safe = Array.isArray(points) ? points : [];
  const maxY = Math.max(1, ...safe.map((p) => Number(p.y || 0)));
  const minY = Math.min(0, ...safe.map((p) => Number(p.y || 0)));

  const path = useMemo(() => {
    const w = 520;
    const pad = 18;
    const innerW = w - pad * 2;
    const innerH = height - pad * 2;

    if (safe.length === 0) return "";

    const xStep = safe.length === 1 ? 0 : innerW / (safe.length - 1);

    const scaleY = (y) => {
      const r = maxY - minY || 1;
      const t = (Number(y) - minY) / r;
      return pad + (1 - t) * innerH;
    };

    return safe
      .map((p, i) => {
        const x = pad + i * xStep;
        const y = scaleY(p.y);
        return `${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
      })
      .join(" ");
  }, [safe, maxY, minY, height]);

  return (
    <div className="ChartWrap" role="img" aria-label="Line chart">
      <svg viewBox={`0 0 520 ${height}`} width="100%" height={height}>
        <rect x="0" y="0" width="520" height={height} fill="transparent" />
        <line x1="18" y1={height - 18} x2="502" y2={height - 18} stroke="rgba(107,114,128,0.35)" />
        {path ? (
          <>
            <path d={path} fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
            {safe.map((p, i) => {
              const w = 520;
              const pad = 18;
              const innerW = w - pad * 2;
              const xStep = safe.length === 1 ? 0 : innerW / (safe.length - 1);
              const x = pad + i * xStep;

              const innerH = height - pad * 2;
              const r = maxY - minY || 1;
              const t = (Number(p.y) - minY) / r;
              const y = pad + (1 - t) * innerH;

              return <circle key={i} cx={x} cy={y} r="5" fill={stroke} opacity="0.95" />;
            })}
          </>
        ) : (
          <text x="18" y="34" fill="rgba(107,114,128,0.9)" fontSize="12">
            Not enough data yet.
          </text>
        )}
      </svg>

      {safe.length ? (
        <div className="ChartLegend">
          {safe.map((p, i) => (
            <span className="LegendItem" key={i}>
              <span className="LegendDot" style={{ background: stroke }} />
              {p.xLabel}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
