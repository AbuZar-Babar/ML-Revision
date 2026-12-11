'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  StepBack,
  StepForward,
  Trash2,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import TabStrip from '@/components/common/TabStrip';

type KMeansViewTab = 'lecture' | 'sandbox' | 'elbow';
type InitMode = 'random' | 'kmeans++';

interface Pt {
  id: string;
  label?: string;
  x: number;
  y: number;
}

interface CentroidPt {
  x: number;
  y: number;
}

interface LectureStep {
  badge: string;
  title: string;
  centroids: CentroidPt[];
  prevCentroids: CentroidPt[] | null;
  assign: (number | null)[];
  prevAssign: (number | null)[] | null;
  narrative: string;
  highlightD?: boolean;
}

const LECTURE_PTS: Pt[] = [
  { id: 'A', label: 'A', x: 1, y: 1 },
  { id: 'B', label: 'B', x: 1, y: 2 },
  { id: 'C', label: 'C', x: 2, y: 1 },
  { id: 'D', label: 'D', x: 2, y: 2 },
  { id: 'E', label: 'E', x: 7, y: 6 },
  { id: 'F', label: 'F', x: 7, y: 7 },
  { id: 'G', label: 'G', x: 8, y: 6 },
  { id: 'H', label: 'H', x: 8, y: 7 },
];

const LECTURE_STEPS: LectureStep[] = [
  {
    badge: 'Step 0 · Initialize',
    title: 'Pick K = 2 and place starting centroids',
    centroids: [
      { x: 1, y: 1 },
      { x: 3, y: 2 },
    ],
    prevCentroids: null,
    assign: [null, null, null, null, null, null, null, null],
    prevAssign: null,
    narrative:
      'We start with K = 2 and two initial centroids: μ₁⁽⁰⁾ = (1, 1) and μ₂⁽⁰⁾ = (3, 2). Points have not been assigned to clusters yet.',
  },
  {
    badge: 'Step 1 · Assign (Round 1)',
    title: 'Assign each point to its nearest centroid',
    centroids: [
      { x: 1, y: 1 },
      { x: 3, y: 2 },
    ],
    prevCentroids: null,
    assign: [0, 0, 0, 1, 1, 1, 1, 1],
    prevAssign: null,
    highlightD: true,
    narrative:
      'Point D(2, 2) is distance 1.000 from μ₂(3, 2) vs. 1.414 from μ₁(1, 1) — so D joins C2 first, even though visually it sits next to A, B, C!',
  },
  {
    badge: 'Step 2 · Update Centroids (Round 1)',
    title: 'Move each centroid to its cluster mean',
    centroids: [
      { x: 4 / 3, y: 4 / 3 },
      { x: 6.4, y: 5.6 },
    ],
    prevCentroids: [
      { x: 1, y: 1 },
      { x: 3, y: 2 },
    ],
    assign: [0, 0, 0, 1, 1, 1, 1, 1],
    prevAssign: [0, 0, 0, 1, 1, 1, 1, 1],
    narrative:
      'Each centroid moves to the average (x, y) of its members. Because E, F, G, H pull it upward, μ₂ leaps from (3, 2) all the way to (6.4, 5.6)!',
  },
  {
    badge: 'Step 3 · Re-Assign (Round 2)',
    title: 'Check distances again — Point D switches clusters!',
    centroids: [
      { x: 4 / 3, y: 4 / 3 },
      { x: 6.4, y: 5.6 },
    ],
    prevCentroids: null,
    assign: [0, 0, 0, 0, 1, 1, 1, 1],
    prevAssign: [0, 0, 0, 1, 1, 1, 1, 1],
    highlightD: true,
    narrative:
      'Because μ₂ moved far away, D(2, 2) is now only 0.943 from μ₁(1.33, 1.33) vs. 5.685 from μ₂(6.4, 5.6). Point D moves from C2 to C1!',
  },
  {
    badge: 'Step 4 · Update Centroids (Round 2)',
    title: 'Recalculate both means after D switched',
    centroids: [
      { x: 1.5, y: 1.5 },
      { x: 7.5, y: 6.5 },
    ],
    prevCentroids: [
      { x: 4 / 3, y: 4 / 3 },
      { x: 6.4, y: 5.6 },
    ],
    assign: [0, 0, 0, 0, 1, 1, 1, 1],
    prevAssign: [0, 0, 0, 0, 1, 1, 1, 1],
    narrative:
      'With C1 = {A, B, C, D} and C2 = {E, F, G, H}, the centroids settle symmetrically at μ₁⁽²⁾ = (1.5, 1.5) and μ₂⁽²⁾ = (7.5, 6.5).',
  },
  {
    badge: 'Step 5 · Converged!',
    title: 'Assignments stabilize — algorithm stops',
    centroids: [
      { x: 1.5, y: 1.5 },
      { x: 7.5, y: 6.5 },
    ],
    prevCentroids: null,
    assign: [0, 0, 0, 0, 1, 1, 1, 1],
    prevAssign: [0, 0, 0, 0, 1, 1, 1, 1],
    narrative:
      'Another assignment check changes zero memberships, so centroids will never move again. Convergence reached with final WCSS = 4.00!',
  },
];

