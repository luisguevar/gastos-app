"use client";

import { useState } from "react";
import { formatCurrency } from "@/lib/format";

const R = 40;
const C = 2 * Math.PI * R;

type Slice = { name: string; monto: number; color: string };

export function DonutChart({
  items,
  total,
  centerLabel,
}: {
  items: Slice[];
  total: number;
  centerLabel: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  let acc = 0;
  const segs = items.map((it) => {
    const frac = total > 0 ? it.monto / total : 0;
    const seg = { ...it, dash: frac * C, offset: -acc * C, pct: Math.round(frac * 100) };
    acc += frac;
    return seg;
  });
  const h = hover !== null ? segs[hover] : null;

  return (
    <div
      className="vlt-dona-wrap"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
      }}
      onMouseLeave={() => setHover(null)}
    >
      <svg viewBox="0 0 100 100" className="vlt-dsvg">
        <g transform="rotate(-90 50 50)">
          {segs.map((s, i) => (
            <circle
              key={i}
              cx="50"
              cy="50"
              r={R}
              fill="none"
              stroke={s.color}
              strokeWidth={hover === i ? 17 : 14}
              strokeDasharray={`${s.dash} ${C - s.dash}`}
              strokeDashoffset={s.offset}
              opacity={hover === null || hover === i ? 1 : 0.45}
              style={{ transition: "stroke-width .12s, opacity .12s", cursor: "pointer" }}
              onMouseEnter={() => setHover(i)}
            />
          ))}
        </g>
      </svg>
      <div className="vlt-dona-center">
        <b>{centerLabel}</b>
        <small>total</small>
      </div>
      {h && (
        <div className="vlt-dtip" style={{ left: pos.x, top: pos.y }}>
          {h.name} · {formatCurrency(h.monto)} · {h.pct}%
        </div>
      )}
    </div>
  );
}
