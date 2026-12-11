'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BarChart3, EyeOff, GitFork, Shuffle } from 'lucide-react';
import { fitBaggedForest, generateEnsembleData } from '@/lib/ml-advanced-math';
import { useApp } from '@/context/AppContext';
import EnsembleCanvas from '@/components/stages/EnsembleCanvas';

interface FeatureRow {
  name: string;
  splitImportance: number;
  shuffleImpact: number;
  note: string;
  isDecoy?: boolean;
}

const FEATURE_ROWS: FeatureRow[] = [
  {
    name: 'Study Hours / Week',
    splitImportance: 31,
    shuffleImpact: 46,
    note: 'Real top driver — scrambling it causes accuracy to drop steeply!',
  },
  {
    name: 'Practice Quiz Average',
    splitImportance: 29,
    shuffleImpact: 39,
    note: 'Strong real signal that generalizes cleanly on test students.',
  },
  {
    name: 'Attendance %',
    splitImportance: 12,
    shuffleImpact: 14,
    note: 'Helpful secondary pattern used in later tree branches.',
  },
  {
    name: 'Student Badge ID (Random 1–1000)',
    splitImportance: 28,
    shuffleImpact: 1,
    isDecoy: true,
    note: 'Fake random number! Trees make many lucky training splits on it, but scrambling it changes nothing!',
  },
];