const ELBOW_SERIES = [
  {
    k: 1,
    wcss: 95,
    sil: 0.0,
    note: 'K = 1 puts every point into one giant group. WCSS is huge (95) — zero structure discovered.',
  },
  {
    k: 2,
    wcss: 48,
    sil: 0.56,
    note: 'K = 2 delivers a major drop in WCSS (95 → 48), separating broad regions cleanly.',
  },
  {
    k: 3,
    wcss: 18,
    sil: 0.72,
    note: 'K = 3 (The Elbow!): Sharp bend in the curve AND highest Silhouette Score (0.72). Splitting further yields diminishing returns.',
  },
  {
    k: 4,
    wcss: 13,
    sil: 0.58,
    note: 'K = 4 only trims WCSS slightly (18 → 13) while Silhouette drops because a true blob is being split.',
  },
  {
    k: 5,
    wcss: 10,
    sil: 0.49,
    note: 'K = 5 gives small marginal WCSS reduction (13 → 10). Over-splitting natural groups.',
  },
  {
    k: 6,
    wcss: 8,
    sil: 0.43,
    note: 'K = 6 fragments clusters further with minimal WCSS benefit.',
  },
  {
    k: 7,
    wcss: 6.5,
    sil: 0.37,
    note: 'K = 7 approaches individual point clustering — hard to interpret.',
  },
  {
    k: 8,
    wcss: 5,
    sil: 0.31,
    note: 'K = 8 (Too High): WCSS always drops toward 0 as K → N (at K = N, WCSS = 0, which gives zero grouping!).',
  },
];

const CLUSTER_COLORS = ['#DC2626', '#2563EB', '#059669', '#D97706'];

function euclid(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function calcWCSS(
  pts: Pt[],
  centroids: CentroidPt[],
  assign: (number | null)[]
): number | null {
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    const c = assign[i];
    if (c === null || c === undefined || !centroids[c]) return null;
    const d = euclid(pts[i], centroids[c]);
    sum += d * d;
  }
  return sum;
}

function makePresetPoints(preset: 'blobs' | 'moons' | 'outlier'): {
  pts: Pt[];
  k: number;
} {
  if (preset === 'blobs') {
    const centers = [
      [2.0, 2.2],
      [7.1, 2.4],
      [4.5, 7.2],
    ];
    const offsets = [
      [-0.5, -0.4],
      [0.4, -0.3],
      [-0.2, 0.5],
      [0.5, 0.4],
      [0.0, -0.6],
      [-0.6, 0.2],
    ];
    const pts: Pt[] = [];
    centers.forEach(([cx, cy], ci) => {
      offsets.forEach(([ox, oy], oi) => {
        pts.push({ id: `b-${ci}-${oi}`, x: cx + ox, y: cy + oy });
      });
    });
    return { pts, k: 3 };
  }

  if (preset === 'moons') {
    const pts: Pt[] = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 11) * Math.PI;
      pts.push({
        id: `m1-${i}`,
        x: 3.4 + Math.cos(a) * 2.2,
        y: 4.7 + Math.sin(a) * 2.1,
      });
      pts.push({
        id: `m2-${i}`,
        x: 5.4 + Math.cos(a) * 2.2,
        y: 4.1 - Math.sin(a) * 2.1,
      });
    }
    return { pts, k: 2 };
  }

  const pts: Pt[] = [];
  const baseOffsets = [
    [0, 0],
    [0.6, 0.3],
    [0.3, 0.8],
    [0.9, 0.7],
    [-0.4, 0.5],
    [0.5, -0.3],
  ];
  baseOffsets.forEach(([ox, oy], idx) => {
    pts.push({ id: `o1-${idx}`, x: 2.1 + ox, y: 2.3 + oy });
    pts.push({ id: `o2-${idx}`, x: 4.8 + ox, y: 6.2 + oy });
  });
  pts.push({ id: 'outlier', label: 'OUTLIER', x: 8.6, y: 1.1 });
  return { pts, k: 2 };
}

