'use client';

import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, StepBack, StepForward } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import TabStrip from '@/components/common/TabStrip';

type LinkageMode = 'single' | 'complete' | 'average';
type HierViewTab = 'worked' | 'linkage' | 'structure';

interface HCScenarioStep {
  clusters: string[][];
  merges: number;
  matrixLabels: string[];
  matrix: number[][];
  minPair: [number, number];
  updRow: number;
  caption: string;
  calc: string;
}

const HC_PTS = [
  { label: 'A', x: 1, y: 1 },
  { label: 'B', x: 2, y: 1 },
  { label: 'C', x: 4, y: 3 },
  { label: 'D', x: 5, y: 4 },
  { label: 'E', x: 3, y: 2 },
];

const CLUSTER_COLORS = ['#059669', '#2563EB', '#D97706', '#DC2626', '#7C3AED'];

const HC_SCENARIOS: Record<LinkageMode, HCScenarioStep[]> = {
  single: [
    {
      clusters: [['A'], ['B'], ['C'], ['D'], ['E']],
      merges: 0,
      matrixLabels: ['A', 'B', 'C', 'D', 'E'],
      matrix: [
        [0, 1.0, 3.61, 5.0, 2.24],
        [1.0, 0, 2.83, 4.24, 1.41],
        [3.61, 2.83, 0, 1.41, 1.41],
        [5.0, 4.24, 1.41, 0, 2.83],
        [2.24, 1.41, 1.41, 2.83, 0],
      ],
      minPair: [0, 1],
      updRow: -1,
      caption: '5 singleton clusters. Smallest pairwise distance is d(A, B) = 1.00.',
      calc: 'Smallest off-diagonal entry is d(A, B) = 1.00 → merge A and B first.',
    },
    {
      clusters: [['A', 'B'], ['C'], ['D'], ['E']],
      merges: 1,
      matrixLabels: ['G₁', 'C', 'D', 'E'],
      matrix: [
        [0, 2.83, 4.24, 1.41],
        [2.83, 0, 1.41, 1.41],
        [4.24, 1.41, 0, 2.83],
        [1.41, 1.41, 2.83, 0],
      ],
      minPair: [0, 3],
      updRow: 0,
      caption: 'Merged {A, B} → G₁. Tie at 1.41; worked path merges (G₁, E).',
      calc: 'D(G₁,C)=min(3.61,2.83)=2.83 | D(G₁,D)=min(5.00,4.24)=4.24 | D(G₁,E)=min(2.24,1.41)=1.41',
    },
    {
      clusters: [['A', 'B', 'E'], ['C'], ['D']],
      merges: 2,
      matrixLabels: ['G₂', 'C', 'D'],
      matrix: [
        [0, 1.41, 2.83],
        [1.41, 0, 1.41],
        [2.83, 1.41, 0],
      ],
      minPair: [1, 2],
      updRow: 0,
      caption: 'E joined G₁ → G₂ = {A, B, E}. Next tie at 1.41 merges (C, D).',
      calc: 'D(G₂,C)=min(3.61,2.83,1.41)=1.41 | D(G₂,D)=min(5.00,4.24,2.83)=2.83',
    },
    {
      clusters: [['A', 'B', 'E'], ['C', 'D']],
      merges: 3,
      matrixLabels: ['G₂', 'G₃'],
      matrix: [
        [0, 1.41],
        [1.41, 0],
      ],
      minPair: [0, 1],
      updRow: 0,
      caption: 'Merged {C, D} → G₃. Final two clusters join at height 1.41!',
      calc: 'D(G₂,G₃) = min(all 6 cross pairs) = 1.41 — Single Linkage chains all later merges at 1.41.',
    },
    {
      clusters: [['A', 'B', 'E', 'C', 'D']],
      merges: 4,
      matrixLabels: ['All'],
      matrix: [[0]],
      minPair: [-1, -1],
      updRow: -1,
      caption: 'All 5 points merged. Drag Cut Height to slice the dendrogram!',
      calc: 'Complete! Notice how E bridged {A,B} to {C,D} at height 1.41 (chaining effect).',
    },
  ],
  complete: [
    {
      clusters: [['A'], ['B'], ['C'], ['D'], ['E']],
      merges: 0,
      matrixLabels: ['A', 'B', 'C', 'D', 'E'],
      matrix: [
        [0, 1.0, 3.61, 5.0, 2.24],
        [1.0, 0, 2.83, 4.24, 1.41],
        [3.61, 2.83, 0, 1.41, 1.41],
        [5.0, 4.24, 1.41, 0, 2.83],
        [2.24, 1.41, 1.41, 2.83, 0],
      ],
      minPair: [0, 1],
      updRow: -1,
      caption: '5 singleton clusters. Smallest pairwise distance is d(A, B) = 1.00.',
      calc: 'Smallest off-diagonal entry is d(A, B) = 1.00 → merge A and B first.',
    },
    {
      clusters: [['A', 'B'], ['C'], ['D'], ['E']],
      merges: 1,
      matrixLabels: ['G₁', 'C', 'D', 'E'],
      matrix: [
        [0, 3.61, 5.0, 2.24],
        [3.61, 0, 1.41, 1.41],
        [5.0, 1.41, 0, 2.83],
        [2.24, 1.41, 2.83, 0],
      ],
      minPair: [1, 2],
      updRow: 0,
      caption: 'Merged {A, B} → G₁. Next smallest is 1.41; choose (C, D) → G₂.',
      calc: 'D(G₁,C)=max(3.61,2.83)=3.61 | D(G₁,D)=max(5.00,4.24)=5.00 | D(G₁,E)=max(2.24,1.41)=2.24',
    },
    {
      clusters: [['A', 'B'], ['C', 'D'], ['E']],
      merges: 2,
      matrixLabels: ['G₁', 'E', 'G₂'],
      matrix: [
        [0, 2.24, 5.0],
        [2.24, 0, 2.83],
        [5.0, 2.83, 0],
      ],
      minPair: [0, 1],
      updRow: 2,
      caption: 'Merged {C, D} → G₂. Smallest remaining distance is (G₁, E) = 2.24.',
      calc: 'D(G₁,G₂)=max(3.61,5.00,2.83,4.24)=5.00 | D(E,G₂)=max(1.41,2.83)=2.83',
    },
    {
      clusters: [['A', 'B', 'E'], ['C', 'D']],
      merges: 3,
      matrixLabels: ['G₃', 'G₂'],
      matrix: [
        [0, 5.0],
        [5.0, 0],
      ],
      minPair: [0, 1],
      updRow: 0,
      caption: 'E joined G₁ → G₃ = {A, B, E}. Final merge at max distance 5.00!',
      calc: 'D(G₃,G₂) = max(all 6 pairs) = 5.00 — huge vertical gap between 2.24 and 5.00!',
    },
    {
      clusters: [['A', 'B', 'E', 'C', 'D']],
      merges: 4,
      matrixLabels: ['All'],
      matrix: [[0]],
      minPair: [-1, -1],
      updRow: -1,
      caption: 'Full tree built! Cut between 2.24 and 5.00 to get 2 clean clusters.',
      calc: 'Complete! Because Complete Linkage uses max distance, {A,B,E} and {C,D} stay clearly separated.',
    },
  ],
  average: [
    {
      clusters: [['A'], ['B'], ['C'], ['D'], ['E']],
      merges: 0,
      matrixLabels: ['A', 'B', 'C', 'D', 'E'],
      matrix: [
        [0, 1.0, 3.61, 5.0, 2.24],
        [1.0, 0, 2.83, 4.24, 1.41],
        [3.61, 2.83, 0, 1.41, 1.41],
        [5.0, 4.24, 1.41, 0, 2.83],
        [2.24, 1.41, 1.41, 2.83, 0],
      ],
      minPair: [0, 1],
      updRow: -1,
      caption: '5 singleton clusters. Smallest pairwise distance is d(A, B) = 1.00.',
      calc: 'Smallest off-diagonal entry is d(A, B) = 1.00 → merge A and B first.',
    },
    {
      clusters: [['A', 'B'], ['C'], ['D'], ['E']],
      merges: 1,
      matrixLabels: ['G₁', 'C', 'D', 'E'],
      matrix: [
        [0, 3.22, 4.62, 1.83],
        [3.22, 0, 1.41, 1.41],
        [4.62, 1.41, 0, 2.83],
        [1.83, 1.41, 2.83, 0],
      ],
      minPair: [1, 2],
      updRow: 0,
      caption: 'Merged {A, B} → G₁. Next smallest is 1.41; choose (C, D) → G₂.',
      calc: 'D(G₁,C)=(3.61+2.83)/2=3.22 | D(G₁,D)=(5.00+4.24)/2=4.62 | D(G₁,E)=(2.24+1.41)/2=1.83',
    },
    {
      clusters: [['A', 'B'], ['C', 'D'], ['E']],
      merges: 2,
      matrixLabels: ['G₁', 'E', 'G₂'],
      matrix: [
        [0, 1.83, 3.92],
        [1.83, 0, 2.12],
        [3.92, 2.12, 0],
      ],
      minPair: [0, 1],
      updRow: 2,
      caption: 'Merged {C, D} → G₂. Smallest remaining distance is (G₁, E) = 1.83.',
      calc: 'D(G₁,G₂)=(3.61+5.00+2.83+4.24)/4=3.92 | D(E,G₂)=(1.41+2.83)/2=2.12',
    },
    {
      clusters: [['A', 'B', 'E'], ['C', 'D']],
      merges: 3,
      matrixLabels: ['G₃', 'G₂'],
      matrix: [
        [0, 3.32],
        [3.32, 0],
      ],
      minPair: [0, 1],
      updRow: 0,
      caption: 'E joined G₁ → G₃ = {A, B, E}. Final merge at mean distance 3.32.',
      calc: 'D(G₃,G₂) = sum(all 6 cross pairs) / 6 = 3.32.',
    },
    {
      clusters: [['A', 'B', 'E', 'C', 'D']],
      merges: 4,
      matrixLabels: ['All'],
      matrix: [[0]],
      minPair: [-1, -1],
      updRow: -1,
      caption: 'Full tree built! Cut between 1.83 and 3.32 to get 2 clusters.',
      calc: 'Complete! Average linkage compromises cleanly between Single (1.41) and Complete (5.00).',
    },
  ],
};

