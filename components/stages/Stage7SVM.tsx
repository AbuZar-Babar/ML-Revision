'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  EyeOff,
  Layers,
  MousePointerClick,
  RotateCcw,
  Scale,
  Sliders,
  Sparkles,
  Table2,
  Target,
} from 'lucide-react';
import {
  SVMKernelType,
  SVMPoint,
  SVM_DOSAGE_1D_POINTS,
  SVM_LINEAR_POINTS,
  SVM_OUTLIER_POINT,
  SVM_STUDENT_DATASET,
  SVM_STUDENT_OUTLIER,
  fitKernelSVM,
  fitLinearSVM,
  generateConcentricSVMData,
} from '@/lib/ml-advanced-math';
import { useApp } from '@/context/AppContext';
import LiveEquation from '@/components/common/LiveEquation';
import TabStrip from '@/components/common/TabStrip';

type SVMVisualTab = 'street' | 'scaling' | 'kernels' | 'dataset';
type CanvasClickMode = 'inspect' | 'add-pos' | 'add-neg' | 'test-star';

interface LineSeg {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/** Clip line w1*x + w2*y + b = rhs onto box [xmin, xmax] x [ymin, ymax]. */
function clipLineSegment(
  w1: number,
  w2: number,
  b: number,
  rhs: number,
  xmin: number,
  xmax: number,
  ymin: number,
  ymax: number
): LineSeg | null {
  const pts: { x: number; y: number }[] = [];
  if (Math.abs(w2) > 1e-5) {
    for (const x of [xmin, xmax]) {
      const y = (rhs - b - w1 * x) / w2;
      if (y >= ymin - 1e-4 && y <= ymax + 1e-4) {
        pts.push({ x, y: Math.max(ymin, Math.min(ymax, y)) });
      }
    }
  }
  if (Math.abs(w1) > 1e-5) {
    for (const y of [ymin, ymax]) {
      const x = (rhs - b - w2 * y) / w1;
      if (x > xmin + 1e-4 && x < xmax - 1e-4) {
        pts.push({ x, y });
      }
    }
  }
  if (pts.length < 2) return null;

  let best: [typeof pts[0], typeof pts[0]] = [pts[0], pts[1]];
  let maxDist = -1;
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
      if (d > maxDist) {
        maxDist = d;
        best = [pts[i], pts[j]];
      }
    }
  }
  return maxDist > 1e-4
    ? { x1: best[0].x, y1: best[0].y, x2: best[1].x, y2: best[1].y }
    : null;
}

/** Sutherland-Hodgman clip of box [xmin,xmax]x[ymin,ymax] to -1 <= w1*x + w2*y + b <= +1. */
function clipMarginBandPolygon(
  w1: number,
  w2: number,
  b: number,
  xmin: number,
  xmax: number,
  ymin: number,
  ymax: number
): { x: number; y: number }[] {
  const clipHalfPlane = (
    poly: { x: number; y: number }[],
    inside: (x: number, y: number) => number
  ) => {
    if (poly.length === 0) return [];
    const out: { x: number; y: number }[] = [];
    for (let i = 0; i < poly.length; i++) {
      const curr = poly[i];
      const prev = poly[(i + poly.length - 1) % poly.length];
      const dCurr = inside(curr.x, curr.y);
      const dPrev = inside(prev.x, prev.y);
      const cIn = dCurr >= -1e-7;
      const pIn = dPrev >= -1e-7;
      if (cIn !== pIn) {
        const t = dPrev / (dPrev - dCurr);
        out.push({
          x: prev.x + t * (curr.x - prev.x),
          y: prev.y + t * (curr.y - prev.y),
        });
      }
      if (cIn) out.push(curr);
    }
    return out;
  };

  const box = [
    { x: xmin, y: ymin },
    { x: xmax, y: ymin },
    { x: xmax, y: ymax },
    { x: xmin, y: ymax },
  ];
  const step1 = clipHalfPlane(box, (x, y) => 1 - (w1 * x + w2 * y + b));
  return clipHalfPlane(step1, (x, y) => w1 * x + w2 * y + b + 1);
}