function pickInitialCentroids(
  pts: Pt[],
  k: number,
  mode: InitMode,
  seedBias = 0
): CentroidPt[] {
  if (pts.length < k) return [];
  if (mode === 'random') {
    // Deterministic spread based on seedBias so clicking Re-Seed shifts starts cleanly
    const chosen: CentroidPt[] = [];
    const used = new Set<number>();
    let cursor = seedBias % pts.length;
    while (chosen.length < k) {
      if (!used.has(cursor)) {
        used.add(cursor);
        chosen.push({ x: pts[cursor].x, y: pts[cursor].y });
      }
      cursor = (cursor + 1) % pts.length;
    }
    return chosen;
  }

  // K-Means++ deterministic argmax/weighted farthest D(x)^2 spread
  const firstIdx = seedBias % pts.length;
  const chosen: CentroidPt[] = [{ x: pts[firstIdx].x, y: pts[firstIdx].y }];
  while (chosen.length < k) {
    let bestIdx = 0;
    let bestDistSq = -1;
    pts.forEach((p, idx) => {
      const minD = Math.min(...chosen.map((c) => euclid(p, c)));
      const dSq = minD * minD;
      if (dSq > bestDistSq) {
        bestDistSq = dSq;
        bestIdx = idx;
      }
    });
    chosen.push({ x: pts[bestIdx].x, y: pts[bestIdx].y });
  }
  return chosen;
}