function getCutClusters(linkage: LinkageMode, cutH: number): string[][] {
  if (linkage === 'single') {
    if (cutH < 1.0) return [['A'], ['B'], ['C'], ['D'], ['E']];
    if (cutH < 1.41) return [['A', 'B'], ['C'], ['D'], ['E']];
    return [['A', 'B', 'E', 'C', 'D']];
  }
  const h3 = linkage === 'complete' ? 2.24 : 1.83;
  const h4 = linkage === 'complete' ? 5.0 : 3.32;
  if (cutH < 1.0) return [['A'], ['B'], ['C'], ['D'], ['E']];
  if (cutH < 1.41) return [['A', 'B'], ['C'], ['D'], ['E']];
  if (cutH < h3) return [['A', 'B'], ['C', 'D'], ['E']];
  if (cutH < h4) return [['A', 'B', 'E'], ['C', 'D']];
  return [['A', 'B', 'E', 'C', 'D']];
}

function getCutDotXs(
  linkage: LinkageMode,
  cutH: number,
  xs: Record<string, number>
): number[] {
  if (linkage === 'single') {
    if (cutH < 1.0) return [xs.A, xs.B, xs.E, xs.C, xs.D];
    if (cutH < 1.41) return [(xs.A + xs.B) / 2, xs.E, xs.C, xs.D];
    return [((xs.A + xs.E) / 2 + (xs.C + xs.D) / 2) / 2];
  }
  const h3 = linkage === 'complete' ? 2.24 : 1.83;
  const h4 = linkage === 'complete' ? 5.0 : 3.32;
  if (cutH < 1.0) return [xs.A, xs.B, xs.E, xs.C, xs.D];
  if (cutH < 1.41) return [(xs.A + xs.B) / 2, xs.E, xs.C, xs.D];
  if (cutH < h3) return [(xs.A + xs.B) / 2, xs.E, (xs.C + xs.D) / 2];
  if (cutH < h4) return [((xs.A + xs.B) / 2 + xs.E) / 2, (xs.C + xs.D) / 2];
  return [(((xs.A + xs.B) / 2 + xs.E) / 2 + (xs.C + xs.D) / 2) / 2];
}

