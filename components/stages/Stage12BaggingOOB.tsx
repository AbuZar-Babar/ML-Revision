'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, Dices, Layers } from 'lucide-react';
import {
  fitBaggedForest,
  generateEnsembleData,
  simulate1DBaggingVariance,
} from '@/lib/ml-advanced-math';
import { useApp } from '@/context/AppContext';
import EnsembleCanvas from '@/components/stages/EnsembleCanvas';

const HAT_CARDS = ['Alex', 'Bella', 'Chris', 'Dana', 'Eli'];

export default function Stage12BaggingOOB() {
  const { registerProofHandler } = useApp();
  const { train, test } = useMemo(() => generateEnsembleData(), []);

  // Visual 1: Interactive Card Hat Draw
  const [bag, setBag] = useState<string[]>(['Alex', 'Dana', 'Alex', 'Bella', 'Eli']);
  const [totalDraws, setTotalDraws] = useState<number>(1);
  const [sumPickedUnique, setSumPickedUnique] = useState<number>(4);

  // Visual 2: 1D Curve Smoother (Deep Wild Trees vs Rigid Stumps)
  const [numTrees, setNumTrees] = useState<number>(12);
  const [deepTrees, setDeepTrees] = useState<boolean>(true);
  const [showGhostTrees, setShowGhostTrees] = useState<boolean>(true);

  const timersRef = useRef<number[]>([]);

  const bag1d = useMemo(
    () => simulate1DBaggingVariance(numTrees, deepTrees),
    [numTrees, deepTrees]
  );

  const forest2d = useMemo(
    () => fitBaggedForest(train, numTrees, deepTrees ? 4 : 1),
    [train, numTrees, deepTrees]
  );

  const testAcc = useMemo(() => forest2d.testAcc(test), [forest2d, test]);

  const drawNewBag = () => {
    const picked: string[] = [];
    for (let i = 0; i < HAT_CARDS.length; i++) {
      picked.push(HAT_CARDS[Math.floor(Math.random() * HAT_CARDS.length)]);
    }
    const uniq = new Set(picked).size;
    setBag(picked);
    setTotalDraws((d) => d + 1);
    setSumPickedUnique((s) => s + uniq);
  };

  useEffect(() => {
    const clearT = () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    };
    const unregister = registerProofHandler(12, () => {
      clearT();
      setDeepTrees(true);
      setNumTrees(1);
      setShowGhostTrees(true);
      drawNewBag();

      timersRef.current.push(
        window.setTimeout(() => {
          setNumTrees(8);
          drawNewBag();
        }, 1100)
      );
      timersRef.current.push(
        window.setTimeout(() => {
          setNumTrees(25);
        }, 2200)
      );
    });
    return () => {
      unregister();
      clearT();
    };
  }, [registerProofHandler]);

  const counts = HAT_CARDS.map((c) => ({
    name: c,
    count: bag.filter((x) => x === c).length,
  }));
  const pickedCount = counts.filter((c) => c.count > 0).length;
  const skippedCards = counts.filter((c) => c.count === 0).map((c) => c.name);
  const avgPickedPct = Math.round((sumPickedUnique / (totalDraws * HAT_CARDS.length)) * 100);
  const avgSkippedPct = 100 - avgPickedPct;

  // 1D Curve SVG helpers
  const cw = 520;
  const ch = 220;
  const cpad = 24;
  const toCx = (x: number) => cpad + (x / 6) * (cw - cpad * 2);
  const toCy = (y: number) => ch - cpad - Math.max(0, Math.min(1, y)) * (ch - cpad * 2);
  const pathFromY = (ys: number[]) =>
    ys
      .map((y, idx) => `${idx === 0 ? 'M' : 'L'} ${toCx(bag1d.curveX[idx]).toFixed(1)} ${toCy(y).toFixed(1)}`)
      .join(' ');

  const smoothnessPct = Math.round(
    Math.max(0, Math.min(100, (1 - bag1d.baggedVar / Math.max(0.002, bag1d.singleTreeVar)) * 100))
  );

  return (
    <div className="space-y-6">
      {/* Visual 1: Interactive Card Hat Draw */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
              <Dices className="h-4 w-4" />
              <span>Visual 1 · Picking Cards With Put-Back (Bootstrap Bag)</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              Why Roughly ~37% Stay Left Out Every Round for a Free Practice Check
            </h2>
          </div>

          <button
            type="button"
            onClick={drawNewBag}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors cursor-pointer"
          >
            <Dices className="h-3.5 w-3.5" />
            Draw Fresh Bag of 5 Cards
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2.5">
            <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
              1. Hat of 5 Cards
            </div>
            <div className="flex flex-wrap gap-2">
              {counts.map((c) => (
                <span
                  key={c.name}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                    c.count === 0
                      ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                      : 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                  }`}
                >
                  {c.name} ({c.count}×)
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30 p-4 space-y-2">
            <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
              2. Drawn Bag (Used to Train Tree)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {bag.map((name, i) => (
                <span
                  key={i}
                  className="rounded-md bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 px-2 py-1 text-xs font-bold text-slate-800 dark:text-slate-100"
                >
                  {name}
                </span>
              ))}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {pickedCount} unique people entered ({Math.round((pickedCount / 5) * 100)}%); repeats appear when the same card gets pulled twice!
            </p>
          </div>

          <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-4 space-y-2">
            <div className="text-xs font-bold text-amber-800 dark:text-amber-300">
              3. Left Out → Free Test Score!
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {skippedCards.length > 0 ? skippedCards.join(', ') : 'All 5 happened to be picked this time!'}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Across {totalDraws} draw{totalDraws === 1 ? '' : 's'}:{' '}
              <strong>~{avgPickedPct}% picked</strong>, <strong>~{avgSkippedPct}% left out</strong> (real average converges to ~63% vs ~37%).
            </p>
          </div>
        </div>
      </section>

      {/* Visual 2: Smoothing Wild Trees vs Flat Stumps */}
      <section className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
                <Activity className="h-4 w-4" />
                <span>Visual 2 · Watching Averaged Trees Calm Down</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Faint Curves = Individual Trees · Solid Blue = Averaged Bag Team
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowGhostTrees((v) => !v)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {showGhostTrees ? 'Hide Individual Trees' : 'Show Individual Trees'}
            </button>
          </div>

          <svg
            viewBox={`0 0 ${cw} ${ch}`}
            className="w-full h-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            role="img"
            aria-label="Bagging regression curves averaging individual trees into one smooth curve"
          >
            {/* Dashed True Wave */}
            <path
              d={pathFromY(bag1d.trueCurveY)}
              fill="none"
              stroke="#10b981"
              strokeWidth={2}
              strokeDasharray="5 4"
            />
            {/* Faint individual bootstrap trees */}
            {showGhostTrees &&
              bag1d.treeCurves.map((tc, i) => (
                <path
                  key={i}
                  d={pathFromY(tc)}
                  fill="none"
                  stroke="#94a3b8"
                  strokeOpacity={0.45}
                  strokeWidth={1.2}
                />
              ))}
            {/* Averaged Bagging Prediction */}
            <path
              d={pathFromY(bag1d.avgCurveY)}
              fill="none"
              stroke="#2563eb"
              strokeWidth={3}
            />
            {/* Training Dots */}
            {bag1d.trainPts.map((p, i) => (
              <circle
                key={i}
                cx={toCx(p.x)}
                cy={toCy(p.y)}
                r={3.5}
                fill="#0f172a"
                stroke="#ffffff"
                strokeWidth={1}
              />
            ))}
          </svg>

          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-emerald-500 inline-block" /> True smooth wave
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-slate-400 inline-block" /> Individual wild trees
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1 w-4 bg-blue-600 inline-block rounded" /> Averaged Bagging curve
            </span>
          </div>
        </div>

        {/* Right Controls + 2D Mini Map */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
              <Layers className="h-4 w-4" />
              <span>Experiment Controls</span>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>Number of Trees in Bag</span>
                <span>{numTrees} Trees</span>
              </div>
              <input
                type="range"
                aria-label="Number of trees in Bagging ensemble"
                min={1}
                max={25}
                step={1}
                value={numTrees}
                onChange={(e) => setNumTrees(Number(e.target.value))}
                className="ml-slider w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDeepTrees(true)}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  deepTrees
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                Tall Flexible Trees
              </button>
              <button
                type="button"
                onClick={() => setDeepTrees(false)}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  !deepTrees
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                Tiny Simple Stumps
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
                <div className="text-[11px] text-slate-500">Wiggle Reduced</div>
                <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  {numTrees === 1 ? '0% (1 Tree)' : `${smoothnessPct}% Smoother`}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
                <div className="text-[11px] text-slate-500">Free Out-of-Bag Score</div>
                <div className="text-lg font-bold text-blue-700 dark:text-blue-400">
                  {Math.round(forest2d.oobAcc * 100)}% (Test {Math.round(testAcc * 100)}%)
                </div>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {deepTrees
                ? 'Tall flexible trees match the curve shape closely—so averaging multiple trees erases random noise jumps!'
                : 'Tiny stumps only make one stiff step—even averaging 25 flat stumps still leaves a coarse block.'}
            </p>
          </div>

          <EnsembleCanvas
            train={train}
            test={test}
            predictProb={forest2d.predictProb}
            title={`2D Bagged Boundary (${numTrees} ${deepTrees ? 'Tall' : 'Tiny'} Trees)`}
          />
        </div>
      </section>
    </div>
  );
}