export default function Stage7SVM() {
  const { registerProofHandler } = useApp();

  // Top-level Visual Lab mode
  const [activeTab, setActiveTab] = useState<SVMVisualTab>('street');

  // Tab 1: Street & Slack state
  const [customPoints, setCustomPoints] = useState<SVMPoint[]>([]);
  const [includeOutlier, setIncludeOutlier] = useState<boolean>(false);
  const [cParam, setCParam] = useState<number>(2.0);
  const [clickMode, setClickMode] = useState<CanvasClickMode>('inspect');
  const [selectedPointId, setSelectedPointId] = useState<string>('s14');
  const [testStar, setTestStar] = useState<{ x: number; y: number } | null>({
    x: 4.8,
    y: 5.2,
  });
  const [showNormalAndWidth, setShowNormalAndWidth] = useState<boolean>(true);
  const [showNaiveLine, setShowNaiveLine] = useState<boolean>(false);
  const [hideNonSV, setHideNonSV] = useState<boolean>(false);

  // Tab 2: Feature Scaling state
  const [testProb, setTestProb] = useState<number>(64);
  const [testHrs, setTestHrs] = useState<number>(12);

  // Tab 3: Kernels & 3D Lift state
  const [kernel, setKernel] = useState<SVMKernelType>('rbf');
  const [gamma, setGamma] = useState<number>(1.8);
  const [ringsTiltDeg, setRingsTiltDeg] = useState<number>(0);
  const [lift1dAlpha, setLift1dAlpha] = useState<number>(0);

  // Tab 4: Dataset Step-by-Step state
  const [datasetStep, setDatasetStep] = useState<number>(0);
  const [datasetC, setDatasetC] = useState<number>(1.0);

  const timerRefs = useRef<number[]>([]);
  const clearTimers = () => {
    timerRefs.current.forEach((t) => window.clearTimeout(t));
    timerRefs.current = [];
  };
  useEffect(() => () => clearTimers(), []);

  // Preserve & enhance Visual Proof animation
  useEffect(() => {
    const runProof = () => {
      clearTimers();
      setActiveTab('street');
      setCustomPoints([]);
      setIncludeOutlier(true);
      setShowNaiveLine(false);
      setHideNonSV(false);
      setCParam(15);

      const t1 = window.setTimeout(() => setCParam(0.35), 1450);
      const t2 = window.setTimeout(() => {
        setActiveTab('kernels');
        setKernel('linear');
        setRingsTiltDeg(0);
      }, 2950);
      const t3 = window.setTimeout(() => {
        setKernel('rbf');
        setGamma(2.0);
        setRingsTiltDeg(58);
      }, 4500);
      timerRefs.current.push(t1, t2, t3);
    };
    return registerProofHandler(8, runProof);
  }, [registerProofHandler]);

  // =========================================================================
  // Tab 1 computations: Margin Street & Slack
  // =========================================================================
  const streetPoints = useMemo(() => {
    const base = includeOutlier
      ? [...SVM_LINEAR_POINTS, SVM_OUTLIER_POINT]
      : SVM_LINEAR_POINTS;
    return [...base, ...customPoints];
  }, [includeOutlier, customPoints]);

  const linearSvm = useMemo(
    () => fitLinearSVM(streetPoints, cParam),
    [streetPoints, cParam]
  );

  const inspectedPoint = useMemo(
    () => streetPoints.find((p) => p.id === selectedPointId) ?? streetPoints[0],
    [streetPoints, selectedPointId]
  );

  // SVG 540x390 mapping [0, 10] x [0, 10]
  const W = 540;
  const H = 390;
  const pad = 34;
  const toX = (x: number) => pad + (x / 10) * (W - 2 * pad);
  const toY = (y: number) => H - pad - (y / 10) * (H - 2 * pad);

  const centerLine = clipLineSegment(linearSvm.w1, linearSvm.w2, linearSvm.b, 0, 0, 10, 0, 10);
  const upperGutter = clipLineSegment(linearSvm.w1, linearSvm.w2, linearSvm.b, 1, 0, 10, 0, 10);
  const lowerGutter = clipLineSegment(linearSvm.w1, linearSvm.w2, linearSvm.b, -1, 0, 10, 0, 10);
  const streetBandPoly = clipMarginBandPolygon(linearSvm.w1, linearSvm.w2, linearSvm.b, 0, 10, 0, 10);

  // Normal vector & width ruler geometry inside [0, 10]x[0, 10]
  const geometryOverlay = useMemo(() => {
    const { w1, w2, b, normW } = linearSvm;
    if (normW < 1e-4) return null;
    const ux = w1 / normW;
    const uy = w2 / normW;
    const tx = -uy;
    const ty = ux;
    // Anchor near center (5,5) projected onto w*x + b = 0
    const distFrom55 = (w1 * 5 + w2 * 5 + b) / (normW * normW);
    const cx0 = 5 - w1 * distFrom55;
    const cy0 = 5 - w2 * distFrom55;

    // Normal arrow root shifted slightly left along hyperplane
    const nRootX = cx0 - tx * 1.6;
    const nRootY = cy0 - ty * 1.6;
    const nTipX = nRootX + ux * 1.1;
    const nTipY = nRootY + uy * 1.1;

    // Street width ruler shifted right along hyperplane
    const half = 1 / normW;
    const rBaseX = cx0 + tx * 1.6;
    const rBaseY = cy0 + ty * 1.6;
    return {
      nRootX,
      nRootY,
      nTipX,
      nTipY,
      rPosX: rBaseX + ux * half,
      rPosY: rBaseY + uy * half,
      rNegX: rBaseX - ux * half,
      rNegY: rBaseY - uy * half,
      rMidX: rBaseX,
      rMidY: rBaseY,
    };
  }, [linearSvm]);

  // Naive tilted 100% fit on clean points (illustrating a bad thin margin!)
  const naiveLine = clipLineSegment(0.25, 1.0, -5.85, 0, 0, 10, 0, 10);

  const handleStreetSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (clickMode === 'inspect') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * W;
    const sy = ((e.clientY - rect.top) / rect.height) * H;
    const x = Math.max(0.4, Math.min(9.6, ((sx - pad) / (W - 2 * pad)) * 10));
    const y = Math.max(0.4, Math.min(9.6, ((H - pad - sy) / (H - 2 * pad)) * 10));
    if (clickMode === 'test-star') {
      setTestStar({ x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) });
      return;
    }
    const newId = `custom-${Date.now()}-${customPoints.length}`;
    setCustomPoints((prev) => [
      ...prev,
      {
        id: newId,
        x: Number(x.toFixed(2)),
        y: Number(y.toFixed(2)),
        label: clickMode === 'add-pos' ? 1 : -1,
      },
    ]);
    setSelectedPointId(newId);
  };

  // =========================================================================
  // Tab 2 computations: Feature Scaling (Unscaled vs StandardScaler)
  // =========================================================================
  const unscaledStudentSvm = useMemo(
    () =>
      fitLinearSVM(
        SVM_STUDENT_DATASET.map((s) => ({
          id: s.id,
          x: s.problems,
          y: s.hours,
          label: s.label,
        })),
        100,
        { centerX: 50, centerY: 10, scale: 25 }
      ),
    []
  );

  const scaledStudentSvm = useMemo(
    () =>
      fitLinearSVM(
        SVM_STUDENT_DATASET.map((s) => ({
          id: s.id,
          x: s.z1,
          y: s.z2,
          label: s.label,
        })),
        100,
        { centerX: 0, centerY: 0, scale: 1 }
      ),
    []
  );

  // =========================================================================
  // Tab 3 computations: Kernels (Rings 2D + 3D Bowl + 1D->2D)
  // =========================================================================
  const ringPoints = useMemo(() => generateConcentricSVMData(), []);
  const kernelSvm = useMemo(
    () => fitKernelSVM(ringPoints, kernel, gamma, Math.max(1.5, cParam)),
    [ringPoints, kernel, gamma, cParam]
  );

  const kernelCells = useMemo(() => {
    if (activeTab !== 'kernels') return [];
    const cols = 32;
    const rows = 22;
    const cw = (W - 2 * pad) / cols;
    const ch = (H - 2 * pad) / rows;
    const cells: { x: number; y: number; w: number; h: number; score: number }[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const gx = ((c + 0.5) / cols) * 10;
        const gy = ((rows - 1 - r + 0.5) / rows) * 10;
        cells.push({
          x: pad + c * cw,
          y: pad + r * ch,
          w: cw + 0.6,
          h: ch + 0.6,
          score: kernelSvm.decisionValue(gx, gy),
        });
      }
    }
    return cells;
  }, [activeTab, kernelSvm]);

  // 3D projection for Rings Lift
  const rings3DProjected = useMemo(() => {
    const yaw = 0.55;
    const pitch = (ringsTiltDeg * Math.PI) / 180;
    const cx = 210;
    const cy = 148;
    const sc = 42;
    const project = (ux: number, uy: number, z: number) => {
      const xr = ux * Math.cos(yaw) - uy * Math.sin(yaw);
      const yr = ux * Math.sin(yaw) + uy * Math.cos(yaw);
      const zS = z - 1.8;
      return {
        sx: cx + sc * xr,
        sy: cy + sc * (yr * Math.cos(pitch) - zS * 0.6 * Math.sin(pitch)),
        depth: yr * Math.sin(pitch) + zS * Math.cos(pitch),
      };
    };
    const items = ringPoints.map((p) => {
      const ux = (p.x - 5) / 1.7;
      const uy = (p.y - 5) / 1.7;
      const z = 0.65 * (ux * ux + uy * uy); // inner ~0.45, outer ~2.75, cut ~1.55
      return { ...p, z, proj: project(ux, uy, z) };
    });
    items.sort((a, b) => a.proj.depth - b.proj.depth);
    const planeCorners = [
      project(-2.35, -2.35, 1.55),
      project(2.35, -2.35, 1.55),
      project(2.35, 2.35, 1.55),
      project(-2.35, 2.35, 1.55),
    ];
    return { items, planeCorners };
  }, [ringPoints, ringsTiltDeg]);

  // =========================================================================
  // Tab 4 computations: Dataset Step-by-Step Soft-Margin Solve
  // =========================================================================
  const datasetSoftSvm = useMemo(() => {
    const pts: SVMPoint[] = [...SVM_STUDENT_DATASET, SVM_STUDENT_OUTLIER].map((s) => ({
      id: s.id,
      x: s.z1,
      y: s.z2,
      label: s.label,
      isOutlier: s.isOutlier,
    }));
    return fitLinearSVM(pts, datasetC, { centerX: 0, centerY: 0, scale: 1 });
  }, [datasetC]);

  return (
    <div className="space-y-6">
      {/* Mode Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabStrip
          label="SVM Visual Explorations"
          size="md"
          activeId={activeTab}
          onChange={setActiveTab}
          tabs={[
            {
              id: 'street',
              label: '1. Margin Street & Analogy',
              icon: <Target className="h-3.5 w-3.5" />,
            },
            {
              id: 'scaling',
              label: '2. Why Scaling Matters',
              icon: <Scale className="h-3.5 w-3.5" />,
            },
            {
              id: 'kernels',
              label: '3. Kernel Trick & 3D Lift',
              icon: <Layers className="h-3.5 w-3.5" />,
            },
            {
              id: 'dataset',
              label: '4. Dataset Step-by-Step',
              icon: <Table2 className="h-3.5 w-3.5" />,
            },
          ]}
        />
      </div>

      {/* ================================================================= */}
      {/* TAB 1: MAXIMUM-MARGIN STREET, ANALOGY, SLACK & CLICK SANDBOX      */}
      {/* ================================================================= */}
      {activeTab === 'street' && (
        <div className="space-y-5">
          {/* Plain-English Analogy Strip */}
          <div className="rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 px-4 py-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            <span className="font-bold text-blue-800 dark:text-blue-300">
              Real-Life Picture (Two Camps &amp; The Safest Highway):
            </span>{' '}
            Think of Red and Blue dots as two rival camps. Many straight borders get{' '}
            <strong>100% training accuracy</strong>, yet hug one side dangerously closely.
            SVM builds the <strong>widest empty highway</strong> between them—locked in place
            solely by the ringed front-row dots (<strong>Support Vectors</strong>).
          </div>

          <div className="grid gap-6 lg:grid-cols-12 items-start">
            {/* Left 65%: Interactive Canvas */}
            <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                    Maximum-Margin Street, Support Vectors &amp; Slack (&xi;ᵢ)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Double-ringed dots anchor the &plusmn;1 curbs. Amber dashed bars show margin
                    violations (&xi;ᵢ &gt; 0). Click any dot to inspect its math!
                  </p>
                </div>
                <div className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                  Support Vectors:{' '}
                  <strong className="text-blue-700 dark:text-blue-400">
                    {linearSvm.supportVectorIds.length} / {streetPoints.length}
                  </strong>
                </div>
              </div>

              <svg
                viewBox={`0 0 ${W} ${H}`}
                onClick={handleStreetSvgClick}
                className={`w-full h-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 ${
                  clickMode === 'inspect' ? 'cursor-default' : 'cursor-crosshair'
                }`}
                role="img"
                aria-label="Interactive SVM maximum-margin street visualization"
              >
                {/* Frame & subtle grid */}
                {[2, 4, 6, 8].map((g) => (
                  <g key={g}>
                    <line
                      x1={toX(g)}
                      y1={pad}
                      x2={toX(g)}
                      y2={H - pad}
                      className="stroke-slate-200/70 dark:stroke-slate-800/70"
                      strokeWidth={0.8}
                    />
                    <line
                      x1={pad}
                      y1={toY(g)}
                      x2={W - pad}
                      y2={toY(g)}
                      className="stroke-slate-200/70 dark:stroke-slate-800/70"
                      strokeWidth={0.8}
                    />
                  </g>
                ))}
                <rect
                  x={pad}
                  y={pad}
                  width={W - 2 * pad}
                  height={H - 2 * pad}
                  fill="none"
                  className="stroke-slate-300 dark:stroke-slate-700"
                />

                {/* Margin street band */}
                {streetBandPoly.length >= 3 && (
                  <polygon
                    points={streetBandPoly.map((pt) => `${toX(pt.x)},${toY(pt.y)}`).join(' ')}
                    fill="#2563eb"
                    fillOpacity={0.09}
                  />
                )}

                {/* Naive 100%-accurate thin separator comparison */}
                {showNaiveLine && naiveLine && (
                  <g>
                    <line
                      x1={toX(naiveLine.x1)}
                      y1={toY(naiveLine.y1)}
                      x2={toX(naiveLine.x2)}
                      y2={toY(naiveLine.y2)}
                      stroke="#d97706"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                    />
                    <text
                      x={toX(naiveLine.x1) + 8}
                      y={toY(naiveLine.y1) - 6}
                      className="fill-amber-700 dark:fill-amber-400 text-[10px] font-mono font-bold"
                    >
                      Naive 100% Line (Tiny Margin!)
                    </text>
                  </g>
                )}

                {/* Gutters & Center Hyperplane */}
                {upperGutter && (
                  <line
                    x1={toX(upperGutter.x1)}
                    y1={toY(upperGutter.y1)}
                    x2={toX(upperGutter.x2)}
                    y2={toY(upperGutter.y2)}
                    stroke="#dc2626"
                    strokeWidth={1.7}
                    strokeDasharray="6 4"
                  />
                )}
                {lowerGutter && (
                  <line
                    x1={toX(lowerGutter.x1)}
                    y1={toY(lowerGutter.y1)}
                    x2={toX(lowerGutter.x2)}
                    y2={toY(lowerGutter.y2)}
                    stroke="#1d4ed8"
                    strokeWidth={1.7}
                    strokeDasharray="6 4"
                  />
                )}
                {centerLine && (
                  <line
                    x1={toX(centerLine.x1)}
                    y1={toY(centerLine.y1)}
                    x2={toX(centerLine.x2)}
                    y2={toY(centerLine.y2)}
                    className="stroke-slate-900 dark:stroke-slate-100"
                    strokeWidth={2.8}
                  />
                )}

                {/* Normal vector w and Margin Width 2/||w|| ruler */}
                {showNormalAndWidth && geometryOverlay && (
                  <g>
                    <line
                      x1={toX(geometryOverlay.nRootX)}
                      y1={toY(geometryOverlay.nRootY)}
                      x2={toX(geometryOverlay.nTipX)}
                      y2={toY(geometryOverlay.nTipY)}
                      stroke="#4f46e5"
                      strokeWidth={2.4}
                    />
                    <circle
                      cx={toX(geometryOverlay.nTipX)}
                      cy={toY(geometryOverlay.nTipY)}
                      r={3.8}
                      fill="#4f46e5"
                    />
                    <text
                      x={toX(geometryOverlay.nTipX) + 7}
                      y={toY(geometryOverlay.nTipY) + 3}
                      className="fill-indigo-700 dark:fill-indigo-300 text-[10px] font-mono font-bold"
                    >
                      w (90° normal)
                    </text>

                    <line
                      x1={toX(geometryOverlay.rNegX)}
                      y1={toY(geometryOverlay.rNegY)}
                      x2={toX(geometryOverlay.rPosX)}
                      y2={toY(geometryOverlay.rPosY)}
                      stroke="#d97706"
                      strokeWidth={2.2}
                    />
                    <circle cx={toX(geometryOverlay.rNegX)} cy={toY(geometryOverlay.rNegY)} r={3} fill="#d97706" />
                    <circle cx={toX(geometryOverlay.rPosX)} cy={toY(geometryOverlay.rPosY)} r={3} fill="#d97706" />
                    <text
                      x={toX(geometryOverlay.rMidX) + 10}
                      y={toY(geometryOverlay.rMidY) + 4}
                      className="fill-amber-700 dark:fill-amber-300 text-[10px] font-mono font-bold"
                    >
                      {linearSvm.marginWidth.toFixed(2)} u
                    </text>
                  </g>
                )}

                {/* Slack bars + Data Points */}
                {streetPoints.map((p) => {
                  const isSV = linearSvm.supportVectorIds.includes(p.id);
                  const isViol = linearSvm.violationIds.includes(p.id);
                  const slack = linearSvm.slacks[p.id] ?? 0;
                  const score = linearSvm.scores[p.id] ?? 0;
                  const isSelected = inspectedPoint?.id === p.id;
                  const dim = hideNonSV && !isSV;
                  const cx = toX(p.x);
                  const cy = toY(p.y);

                  // Project violating point back toward its target gutter (+1 or -1)
                  let slackEnd: { x: number; y: number } | null = null;
                  if (slack > 0.03 && linearSvm.normW > 1e-4) {
                    const delta = (p.label - score) / (linearSvm.normW * linearSvm.normW);
                    slackEnd = {
                      x: p.x + linearSvm.w1 * delta,
                      y: p.y + linearSvm.w2 * delta,
                    };
                  }

                  return (
                    <g
                      key={p.id}
                      style={{ opacity: dim ? 0.16 : 1 }}
                      onClick={(ev) => {
                        if (clickMode === 'inspect') {
                          ev.stopPropagation();
                          setSelectedPointId(p.id);
                        }
                      }}
                      className={clickMode === 'inspect' ? 'cursor-pointer' : undefined}
                    >
                      {slackEnd && (
                        <g>
                          <line
                            x1={cx}
                            y1={cy}
                            x2={toX(slackEnd.x)}
                            y2={toY(slackEnd.y)}
                            stroke="#d97706"
                            strokeWidth={2}
                            strokeDasharray="3 2"
                          />
                          <text
                            x={cx + 12}
                            y={cy + 14}
                            className="fill-amber-700 dark:fill-amber-400 text-[10px] font-mono font-bold"
                          >
                            &xi;={slack.toFixed(2)}
                          </text>
                        </g>
                      )}
                      {isSelected && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={14}
                          fill="none"
                          stroke="#2563eb"
                          strokeWidth={1.8}
                        />
                      )}
                      {isSV && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={10.5}
                          fill="none"
                          className={
                            isViol
                              ? 'stroke-amber-500'
                              : 'stroke-slate-900 dark:stroke-amber-300'
                          }
                          strokeWidth={2}
                          strokeDasharray={isViol ? '3 2' : undefined}
                        />
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={5.8}
                        fill={p.label === 1 ? '#dc2626' : '#1d4ed8'}
                        className="stroke-white dark:stroke-slate-950"
                        strokeWidth={1.5}
                      />
                      {p.isOutlier && (
                        <text
                          x={cx + 12}
                          y={cy - 6}
                          className="fill-amber-700 dark:fill-amber-400 text-[10px] font-mono font-bold"
                        >
                          Outlier
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Test Point Star */}
                {testStar && (() => {
                  const sc = linearSvm.w1 * testStar.x + linearSvm.w2 * testStar.y + linearSvm.b;
                  const pred = sc >= 0 ? 1 : -1;
                  const col = pred === 1 ? '#dc2626' : '#1d4ed8';
                  const tx = toX(testStar.x);
                  const ty = toY(testStar.y);
                  return (
                    <g>
                      <circle
                        cx={tx}
                        cy={ty}
                        r={11.5}
                        fill={col}
                        fillOpacity={0.18}
                        stroke={col}
                        strokeWidth={2}
                      />
                      <text
                        x={tx}
                        y={ty + 4}
                        textAnchor="middle"
                        fill={col}
                        className="text-[12px] font-bold"
                      >
                        ★
                      </text>
                      <text
                        x={tx + 14}
                        y={ty + 4}
                        fill={col}
                        className="text-[10px] font-mono font-bold"
                      >
                        Test: {pred === 1 ? '+1' : '−1'} ({Math.abs(sc) < 1 ? 'Inside Street' : 'Safe'})
                      </text>
                    </g>
                  );
                })()}

                <text
                  x={W / 2}
                  y={H - 10}
                  textAnchor="middle"
                  className="fill-slate-500 text-[10.5px] font-mono"
                >
                  Blue = Class −1 · Red = Class +1 · Outer Ring = Support Vector · ★ = Test Point
                </text>
              </svg>

              {/* Inspected Point Live Breakdown */}
              {inspectedPoint && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      Selected Point ({inspectedPoint.id}):
                    </span>{' '}
                    <span className="font-mono text-slate-600 dark:text-slate-400">
                      x = ({inspectedPoint.x.toFixed(1)}, {inspectedPoint.y.toFixed(1)}), y ={' '}
                      {inspectedPoint.label > 0 ? '+1' : '−1'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-3 font-mono tabular-nums">
                    <span>
                      y·f(x) ={' '}
                      <strong>
                        {(
                          inspectedPoint.label *
                          (linearSvm.scores[inspectedPoint.id] ?? 0)
                        ).toFixed(2)}
                      </strong>
                    </span>
                    <span>
                      &xi; ={' '}
                      <strong className="text-amber-600 dark:text-amber-400">
                        {(linearSvm.slacks[inspectedPoint.id] ?? 0).toFixed(2)}
                      </strong>
                    </span>
                    <span
                      className={`font-semibold ${
                        linearSvm.violationIds.includes(inspectedPoint.id)
                          ? 'text-amber-700 dark:text-amber-400'
                          : linearSvm.supportVectorIds.includes(inspectedPoint.id)
                            ? 'text-blue-700 dark:text-blue-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {linearSvm.violationIds.includes(inspectedPoint.id)
                        ? 'Margin Trespasser (SV)'
                        : linearSvm.supportVectorIds.includes(inspectedPoint.id)
                          ? 'Support Vector (On Curb)'
                          : 'Safe Interior (α ≈ 0)'}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Right 35%: Controls & Readouts */}
            <div className="lg:col-span-4 space-y-4">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                    <Sliders className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                    <span>Street &amp; Canvas Controls</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      clearTimers();
                      setCustomPoints([]);
                      setIncludeOutlier(false);
                      setCParam(2.0);
                      setClickMode('inspect');
                      setShowNaiveLine(false);
                      setHideNonSV(false);
                      setTestStar({ x: 4.8, y: 5.2 });
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                </div>

                {/* Click mode */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                    <MousePointerClick className="h-3.5 w-3.5 text-blue-600" />
                    <span>Canvas Click Mode</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        ['inspect', 'Inspect Point'],
                        ['test-star', 'Place Test ★'],
                        ['add-pos', '+ Add Red (+1)'],
                        ['add-neg', '+ Add Blue (−1)'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setClickMode(id)}
                        className={`rounded-lg border py-1.5 px-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                          clickMode === id
                            ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Soft margin C */}
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-baseline justify-between text-xs">
                    <label htmlFor="svm-c" className="font-medium text-slate-700 dark:text-slate-300">
                      Soft-Margin Penalty (C)
                    </label>
                    <span className="font-mono text-sm font-bold tabular-nums text-blue-700 dark:text-blue-400">
                      {cParam.toFixed(2)}
                    </span>
                  </div>
                  <input
                    id="svm-c"
                    type="range"
                    min={0.15}
                    max={15}
                    step={0.15}
                    value={cParam}
                    onChange={(e) => setCParam(Number(e.target.value))}
                    className="ml-slider w-full bg-slate-200 dark:bg-slate-700"
                  />
                  <div className="flex justify-between font-mono text-[11px] text-slate-400">
                    <span>0.15 (Wide Forgiving)</span>
                    <span>15.0 (Strict Fit)</span>
                  </div>
                </div>

                {/* Classroom Proof Toggles */}
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIncludeOutlier((v) => !v)}
                    className={`w-full rounded-lg border py-2 px-3 text-xs font-semibold transition-colors cursor-pointer ${
                      includeOutlier
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {includeOutlier ? 'Remove Crossover Outlier' : 'Inject Crossover Outlier'}
                  </button>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowNaiveLine((v) => !v)}
                      className={`rounded-lg border py-2 px-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                        showNaiveLine
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Compare Bad Line
                    </button>
                    <button
                      type="button"
                      onClick={() => setHideNonSV((v) => !v)}
                      className={`inline-flex items-center justify-center gap-1 rounded-lg border py-2 px-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                        hideNonSV
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <EyeOff className="h-3 w-3" />
                      {hideNonSV ? 'Show Non-SVs' : 'Hide Non-SVs'}
                    </button>
                  </div>

                  <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showNormalAndWidth}
                      onChange={(e) => setShowNormalAndWidth(e.target.checked)}
                    />
                    Show Normal Vector w &amp; Width Bracket
                  </label>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-slate-500">Street Width (2/‖w‖)</div>
                    <div className="mt-1 font-mono text-base font-bold tabular-nums text-blue-700 dark:text-blue-400">
                      {linearSvm.marginWidth.toFixed(2)} u
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-slate-500">Accuracy</div>
                    <div
                      className={`mt-1 font-mono text-base font-bold tabular-nums ${
                        linearSvm.accuracy >= 0.9
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {(linearSvm.accuracy * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>

              <LiveEquation
                label="Learned Hyperplane"
                formula={`${linearSvm.w1.toFixed(2)}·x₁ + (${linearSvm.w2.toFixed(2)})·x₂ + (${linearSvm.b.toFixed(2)}) = 0`}
                footnote={`‖w‖ = ${linearSvm.normW.toFixed(2)} · Margin violations: ${linearSvm.violationIds.length}`}
              />
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: WHY FEATURE SCALING (StandardScaler) MATTERS FOR SVM       */}
      {/* ================================================================= */}
      {activeTab === 'scaling' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-4 py-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            <span className="font-bold text-amber-800 dark:text-amber-300">
              Why StandardScaler Is Mandatory Before SVC:
            </span>{' '}
            SVM minimizes <code>w₁² + w₂²</code> and measures perpendicular distances. When{' '}
            <strong>Practice Problems (24–80)</strong> spans 4&times; wider than{' '}
            <strong>Study Hours (2–17)</strong>, raw Euclidean distances treat 1 problem as equal
            to 1 full study hour—warping the boundary toward S1 &amp; S7!
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Left: Unscaled Raw */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold text-rose-700 dark:text-rose-400">
                    Without Scaling (Raw Units)
                  </h3>
                  <p className="text-xs text-slate-500">
                    S1 &amp; S7 anchor a distorted line dominated by Practice Problems.
                  </p>
                </div>
                <span className="rounded-full bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-2.5 py-0.5 font-mono text-[11px] font-bold text-rose-700 dark:text-rose-300">
                  SVs: {unscaledStudentSvm.supportVectorIds.join(', ')}
                </span>
              </div>
              {(() => {
                const sW = 440;
                const sH = 300;
                const sp = 36;
                const sx = (v: number) => sp + ((v - 15) / 75) * (sW - 2 * sp);
                const sy = (v: number) => sH - sp - (v / 20) * (sH - 2 * sp);
                const cL = clipLineSegment(unscaledStudentSvm.w1, unscaledStudentSvm.w2, unscaledStudentSvm.b, 0, 15, 90, 0, 20);
                const uL = clipLineSegment(unscaledStudentSvm.w1, unscaledStudentSvm.w2, unscaledStudentSvm.b, 1, 15, 90, 0, 20);
                const lL = clipLineSegment(unscaledStudentSvm.w1, unscaledStudentSvm.w2, unscaledStudentSvm.b, -1, 15, 90, 0, 20);
                const unscaledBand = clipMarginBandPolygon(unscaledStudentSvm.w1, unscaledStudentSvm.w2, unscaledStudentSvm.b, 15, 90, 0, 20);
                return (
                  <svg viewBox={`0 0 ${sW} ${sH}`} className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                    <rect x={sp} y={sp} width={sW - 2 * sp} height={sH - 2 * sp} fill="none" className="stroke-slate-200 dark:stroke-slate-800" />
                    {unscaledBand.length >= 3 && (
                      <polygon
                        points={unscaledBand.map((pt) => `${sx(pt.x)},${sy(pt.y)}`).join(' ')}
                        fill="#e11d48"
                        fillOpacity={0.09}
                      />
                    )}
                    {uL && <line x1={sx(uL.x1)} y1={sy(uL.y1)} x2={sx(uL.x2)} y2={sy(uL.y2)} stroke="#dc2626" strokeWidth={1.5} strokeDasharray="5 4" />}
                    {lL && <line x1={sx(lL.x1)} y1={sy(lL.y1)} x2={sx(lL.x2)} y2={sy(lL.y2)} stroke="#1d4ed8" strokeWidth={1.5} strokeDasharray="5 4" />}
                    {cL && <line x1={sx(cL.x1)} y1={sy(cL.y1)} x2={sx(cL.x2)} y2={sy(cL.y2)} className="stroke-slate-900 dark:stroke-slate-100" strokeWidth={2.5} />}
                    {SVM_STUDENT_DATASET.map((s) => {
                      const isSV = unscaledStudentSvm.supportVectorIds.includes(s.id);
                      const isS9 = s.id === 'S9';
                      return (
                        <g key={s.id}>
                          {isSV && <circle cx={sx(s.problems)} cy={sy(s.hours)} r={10} fill="none" className="stroke-amber-500" strokeWidth={2} />}
                          <circle cx={sx(s.problems)} cy={sy(s.hours)} r={5.5} fill={s.label === 1 ? '#dc2626' : '#1d4ed8'} className="stroke-white dark:stroke-slate-950" strokeWidth={1.3} />
                          <text
                            x={isS9 ? sx(s.problems) - 8 : sx(s.problems) + 8}
                            y={isS9 ? sy(s.hours) + 3 : sy(s.hours) - 4}
                            textAnchor={isS9 ? 'end' : 'start'}
                            className="fill-slate-600 dark:fill-slate-400 text-[9px] font-mono"
                          >
                            {s.id}
                          </text>
                        </g>
                      );
                    })}
                    <circle cx={sx(testProb)} cy={sy(testHrs)} r={9} fill="#10b981" fillOpacity={0.22} stroke="#059669" strokeWidth={2} />
                    <text x={sx(testProb)} y={sy(testHrs) + 3.5} textAnchor="middle" fill="#059669" className="text-[11px] font-bold">★</text>
                    <text x={sW / 2} y={sH - 10} textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
                      Problems Solved (24–80) vs. Weekly Hours (2–17)
                    </text>
                  </svg>
                );
              })()}
            </div>

            {/* Right: Standardized Z-Score */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold text-emerald-700 dark:text-emerald-400">
                    After StandardScaler: z = (x &minus; &mu;) / &sigma;
                  </h3>
                  <p className="text-xs text-slate-500">
                    Exact w = (0.80, 0.60), b = 0.00, Width = 2.00 balanced units.
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  SVs: {scaledStudentSvm.supportVectorIds.join(', ')}
                </span>
              </div>
              {(() => {
                const sW = 440;
                const sH = 300;
                const sp = 36;
                const sx = (v: number) => sp + ((v + 2) / 4) * (sW - 2 * sp);
                const sy = (v: number) => sH - sp - ((v + 2) / 4) * (sH - 2 * sp);
                const tz1 = (testProb - 50) / 20;
                const tz2 = (testHrs - 10) / 5;
                const cL = clipLineSegment(scaledStudentSvm.w1, scaledStudentSvm.w2, scaledStudentSvm.b, 0, -2, 2, -2, 2);
                const uL = clipLineSegment(scaledStudentSvm.w1, scaledStudentSvm.w2, scaledStudentSvm.b, 1, -2, 2, -2, 2);
                const lL = clipLineSegment(scaledStudentSvm.w1, scaledStudentSvm.w2, scaledStudentSvm.b, -1, -2, 2, -2, 2);
                const scaledBand = clipMarginBandPolygon(scaledStudentSvm.w1, scaledStudentSvm.w2, scaledStudentSvm.b, -2, 2, -2, 2);
                return (
                  <svg viewBox={`0 0 ${sW} ${sH}`} className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                    <rect x={sp} y={sp} width={sW - 2 * sp} height={sH - 2 * sp} fill="none" className="stroke-slate-200 dark:stroke-slate-800" />
                    {scaledBand.length >= 3 && (
                      <polygon
                        points={scaledBand.map((pt) => `${sx(pt.x)},${sy(pt.y)}`).join(' ')}
                        fill="#2563eb"
                        fillOpacity={0.1}
                      />
                    )}
                    {uL && <line x1={sx(uL.x1)} y1={sy(uL.y1)} x2={sx(uL.x2)} y2={sy(uL.y2)} stroke="#dc2626" strokeWidth={1.5} strokeDasharray="5 4" />}
                    {lL && <line x1={sx(lL.x1)} y1={sy(lL.y1)} x2={sx(lL.x2)} y2={sy(lL.y2)} stroke="#1d4ed8" strokeWidth={1.5} strokeDasharray="5 4" />}
                    {cL && <line x1={sx(cL.x1)} y1={sy(cL.y1)} x2={sx(cL.x2)} y2={sy(cL.y2)} className="stroke-slate-900 dark:stroke-slate-100" strokeWidth={2.5} />}
                    {SVM_STUDENT_DATASET.map((s) => {
                      const isSV = scaledStudentSvm.supportVectorIds.includes(s.id);
                      const isS9 = s.id === 'S9';
                      return (
                        <g key={s.id}>
                          {isSV && <circle cx={sx(s.z1)} cy={sy(s.z2)} r={10} fill="none" className="stroke-slate-900 dark:stroke-amber-300" strokeWidth={2} />}
                          <circle cx={sx(s.z1)} cy={sy(s.z2)} r={5.5} fill={s.label === 1 ? '#dc2626' : '#1d4ed8'} className="stroke-white dark:stroke-slate-950" strokeWidth={1.3} />
                          <text
                            x={isS9 ? sx(s.z1) - 8 : sx(s.z1) + 8}
                            y={isS9 ? sy(s.z2) + 3 : sy(s.z2) - 4}
                            textAnchor={isS9 ? 'end' : 'start'}
                            className="fill-slate-600 dark:fill-slate-400 text-[9px] font-mono"
                          >
                            {s.id}
                          </text>
                        </g>
                      );
                    })}
                    <circle cx={sx(tz1)} cy={sy(tz2)} r={9} fill="#10b981" fillOpacity={0.22} stroke="#059669" strokeWidth={2} />
                    <text x={sx(tz1)} y={sy(tz2) + 3.5} textAnchor="middle" fill="#059669" className="text-[11px] font-bold">★</text>
                    <text x={sW / 2} y={sH - 10} textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
                      Standardized z₁ (μ=50, σ=20) vs. z₂ (μ=10, σ=5)
                    </text>
                  </svg>
                );
              })()}
            </div>
          </div>

          {/* Interactive Test Student Scaling Calculator */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid gap-5 md:grid-cols-12 items-center">
            <div className="md:col-span-6 space-y-3">
              <div>
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span>Test Student ★ Practice Problems (x₁)</span>
                  <span className="font-mono font-bold text-blue-700 dark:text-blue-400">{testProb}</span>
                </div>
                <input type="range" min={20} max={85} step={1} value={testProb} onChange={(e) => setTestProb(Number(e.target.value))} className="ml-slider w-full bg-slate-200 dark:bg-slate-700" />
              </div>
              <div>
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span>Test Student ★ Weekly Study Hours (x₂)</span>
                  <span className="font-mono font-bold text-blue-700 dark:text-blue-400">{testHrs} hrs</span>
                </div>
                <input type="range" min={1} max={18} step={1} value={testHrs} onChange={(e) => setTestHrs(Number(e.target.value))} className="ml-slider w-full bg-slate-200 dark:bg-slate-700" />
              </div>
            </div>
            <div className="md:col-span-6">
              <LiveEquation
                label="Test Student Standardization & Prediction"
                formula={`z₁=(${testProb}−50)/20=${((testProb - 50) / 20).toFixed(2)},  z₂=(${testHrs}−10)/5=${((testHrs - 10) / 5).toFixed(2)}  →  Score = ${(0.8 * ((testProb - 50) / 20) + 0.6 * ((testHrs - 10) / 5)).toFixed(2)}`}
                footnote={`Unscaled predicts ${unscaledStudentSvm.w1 * testProb + unscaledStudentSvm.w2 * testHrs + unscaledStudentSvm.b >= 0 ? 'PASS' : 'FAIL'} · Scaled predicts ${0.8 * ((testProb - 50) / 20) + 0.6 * ((testHrs - 10) / 5) >= 0 ? 'PASS (+1)' : 'FAIL (−1)'}`}
              />
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: KERNEL TRICK, 3D RINGS LIFT & 1D -> 2D PARABOLA            */}
      {/* ================================================================= */}
      {activeTab === 'kernels' && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            {/* 2D Kernel Canvas */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                    Concentric Rings ({kernel.toUpperCase()} Kernel)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Linear cuts blindly (~57%); Poly (d=2) and RBF curve cleanly around the inner ring.
                  </p>
                </div>
                <span
                  className={`font-mono text-xs font-bold ${
                    kernelSvm.accuracy >= 0.9
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  Acc: {(kernelSvm.accuracy * 100).toFixed(1)}%
                </span>
              </div>

              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="w-full h-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
              >
                {kernelCells.map((cell, idx) => {
                  const isBoundary = Math.abs(cell.score) < 0.16;
                  const fill = isBoundary
                    ? '#64748b'
                    : cell.score >= 0
                      ? '#dc2626'
                      : '#1d4ed8';
                  return (
                    <rect
                      key={idx}
                      x={cell.x}
                      y={cell.y}
                      width={cell.w}
                      height={cell.h}
                      fill={fill}
                      fillOpacity={isBoundary ? 0.34 : 0.17}
                    />
                  );
                })}
                <rect x={pad} y={pad} width={W - 2 * pad} height={H - 2 * pad} fill="none" className="stroke-slate-200 dark:stroke-slate-800" />
                {ringPoints.map((p) => {
                  const isSV = kernelSvm.supportVectorIds.includes(p.id);
                  return (
                    <g key={p.id}>
                      {isSV && (
                        <circle
                          cx={toX(p.x)}
                          cy={toY(p.y)}
                          r={9.5}
                          fill="none"
                          className="stroke-slate-900 dark:stroke-amber-300"
                          strokeWidth={1.8}
                        />
                      )}
                      <circle
                        cx={toX(p.x)}
                        cy={toY(p.y)}
                        r={5.2}
                        fill={p.label === 1 ? '#dc2626' : '#1d4ed8'}
                        className="stroke-white dark:stroke-slate-950"
                        strokeWidth={1.4}
                      />
                    </g>
                  );
                })}
              </svg>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1 flex-1 min-w-[240px]">
                  {(['linear', 'poly', 'rbf'] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setKernel(k)}
                      className={`rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        kernel === k
                          ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {k === 'linear' ? 'Linear' : k === 'poly' ? 'Poly (d=2)' : 'RBF'}
                    </button>
                  ))}
                </div>
                {kernel === 'rbf' && (
                  <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      &gamma; = <strong className="font-mono">{gamma.toFixed(1)}</strong>
                    </span>
                    <input
                      type="range"
                      min={0.3}
                      max={6.0}
                      step={0.1}
                      value={gamma}
                      onChange={(e) => setGamma(Number(e.target.value))}
                      className="ml-slider w-full bg-slate-200 dark:bg-slate-700"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Right 5 cols: 3D Lift + 1D->2D Lift */}
            <div className="lg:col-span-5 space-y-5">
              {/* 3D Elevation Bowl */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                      Why It Works: 2D &rarr; 3D Bowl Lift
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Tilt up to add <code>z = x₁² + x₂²</code> so a flat plane slices cleanly!
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-400">
                    {ringsTiltDeg}°
                  </span>
                </div>

                <svg viewBox="0 0 420 265" className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                  {rings3DProjected.items
                    .filter((it) => ringsTiltDeg < 18 || it.z <= 1.55)
                    .map((it) => (
                      <circle
                        key={it.id}
                        cx={it.proj.sx}
                        cy={it.proj.sy}
                        r={5}
                        fill={it.label === 1 ? '#dc2626' : '#1d4ed8'}
                        className="stroke-white dark:stroke-slate-950"
                        strokeWidth={1.2}
                      />
                    ))}
                  {ringsTiltDeg >= 18 && (
                    <polygon
                      points={rings3DProjected.planeCorners
                        .map((c) => `${c.sx.toFixed(1)},${c.sy.toFixed(1)}`)
                        .join(' ')}
                      fill="#4f46e5"
                      fillOpacity={Math.min(0.36, ((ringsTiltDeg - 18) / 48) * 0.36)}
                      stroke="#4f46e5"
                      strokeWidth={1.6}
                    />
                  )}
                  {ringsTiltDeg >= 18 &&
                    rings3DProjected.items
                      .filter((it) => it.z > 1.55)
                      .map((it) => (
                        <circle
                          key={it.id}
                          cx={it.proj.sx}
                          cy={it.proj.sy}
                          r={5}
                          fill={it.label === 1 ? '#dc2626' : '#1d4ed8'}
                          className="stroke-white dark:stroke-slate-950"
                          strokeWidth={1.2}
                        />
                      ))}
                </svg>

                <div className="space-y-1.5">
                  <input
                    type="range"
                    min={0}
                    max={68}
                    step={1}
                    value={ringsTiltDeg}
                    onChange={(e) => setRingsTiltDeg(Number(e.target.value))}
                    className="ml-slider w-full bg-slate-200 dark:bg-slate-700"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setRingsTiltDeg(0)}
                      className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 py-1.5 text-[11px] font-semibold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      0° (Flat 2D)
                    </button>
                    <button
                      type="button"
                      onClick={() => setRingsTiltDeg(60)}
                      className="flex-1 rounded-lg bg-blue-700 dark:bg-blue-600 text-white py-1.5 text-[11px] font-semibold cursor-pointer hover:bg-blue-800"
                    >
                      60° (3D Slice)
                    </button>
                  </div>
                </div>
              </div>

              {/* 1D -> 2D Parabola Lift */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                      Simple 1D &rarr; 2D Parabola Lift
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Middle Dosage (+1) vs. Too Low/High (&minus;1) lifted by <code>z = x²</code>
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-400">
                    {Math.round(lift1dAlpha * 100)}%
                  </span>
                </div>
                {(() => {
                  const lW = 420;
                  const lH = 190;
                  const lx = (x: number) => 28 + ((x + 3.5) / 7) * (lW - 56);
                  const ly = (z: number) => lH - 26 - (z / 9.8) * (lH - 44);
                  const pathPts = Array.from({ length: 45 }, (_, i) => {
                    const x = -3.1 + (6.2 * i) / 44;
                    return `${i === 0 ? 'M' : 'L'}${lx(x).toFixed(1)},${ly(lift1dAlpha * x * x).toFixed(1)}`;
                  }).join(' ');
                  return (
                    <svg viewBox={`0 0 ${lW} ${lH}`} className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                      <line x1={28} y1={ly(0)} x2={lW - 28} y2={ly(0)} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth={1.3} />
                      <path d={pathPts} fill="none" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth={1.4} strokeDasharray="4 3" />
                      {lift1dAlpha > 0.55 && (
                        <>
                          <line
                            x1={28}
                            y1={ly(lift1dAlpha * 2.5)}
                            x2={lW - 28}
                            y2={ly(lift1dAlpha * 2.5)}
                            className="stroke-slate-900 dark:stroke-slate-100"
                            strokeWidth={2.2}
                          />
                          <text
                            x={lW - 32}
                            y={ly(lift1dAlpha * 2.5) - 6}
                            textAnchor="end"
                            className="fill-slate-800 dark:fill-slate-200 text-[10px] font-mono font-bold"
                          >
                            Flat Cut: x² = 2.5
                          </text>
                        </>
                      )}
                      {SVM_DOSAGE_1D_POINTS.map((p, idx) => (
                        <circle
                          key={idx}
                          cx={lx(p.x)}
                          cy={ly(lift1dAlpha * p.x * p.x)}
                          r={5}
                          fill={p.label === 1 ? '#dc2626' : '#1d4ed8'}
                          className="stroke-white dark:stroke-slate-950"
                          strokeWidth={1.3}
                        />
                      ))}
                    </svg>
                  );
                })()}
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={lift1dAlpha}
                    onChange={(e) => setLift1dAlpha(Number(e.target.value))}
                    className="ml-slider flex-1 bg-slate-200 dark:bg-slate-700"
                  />
                  <button
                    type="button"
                    onClick={() => setLift1dAlpha((a) => (a > 0.5 ? 0 : 1))}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <ArrowUpRight className="h-3 w-3" />
                    {lift1dAlpha > 0.5 ? 'Flatten' : 'Lift 2D'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <LiveEquation
            label="Kernel Trick Proof: High-Dimensional Dot Product Without Building High Dimensions"
            formula="φ(2, 3) · φ(1, 4) = (4, 6√2, 9) · (1, 4√2, 16) = 4 + 48 + 144 = 196   ===   K(a, b) = (2·1 + 3·4)² = 14² = 196"
            footnote="Both give 196 identically! RBF extends this shortcut to infinite dimensions via exp(−γ‖x − x′‖²)."
          />
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 4: DATASET-TO-MODEL STEP-BY-STEP WALKTHROUGH                  */}
      {/* ================================================================= */}
      {activeTab === 'dataset' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="flex flex-wrap gap-1.5">
              {[
                '1. Raw +1 / −1',
                '2. Standardize z',
                '3. Optimal w, b',
                '4. Only SVs (αᵢ > 0)',
                '5. Outlier & Soft C',
              ].map((lbl, idx) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => setDatasetStep(idx)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    datasetStep === idx
                      ? 'bg-blue-700 dark:bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={datasetStep === 0}
                onClick={() => setDatasetStep((s) => Math.max(0, s - 1))}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                &larr; Prev
              </button>
              <button
                type="button"
                disabled={datasetStep === 4}
                onClick={() => setDatasetStep((s) => Math.min(4, s + 1))}
                className="rounded-lg bg-blue-700 dark:bg-blue-600 text-white px-3 py-1.5 text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Next &rarr;
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 items-start">
            {/* Table & Step Explanation */}
            <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                  {datasetStep === 0 && 'Step 1: Raw Exam Dataset (Encode Pass = +1, Fail = −1)'}
                  {datasetStep === 1 && 'Step 2: StandardScaler (μ₁=50, σ₁=20 | μ₂=10, σ₂=5)'}
                  {datasetStep === 2 && 'Step 3: Solve Optimal Street w = (0.80, 0.60), b = 0'}
                  {datasetStep === 3 && 'Step 4: Sparsity Proof (7 Non-Support Points Have αᵢ = 0)'}
                  {datasetStep === 4 && `Step 5: Inject Outlier S11 & Tune Soft-Margin C = ${datasetC.toFixed(2)}`}
                </h3>
                <Sparkles className="h-4 w-4 text-blue-600" />
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {datasetStep === 0 &&
                  'SVM encodes binary classes as +1 and −1 so the margin condition yᵢ(w·xᵢ + b) ≥ 1 flips signs cleanly.'}
                {datasetStep === 1 &&
                  'Standardizing puts Problems (24–80) and Study Hours (2–17) onto equal unit variance (ddof=0, matching sklearn StandardScaler).'}
                {datasetStep === 2 &&
                  'S1, S2, and S6 sit closest across the boundary, producing an exact 3-4-5 triangle: ‖w‖ = √(0.8² + 0.6²) = 1.00 and Street Width = 2 / 1.00 = 2.00 units.'}
                {datasetStep === 3 &&
                  'Only S1 (α=0.25), S2 (α=0.25), and S6 (α=0.50) have non-zero weights in w = Σ αᵢyᵢzᵢ = (0.80, 0.60). The other 7 rows contribute zero.'}
                {datasetStep === 4 &&
                  'Outlier S11 (54 problems, 12 hrs → Fail) sits across the street. At C = 1.00, SVM tolerates S11 (ξ = 1.40) to keep width = 2.00; at C = 10.0, it squeezes width down to 0.60!'}
              </p>

              {datasetStep === 4 && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 space-y-2">
                  <div className="flex justify-between text-xs font-medium">
                    <span>Soft-Margin C (Width = {datasetSoftSvm.marginWidth.toFixed(2)} u)</span>
                    <span className="font-mono font-bold text-blue-700 dark:text-blue-400">
                      C = {datasetC.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.3}
                    max={10.0}
                    step={0.1}
                    value={datasetC}
                    onChange={(e) => setDatasetC(Number(e.target.value))}
                    className="ml-slider w-full bg-slate-200 dark:bg-slate-700"
                  />
                  <div className="flex gap-1.5">
                    {[0.3, 1.0, 10.0].map((cv) => (
                      <button
                        key={cv}
                        type="button"
                        onClick={() => setDatasetC(cv)}
                        className={`flex-1 rounded-md py-1 text-[11px] font-mono font-semibold border cursor-pointer ${
                          Math.abs(datasetC - cv) < 0.06
                            ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                            : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        C={cv}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-[11px] font-mono">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    <tr>
                      <th className="px-2.5 py-2">ID</th>
                      <th className="px-2.5 py-2">{datasetStep === 0 ? 'Raw (x₁, x₂)' : 'Scaled (z₁, z₂)'}</th>
                      <th className="px-2.5 py-2">y</th>
                      <th className="px-2.5 py-2">
                        {datasetStep === 4 ? 'Slack ξᵢ' : datasetStep === 3 ? 'αᵢ' : 'y·f(z)'}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {(datasetStep === 4
                      ? [...SVM_STUDENT_DATASET, SVM_STUDENT_OUTLIER]
                      : SVM_STUDENT_DATASET
                    ).map((r) => {
                      const f =
                        datasetStep === 4
                          ? datasetSoftSvm.scores[r.id] ?? 0
                          : 0.8 * r.z1 + 0.6 * r.z2;
                      const margin = r.label * f;
                      const slack = datasetStep === 4 ? datasetSoftSvm.slacks[r.id] ?? 0 : 0;
                      const isHi =
                        datasetStep === 4 ? slack > 0.02 : r.isCanonicalSV && datasetStep >= 2;
                      return (
                        <tr
                          key={r.id}
                          className={`border-t border-slate-100 dark:border-slate-800 ${
                            isHi
                              ? datasetStep === 4
                                ? 'bg-amber-50/70 dark:bg-amber-950/30'
                                : 'bg-blue-50/60 dark:bg-blue-950/30'
                              : ''
                          }`}
                        >
                          <td className="px-2.5 py-1.5 font-bold">{r.id}</td>
                          <td className="px-2.5 py-1.5">
                            {datasetStep === 0
                              ? `(${r.problems}, ${r.hours})`
                              : `(${r.z1 >= 0 ? '+' : ''}${r.z1.toFixed(2)}, ${r.z2 >= 0 ? '+' : ''}${r.z2.toFixed(2)})`}
                          </td>
                          <td className="px-2.5 py-1.5">
                            <span className={r.label === 1 ? 'text-rose-600 dark:text-rose-400' : 'text-blue-700 dark:text-blue-400'}>
                              {r.label > 0 ? '+1' : '−1'}
                            </span>
                          </td>
                          <td className="px-2.5 py-1.5">
                            {datasetStep === 4
                              ? slack.toFixed(2)
                              : datasetStep === 3
                                ? r.alpha.toFixed(2)
                                : margin.toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Synchronized Dataset Plot */}
            <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                  Synchronized Dataset Geometry
                </h3>
                <span className="font-mono text-xs text-blue-700 dark:text-blue-400 font-bold">
                  {datasetStep >= 2
                    ? `Width: ${(datasetStep === 4 ? datasetSoftSvm.marginWidth : 2.0).toFixed(2)} u`
                    : datasetStep === 1
                      ? 'Mean=0, Std=1'
                      : 'Raw Scale'}
                </span>
              </div>
              {(() => {
                const isRaw = datasetStep === 0;
                const dW = 460;
                const dH = 340;
                const dp = 40;
                const xmin = isRaw ? 15 : -2;
                const xmax = isRaw ? 90 : 2;
                const ymin = isRaw ? 0 : -2;
                const ymax = isRaw ? 20 : 2;
                const dx = (v: number) => dp + ((v - xmin) / (xmax - xmin)) * (dW - 2 * dp);
                const dy = (v: number) => dH - dp - ((v - ymin) / (ymax - ymin)) * (dH - 2 * dp);
                const w1 = datasetStep === 4 ? datasetSoftSvm.w1 : 0.8;
                const w2 = datasetStep === 4 ? datasetSoftSvm.w2 : 0.6;
                const b = datasetStep === 4 ? datasetSoftSvm.b : 0;
                const cL = datasetStep >= 2 ? clipLineSegment(w1, w2, b, 0, xmin, xmax, ymin, ymax) : null;
                const uL = datasetStep >= 2 ? clipLineSegment(w1, w2, b, 1, xmin, xmax, ymin, ymax) : null;
                const lL = datasetStep >= 2 ? clipLineSegment(w1, w2, b, -1, xmin, xmax, ymin, ymax) : null;
                const datasetBand = datasetStep >= 2 ? clipMarginBandPolygon(w1, w2, b, xmin, xmax, ymin, ymax) : [];
                const rows =
                  datasetStep === 4
                    ? [...SVM_STUDENT_DATASET, SVM_STUDENT_OUTLIER]
                    : SVM_STUDENT_DATASET;

                return (
                  <svg viewBox={`0 0 ${dW} ${dH}`} className="w-full h-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                    <rect x={dp} y={dp} width={dW - 2 * dp} height={dH - 2 * dp} fill="none" className="stroke-slate-200 dark:stroke-slate-800" />
                    {datasetBand.length >= 3 && (
                      <polygon
                        points={datasetBand.map((pt) => `${dx(pt.x)},${dy(pt.y)}`).join(' ')}
                        fill="#2563eb"
                        fillOpacity={0.1}
                      />
                    )}
                    {uL && <line x1={dx(uL.x1)} y1={dy(uL.y1)} x2={dx(uL.x2)} y2={dy(uL.y2)} stroke="#dc2626" strokeWidth={1.6} strokeDasharray="5 4" />}
                    {lL && <line x1={dx(lL.x1)} y1={dy(lL.y1)} x2={dx(lL.x2)} y2={dy(lL.y2)} stroke="#1d4ed8" strokeWidth={1.6} strokeDasharray="5 4" />}
                    {cL && <line x1={dx(cL.x1)} y1={dy(cL.y1)} x2={dx(cL.x2)} y2={dy(cL.y2)} className="stroke-slate-900 dark:stroke-slate-100" strokeWidth={2.6} />}
                    {rows.map((r) => {
                      const px = dx(isRaw ? r.problems : r.z1);
                      const py = dy(isRaw ? r.hours : r.z2);
                      const isSV =
                        datasetStep === 4
                          ? datasetSoftSvm.supportVectorIds.includes(r.id)
                          : datasetStep >= 2 && r.isCanonicalSV;
                      const dim = datasetStep === 3 && !r.isCanonicalSV;
                      const isS9 = r.id === 'S9';
                      return (
                        <g key={r.id} style={{ opacity: dim ? 0.18 : 1 }}>
                          {isSV && (
                            <circle
                              cx={px}
                              cy={py}
                              r={10}
                              fill="none"
                              className={r.isOutlier ? 'stroke-amber-500' : 'stroke-slate-900 dark:stroke-amber-300'}
                              strokeWidth={2}
                              strokeDasharray={r.isOutlier ? '3 2' : undefined}
                            />
                          )}
                          <circle
                            cx={px}
                            cy={py}
                            r={5.5}
                            fill={r.label === 1 ? '#dc2626' : '#1d4ed8'}
                            className="stroke-white dark:stroke-slate-950"
                            strokeWidth={1.4}
                          />
                          <text
                            x={isS9 ? px - 8 : px + 8}
                            y={isS9 ? py + 3 : py - 4}
                            textAnchor={isS9 ? 'end' : 'start'}
                            className="fill-slate-600 dark:fill-slate-400 text-[9px] font-mono font-semibold"
                          >
                            {r.id}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