function DendroDiagram({
  linkage,
  mergesToShow,
  cutH,
  showCut,
  width = 330,
  height = 225,
  title,
}: {
  linkage: LinkageMode;
  mergesToShow: number;
  cutH?: number;
  showCut?: boolean;
  width?: number;
  height?: number;
  title?: string;
}) {
  const padL = 36;
  const padR = 14;
  const padB = 26;
  const padT = title ? 24 : 14;
  const maxH = 5.5;
  const toY = (v: number) =>
    height - padB - (v / maxH) * (height - padB - padT);

  const span = width - padL - padR;
  const xs: Record<string, number> = {
    A: padL + span * 0.12,
    B: padL + span * 0.3,
    E: padL + span * 0.5,
    C: padL + span * 0.72,
    D: padL + span * 0.9,
  };

  const h3 = linkage === 'complete' ? 2.24 : linkage === 'average' ? 1.83 : 1.41;
  const h4 = linkage === 'complete' ? 5.0 : linkage === 'average' ? 3.32 : 1.41;

  const mergePath = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    mh: number
  ) =>
    `M ${x1} ${toY(y1)} L ${x1} ${toY(mh)} L ${x2} ${toY(mh)} L ${x2} ${toY(
      y2
    )}`;

  const dotXs =
    showCut && mergesToShow === 4 && cutH !== undefined
      ? getCutDotXs(linkage, cutH, xs)
      : [];

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto"
      role="img"
      aria-label={`${linkage} linkage dendrogram`}
    >
      {title && (
        <text
          x={width / 2}
          y={14}
          textAnchor="middle"
          className="fill-slate-800 dark:fill-slate-100 text-[11px] font-semibold"
        >
          {title}
        </text>
      )}
      <line
        x1={padL}
        y1={padT}
        x2={padL}
        y2={height - padB}
        className="stroke-slate-300 dark:stroke-slate-700"
        strokeWidth={1.3}
      />
      <line
        x1={padL}
        y1={height - padB}
        x2={width - padR}
        y2={height - padB}
        className="stroke-slate-300 dark:stroke-slate-700"
        strokeWidth={1.3}
      />
      {[0, 1, 2, 3, 4, 5].map((tick) => (
        <text
          key={tick}
          x={padL - 6}
          y={toY(tick) + 3}
          textAnchor="end"
          className="fill-slate-500 text-[9.5px] font-mono"
        >
          {tick}
        </text>
      ))}
      {Object.entries(xs).map(([lbl, x]) => (
        <text
          key={lbl}
          x={x}
          y={height - 8}
          textAnchor="middle"
          className="fill-slate-800 dark:fill-slate-100 text-[11px] font-mono font-bold"
        >
          {lbl}
        </text>
      ))}

      {linkage === 'single' ? (
        <>
          {mergesToShow >= 1 && (
            <path
              d={mergePath(xs.A, 0, xs.B, 0, 1.0)}
              fill="none"
              stroke="#0891B2"
              strokeWidth={2.5}
            />
          )}
          {mergesToShow >= 2 && (
            <path
              d={mergePath((xs.A + xs.B) / 2, 1.0, xs.E, 0, 1.41)}
              fill="none"
              stroke="#D97706"
              strokeWidth={2.5}
            />
          )}
          {mergesToShow >= 3 && (
            <path
              d={mergePath(xs.C, 0, xs.D, 0, 1.41)}
              fill="none"
              stroke="#0891B2"
              strokeWidth={2.5}
            />
          )}
          {mergesToShow >= 4 && (
            <path
              d={mergePath(
                (xs.A + xs.E) / 2,
                1.41,
                (xs.C + xs.D) / 2,
                1.41,
                1.41
              )}
              fill="none"
              stroke="#1D4ED8"
              strokeWidth={2.5}
              strokeDasharray="4 3"
            />
          )}
        </>
      ) : (
        <>
          {mergesToShow >= 1 && (
            <path
              d={mergePath(xs.A, 0, xs.B, 0, 1.0)}
              fill="none"
              stroke="#0891B2"
              strokeWidth={2.5}
            />
          )}
          {mergesToShow >= 2 && (
            <path
              d={mergePath(xs.C, 0, xs.D, 0, 1.41)}
              fill="none"
              stroke="#0891B2"
              strokeWidth={2.5}
            />
          )}
          {mergesToShow >= 3 && (
            <path
              d={mergePath((xs.A + xs.B) / 2, 1.0, xs.E, 0, h3)}
              fill="none"
              stroke="#D97706"
              strokeWidth={2.5}
            />
          )}
          {mergesToShow >= 4 && (
            <path
              d={mergePath(
                ((xs.A + xs.B) / 2 + xs.E) / 2,
                h3,
                (xs.C + xs.D) / 2,
                1.41,
                h4
              )}
              fill="none"
              stroke="#1D4ED8"
              strokeWidth={2.5}
            />
          )}
        </>
      )}

      {showCut && cutH !== undefined && (
        <g>
          <line
            x1={padL}
            y1={toY(cutH)}
            x2={width - padR}
            y2={toY(cutH)}
            stroke="#DC2626"
            strokeWidth={2}
            strokeDasharray="5 4"
          />
          {dotXs.map((dx, i) => (
            <circle
              key={i}
              cx={dx}
              cy={toY(cutH)}
              r={4.2}
              fill="#EA580C"
              stroke="#ffffff"
              strokeWidth={1.4}
            />
          ))}
        </g>
      )}
    </svg>
  );
}

