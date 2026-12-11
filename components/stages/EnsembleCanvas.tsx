'use client';

import React, { useMemo } from 'react';
import type { Point2D } from '@/lib/ml-math';

interface SplitGuideLine {
  axis: 'x' | 'y';
  threshold: number;
  label?: string;
}

interface EnsembleCanvasProps {
  train: Point2D[];
  test?: Point2D[];
  showTest?: boolean;
  predictProb: (x: number, y: number) => number;
  title: string;
  subtitle?: string;
  classALabel?: string;
  classBLabel?: string;
  weights?: number[];
  flaggedMask?: boolean[];
  splitLine?: SplitGuideLine | null;
  inspectedIdx?: number | null;
  onSelectPoint?: (idx: number | null) => void;
  gridSize?: number;
}

export default function EnsembleCanvas({
  train,
  test = [],
  showTest = true,
  predictProb,
  title,
  subtitle,
  classALabel = 'Group A (Blue)',
  classBLabel = 'Group B (Coral)',
  weights,
  flaggedMask,
  splitLine,
  inspectedIdx = null,
  onSelectPoint,
  gridSize = 24,
}: EnsembleCanvasProps) {
  const W = 440;
  const H = 310;
  const pad = 24;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;

  const toPx = (x: number) => pad + (x / 10) * innerW;
  const toPy = (y: number) => H - pad - (y / 10) * innerH;

  const tiles = useMemo(() => {
    const out: { x: number; y: number; w: number; h: number; p: number }[] = [];
    const cw = innerW / gridSize;
    const ch = innerH / gridSize;
    for (let gx = 0; gx < gridSize; gx++) {
      const dx = ((gx + 0.5) / gridSize) * 10;
      for (let gy = 0; gy < gridSize; gy++) {
        const dy = ((gy + 0.5) / gridSize) * 10;
        const p = predictProb(dx, dy);
        out.push({
          x: pad + gx * cw,
          y: H - pad - (gy + 1) * ch,
          w: cw + 0.6,
          h: ch + 0.6,
          p,
        });
      }
    }
    return out;
  }, [predictProb, gridSize, innerW, innerH]);

  const maxW = weights && weights.length > 0 ? Math.max(...weights, 0.04) : 0.04;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-600 inline-block" />
            {classALabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500 inline-block" />
            {classBLabel}
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
        role="img"
        aria-label={title}
      >
        {tiles.map((t, idx) => {
          const isB = t.p >= 0.5;
          const conf = Math.min(1, Math.abs(t.p - 0.5) * 2);
          const opacity = 0.08 + conf * 0.28;
          return (
            <rect
              key={idx}
              x={t.x}
              y={t.y}
              width={t.w}
              height={t.h}
              fill={isB ? '#e11d48' : '#2563eb'}
              fillOpacity={opacity}
            />
          );
        })}

        {/* Plot border */}
        <rect
          x={pad}
          y={pad}
          width={innerW}
          height={innerH}
          fill="none"
          className="stroke-slate-300 dark:stroke-slate-700"
          strokeWidth={1}
        />

        {/* Optional AdaBoost split guide line */}
        {splitLine && (
          <g>
            {splitLine.axis === 'x' ? (
              <line
                x1={toPx(splitLine.threshold)}
                y1={pad}
                x2={toPx(splitLine.threshold)}
                y2={H - pad}
                stroke="#7c3aed"
                strokeWidth={2.2}
                strokeDasharray="6 4"
              />
            ) : (
              <line
                x1={pad}
                y1={toPy(splitLine.threshold)}
                x2={W - pad}
                y2={toPy(splitLine.threshold)}
                stroke="#7c3aed"
                strokeWidth={2.2}
                strokeDasharray="6 4"
              />
            )}
            {splitLine.label && (
              <text
                x={
                  splitLine.axis === 'x'
                    ? Math.min(W - 85, Math.max(pad + 6, toPx(splitLine.threshold) + 6))
                    : pad + 8
                }
                y={
                  splitLine.axis === 'y'
                    ? Math.max(pad + 14, toPy(splitLine.threshold) - 6)
                    : pad + 14
                }
                className="fill-purple-700 dark:fill-purple-300 text-[10px] font-sans font-bold"
              >
                {splitLine.label}
              </text>
            )}
          </g>
        )}

        {/* Unseen test diamonds */}
        {showTest &&
          test.map((pt, i) => {
            const cx = toPx(pt.x);
            const cy = toPy(pt.y);
            const isB = pt.label === 1;
            return (
              <polygon
                key={`t-${i}`}
                points={`${cx},${cy - 5} ${cx + 5},${cy} ${cx},${cy + 5} ${cx - 5},${cy}`}
                fill={isB ? '#fb7185' : '#60a5fa'}
                stroke="#0f172a"
                strokeOpacity={0.55}
                strokeWidth={1}
              />
            );
          })}

        {/* Training circles */}
        {train.map((pt, idx) => {
          const cx = toPx(pt.x);
          const cy = toPy(pt.y);
          const isB = pt.label === 1;
          const isInspected = inspectedIdx === idx;
          const isFlagged = flaggedMask?.[idx] ?? false;

          let r = 5;
          if (weights && weights[idx] !== undefined) {
            const ratio = weights[idx] / maxW;
            r = 3.5 + ratio * 7.5;
          } else if (isInspected) {
            r = 7.5;
          }

          return (
            <g
              key={pt.id ?? idx}
              onClick={() =>
                onSelectPoint?.(isInspected ? null : idx)
              }
              className={onSelectPoint ? 'cursor-pointer' : undefined}
            >
              {isFlagged && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={r + 3.5}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth={2}
                />
              )}
              {isInspected && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={r + 4}
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth={2}
                />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill={isB ? '#e11d48' : '#2563eb'}
                stroke="#ffffff"
                strokeWidth={1.3}
              />
            </g>
          );
        })}
      </svg>

      {showTest && test.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span>Circles = Practice training points · Diamonds = Unseen test quiz points</span>
          {onSelectPoint && (
            <span className="font-semibold text-blue-700 dark:text-blue-400">
              Tip: Click any training dot to inspect every model&apos;s vote
            </span>
          )}
        </div>
      )}
    </div>
  );
}