export default function Stage13RandomForest() {
  const { registerProofHandler } = useApp();
  const { train, test } = useMemo(() => generateEnsembleData(), []);

  // Visual 1: Copycat Bagging vs Random Forest
  const [rfMode, setRfMode] = useState<'bagging' | 'rf'>('rf');

  // Visual 2: Feature Importance — Split Count vs Shuffle Test
  const [impMode, setImpMode] = useState<'split' | 'shuffle'>('shuffle');
  const [shuffledFeature, setShuffledFeature] = useState<string | null>(null);

  // Visual 3: 2D Forest Size
  const [treeCount, setTreeCount] = useState<number>(15);
  const timersRef = useRef<number[]>([]);

  const forest = useMemo(() => fitBaggedForest(train, treeCount, 4), [train, treeCount]);
  const testAcc = useMemo(() => forest.testAcc(test), [forest, test]);

  useEffect(() => {
    const clearT = () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    };
    const unregister = registerProofHandler(13, () => {
      clearT();
      setRfMode('bagging');
      setImpMode('split');
      setShuffledFeature(null);

      timersRef.current.push(
        window.setTimeout(() => {
          setRfMode('rf');
        }, 1200)
      );
      timersRef.current.push(
        window.setTimeout(() => {
          setImpMode('shuffle');
          setShuffledFeature('Student Badge ID (Random 1–1000)');
        }, 2500)
      );
    });
    return () => {
      unregister();
      clearT();
    };
  }, [registerProofHandler]);

  const treeCards =
    rfMode === 'bagging'
      ? [
          { id: 1, firstClue: 'Location (Loudest Clue)', secondClue: 'Square Feet', copycat: true },
          { id: 2, firstClue: 'Location (Loudest Clue)', secondClue: 'House Age', copycat: true },
          { id: 3, firstClue: 'Location (Loudest Clue)', secondClue: 'Square Feet', copycat: true },
        ]
      : [
          { id: 1, firstClue: 'Square Feet (Location Hidden!)', secondClue: 'Garden Size', copycat: false },
          { id: 2, firstClue: 'Location', secondClue: 'House Age', copycat: false },
          { id: 3, firstClue: 'House Age (Location Hidden!)', secondClue: 'School Rating', copycat: false },
        ];

  return (
    <div className="space-y-6">
      {/* Visual 1: Why Trees Become Copycats & How Random Forest Fixes It */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
              <EyeOff className="h-4 w-4" />
              <span>Visual 1 · Stopping Copycat Trees by Hiding Clues</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              Plain Bagging vs. Random Forest (Offering Only Random Clues per Split)
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setRfMode('bagging')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                rfMode === 'bagging'
                  ? 'bg-rose-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              Plain Bagging (All Clues Visible)
            </button>
            <button
              type="button"
              onClick={() => setRfMode('rf')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                rfMode === 'rf'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              Random Forest (Hide Random Clues)
            </button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {treeCards.map((t) => (
            <div
              key={t.id}
              className={`rounded-xl border p-4 space-y-3 transition-colors ${
                t.copycat
                  ? 'border-rose-200 dark:border-rose-900 bg-rose-50/60 dark:bg-rose-950/20'
                  : 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/20'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 text-slate-800 dark:text-slate-100">
                  <GitFork className="h-3.5 w-3.5" />
                  Tree #{t.id}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] ${
                    t.copycat
                      ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                      : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {t.copycat ? 'Look Alike' : 'Fresh Perspective'}
                </span>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="text-[11px] font-semibold text-slate-500">Top Root Question:</div>
                <div
                  className={`rounded-lg px-3 py-2 font-bold text-white ${
                    t.copycat ? 'bg-rose-600' : 'bg-emerald-600'
                  }`}
                >
                  {t.firstClue}
                </div>
                <div className="text-[11px] font-semibold text-slate-500 pt-1">Next Split:</div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 font-medium text-slate-700 dark:text-slate-200">
                  {t.secondClue}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
              Tree Similarity Meter:{' '}
              <span className={rfMode === 'bagging' ? 'text-rose-600' : 'text-emerald-600'}>
                {rfMode === 'bagging' ? '89% Copycat Overlap (Too Similar)' : '28% Overlap (Truly Diverse!)'}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {rfMode === 'bagging'
                ? 'Because Location was available every time, all three trees picked the same first split—so voting barely beats a single tree.'
                : 'Showing only a random handful of clues at each branch lets smaller features build independent trees that cancel each other’s mistakes!'}
            </p>
          </div>
          <div className="w-40 h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden shrink-0">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                rfMode === 'bagging' ? 'bg-rose-500' : 'bg-emerald-500'
              }`}
              style={{ width: rfMode === 'bagging' ? '89%' : '28%' }}
            />
          </div>
        </div>
      </section>

      {/* Visual 2: Feature Importance (Split Count Trick vs Shuffle Test) */}
      <section className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
                <BarChart3 className="h-4 w-4" />
                <span>Visual 2 · Exposing Fake Features With the Shuffle Test</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Training Split Count vs. Test-Set Shuffle Drop
              </h3>
            </div>

            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setImpMode('split')}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  impMode === 'split'
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                Training Split Count
              </button>
              <button
                type="button"
                onClick={() => setImpMode('shuffle')}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  impMode === 'shuffle'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                Shuffle Test (True Impact)
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {FEATURE_ROWS.map((row) => {
              const score = impMode === 'split' ? row.splitImportance : row.shuffleImpact;
              const isShuffled = shuffledFeature === row.name;
              return (
                <div
                  key={row.name}
                  className={`rounded-xl border p-3 space-y-2 ${
                    row.isDecoy && impMode === 'split'
                      ? 'border-rose-300 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-800 dark:text-slate-100">
                      {row.name}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {score}%
                      </span>
                      <button
                        type="button"
                        onClick={() => setShuffledFeature(isShuffled ? null : row.name)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-50 cursor-pointer"
                      >
                        <Shuffle className="h-3 w-3" />
                        Shuffle It
                      </button>
                    </div>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        row.isDecoy && impMode === 'split'
                          ? 'bg-rose-500'
                          : row.isDecoy
                          ? 'bg-slate-400'
                          : 'bg-blue-600'
                      }`}
                      style={{ width: `${Math.max(3, score * 2)}%` }}
                    />
                  </div>
                  {isShuffled && (
                    <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                      Result after scrambling &ldquo;{row.name}&rdquo; on test students:{' '}
                      <span className={row.isDecoy ? 'text-emerald-600' : 'text-rose-600'}>
                        {row.isDecoy
                          ? 'Test accuracy stays ~92% — proved 0% useful!'
                          : `Test accuracy drops sharply by −${Math.round(row.shuffleImpact * 0.45)}% — real predictor!`}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Visual 3: Live 2D Forest Explorer */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
              <span>Grow Forest Size (Adding More Trees Never Overfits!)</span>
              <span>{treeCount} Trees</span>
            </div>
            <input
              type="range"
              aria-label="Random Forest tree count"
              min={1}
              max={30}
              step={1}
              value={treeCount}
              onChange={(e) => setTreeCount(Number(e.target.value))}
              className="ml-slider w-full"
            />
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
                <div className="text-[11px] text-slate-500">Free Left-Out Check</div>
                <div className="text-lg font-bold text-blue-700 dark:text-blue-400">
                  {Math.round(forest.oobAcc * 100)}%
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
                <div className="text-[11px] text-slate-500">Unseen Test Accuracy</div>
                <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  {Math.round(testAcc * 100)}%
                </div>
              </div>
            </div>
          </div>

          <EnsembleCanvas
            train={train}
            test={test}
            predictProb={forest.predictProb}
            title={`2D Random Forest Surface (${treeCount} Diverse Trees)`}
          />
        </div>
      </section>
    </div>
  );
}