export default function Stage18Hierarchical() {
  const { registerProofHandler } = useApp();
  const [viewTab, setViewTab] = useState<HierViewTab>('worked');
  const [linkage, setLinkage] = useState<LinkageMode>('complete');
  const [mergeStep, setMergeStep] = useState<number>(0);
  const [cutHeight, setCutHeight] = useState<number>(3.2);
  const [demoLinkage, setDemoLinkage] = useState<LinkageMode>('single');
  const [hierarchyView, setHierarchyView] = useState<'tree' | 'nested'>('tree');
  const proofTimersRef = useRef<number[]>([]);

  const clearTimers = () => {
    proofTimersRef.current.forEach((id) => window.clearTimeout(id));
    proofTimersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  useEffect(() => {
    return registerProofHandler(18, () => {
      clearTimers();
      setViewTab('worked');
      setLinkage('complete');
      setMergeStep(0);
      setCutHeight(3.2);
      for (let s = 1; s <= 4; s++) {
        const tid = window.setTimeout(() => setMergeStep(s), s * 950);
        proofTimersRef.current.push(tid);
      }
    });
  }, [registerProofHandler]);

  const st = HC_SCENARIOS[linkage][mergeStep];
  const cutClusters = getCutClusters(linkage, cutHeight);
  const activeClusters = mergeStep === 4 ? cutClusters : st.clusters;

  // Scatter helpers (x: 0..6, y: 0..5)
  const sW = 320;
  const sH = 240;
  const toSX = (x: number) => 36 + (x / 6) * (sW - 56);
  const toSY = (y: number) => sH - 30 - (y / 5) * (sH - 48);

  // Linkage demo points G1 vs G2
  const g1Pts = [
    { x: 75, y: 55 },
    { x: 118, y: 102 },
    { x: 64, y: 150 },
  ];
  const g2Pts = [
    { x: 305, y: 58 },
    { x: 356, y: 108 },
    { x: 315, y: 152 },
  ];
  let minPair = { p1: g1Pts[0], p2: g2Pts[0], d: Infinity };
  let maxPair = { p1: g1Pts[0], p2: g2Pts[0], d: -1 };
  const allDemoPairs: {
    p1: { x: number; y: number };
    p2: { x: number; y: number };
  }[] = [];
  g1Pts.forEach((p1) =>
    g2Pts.forEach((p2) => {
      const d = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      allDemoPairs.push({ p1, p2 });
      if (d < minPair.d) minPair = { p1, p2, d };
      if (d > maxPair.d) maxPair = { p1, p2, d };
    })
  );

  return (
    <div className="space-y-5">
      {/* Mode Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3.5">
        <TabStrip
          label="Hierarchical clustering views"
          activeId={viewTab}
          onChange={setViewTab}
          tabs={[
            { id: 'worked', label: '1. 5-Point Lab & Dendrogram' },
            { id: 'linkage', label: '2. Linkage & Shapes' },
            { id: 'structure', label: '3. Tree vs. Nested' },
          ]}
        />

        <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
          {viewTab === 'worked' &&
            `${linkage.toUpperCase()} · Merge ${mergeStep}/4 · Cut → ${cutClusters.length} clusters`}
          {viewTab === 'linkage' && `Inspecting: ${demoLinkage.toUpperCase()} linkage`}
          {viewTab === 'structure' &&
            `View: ${hierarchyView === 'tree' ? 'Tree Diagram' : 'Nested Groups'}`}
        </span>
      </div>

      {/* TAB 1: 5-POINT WORKED EXAMPLE + PROXIMITY MATRIX + DENDROGRAM CUT */}
      {viewTab === 'worked' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
                Linkage:
              </span>
              {(
                [
                  ['single', 'Single (Min)'],
                  ['complete', 'Complete (Max)'],
                  ['average', 'Average (Mean)'],
                ] as const
              ).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLinkage(id)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                    linkage === id
                      ? 'bg-blue-700 dark:bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMergeStep(0)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                type="button"
                disabled={mergeStep === 0}
                onClick={() => setMergeStep((s) => Math.max(0, s - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
              >
                <StepBack className="h-3.5 w-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={mergeStep >= 4}
                onClick={() => setMergeStep((s) => Math.min(4, s + 1))}
                className="inline-flex items-center gap-1 rounded-lg bg-blue-700 dark:bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
              >
                Next Merge
                <StepForward className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3 items-stretch">
            {/* Panel 1: 2D Scatter */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  5-Point Dataset (A–E)
                </span>
                <span className="font-mono text-[11px] font-bold text-blue-700 dark:text-blue-400">
                  Merge {mergeStep} / 4
                </span>
              </div>
              <svg
                viewBox={`0 0 ${sW} ${sH}`}
                className="w-full h-auto rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60"
                role="img"
                aria-label="5-point dataset cluster merging visualization"
              >
                {Array.from({ length: 7 }, (_, g) => (
                  <g key={g}>
                    <line
                      x1={toSX(g)}
                      y1={toSY(0)}
                      x2={toSX(g)}
                      y2={toSY(5)}
                      className="stroke-slate-200 dark:stroke-slate-800"
                    />
                    {g <= 5 && (
                      <line
                        x1={toSX(0)}
                        y1={toSY(g)}
                        x2={toSX(6)}
                        y2={toSY(g)}
                        className="stroke-slate-200 dark:stroke-slate-800"
                      />
                    )}
                  </g>
                ))}
                {activeClusters.map((grp, ci) => {
                  const col = CLUSTER_COLORS[ci % CLUSTER_COLORS.length];
                  const pts = grp.map(
                    (lbl) => HC_PTS.find((p) => p.label === lbl)!
                  );
                  const xs = pts.map((p) => toSX(p.x));
                  const ys = pts.map((p) => toSY(p.y));
                  const minX = Math.min(...xs) - 16;
                  const maxX = Math.max(...xs) + 16;
                  const minY = Math.min(...ys) - 16;
                  const maxY = Math.max(...ys) + 16;
                  return (
                    <g key={grp.join('-')}>
                      {grp.length > 1 && (
                        <rect
                          x={minX}
                          y={minY}
                          width={maxX - minX}
                          height={maxY - minY}
                          rx={13}
                          fill={col}
                          fillOpacity={0.12}
                          stroke={col}
                          strokeWidth={1.8}
                        />
                      )}
                      {pts.map((p) => (
                        <g key={p.label}>
                          <circle
                            cx={toSX(p.x)}
                            cy={toSY(p.y)}
                            r={6}
                            fill={col}
                            stroke="#ffffff"
                            strokeWidth={1.5}
                          />
                          <text
                            x={toSX(p.x) + 8}
                            y={toSY(p.y) - 6}
                            className="fill-slate-900 dark:fill-slate-100 text-[11px] font-mono font-bold"
                          >
                            {p.label}
                          </text>
                        </g>
                      ))}
                    </g>
                  );
                })}
              </svg>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {st.caption}
              </p>
            </div>

            {/* Panel 2: Proximity Matrix */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between space-y-3">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                Current Proximity (Distance) Matrix
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs font-mono">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400">
                      <th className="p-1.5" />
                      {st.matrixLabels.map((lbl) => (
                        <th key={lbl} className="p-1.5 text-center font-bold">
                          {lbl}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {st.matrix.map((row, r) => (
                      <tr key={st.matrixLabels[r]}>
                        <th className="p-1.5 bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 font-bold">
                          {st.matrixLabels[r]}
                        </th>
                        {row.map((val, c) => {
                          const isMin =
                            (r === st.minPair[0] && c === st.minPair[1]) ||
                            (r === st.minPair[1] && c === st.minPair[0]);
                          const isUpd =
                            (r === st.updRow || c === st.updRow) &&
                            r !== c &&
                            !isMin;
                          return (
                            <td
                              key={c}
                              className={`p-1.5 text-center tabular-nums ${
                                isMin
                                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold rounded'
                                  : isUpd
                                  ? 'bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300 font-semibold'
                                  : 'text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {val.toFixed(2)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="rounded-xl border border-cyan-200/80 dark:border-cyan-900/60 bg-cyan-50/50 dark:bg-cyan-950/25 p-3 font-mono text-[11px] text-slate-700 dark:text-slate-200 leading-relaxed">
                {st.calc}
              </div>
            </div>

            {/* Panel 3: Dendrogram + Horizontal Cut */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  Dendrogram &amp; Cut
                </span>
                <span className="rounded-full bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-2.5 py-0.5 font-mono text-[11px] font-bold text-rose-700 dark:text-rose-300">
                  Cut → {cutClusters.length} cluster
                  {cutClusters.length > 1 ? 's' : ''}
                </span>
              </div>

              <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-1.5">
                <DendroDiagram
                  linkage={linkage}
                  mergesToShow={mergeStep}
                  cutH={cutHeight}
                  showCut={true}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    Cut Height:
                  </span>
                  <input
                    type="range"
                    min={0.5}
                    max={5.5}
                    step={0.05}
                    value={cutHeight}
                    onChange={(e) => {
                      setMergeStep(4);
                      setCutHeight(Number(e.target.value));
                    }}
                    className="flex-1 accent-rose-600 cursor-pointer"
                  />
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-100 w-10 text-right">
                    {cutHeight.toFixed(2)}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-center font-semibold text-slate-600 dark:text-slate-300">
                  {cutClusters.map((g) => `{${g.join(', ')}}`).join('  |  ')}
                </div>
              </div>
            </div>
          </div>

          {/* Side-by-Side 3-Dendrogram Comparison */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3">
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Same 5 Points, Same Vertical Scale — How Linkage Changes the Tree
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Complete and Average create a clear vertical gap above 1.83 /
                2.24 (making a 2-cluster cut obvious), whereas Single chains all
                later merges at 1.41.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-2">
                <DendroDiagram
                  linkage="single"
                  mergesToShow={4}
                  title="Single (all later merges at 1.41)"
                  width={280}
                  height={185}
                />
              </div>
              <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-2">
                <DendroDiagram
                  linkage="complete"
                  mergesToShow={4}
                  title="Complete (final merge at 5.00)"
                  width={280}
                  height={185}
                />
              </div>
              <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-2">
                <DendroDiagram
                  linkage="average"
                  mergesToShow={4}
                  title="Average (final merge at 3.32)"
                  width={280}
                  height={185}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LINKAGE RULES VISUAL */}
      {viewTab === 'linkage' && (
        <div className="grid gap-5 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Measuring Distance Between Cluster G₁ and Cluster G₂
              </span>
              <div className="flex gap-1.5">
                {(
                  [
                    ['single', 'Single (Nearest)'],
                    ['complete', 'Complete (Farthest)'],
                    ['average', 'Average (All Pairs)'],
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setDemoLinkage(id)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                      demoLinkage === id
                        ? 'bg-blue-700 dark:bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <svg
              viewBox="0 0 420 200"
              className="w-full h-auto rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60"
              role="img"
              aria-label="Single vs Complete vs Average cross-cluster linkage lines"
            >
              <rect
                x={32}
                y={30}
                width={112}
                height={145}
                rx={14}
                fill="#2563EB"
                fillOpacity={0.09}
                stroke="#2563EB"
                strokeWidth={1.8}
              />
              <rect
                x={276}
                y={30}
                width={112}
                height={145}
                rx={14}
                fill="#0891B2"
                fillOpacity={0.09}
                stroke="#0891B2"
                strokeWidth={1.8}
              />
              <text
                x={88}
                y={21}
                textAnchor="middle"
                className="fill-blue-700 dark:fill-blue-400 text-[11px] font-mono font-bold"
              >
                Cluster G₁
              </text>
              <text
                x={332}
                y={21}
                textAnchor="middle"
                className="fill-cyan-700 dark:fill-cyan-400 text-[11px] font-mono font-bold"
              >
                Cluster G₂
              </text>

              {allDemoPairs.map(({ p1, p2 }, idx) => (
                <line
                  key={idx}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={demoLinkage === 'average' ? '#2563EB' : '#94a3b8'}
                  strokeOpacity={demoLinkage === 'average' ? 0.65 : 0.25}
                  strokeWidth={demoLinkage === 'average' ? 2 : 1.1}
                />
              ))}

              {demoLinkage === 'single' && (
                <line
                  x1={minPair.p1.x}
                  y1={minPair.p1.y}
                  x2={minPair.p2.x}
                  y2={minPair.p2.y}
                  stroke="#0891B2"
                  strokeWidth={3.5}
                />
              )}
              {demoLinkage === 'complete' && (
                <line
                  x1={maxPair.p1.x}
                  y1={maxPair.p1.y}
                  x2={maxPair.p2.x}
                  y2={maxPair.p2.y}
                  stroke="#EA580C"
                  strokeWidth={3.5}
                />
              )}

              {g1Pts.map((p, i) => (
                <circle key={`g1-${i}`} cx={p.x} cy={p.y} r={5.5} fill="#2563EB" />
              ))}
              {g2Pts.map((p, i) => (
                <circle key={`g2-${i}`} cx={p.x} cy={p.y} r={5.5} fill="#0891B2" />
              ))}
            </svg>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {demoLinkage === 'single' && 'Single Linkage (Minimum Distance)'}
                {demoLinkage === 'complete' &&
                  'Complete Linkage (Maximum Distance)'}
                {demoLinkage === 'average' && 'Average Linkage (Mean Distance)'}
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {demoLinkage === 'single' &&
                  'Uses the nearest cross-cluster pair. Great for elongated shapes, but vulnerable to chaining — a bridge of close points merges distant groups.'}
                {demoLinkage === 'complete' &&
                  'Uses the farthest cross-cluster pair. Favors compact, tight clusters, though outliers can inflate the max distance.'}
                {demoLinkage === 'average' &&
                  'Averages all pairwise distances across G₁ and G₂. Acts as a balanced compromise between Single and Complete linkage.'}
              </p>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-xs text-slate-800 dark:text-slate-200">
                {demoLinkage === 'single' &&
                  'Example D({A,B}, E) = min(2.24, 1.41) = 1.41'}
                {demoLinkage === 'complete' &&
                  'Example D({A,B}, E) = max(2.24, 1.41) = 2.24'}
                {demoLinkage === 'average' &&
                  'Example D({A,B}, E) = (2.24 + 1.41) / 2 = 1.83'}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Shape Effects at a Glance
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11px] text-center">
                <div className="rounded-lg bg-cyan-50/70 dark:bg-cyan-950/30 p-2">
                  <strong className="text-cyan-700 dark:text-cyan-300">
                    Single
                  </strong>
                  <div className="text-slate-600 dark:text-slate-400 mt-0.5">
                    Elongated chains
                  </div>
                </div>
                <div className="rounded-lg bg-amber-50/70 dark:bg-amber-950/30 p-2">
                  <strong className="text-amber-700 dark:text-amber-300">
                    Complete
                  </strong>
                  <div className="text-slate-600 dark:text-slate-400 mt-0.5">
                    Compact spheres
                  </div>
                </div>
                <div className="rounded-lg bg-blue-50/70 dark:bg-blue-950/30 p-2">
                  <strong className="text-blue-700 dark:text-blue-300">
                    Average
                  </strong>
                  <div className="text-slate-600 dark:text-slate-400 mt-0.5">
                    Balanced compromise
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: HIERARCHY STRUCTURE & AGGLOMERATIVE VS DIVISIVE */}
      {viewTab === 'structure' && (
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                What Does a Hierarchy Look Like?
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setHierarchyView('tree')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    hierarchyView === 'tree'
                      ? 'bg-blue-700 dark:bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  Tree View
                </button>
                <button
                  type="button"
                  onClick={() => setHierarchyView('nested')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    hierarchyView === 'nested'
                      ? 'bg-blue-700 dark:bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  Nested Groups
                </button>
              </div>
            </div>

            {hierarchyView === 'tree' ? (
              <svg
                viewBox="0 0 260 155"
                className="w-full h-auto rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60"
              >
                <rect
                  x={85}
                  y={10}
                  width={90}
                  height={24}
                  rx={8}
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth={1.8}
                />
                <text
                  x={130}
                  y={26}
                  textAnchor="middle"
                  className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold"
                >
                  All Data
                </text>
                <line
                  x1={108}
                  y1={34}
                  x2={70}
                  y2={62}
                  className="stroke-slate-400"
                  strokeWidth={1.6}
                />
                <line
                  x1={152}
                  y1={34}
                  x2={190}
                  y2={62}
                  className="stroke-slate-400"
                  strokeWidth={1.6}
                />
                <rect
                  x={32}
                  y={62}
                  width={76}
                  height={22}
                  rx={7}
                  fill="none"
                  stroke="#0891B2"
                  strokeWidth={1.6}
                />
                <text
                  x={70}
                  y={77}
                  textAnchor="middle"
                  className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold"
                >
                  Group 1
                </text>
                <rect
                  x={152}
                  y={62}
                  width={76}
                  height={22}
                  rx={7}
                  fill="none"
                  stroke="#0891B2"
                  strokeWidth={1.6}
                />
                <text
                  x={190}
                  y={77}
                  textAnchor="middle"
                  className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold"
                >
                  Group 2
                </text>
                {[
                  { x1: 54, x2: 36, lbl: 'A' },
                  { x1: 86, x2: 104, lbl: 'B' },
                  { x1: 174, x2: 156, lbl: 'C' },
                  { x1: 206, x2: 224, lbl: 'D' },
                ].map((leaf) => (
                  <g key={leaf.lbl}>
                    <line
                      x1={leaf.x1}
                      y1={84}
                      x2={leaf.x2}
                      y2={114}
                      className="stroke-slate-400"
                      strokeWidth={1.4}
                    />
                    <circle
                      cx={leaf.x2}
                      cy={126}
                      r={12}
                      fill="none"
                      stroke="#EA580C"
                      strokeWidth={1.6}
                    />
                    <text
                      x={leaf.x2}
                      y={130}
                      textAnchor="middle"
                      className="fill-slate-800 dark:fill-slate-100 text-[11px] font-mono font-bold"
                    >
                      {leaf.lbl}
                    </text>
                  </g>
                ))}
              </svg>
            ) : (
              <svg
                viewBox="0 0 260 155"
                className="w-full h-auto rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60"
              >
                <rect
                  x={14}
                  y={12}
                  width={232}
                  height={130}
                  rx={14}
                  fill="#2563EB"
                  fillOpacity={0.08}
                  stroke="#2563EB"
                  strokeWidth={1.8}
                />
                <text
                  x={130}
                  y={30}
                  textAnchor="middle"
                  className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold"
                >
                  All Data
                </text>
                <rect
                  x={26}
                  y={42}
                  width={96}
                  height={86}
                  rx={10}
                  fill="#0891B2"
                  fillOpacity={0.12}
                  stroke="#0891B2"
                  strokeWidth={1.6}
                />
                <text
                  x={74}
                  y={60}
                  textAnchor="middle"
                  className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold"
                >
                  Group 1
                </text>
                <circle cx={54} cy={92} r={6} fill="#EA580C" />
                <text
                  x={54}
                  y={112}
                  textAnchor="middle"
                  className="fill-slate-800 dark:fill-slate-100 text-[11px] font-mono font-bold"
                >
                  A
                </text>
                <circle cx={94} cy={92} r={6} fill="#EA580C" />
                <text
                  x={94}
                  y={112}
                  textAnchor="middle"
                  className="fill-slate-800 dark:fill-slate-100 text-[11px] font-mono font-bold"
                >
                  B
                </text>
                <rect
                  x={138}
                  y={42}
                  width={96}
                  height={86}
                  rx={10}
                  fill="#0891B2"
                  fillOpacity={0.12}
                  stroke="#0891B2"
                  strokeWidth={1.6}
                />
                <text
                  x={186}
                  y={60}
                  textAnchor="middle"
                  className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold"
                >
                  Group 2
                </text>
                <circle cx={166} cy={92} r={6} fill="#EA580C" />
                <text
                  x={166}
                  y={112}
                  textAnchor="middle"
                  className="fill-slate-800 dark:fill-slate-100 text-[11px] font-mono font-bold"
                >
                  C
                </text>
                <circle cx={206} cy={92} r={6} fill="#EA580C" />
                <text
                  x={206}
                  y={112}
                  textAnchor="middle"
                  className="fill-slate-800 dark:fill-slate-100 text-[11px] font-mono font-bold"
                >
                  D
                </text>
              </svg>
            )}
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Bottom leaves are individual points; middle branches are small
              clusters; upper branches join smaller groups into the full dataset.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Two Ways to Build a Hierarchy
            </div>
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-3.5 space-y-1">
              <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                1. Agglomerative (Bottom-Up ↑ Merge)
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Every point starts alone → repeatedly <strong>merge</strong> the
                two closest clusters until 1 remains (n points = n − 1 merges).
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 p-3.5 space-y-1">
              <div className="text-xs font-bold text-amber-700 dark:text-amber-300">
                2. Divisive (Top-Down ↓ Split)
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                All points start in 1 giant cluster → repeatedly{' '}
                <strong>split</strong> a cluster into smaller subgroups until
                the desired detail is reached.
              </p>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              <strong>Remember:</strong> Unlike K-Means, agglomerative merges
              are never undone, and storing the pairwise distance matrix costs{' '}
              <span className="font-mono font-semibold">O(n²)</span> memory.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
