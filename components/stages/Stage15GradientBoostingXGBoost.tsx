'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Home, ShieldCheck, Sliders, TrendingDown } from 'lucide-react';
import {
  fit1DGradientBoosting,
  fitGradientBoosting,
  generateEnsembleData,
} from '@/lib/ml-advanced-math';
import { useApp } from '@/context/AppContext';
import EnsembleCanvas from '@/components/stages/EnsembleCanvas';

interface StepExample {
  id: string;
  label: string;
  unit: string;
  startGuess: number;
  realTarget: number;
  treeFixes: [number, number, number];
}

const LADDER_EXAMPLES: StepExample[] = [
  {
    id: 'house',
    label: 'House Price Estimate',
    unit: '$k',
    startGuess: 200,
    realTarget: 300,
    treeFixes: [80, 35, 18],
  },
  {
    id: 'delivery',
    label: 'Food Delivery Time',
    unit: ' min',
    startGuess: 22,
    realTarget: 42,
    treeFixes: [16, 8, 4],
  },
  {
    id: 'exam',
    label: 'Student Final Exam Score',
    unit: ' pts',
    startGuess: 60,
    realTarget: 90,
    treeFixes: [24, 12, 6],
  },
];

export default function Stage15GradientBoostingXGBoost() {
  const { registerProofHandler } = useApp();
  const { train, test } = useMemo(() => generateEnsembleData(), []);

  // Visual 1: Everyday "Fix the Leftover Gap" Ladder
  const [exampleId, setExampleId] = useState<string>('house');
  const [ladderStep, setLadderStep] = useState<number>(2);
  const [cautiousPct, setCautiousPct] = useState<number>(50); // step size percentage

  // Visual 2: 1D Curve Fitter & XGBoost Safety Guards
  const [rounds, setRounds] = useState<number>(4);
  const [stepRatePct, setStepRatePct] = useState<number>(30);
  const [safetyBrakeOn, setSafetyBrakeOn] = useState<boolean>(true);
  const [rowSubsample, setRowSubsample] = useState<boolean>(false);

  const timersRef = useRef<number[]>([]);

  const stepRate = stepRatePct / 100;
  const brakeStrength = safetyBrakeOn ? 3.0 : 0.0;

  const gb1d = useMemo(
    () => fit1DGradientBoosting(rounds, stepRate, safetyBrakeOn ? 1 : 2, rowSubsample),
    [rounds, stepRate, safetyBrakeOn, rowSubsample]
  );

  const xgb2d = useMemo(
    () => fitGradientBoosting(train, Math.max(2, rounds * 2), stepRate, brakeStrength),
    [train, rounds, stepRate, brakeStrength]
  );

  const testAcc2d = useMemo(() => xgb2d.testAcc(test), [xgb2d, test]);

  useEffect(() => {
    const clearT = () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    };
    const unregister = registerProofHandler(15, () => {
      clearT();
      setExampleId('house');
      setCautiousPct(50);
      setLadderStep(0);
      setRounds(1);
      setStepRatePct(30);
      setSafetyBrakeOn(true);

      timersRef.current.push(
        window.setTimeout(() => {
          setLadderStep(1);
          setRounds(4);
        }, 950)
      );
      timersRef.current.push(
        window.setTimeout(() => {
          setLadderStep(3);
          setRounds(10);
        }, 2000)
      );
    });
    return () => {
      unregister();
      clearT();
    };
  }, [registerProofHandler]);

  // Ladder step computation
  const activeEx = LADDER_EXAMPLES.find((e) => e.id === exampleId) ?? LADDER_EXAMPLES[0];
  const mult = cautiousPct / 100;
  const stepSnapshots = useMemo(() => {
    const rows: { stepLabel: string; pred: number; added: number; gap: number }[] = [];
    let current = activeEx.startGuess;
    rows.push({
      stepLabel: 'Start Guess (Average)',
      pred: Math.round(current),
      added: 0,
      gap: Math.round(activeEx.realTarget - current),
    });
    for (let i = 0; i < activeEx.treeFixes.length; i++) {
      const nudge = Math.round(activeEx.treeFixes[i] * mult);
      current += nudge;
      rows.push({
        stepLabel: `+ Mini-Tree #${i + 1}`,
        pred: Math.round(current),
        added: nudge,
        gap: Math.round(activeEx.realTarget - current),
      });
    }
    return rows;
  }, [activeEx, mult]);

  const currentSnap = stepSnapshots[Math.min(ladderStep, stepSnapshots.length - 1)];

  // 1D Curve SVG transforms
  const svgW = 500;
  const svgH = 190;
  const pad = 24;
  const toX = (x: number) => pad + (x / 10) * (svgW - pad * 2);
  const toY = (y: number) => svgH - pad - ((y - 6) / 48) * (svgH - pad * 2);
  const makeCurve = (ys: number[]) =>
    ys.map((y, i) => `${i === 0 ? 'M' : 'L'} ${toX(gb1d.curveX[i]).toFixed(1)} ${toY(y).toFixed(1)}`).join(' ');

  const resH = 115;
  const toResY = (r: number) => resH / 2 - (r / 24) * (resH / 2 - 14);

  return (
    <div className="space-y-6">
      {/* Visual 1: Everyday "Fix the Leftover Error" Step Ladder */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
              <Home className="h-4 w-4" />
              <span>Visual 1 · Fixing the Leftover Error Step by Step</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              Each Tiny Tree Aims Only at Closing Whatever Error Gap Remains
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {LADDER_EXAMPLES.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => {
                  setExampleId(ex.id);
                  setLadderStep(2);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  exampleId === ex.id
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {stepSnapshots.map((s, idx) => {
              const active = idx <= ladderStep;
              const isSelected = idx === ladderStep;
              return (
                <button
                  key={s.stepLabel}
                  type="button"
                  onClick={() => setLadderStep(idx)}
                  className={`text-left rounded-xl border p-3.5 space-y-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 ring-1 ring-blue-500/30'
                      : active
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950 opacity-55'
                  }`}
                >
                  <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    {s.stepLabel}
                  </div>
                  <div className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {s.pred}
                    {activeEx.unit}
                  </div>
                  {idx > 0 && (
                    <div className="text-[11px] font-semibold text-blue-700 dark:text-blue-400">
                      Nudged +{s.added}
                      {activeEx.unit}
                    </div>
                  )}
                  <div
                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                      Math.abs(s.gap) <= activeEx.realTarget * 0.08
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    Gap: {s.gap >= 0 ? `+${s.gap}` : s.gap}
                    {activeEx.unit}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-3">
            <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
              <span>Step Speed (Cautious vs Fast)</span>
              <span>{cautiousPct}% per tree</span>
            </div>
            <input
              type="range"
              aria-label="Gradient boosting ladder step speed"
              min={20}
              max={100}
              step={10}
              value={cautiousPct}
              onChange={(e) => setCautiousPct(Number(e.target.value))}
              className="ml-slider w-full"
            />
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                <span>Current Guess: <strong>{currentSnap.pred}{activeEx.unit}</strong></span>
                <span>Target: <strong>{activeEx.realTarget}{activeEx.unit}</strong></span>
              </div>
              <div className="h-3.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.max(8, Math.round((currentSnap.pred / activeEx.realTarget) * 100)))}%`,
                  }}
                />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Small cautious steps (20%–50%) close the leftover error smoothly without overshooting noisy measurements.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Visual 2: Interactive 1D Curve + Leftover Errors + XGBoost Safety Guard */}
      <section className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
              <TrendingDown className="h-4 w-4" />
              <span>Visual 2 · Combined Curve Fitting Data (Top) &amp; Leftover Errors (Bottom)</span>
            </div>

            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
              role="img"
              aria-label="Gradient boosted curve getting closer to data points across rounds"
            >
              {gb1d.trainPts.map((pt, i) => {
                const px = toX(pt.x);
                const py = toY(pt.y);
                const predY = toY(gb1d.trainPreds[i]);
                return (
                  <g key={i}>
                    <line x1={px} y1={py} x2={px} y2={predY} stroke="#f59e0b" strokeWidth={1.6} strokeDasharray="3 2" />
                    <circle cx={px} cy={py} r={4} fill="#0f172a" stroke="#fff" strokeWidth={1} />
                  </g>
                );
              })}
              <path d={makeCurve(gb1d.fitCurveY)} fill="none" stroke="#2563eb" strokeWidth={2.8} />
            </svg>

            <div className="text-[11px] font-semibold text-slate-500">
              Leftover Error Bars Waiting for Next Mini-Tree (Shrinking Toward Zero Line):
            </div>

            <svg
              viewBox={`0 0 ${svgW} ${resH}`}
              className="w-full h-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
              role="img"
              aria-label="Leftover error bars shrinking toward zero"
            >
              <line x1={pad} y1={resH / 2} x2={svgW - pad} y2={resH / 2} stroke="#94a3b8" strokeDasharray="4 3" />
              {gb1d.trainPts.map((pt, i) => {
                const px = toX(pt.x);
                const res = gb1d.residuals[i];
                const ry = toResY(res);
                return (
                  <g key={i}>
                    <line
                      x1={px}
                      y1={resH / 2}
                      x2={px}
                      y2={ry}
                      stroke={res >= 0 ? '#10b981' : '#e11d48'}
                      strokeWidth={4}
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right Controls + XGBoost 2D Map */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
              <Sliders className="h-4 w-4" />
              <span>Boosting &amp; XGBoost Guardrail Controls</span>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>Sequential Tiny Trees</span>
                <span>{rounds} Trees</span>
              </div>
              <input
                type="range"
                aria-label="Number of gradient boosting trees"
                min={1}
                max={18}
                step={1}
                value={rounds}
                onChange={(e) => setRounds(Number(e.target.value))}
                className="ml-slider w-full"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>Step Speed (Learning Rate)</span>
                <span>{stepRatePct}% ({stepRatePct <= 25 ? 'Very Cautious' : stepRatePct >= 75 ? 'Reckless' : 'Balanced'})</span>
              </div>
              <input
                type="range"
                aria-label="Gradient boosting step speed percentage"
                min={10}
                max={100}
                step={10}
                value={stepRatePct}
                onChange={(e) => setStepRatePct(Number(e.target.value))}
                className="ml-slider w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSafetyBrakeOn((v) => !v)}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer ${
                  safetyBrakeOn
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                    : 'border-rose-400 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300'
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                XGBoost Brake: {safetyBrakeOn ? 'ON' : 'OFF'}
              </button>

              <button
                type="button"
                onClick={() => setRowSubsample((v) => !v)}
                className={`rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer ${
                  rowSubsample
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Random 60% Peek: {rowSubsample ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
                <div className="text-[11px] text-slate-500">Curve Average Error</div>
                <div className="text-lg font-bold text-blue-700 dark:text-blue-400">
                  {gb1d.trainRmse.toFixed(1)} (Test {gb1d.testRmse.toFixed(1)})
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
                <div className="text-[11px] text-slate-500">2D XGBoost Test Score</div>
                <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  {Math.round(testAcc2d * 100)}%
                </div>
              </div>
            </div>
          </div>

          <EnsembleCanvas
            train={train}
            test={test}
            predictProb={xgb2d.predictProb}
            title={`2D Gradient Boosting / XGBoost (${safetyBrakeOn ? 'Protected' : 'Unbraked'})`}
          />
        </div>
      </section>
    </div>
  );
}