export default function Stage17KMeans() {
  const { registerProofHandler } = useApp();
  const [activeTab, setActiveTab] = useState<KMeansViewTab>('lecture');

  // Lecture 8-point state
  const [lectureStep, setLectureStep] = useState<number>(0);
  const [autoPlaying, setAutoPlaying] = useState<boolean>(false);
  const timerRef = useRef<number | null>(null);
  const proofTimersRef = useRef<number[]>([]);

  // Sandbox state
  const initialBlob = useMemo(() => makePresetPoints('blobs'), []);
  const [sbPoints, setSbPoints] = useState<Pt[]>(initialBlob.pts);
  const [sbK, setSbK] = useState<number>(3);
  const [sbInitMode, setSbInitMode] = useState<InitMode>('kmeans++');
  const [sbSeed, setSbSeed] = useState<number>(0);
  const [sbCentroids, setSbCentroids] = useState<CentroidPt[]>(() =>
    pickInitialCentroids(initialBlob.pts, 3, 'kmeans++', 0)
  );
  const [sbPrevCentroids, setSbPrevCentroids] = useState<CentroidPt[] | null>(
    null
  );
  const [sbAssign, setSbAssign] = useState<(number | null)[]>(() =>
    new Array(initialBlob.pts.length).fill(null)
  );
  const [sbPhase, setSbPhase] = useState<'init' | 'assign' | 'update' | 'done'>(
    'init'
  );
  const [sbRound, setSbRound] = useState<number>(0);

  // Elbow state
  const [selectedElbowK, setSelectedElbowK] = useState<number>(3);

  const clearTimers = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    proofTimersRef.current.forEach((id) => window.clearTimeout(id));
    proofTimersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  // Auto-play lecture steps
  useEffect(() => {
    if (!autoPlaying) {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }
    timerRef.current = window.setInterval(() => {
      setLectureStep((prev) => {
        if (prev >= LECTURE_STEPS.length - 1) {
          setAutoPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1250);
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [autoPlaying]);

  // Register Instructor Mode live proof
  useEffect(() => {
    return registerProofHandler(17, () => {
      clearTimers();
      setAutoPlaying(false);
      setActiveTab('lecture');
      setLectureStep(0);
      for (let s = 1; s < LECTURE_STEPS.length; s++) {
        const tid = window.setTimeout(() => setLectureStep(s), s * 1050);
        proofTimersRef.current.push(tid);
      }
    });
  }, [registerProofHandler]);

  const resetSandbox = (
    pts: Pt[],
    k: number,
    mode: InitMode,
    seed: number
  ) => {
    setSbPoints(pts);
    setSbK(k);
    setSbInitMode(mode);
    setSbSeed(seed);
    setSbCentroids(pickInitialCentroids(pts, k, mode, seed));
    setSbPrevCentroids(null);
    setSbAssign(new Array(pts.length).fill(null));
    setSbPhase('init');
    setSbRound(0);
  };

  const stepSandbox = () => {
    if (sbPoints.length < sbK || sbPhase === 'done') return;
    if (sbPhase === 'init' || sbPhase === 'update') {
      setSbPrevCentroids(null);
      let changed = false;
      const nextAssign = sbPoints.map((p, i) => {
        let bestC = 0;
        let bestD = Infinity;
        sbCentroids.forEach((c, ci) => {
          const d = euclid(p, c);
          if (d < bestD) {
            bestD = d;
            bestC = ci;
          }
        });
        if (sbAssign[i] !== bestC) changed = true;
        return bestC;
      });
      setSbAssign(nextAssign);
      const nextRound = sbRound + 1;
      setSbRound(nextRound);
      setSbPhase(!changed && nextRound > 1 ? 'done' : 'assign');
    } else if (sbPhase === 'assign') {
      setSbPrevCentroids(sbCentroids.map((c) => ({ ...c })));
      const nextCentroids = sbCentroids.map((oldC, ci) => {
        const members = sbPoints.filter((_, i) => sbAssign[i] === ci);
        if (members.length === 0) return oldC;
        return {
          x: members.reduce((s, p) => s + p.x, 0) / members.length,
          y: members.reduce((s, p) => s + p.y, 0) / members.length,
        };
      });
      setSbCentroids(nextCentroids);
      setSbPhase('update');
    }
  };

  const runSandboxToConvergence = () => {
    if (sbPoints.length < sbK) return;
    let centroids = sbCentroids.map((c) => ({ ...c }));
    let assign = [...sbAssign];
    let prevC: CentroidPt[] | null = null;
    let round = sbRound;
    for (let iter = 0; iter < 15; iter++) {
      let changed = false;
      assign = sbPoints.map((p, i) => {
        let bestC = 0;
        let bestD = Infinity;
        centroids.forEach((c, ci) => {
          const d = euclid(p, c);
          if (d < bestD) {
            bestD = d;
            bestC = ci;
          }
        });
        if (assign[i] !== bestC) changed = true;
        return bestC;
      });
      round++;
      if (!changed && iter > 0) break;
      prevC = centroids.map((c) => ({ ...c }));
      centroids = centroids.map((oldC, ci) => {
        const members = sbPoints.filter((_, i) => assign[i] === ci);
        if (members.length === 0) return oldC;
        return {
          x: members.reduce((s, p) => s + p.x, 0) / members.length,
          y: members.reduce((s, p) => s + p.y, 0) / members.length,
        };
      });
    }
    setSbPrevCentroids(prevC);
    setSbCentroids(centroids);
    setSbAssign(assign);
    setSbRound(round);
    setSbPhase('done');
  };

  const handleSandboxSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * 520;
    const sy = ((e.clientY - rect.top) / rect.height) * 380;
    const x = ((sx - 48) / 436) * 9;
    const y = ((334 - sy) / 298) * 9;
    if (x >= 0 && x <= 9 && y >= 0 && y <= 9) {
      const nextPts = [
        ...sbPoints,
        { id: `u-${Date.now()}`, x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) },
      ];
      resetSandbox(nextPts, sbK, sbInitMode, sbSeed);
    }
  };

  // SVG plot helpers (0..9 x 0..9)
  const toX = (x: number) => 48 + (x / 9) * 436;
  const toY = (y: number) => 334 - (y / 9) * 298;

  const curLecture = LECTURE_STEPS[lectureStep];
  const lectureWcss = useMemo(
    () => calcWCSS(LECTURE_PTS, curLecture.centroids, curLecture.assign),
    [curLecture]
  );
  const sandboxWcss = useMemo(
    () => calcWCSS(sbPoints, sbCentroids, sbAssign),
    [sbPoints, sbCentroids, sbAssign]
  );

  const elbowInfo =
    ELBOW_SERIES.find((d) => d.k === selectedElbowK) ?? ELBOW_SERIES[2];

  return (
    <div className="space-y-5">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3.5">
        <TabStrip
          label="K-Means visual explorations"
          activeId={activeTab}
          onChange={(id) => {
            setAutoPlaying(false);
            setActiveTab(id);
          }}
          tabs={[
            { id: 'lecture', label: '1. Lecture 8-Point Walkthrough' },
            { id: 'sandbox', label: '2. Sandbox, K-Means++ & Limits' },
            { id: 'elbow', label: '3. Choosing K (Elbow & WCSS)' },
          ]}
        />

        <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
          {activeTab === 'lecture' &&
            (lectureWcss !== null
              ? `WCSS (Inertia) = ${lectureWcss.toFixed(2)}`
              : 'WCSS = —')}
          {activeTab === 'sandbox' &&
            (sandboxWcss !== null
              ? `WCSS = ${sandboxWcss.toFixed(2)} · Round ${sbRound}`
              : `${sbPoints.length} pts · K = ${sbK}`)}
          {activeTab === 'elbow' &&
            `Selected K = ${selectedElbowK} · WCSS = ${elbowInfo.wcss}`}
        </span>
      </div>

      {/* TAB 1: LECTURE 8-POINT WALKTHROUGH */}
      {activeTab === 'lecture' && (
        <div className="grid gap-5 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-3 py-1 font-mono text-xs font-bold text-blue-700 dark:text-blue-300">
                {curLecture.badge}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setAutoPlaying(false);
                    setLectureStep(0);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
                <button
                  type="button"
                  disabled={lectureStep === 0}
                  onClick={() => {
                    setAutoPlaying(false);
                    setLectureStep((s) => Math.max(0, s - 1));
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  <StepBack className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={lectureStep >= LECTURE_STEPS.length - 1}
                  onClick={() => {
                    setAutoPlaying(false);
                    setLectureStep((s) =>
                      Math.min(LECTURE_STEPS.length - 1, s + 1)
                    );
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-700 dark:bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 dark:hover:bg-blue-500 disabled:opacity-40 cursor-pointer"
                >
                  Next
                  <StepForward className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (lectureStep >= LECTURE_STEPS.length - 1) {
                      setLectureStep(0);
                    }
                    setAutoPlaying((p) => !p);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 cursor-pointer"
                >
                  {autoPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      Auto Play
                    </>
                  )}
                </button>
              </div>
            </div>

            <svg
              viewBox="0 0 520 380"
              className="w-full h-auto rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60"
              role="img"
              aria-label="K-Means 8-point lecture clustering plot"
            >
              {/* Grid lines */}
              {Array.from({ length: 10 }, (_, g) => (
                <g key={g}>
                  <line
                    x1={toX(g)}
                    y1={toY(0)}
                    x2={toX(g)}
                    y2={toY(9)}
                    className="stroke-slate-200 dark:stroke-slate-800"
                    strokeWidth={1}
                  />
                  <line
                    x1={toX(0)}
                    y1={toY(g)}
                    x2={toX(9)}
                    y2={toY(g)}
                    className="stroke-slate-200 dark:stroke-slate-800"
                    strokeWidth={1}
                  />
                  <text
                    x={toX(g)}
                    y={toY(0) + 18}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    {g}
                  </text>
                  {g > 0 && (
                    <text
                      x={toX(0) - 10}
                      y={toY(g) + 3}
                      textAnchor="end"
                      className="fill-slate-500 text-[10px] font-mono"
                    >
                      {g}
                    </text>
                  )}
                </g>
              ))}

              {/* Dashed assignment links */}
              {LECTURE_PTS.map((p, idx) => {
                const c = curLecture.assign[idx];
                if (c === null) return null;
                const cen = curLecture.centroids[c];
                return (
                  <line
                    key={`link-${p.id}`}
                    x1={toX(p.x)}
                    y1={toY(p.y)}
                    x2={toX(cen.x)}
                    y2={toY(cen.y)}
                    stroke={CLUSTER_COLORS[c]}
                    strokeOpacity={0.32}
                    strokeWidth={1.7}
                    strokeDasharray="4 4"
                  />
                );
              })}

              {/* Centroid movement arrows */}
              {curLecture.prevCentroids &&
                curLecture.prevCentroids.map((pc, idx) => {
                  const nc = curLecture.centroids[idx];
                  return (
                    <g key={`move-${idx}`}>
                      <line
                        x1={toX(pc.x)}
                        y1={toY(pc.y)}
                        x2={toX(nc.x)}
                        y2={toY(nc.y)}
                        stroke={CLUSTER_COLORS[idx]}
                        strokeWidth={2.5}
                      />
                      <circle
                        cx={toX(pc.x)}
                        cy={toY(pc.y)}
                        r={5}
                        className="fill-white dark:fill-slate-900"
                        stroke={CLUSTER_COLORS[idx]}
                        strokeWidth={2}
                      />
                    </g>
                  );
                })}

              {/* Observations A..H */}
              {LECTURE_PTS.map((p, idx) => {
                const c = curLecture.assign[idx];
                const col = c !== null ? CLUSTER_COLORS[c] : '#64748b';
                const isD = p.id === 'D' && curLecture.highlightD;
                return (
                  <g key={p.id}>
                    {isD && (
                      <circle
                        cx={toX(p.x)}
                        cy={toY(p.y)}
                        r={13}
                        fill="none"
                        stroke="#D97706"
                        strokeWidth={2.2}
                        strokeDasharray="3 2"
                      />
                    )}
                    <circle
                      cx={toX(p.x)}
                      cy={toY(p.y)}
                      r={6.5}
                      fill={col}
                      stroke="#ffffff"
                      strokeWidth={1.6}
                    />
                    <text
                      x={toX(p.x) + 9}
                      y={toY(p.y) - 6}
                      className="fill-slate-900 dark:fill-slate-100 text-[12px] font-mono font-bold"
                    >
                      {p.label}
                    </text>
                  </g>
                );
              })}

              {/* Centroid Crosses */}
              {curLecture.centroids.map((cen, idx) => {
                const cx = toX(cen.x);
                const cy = toY(cen.y);
                return (
                  <g key={`cen-${idx}`}>
                    <line
                      x1={cx - 8}
                      y1={cy - 8}
                      x2={cx + 8}
                      y2={cy + 8}
                      stroke={CLUSTER_COLORS[idx]}
                      strokeWidth={3.5}
                      strokeLinecap="round"
                    />
                    <line
                      x1={cx + 8}
                      y1={cy - 8}
                      x2={cx - 8}
                      y2={cy + 8}
                      stroke={CLUSTER_COLORS[idx]}
                      strokeWidth={3.5}
                      strokeLinecap="round"
                    />
                    <text
                      x={cx + 11}
                      y={cy + 4}
                      fill={CLUSTER_COLORS[idx]}
                      className="text-[11px] font-mono font-bold"
                    >
                      μ{idx + 1} ({cen.x.toFixed(1)}, {cen.y.toFixed(1)})
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Right Narrative + Distance Table */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                {curLecture.title}
              </div>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {curLecture.narrative}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400">
                    <tr>
                      <th className="px-3 py-2 text-left font-semibold">Pt</th>
                      <th className="px-2 py-2 text-center font-semibold">
                        Dist μ₁
                      </th>
                      <th className="px-2 py-2 text-center font-semibold">
                        Dist μ₂
                      </th>
                      <th className="px-3 py-2 text-right font-semibold">
                        Cluster
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {LECTURE_PTS.map((p, idx) => {
                      const d1 = euclid(p, curLecture.centroids[0]).toFixed(3);
                      const d2 = euclid(p, curLecture.centroids[1]).toFixed(3);
                      const c = curLecture.assign[idx];
                      const moved =
                        curLecture.prevAssign &&
                        curLecture.prevAssign[idx] !== c;
                      return (
                        <tr
                          key={p.id}
                          className={
                            moved
                              ? 'bg-amber-50/70 dark:bg-amber-950/30'
                              : undefined
                          }
                        >
                          <td className="px-3 py-1.5 font-mono font-bold text-slate-800 dark:text-slate-100">
                            {p.label} ({p.x},{p.y})
                          </td>
                          <td className="px-2 py-1.5 text-center font-mono tabular-nums text-slate-600 dark:text-slate-300">
                            {d1}
                          </td>
                          <td className="px-2 py-1.5 text-center font-mono tabular-nums text-slate-600 dark:text-slate-300">
                            {d2}
                          </td>
                          <td className="px-3 py-1.5 text-right">
                            {c === null ? (
                              <span className="text-slate-400">—</span>
                            ) : (
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[11px] font-bold ${
                                  c === 0
                                    ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                                    : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                                }`}
                              >
                                C{c + 1}
                                {moved && (
                                  <span className="text-amber-600 dark:text-amber-400">
                                    ★MOVED
                                  </span>
                                )}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INTERACTIVE SANDBOX */}
      {activeTab === 'sandbox' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
                Dataset:
              </span>
              {(
                [
                  ['blobs', '3 Blobs'],
                  ['moons', 'Two Crescents (Limitation)'],
                  ['outlier', 'Outlier Pull'],
                ] as const
              ).map(([presetId, label]) => (
                <button
                  key={presetId}
                  type="button"
                  onClick={() => {
                    const p = makePresetPoints(presetId);
                    resetSandbox(p.pts, p.k, sbInitMode, 0);
                  }}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                >
                  {label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => resetSandbox([], sbK, sbInitMode, 0)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <span>K =</span>
                <select
                  value={sbK}
                  onChange={(e) => {
                    const nextK = Number(e.target.value);
                    resetSandbox(sbPoints, nextK, sbInitMode, sbSeed);
                  }}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 font-mono text-xs"
                >
                  {[2, 3, 4].map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={() => {
                  const nextMode: InitMode =
                    sbInitMode === 'random' ? 'kmeans++' : 'random';
                  resetSandbox(sbPoints, sbK, nextMode, sbSeed);
                }}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  sbInitMode === 'kmeans++'
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                    : 'border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Init: {sbInitMode === 'kmeans++' ? 'K-Means++' : 'Random'}
              </button>

              <button
                type="button"
                onClick={() =>
                  resetSandbox(sbPoints, sbK, sbInitMode, sbSeed + 1)
                }
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Re-Seed
              </button>

              <button
                type="button"
                disabled={sbPoints.length < sbK || sbPhase === 'done'}
                onClick={stepSandbox}
                className="rounded-lg bg-blue-700 dark:bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
              >
                Step ({sbPhase === 'assign' ? 'Update Mean' : 'Assign'})
              </button>

              <button
                type="button"
                disabled={sbPoints.length < sbK}
                onClick={runSandboxToConvergence}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
              >
                Converge
              </button>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-12 items-start">
            <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1 font-medium">
                  <Plus className="h-3.5 w-3.5 text-blue-600" />
                  Click anywhere inside the plot to add points
                </span>
                <span className="font-mono font-semibold">
                  Phase: {sbPhase.toUpperCase()}
                </span>
              </div>
              <svg
                viewBox="0 0 520 380"
                onClick={handleSandboxSvgClick}
                className="w-full h-auto rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 cursor-crosshair"
                role="img"
                aria-label="Interactive K-Means sandbox plot"
              >
                {Array.from({ length: 10 }, (_, g) => (
                  <g key={g}>
                    <line
                      x1={toX(g)}
                      y1={toY(0)}
                      x2={toX(g)}
                      y2={toY(9)}
                      className="stroke-slate-200 dark:stroke-slate-800"
                    />
                    <line
                      x1={toX(0)}
                      y1={toY(g)}
                      x2={toX(9)}
                      y2={toY(g)}
                      className="stroke-slate-200 dark:stroke-slate-800"
                    />
                  </g>
                ))}

                {sbPoints.map((p, i) => {
                  const c = sbAssign[i];
                  if (c === null || !sbCentroids[c]) return null;
                  return (
                    <line
                      key={`slink-${p.id}`}
                      x1={toX(p.x)}
                      y1={toY(p.y)}
                      x2={toX(sbCentroids[c].x)}
                      y2={toY(sbCentroids[c].y)}
                      stroke={CLUSTER_COLORS[c]}
                      strokeOpacity={0.22}
                      strokeDasharray="3 3"
                    />
                  );
                })}

                {sbPrevCentroids &&
                  sbPrevCentroids.map((pc, ci) => {
                    const nc = sbCentroids[ci];
                    if (!nc) return null;
                    return (
                      <line
                        key={`smove-${ci}`}
                        x1={toX(pc.x)}
                        y1={toY(pc.y)}
                        x2={toX(nc.x)}
                        y2={toY(nc.y)}
                        stroke={CLUSTER_COLORS[ci]}
                        strokeWidth={2.2}
                      />
                    );
                  })}

                {sbPoints.map((p, i) => {
                  const c = sbAssign[i];
                  const col =
                    c !== null && c !== undefined
                      ? CLUSTER_COLORS[c]
                      : '#64748b';
                  return (
                    <g key={p.id}>
                      <circle
                        cx={toX(p.x)}
                        cy={toY(p.y)}
                        r={5.5}
                        fill={col}
                        stroke="#ffffff"
                        strokeWidth={1.3}
                      />
                      {p.label && (
                        <text
                          x={toX(p.x) - 10}
                          y={toY(p.y) - 9}
                          textAnchor="end"
                          className="fill-rose-600 dark:fill-rose-400 text-[10px] font-mono font-bold"
                        >
                          {p.label}
                        </text>
                      )}
                    </g>
                  );
                })}

                {sbCentroids.map((cen, ci) => {
                  const cx = toX(cen.x);
                  const cy = toY(cen.y);
                  return (
                    <g key={`scen-${ci}`}>
                      <line
                        x1={cx - 8}
                        y1={cy - 8}
                        x2={cx + 8}
                        y2={cy + 8}
                        stroke={CLUSTER_COLORS[ci]}
                        strokeWidth={3.5}
                      />
                      <line
                        x1={cx + 8}
                        y1={cy - 8}
                        x2={cx - 8}
                        y2={cy + 8}
                        stroke={CLUSTER_COLORS[ci]}
                        strokeWidth={3.5}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="lg:col-span-4 space-y-3">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Why K-Means++ Beats Random Starts
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Toggle <strong>Init: Random</strong> on 3 Blobs and click{' '}
                  <strong>Re-Seed</strong> — adjacent random seeds can split one
                  blob in half while merging two distant blobs!{' '}
                  <strong>K-Means++</strong> spreads starting centroids apart
                  proportional to D(x)².
                </p>
              </div>
              <div className="rounded-2xl border border-rose-200/80 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 p-4 space-y-2">
                <div className="text-xs font-bold text-rose-700 dark:text-rose-300">
                  Two Classic K-Means Failure Modes
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  • <strong>Two Crescents:</strong> Straight Voronoi cuts slice
                  interlocking shapes in half (Single-Linkage Hierarchical or
                  DBSCAN handles these).
                  <br />• <strong>Outlier Pull:</strong> Because centroids are
                  arithmetic means, a single extreme point drags its cluster
                  centroid off-center.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CHOOSING K (ELBOW & WCSS) */}
      {activeTab === 'elbow' && (
        <div className="grid gap-5 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                WCSS (Inertia) vs. Number of Clusters K
              </div>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                Click any K point to inspect
              </span>
            </div>

            <svg
              viewBox="0 0 460 250"
              className="w-full h-auto rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60"
              role="img"
              aria-label="K-Means Elbow Curve showing WCSS dropping as K increases with an elbow bend at K=3"
            >
              <line
                x1={48}
                y1={20}
                x2={48}
                y2={208}
                className="stroke-slate-300 dark:stroke-slate-700"
                strokeWidth={1.5}
              />
              <line
                x1={48}
                y1={208}
                x2={435}
                y2={208}
                className="stroke-slate-300 dark:stroke-slate-700"
                strokeWidth={1.5}
              />

              {/* Polyline */}
              <polyline
                fill="none"
                stroke="#1D4ED8"
                strokeWidth={2.8}
                points={ELBOW_SERIES.map((d) => {
                  const x = 66 + ((d.k - 1) / 7) * 350;
                  const y = 200 - (d.wcss / 102) * 170;
                  return `${x},${y}`;
                }).join(' ')}
              />

              {ELBOW_SERIES.map((d) => {
                const x = 66 + ((d.k - 1) / 7) * 350;
                const y = 200 - (d.wcss / 102) * 170;
                const isSel = d.k === selectedElbowK;
                const isElbow = d.k === 3;
                return (
                  <g
                    key={d.k}
                    onClick={() => setSelectedElbowK(d.k)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={isSel ? 8.5 : 5.5}
                      fill={isSel ? '#D97706' : isElbow ? '#059669' : '#1D4ED8'}
                      stroke="#ffffff"
                      strokeWidth={1.8}
                    />
                    <text
                      x={x}
                      y={226}
                      textAnchor="middle"
                      className="fill-slate-600 dark:fill-slate-400 text-[11px] font-mono font-semibold"
                    >
                      {d.k}
                    </text>
                    {isElbow && (
                      <text
                        x={x + 12}
                        y={y - 10}
                        className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-mono font-bold"
                      >
                        Elbow (K=3)
                      </text>
                    )}
                  </g>
                );
              })}

              <text
                x={245}
                y={243}
                textAnchor="middle"
                className="fill-slate-500 text-[11px] font-mono"
              >
                Number of Clusters (K)
              </text>
              <text
                x={18}
                y={114}
                textAnchor="middle"
                transform="rotate(-90 18 114)"
                className="fill-slate-500 text-[11px] font-mono"
              >
                WCSS (Inertia)
              </text>
            </svg>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-bold text-blue-700 dark:text-blue-400">
                  Inspecting K = {elbowInfo.k}
                </span>
                <span className="font-mono text-xs rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-slate-700 dark:text-slate-300">
                  WCSS = {elbowInfo.wcss} · Silhouette ={' '}
                  {elbowInfo.sil.toFixed(2)}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {elbowInfo.note}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {ELBOW_SERIES.map((d) => (
                  <button
                    key={d.k}
                    type="button"
                    onClick={() => setSelectedElbowK(d.k)}
                    className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold cursor-pointer ${
                      selectedElbowK === d.k
                        ? 'bg-blue-700 dark:bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    K={d.k}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200/80 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 p-4 space-y-1.5">
              <div className="text-xs font-bold text-amber-800 dark:text-amber-300">
                How Do We Pick K in Practice?
              </div>
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                1. <strong>Domain requirement:</strong> Sometimes the problem
                fixes K (e.g., 3 customer tiers: Budget / Standard / VIP).
                <br />
                2. <strong>Data-driven:</strong> Test K = 2…10 and combine the{' '}
                <strong>Elbow bend</strong> with the{' '}
                <strong>highest Silhouette Score</strong>!
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
