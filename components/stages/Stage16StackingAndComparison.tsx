'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Award, GitMerge, ShieldCheck, Users } from 'lucide-react';
import {
  fitAdaBoostStumps,
  fitBaggedForest,
  fitBlendingEnsemble,
  fitGradientBoosting,
  fitStackingEnsemble,
  fitVotingEnsemble,
  generateEnsembleData,
} from '@/lib/ml-advanced-math';
import { useApp } from '@/context/AppContext';
import EnsembleCanvas from '@/components/stages/EnsembleCanvas';

type MetaMode = 'stacking' | 'cheating' | 'blending';

interface ManagerPreset {
  id: string;
  title: string;
  positiveLabel: string;
  negativeLabel: string;
  helperScores: [number, number, number];
}

const MANAGER_PRESETS: ManagerPreset[] = [
  {
    id: 'loan',
    title: 'Loan Approval Check',
    positiveLabel: 'Approve Safely',
    negativeLabel: 'Caution / Review',
    helperScores: [80, 60, 90],
  },
  {
    id: 'churn',
    title: 'Customer Renewal Check',
    positiveLabel: 'Likely to Stay',
    negativeLabel: 'Risk of Leaving',
    helperScores: [70, 50, 25],
  },
];

export default function Stage16StackingAndComparison() {
  const { registerProofHandler } = useApp();
  const { train, test } = useMemo(() => generateEnsembleData(), []);

  // Visual 1: Fair Stacking vs Cheating In-Sample vs Holdout Blending
  const [metaMode, setMetaMode] = useState<MetaMode>('stacking');
  const [folds, setFolds] = useState<number>(4);

  // Visual 2: Interactive Manager Weights
  const [presetId, setPresetId] = useState<string>('loan');
  const [scores, setScores] = useState<[number, number, number]>([80, 60, 90]);

  const timersRef = useRef<number[]>([]);

  const stackingClean = useMemo(() => fitStackingEnsemble(train, folds, false), [train, folds]);
  const stackingLeaky = useMemo(() => fitStackingEnsemble(train, folds, true), [train, folds]);
  const blendingClean = useMemo(() => fitBlendingEnsemble(train, 0.3), [train]);

  const activeModel =
    metaMode === 'stacking'
      ? stackingClean
      : metaMode === 'cheating'
      ? stackingLeaky
      : blendingClean;

  const activeTestAcc = useMemo(() => activeModel.testAcc(test), [activeModel, test]);

  // All 6-Strategy Fair Showdown metrics on the same data split
  const showdownRows = useMemo(() => {
    const oneTree = fitBaggedForest(train, 1, 5);
    const voting = fitVotingEnsemble(train, 'soft');
    const bagging = fitBaggedForest(train, 15, 4);
    const ada = fitAdaBoostStumps(train, 10, 0.8, false);
    const xgb = fitGradientBoosting(train, 12, 0.3, 1.5);
    return [
      {
        name: 'Single Tree Baseline',
        score: Math.round(oneTree.testAcc(test) * 100),
        tag: 'Unstable alone',
        pickWhen: 'Quick simple visual baseline',
      },
      {
        name: 'Soft Voting (Ch. 11)',
        score: Math.round(voting.testAcc(test) * 100),
        tag: 'Mixes families',
        pickWhen: '2–5 diverse models make different mistakes',
      },
      {
        name: 'Bagging / Random Forest (Ch. 12–13)',
        score: Math.round(bagging.testAcc(test) * 100),
        tag: 'Very safe & steady',
        pickWhen: 'Noisy labels or zero-tuning reliable baseline',
      },
      {
        name: 'AdaBoost Relay (Ch. 14)',
        score: Math.round(ada.testAcc(test) * 100),
        tag: 'Spotlights hard cases',
        pickWhen: 'Clean datasets with simple weak cuts',
      },
      {
        name: 'Gradient Boosting / XGBoost (Ch. 15)',
        score: Math.round(xgb.testAcc(test) * 100),
        tag: 'Top clean accuracy',
        pickWhen: 'Tabular tables wanting highest accuracy',
      },
      {
        name: 'Out-of-Fold Stacking (Ch. 16)',
        score: Math.round(stackingClean.testAcc(test) * 100),
        tag: 'Manager blend',
        pickWhen: 'Squeezing final gains across model types',
      },
    ];
  }, [train, test, stackingClean]);

  useEffect(() => {
    const clearT = () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    };
    const unregister = registerProofHandler(16, () => {
      clearT();
      setMetaMode('cheating');

      timersRef.current.push(
        window.setTimeout(() => setMetaMode('blending'), 1100)
      );
      timersRef.current.push(
        window.setTimeout(() => setMetaMode('stacking'), 2200)
      );
    });
    return () => {
      unregister();
      clearT();
    };
  }, [registerProofHandler]);

  const activePreset = MANAGER_PRESETS.find((p) => p.id === presetId) ?? MANAGER_PRESETS[0];
  // Manager learned blend in friendly percentages
  const managerConfidence = Math.round(
    scores[0] * 0.25 + scores[1] * 0.2 + scores[2] * 0.55
  );
  const managerPasses = managerConfidence >= 55;

  return (
    <div className="space-y-6">
      {/* Visual 1: Fair Stacking vs Cheating vs Blending */}
      <section className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
              <GitMerge className="h-4 w-4" />
              <span>Visual 1 · How the Manager Trains Without Cheating</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Compare Honest Practice Folds vs. In-Sample Memorization
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMetaMode('stacking')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                metaMode === 'stacking'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              Fair Stacking (Rotating Folds)
            </button>
            <button
              type="button"
              onClick={() => setMetaMode('blending')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                metaMode === 'blending'
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              Holdout Blending (One Quiz Split)
            </button>
            <button
              type="button"
              onClick={() => setMetaMode('cheating')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                metaMode === 'cheating'
                  ? 'bg-rose-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              Cheating (Memorized Training!)
            </button>
          </div>

          {/* Pipeline Diagram Boxes */}
          <div className="space-y-3 pt-1">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 text-xs space-y-2">
              <div className="font-bold text-slate-800 dark:text-slate-100">
                Level 1 Helpers: Line + Decision Tree + Neighbor
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {Array.from({ length: metaMode === 'blending' ? 4 : folds }).map((_, idx) => (
                  <div
                    key={idx}
                    className={`rounded-md py-1.5 text-center font-semibold border ${
                      metaMode === 'cheating'
                        ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                        : idx === 0
                        ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                        : 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                    }`}
                  >
                    {metaMode === 'cheating'
                      ? 'Peeked!'
                      : idx === 0
                      ? 'Unseen Quiz'
                      : `Train ${idx}`}
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {metaMode === 'stacking' &&
                  `Each of the ${folds} folds takes turns acting as an unseen practice test so ALL training examples get honest helper guesses.`}
                {metaMode === 'blending' &&
                  'Saves 70% of data for training helpers and sets aside one quiet 30% quiz strictly for teaching the Manager—simpler and faster!'}
                {metaMode === 'cheating' &&
                  'DANGER: Helpers are scored on rows they already memorized! The overfit Decision Tree fakes 100%, so the Manager over-trusts it and slips on real tests.'}
              </p>
            </div>

            {metaMode === 'stacking' && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Practice Folds (K)</span>
                  <span>{folds} Folds</span>
                </div>
                <input
                  type="range"
                  aria-label="Number of Stacking practice folds"
                  min={2}
                  max={6}
                  step={1}
                  value={folds}
                  onChange={(e) => setFolds(Number(e.target.value))}
                  className="ml-slider w-full"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
                <div className="text-[11px] text-slate-500">Unseen Test Score</div>
                <div
                  className={`text-xl font-bold ${
                    metaMode === 'cheating'
                      ? 'text-rose-600'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {Math.round(activeTestAcc * 100)}%
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
                <div className="text-[11px] text-slate-500">Top Manager Trust Pick</div>
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1 inline-flex items-center gap-1">
                  {metaMode === 'cheating' ? (
                    <>
                      <AlertTriangle className="h-3.5 w-3.5 text-rose-500" />
                      Overfit Tree Bias!
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                      Balanced Mix
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <EnsembleCanvas
            train={train}
            test={test}
            predictProb={activeModel.predictProb}
            title={`Combined Manager Surface (${metaMode === 'stacking' ? `${folds}-Fold Stacking` : metaMode === 'blending' ? 'Holdout Blending' : 'Cheating In-Sample'})`}
          />
        </div>
      </section>

      {/* Visual 2: Who Does the Manager Listen To? */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
              <Users className="h-4 w-4" />
              <span>Visual 2 · How the Manager Combines Helper Confidence</span>
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Move Helper Scores to Watch the Manager Decide
            </h3>
          </div>

          <div className="flex gap-2">
            {MANAGER_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPresetId(p.id);
                  setScores(p.helperScores);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  presetId === p.id
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {p.title}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-12 items-center">
          <div className="md:col-span-7 grid sm:grid-cols-3 gap-3">
            {[
              { name: 'Tree Rules', trust: 'Moderate Trust (25%)' },
              { name: 'Neighbor Match', trust: 'Light Trust (20%)' },
              { name: 'Pattern Expert', trust: 'Highest Trust (55%)' },
            ].map((h, i) => (
              <div
                key={h.name}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 space-y-2"
              >
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  {h.name}
                </div>
                <div className="text-[11px] font-semibold text-blue-700 dark:text-blue-400">
                  {h.trust}
                </div>
                <input
                  type="range"
                  aria-label={`${h.name} guess percentage`}
                  min={5}
                  max={95}
                  step={5}
                  value={scores[i]}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setScores((prev) =>
                      prev.map((v, idx) => (idx === i ? val : v)) as [number, number, number]
                    );
                  }}
                  className="ml-slider w-full"
                />
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Helper Guess: {scores[i]}%
                </div>
              </div>
            ))}
          </div>

          <div className="md:col-span-5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 space-y-2.5">
            <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
              Manager&apos;s Final Decision ({activePreset.title})
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {managerConfidence}% →{' '}
              <span className={managerPasses ? 'text-emerald-600' : 'text-amber-600'}>
                {managerPasses ? activePreset.positiveLabel : activePreset.negativeLabel}
              </span>
            </div>
            <div className="h-3 rounded-full bg-white dark:bg-slate-900 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  managerPasses ? 'bg-emerald-600' : 'bg-amber-500'
                }`}
                style={{ width: `${managerConfidence}%` }}
              />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Notice how moving the Pattern Expert (who earned highest honest Out-of-Fold trust) swings the final decision strongly!
            </p>
          </div>
        </div>
      </section>

      {/* Visual 3: All 6 Strategies Fair Showdown */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
            <Award className="h-4 w-4" />
            <span>Visual 3 · All 6 Ensemble Strategies Fair Showdown</span>
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Side-by-Side Unseen Test Score &amp; When to Pick Each Strategy
          </h3>
        </div>

        <div className="space-y-2.5">
          {showdownRows.map((row) => (
            <div
              key={row.name}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 grid gap-2 sm:grid-cols-12 items-center text-xs"
            >
              <div className="sm:col-span-4 font-bold text-slate-900 dark:text-slate-100">
                {row.name}
                <div className="text-[11px] font-normal text-slate-500">{row.pickWhen}</div>
              </div>
              <div className="sm:col-span-6">
                <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full"
                    style={{ width: `${row.score}%` }}
                  />
                </div>
              </div>
              <div className="sm:col-span-2 text-right font-bold text-slate-900 dark:text-slate-100">
                {row.score}%
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
