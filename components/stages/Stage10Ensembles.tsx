'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Sliders } from 'lucide-react';
import {
  fitAdaBoostStumps,
  fitBaggedForest,
  fitBlendingEnsemble,
  fitGradientBoosting,
  fitStackingEnsemble,
  fitVotingEnsemble,
  generateEnsembleData,
  type VotingType,
} from '@/lib/ml-advanced-math';
import { useApp } from '@/context/AppContext';
import LiveEquation from '@/components/common/LiveEquation';

type EnsembleMode =
  | 'forest'
  | 'voting'
  | 'boost'
  | 'gbdt'
  | 'stacking'
  | 'blending';

const MODE_OPTIONS: { id: EnsembleMode; label: string }[] = [
  { id: 'forest', label: 'Bagging (RF)' },
  { id: 'voting', label: 'Voting' },
  { id: 'boost', label: 'AdaBoost' },
  { id: 'gbdt', label: 'GBDT / XGB' },
  { id: 'stacking', label: 'Stacking' },
  { id: 'blending', label: 'Blending' },
];

export default function Stage10Ensembles() {
  const { registerProofHandler } = useApp();
  const { train, test } = useMemo(() => generateEnsembleData(), []);

  const [mode, setMode] = useState<EnsembleMode>('forest');
  const [numLearners, setNumLearners] = useState<number>(1);
  const [treeDepth, setTreeDepth] = useState<number>(4);
  const [votingType, setVotingType] = useState<VotingType>('soft');
  const [inspectedIdx, setInspectedIdx] = useState<number | null>(null);
  const [gbdtRounds, setGbdtRounds] = useState<number>(8);
  const [gbdtEta, setGbdtEta] = useState<number>(0.35);
  const [gbdtLambda, setGbdtLambda] = useState<number>(1.0);
  const [stackFolds, setStackFolds] = useState<number>(4);
  const [stackLeaky, setStackLeaky] = useState<boolean>(false);
  const [blendHoldout, setBlendHoldout] = useState<number>(0.3);
  const [showTest, setShowTest] = useState<boolean>(true);
  const timersRef = useRef<number[]>([]);

  const forest = useMemo(
    () => fitBaggedForest(train, numLearners, treeDepth),
    [train, numLearners, treeDepth]
  );
  const voting = useMemo(
    () => fitVotingEnsemble(train, votingType),
    [train, votingType]
  );
  const boost = useMemo(
    () => fitAdaBoostStumps(train, numLearners),
    [train, numLearners]
  );
  const gbdt = useMemo(
    () => fitGradientBoosting(train, gbdtRounds, gbdtEta, gbdtLambda),
    [train, gbdtRounds, gbdtEta, gbdtLambda]
  );
  const stacking = useMemo(
    () => fitStackingEnsemble(train, stackFolds, stackLeaky),
    [train, stackFolds, stackLeaky]
  );
  const blending = useMemo(
    () => fitBlendingEnsemble(train, blendHoldout),
    [train, blendHoldout]
  );

  // Pick a default boundary-disagreement point for Voting inspection
  const defaultInspectIdx = useMemo(() => {
    const idx = train.findIndex((p) => {
      const b = voting.predictBreakdown(p.x, p.y);
      const sum = b.hardVotes[0] + b.hardVotes[1] + b.hardVotes[2];
      return sum === 1 || sum === 2;
    });
    return idx >= 0 ? idx : 0;
  }, [train, voting]);

  const activeInspectIdx =
    inspectedIdx !== null && inspectedIdx < train.length
      ? inspectedIdx
      : defaultInspectIdx;
  const inspectedPoint = train[activeInspectIdx];
  const inspectedBreakdown = useMemo(
    () =>
      inspectedPoint
        ? voting.predictBreakdown(inspectedPoint.x, inspectedPoint.y)
        : null,
    [voting, inspectedPoint]
  );

  const { trainAcc, testAcc } = useMemo(() => {
    switch (mode) {
      case 'forest':
        return { trainAcc: forest.trainAcc, testAcc: forest.testAcc(test) };
      case 'voting':
        return { trainAcc: voting.trainAcc, testAcc: voting.testAcc(test) };
      case 'boost':
        return { trainAcc: boost.trainAcc, testAcc: boost.testAcc(test) };
      case 'gbdt':
        return { trainAcc: gbdt.trainAcc, testAcc: gbdt.testAcc(test) };
      case 'stacking':
        return { trainAcc: stacking.trainAcc, testAcc: stacking.testAcc(test) };
      case 'blending':
        return { trainAcc: blending.trainAcc, testAcc: blending.testAcc(test) };
    }
  }, [mode, forest, voting, boost, gbdt, stacking, blending, test]);

  useEffect(() => {
    const clearAll = () => {
      for (const id of timersRef.current) window.clearTimeout(id);
      timersRef.current = [];
    };
    const runProof = () => {
      clearAll();
      setShowTest(true);
      setMode('forest');
      setTreeDepth(4);
      setNumLearners(1);

      const schedule = (delay: number, fn: () => void) => {
        timersRef.current.push(window.setTimeout(fn, delay));
      };

      schedule(1300, () => setNumLearners(15));
      schedule(2600, () => {
        setMode('voting');
        setVotingType('soft');
      });
      schedule(3900, () => {
        setMode('boost');
        setNumLearners(8);
      });
      schedule(5200, () => {
        setMode('gbdt');
        setGbdtRounds(10);
        setGbdtEta(0.35);
        setGbdtLambda(1.0);
      });
      schedule(6500, () => {
        setMode('stacking');
        setStackFolds(4);
        setStackLeaky(false);
      });
      schedule(7800, () => {
        setMode('blending');
        setBlendHoldout(0.3);
      });
    };

    const unregister = registerProofHandler(11, runProof);
    return () => {
      unregister();
      clearAll();
    };
  }, [registerProofHandler]);

  const W = 520;
  const H = 370;
  const pad = 32;
  const toX = (x: number) => pad + (x / 10) * (W - 2 * pad);
  const toY = (y: number) => H - pad - (y / 10) * (H - 2 * pad);

  const gridCells = useMemo(() => {
    const cols = 26;
    const rows = 20;
    const cw = (W - 2 * pad) / cols;
    const ch = (H - 2 * pad) / rows;
    const cells: { x: number; y: number; w: number; h: number; p1: number }[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const gx = ((c + 0.5) / cols) * 10;
        const gy = ((rows - 1 - r + 0.5) / rows) * 10;
        let p1 = 0.5;
        if (mode === 'forest') {
          p1 = forest.predictProb(gx, gy);
        } else if (mode === 'voting') {
          p1 = voting.predictProb(gx, gy);
        } else if (mode === 'boost') {
          p1 = 1 / (1 + Math.exp(-boost.predictScore(gx, gy) * 1.4));
        } else if (mode === 'gbdt') {
          p1 = gbdt.predictProb(gx, gy);
        } else if (mode === 'stacking') {
          p1 = stacking.predictProb(gx, gy);
        } else {
          p1 = blending.predictProb(gx, gy);
        }
        cells.push({
          x: pad + c * cw,
          y: pad + r * ch,
          w: cw + 0.5,
          h: ch + 0.5,
          p1,
        });
      }
    }
    return cells;
  }, [mode, forest, voting, boost, gbdt, stacking, blending]);

  const maxWeight = useMemo(
    () => Math.max(...boost.sampleWeights, 0.01),
    [boost.sampleWeights]
  );

  const headerInfo = useMemo(() => {
    switch (mode) {
      case 'forest':
        return {
          title: `Random Forest Bagging (${numLearners} ${numLearners === 1 ? 'Single Tree' : 'Averaged Trees'})`,
          subtitle:
            'Slide from M = 1 tree up to M = 15 trees to watch jagged single-tree noise smooth out via parallel voting.',
          badge: `M = ${numLearners}`,
        };
      case 'voting':
        return {
          title: `Heterogeneous Voting (${votingType === 'hard' ? 'Hard Majority' : 'Soft Probability'})`,
          subtitle:
            'Combines Logistic Regression, Decision Tree, and KNN. Click any training dot to inspect all 3 base votes.',
          badge: votingType === 'hard' ? 'Hard Vote' : 'Soft Vote',
        };
      case 'boost':
        return {
          title: `AdaBoost Sequential Stumps (${numLearners} Boosting Rounds)`,
          subtitle:
            'Dot size reflects Boosting sample weight—hard misclassified points grow larger so the next stump targets them.',
          badge: `M = ${numLearners}`,
        };
      case 'gbdt':
        return {
          title: `Gradient Boosting / XGBoost (${gbdtRounds} Rounds · η=${gbdtEta.toFixed(2)}, λ=${gbdtLambda.toFixed(1)})`,
          subtitle:
            'Purple halos show pseudo-residual magnitude |y − p|; sequential regularized trees shrink residuals step by step.',
          badge: `|r̄| = ${gbdt.meanAbsResidual.toFixed(2)}`,
        };
      case 'stacking':
        return {
          title: `Stacking Meta-Learner (${stackLeaky ? 'Leaky In-Sample' : `${stackFolds}-Fold OOF`})`,
          subtitle:
            'A Logistic meta-learner learns optimal weights over Logistic, Tree, and KNN predictions.',
          badge: stackLeaky ? 'Leaky Mode' : `${stackFolds}-Fold OOF`,
        };
      case 'blending':
        return {
          title: `Blending Holdout Split (${Math.round(blendHoldout * 100)}% Validation)`,
          subtitle:
            'Teal-ringed dots are held out from base learners and used exclusively to train the meta-learner.',
          badge: `${blending.baseCount}/${blending.holdoutCount} Split`,
        };
    }
  }, [
    mode,
    numLearners,
    votingType,
    gbdtRounds,
    gbdtEta,
    gbdtLambda,
    gbdt.meanAbsResidual,
    stackFolds,
    stackLeaky,
    blendHoldout,
    blending.baseCount,
    blending.holdoutCount,
  ]);

  const equationProps = useMemo(() => {
    switch (mode) {
      case 'forest':
        return {
          label: 'Bagged Consensus Vote',
          formula: `ŷ(x) = (1 / ${numLearners}) Σ_{m=1..${numLearners}} Tree_m(x)`,
          footnote:
            'Parallel averaging suppresses individual tree variance caused by noisy training dots.',
        };
      case 'voting':
        return {
          label:
            votingType === 'hard'
              ? 'Hard Majority Voting'
              : 'Soft Probability Averaging',
          formula:
            votingType === 'hard'
              ? 'ŷ(x) = mode{ h_Log(x), h_Tree(x), h_KNN(x) }'
              : 'P̂(x) = (1/3) · [ P_Log(x) + P_Tree(x) + P_KNN(x) ]',
          footnote:
            votingType === 'hard'
              ? 'Every base model casts a binary 0/1 vote; confidence is ignored.'
              : 'Soft voting weights confident models higher—often breaking 2-vs-1 ties cleanly.',
        };
      case 'boost':
        return {
          label: 'AdaBoost Additive Score',
          formula: `F(x) = sign( Σ_{m=1..${numLearners}} α_m · Stump_m(x) )`,
          footnote: `Latest stump weight α_${numLearners} = ${(boost.stumps[boost.stumps.length - 1]?.alpha ?? 0).toFixed(2)}.`,
        };
      case 'gbdt':
        return {
          label: 'GBDT / XGBoost Regularized Update',
          formula: `F_${gbdtRounds}(x) = F₀ + ${gbdtEta.toFixed(2)} Σ f_m(x),   w* = G / (H + ${gbdtLambda.toFixed(1)})`,
          footnote:
            'Each tree fits negative log-loss gradients (y − p); L2 penalty λ shrinks extreme leaf weights.',
        };
      case 'stacking':
        return {
          label: stackLeaky
            ? 'Leaky In-Sample Meta-Learner'
            : 'K-Fold Out-Of-Fold (OOF) Stacking',
          formula: 'ŷ(x) = σ( b + w₁·P_Log(x) + w₂·P_Tree(x) + w₃·P_KNN(x) )',
          footnote: stackLeaky
            ? 'Warning: training meta-features in-sample leaks overfit base predictions!'
            : `Base predictions come strictly from ${stackFolds} out-of-fold splits before training the meta-learner.`,
        };
      case 'blending':
        return {
          label: 'Holdout Blending Meta-Learner',
          formula: 'ŷ(x) = σ( b + Σ_k w_k · P_k^(Holdout)(x) )',
          footnote: `Simpler than K-fold stacking, but base learners only see ${blending.baseCount} of ${train.length} training points.`,
        };
    }
  }, [
    mode,
    numLearners,
    votingType,
    boost.stumps,
    gbdtRounds,
    gbdtEta,
    gbdtLambda,
    stackLeaky,
    stackFolds,
    blending.baseCount,
    train.length,
  ]);

  const activeMetaWeights =
    mode === 'stacking' ? stacking.metaWeights : blending.metaWeights;
  const maxMetaAbs = Math.max(
    1,
    ...activeMetaWeights.map((m) => Math.abs(m.weight))
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left 65%: Decision Surface & Mode-Specific Point Overlays */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                {headerInfo.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {headerInfo.subtitle}
              </p>
            </div>
            <div className="rounded-md bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-blue-700 dark:text-blue-300">
              {headerInfo.badge}
            </div>
          </div>

          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            role="img"
            aria-label="Ensemble decision boundary across Bagging, Voting, AdaBoost, GBDT, Stacking, and Blending"
          >
            {gridCells.map((cell, i) => {
              const conf = Math.abs(cell.p1 - 0.5) * 2;
              const fill = cell.p1 >= 0.5 ? '#dc2626' : '#1d4ed8';
              return (
                <rect
                  key={i}
                  x={cell.x}
                  y={cell.y}
                  width={cell.w}
                  height={cell.h}
                  fill={fill}
                  fillOpacity={0.07 + conf * 0.2}
                />
              );
            })}

            <rect
              x={pad}
              y={pad}
              width={W - 2 * pad}
              height={H - 2 * pad}
              fill="none"
              className="stroke-slate-200 dark:stroke-slate-800"
            />

            {/* Training Points + Mode Overlays */}
            {train.map((p, idx) => {
              const cx = toX(p.x);
              const cy = toY(p.y);
              const wScale =
                mode === 'boost'
                  ? 4.2 + (boost.sampleWeights[idx] / maxWeight) * 6.5
                  : 5;
              const absRes =
                mode === 'gbdt' ? Math.abs(gbdt.residuals[idx] ?? 0) : 0;
              const isInspected = mode === 'voting' && idx === activeInspectIdx;
              const isBlendHoldout =
                mode === 'blending' && blending.isHoldout[idx];

              return (
                <g
                  key={p.id}
                  onClick={() => {
                    if (mode === 'voting') setInspectedIdx(idx);
                  }}
                  className={mode === 'voting' ? 'cursor-pointer' : undefined}
                >
                  {mode === 'gbdt' && absRes > 0.08 && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={5.5 + absRes * 9.5}
                      fill="#9333ea"
                      fillOpacity={0.14 + absRes * 0.22}
                      stroke="#9333ea"
                      strokeOpacity={0.55}
                      strokeWidth={1.1}
                    />
                  )}
                  {isBlendHoldout && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={8.2}
                      fill="none"
                      stroke="#14b8a6"
                      strokeWidth={2}
                    />
                  )}
                  {isInspected && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={9}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth={2.2}
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={wScale}
                    fill={p.label === 1 ? '#dc2626' : '#1d4ed8'}
                    className="stroke-white dark:stroke-slate-950 transition-all duration-200"
                    strokeWidth={1.4}
                  />
                </g>
              );
            })}

            {/* Holdout Test Points */}
            {showTest &&
              test.map((p) => (
                <rect
                  key={p.id}
                  x={toX(p.x) - 4.5}
                  y={toY(p.y) - 4.5}
                  width={9}
                  height={9}
                  rx={2}
                  fill={p.label === 1 ? '#dc2626' : '#1d4ed8'}
                  className="stroke-amber-300 dark:stroke-amber-300"
                  strokeWidth={1.8}
                />
              ))}

            <text
              x={W / 2}
              y={H - 10}
              textAnchor="middle"
              className="fill-slate-500 text-[11px] font-mono"
            >
              {mode === 'gbdt'
                ? 'Circles = Train · Purple Halo = |Residual| · Gold Squares = Test'
                : mode === 'blending'
                  ? 'Circles = Base Train · Teal Ring = Holdout Val · Gold Squares = Test'
                  : mode === 'voting'
                    ? 'Click any Circle to inspect 3-model votes · Gold Squares = Test'
                    : 'Feature x₁  (Circles = Train · Gold-Bordered Squares = Holdout Test)'}
            </text>
          </svg>
        </div>

        {/* Right 35%: 6-Mode Controls & Readouts */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                <Sliders className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                <span>Ensemble Strategy</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMode('forest');
                  setNumLearners(1);
                  setTreeDepth(4);
                  setVotingType('soft');
                  setInspectedIdx(null);
                  setGbdtRounds(8);
                  setGbdtEta(0.35);
                  setGbdtLambda(1.0);
                  setStackFolds(4);
                  setStackLeaky(false);
                  setBlendHoldout(0.3);
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            {/* 6-Pill Mode Selector */}
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
              {MODE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMode(opt.id)}
                  className={`rounded-md py-1.5 px-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    mode === opt.id
                      ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Mode-Specific Controls */}
            {(mode === 'forest' || mode === 'boost') && (
              <div className="space-y-2">
                <div className="flex items-baseline justify-between text-xs">
                  <label
                    htmlFor="ens-m"
                    className="font-medium text-slate-700 dark:text-slate-300"
                  >
                    {mode === 'forest'
                      ? 'Trees in Forest (M)'
                      : 'Boosting Rounds (M)'}
                  </label>
                  <span className="font-mono text-sm font-bold tabular-nums text-blue-700 dark:text-blue-400">
                    {numLearners}
                  </span>
                </div>
                <input
                  id="ens-m"
                  type="range"
                  min={1}
                  max={15}
                  step={1}
                  value={numLearners}
                  onChange={(e) => setNumLearners(Number(e.target.value))}
                  className="ml-slider w-full bg-slate-200 dark:bg-slate-700"
                />
                <div className="flex justify-between font-mono text-[11px] text-slate-400">
                  <span>1 (Single)</span>
                  <span>7</span>
                  <span>15 (Full Ensemble)</span>
                </div>
              </div>
            )}

            {mode === 'forest' && (
              <div className="space-y-2">
                <div className="flex items-baseline justify-between text-xs">
                  <label
                    htmlFor="ens-depth"
                    className="font-medium text-slate-700 dark:text-slate-300"
                  >
                    Max Depth per Tree
                  </label>
                  <span className="font-mono text-sm font-bold tabular-nums text-blue-700 dark:text-blue-400">
                    {treeDepth}
                  </span>
                </div>
                <input
                  id="ens-depth"
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={treeDepth}
                  onChange={(e) => setTreeDepth(Number(e.target.value))}
                  className="ml-slider w-full bg-slate-200 dark:bg-slate-700"
                />
              </div>
            )}

            {mode === 'voting' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                  {(['hard', 'soft'] as const).map((vt) => (
                    <button
                      key={vt}
                      type="button"
                      onClick={() => setVotingType(vt)}
                      className={`rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        votingType === vt
                          ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {vt === 'hard' ? 'Hard Majority' : 'Soft Probability'}
                    </button>
                  ))}
                </div>

                {inspectedPoint && inspectedBreakdown && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Inspected Point ({inspectedPoint.x.toFixed(1)},{' '}
                        {inspectedPoint.y.toFixed(1)})
                      </span>
                      <span className="font-mono text-slate-500">
                        True: y={inspectedPoint.label}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {voting.learnerNames.map((name, i) => {
                        const p = inspectedBreakdown.probs[i];
                        const hv = inspectedBreakdown.hardVotes[i];
                        return (
                          <div
                            key={name}
                            className="flex items-center justify-between text-[11px] font-mono"
                          >
                            <span className="text-slate-600 dark:text-slate-400">
                              {name}
                            </span>
                            <span className="text-slate-800 dark:text-slate-200">
                              P={p.toFixed(2)} · Vote={hv}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="pt-1.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono font-bold">
                      <span className="text-slate-600 dark:text-slate-300">
                        {votingType === 'hard' ? 'Hard Consensus' : 'Soft Mean P'}
                      </span>
                      <span
                        className={
                          inspectedBreakdown.finalLabel === inspectedPoint.label
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }
                      >
                        {inspectedBreakdown.finalProb.toFixed(2)} → Class{' '}
                        {inspectedBreakdown.finalLabel}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {mode === 'gbdt' && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between text-xs">
                    <label
                      htmlFor="gbdt-rounds"
                      className="font-medium text-slate-700 dark:text-slate-300"
                    >
                      Boosting Rounds (M)
                    </label>
                    <span className="font-mono text-sm font-bold tabular-nums text-blue-700 dark:text-blue-400">
                      {gbdtRounds}
                    </span>
                  </div>
                  <input
                    id="gbdt-rounds"
                    type="range"
                    min={1}
                    max={20}
                    step={1}
                    value={gbdtRounds}
                    onChange={(e) => setGbdtRounds(Number(e.target.value))}
                    className="ml-slider w-full bg-slate-200 dark:bg-slate-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between text-xs">
                    <label
                      htmlFor="gbdt-eta"
                      className="font-medium text-slate-700 dark:text-slate-300"
                    >
                      Learning Rate (η)
                    </label>
                    <span className="font-mono text-sm font-bold tabular-nums text-blue-700 dark:text-blue-400">
                      {gbdtEta.toFixed(2)}
                    </span>
                  </div>
                  <input
                    id="gbdt-eta"
                    type="range"
                    min={0.05}
                    max={1.0}
                    step={0.05}
                    value={gbdtEta}
                    onChange={(e) => setGbdtEta(Number(e.target.value))}
                    className="ml-slider w-full bg-slate-200 dark:bg-slate-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between text-xs">
                    <label
                      htmlFor="gbdt-lambda"
                      className="font-medium text-slate-700 dark:text-slate-300"
                    >
                      XGBoost L2 Penalty (λ)
                    </label>
                    <span className="font-mono text-sm font-bold tabular-nums text-purple-700 dark:text-purple-400">
                      {gbdtLambda.toFixed(1)}
                    </span>
                  </div>
                  <input
                    id="gbdt-lambda"
                    type="range"
                    min={0}
                    max={5}
                    step={0.5}
                    value={gbdtLambda}
                    onChange={(e) => setGbdtLambda(Number(e.target.value))}
                    className="ml-slider w-full bg-slate-200 dark:bg-slate-700"
                  />
                </div>
              </div>
            )}

            {mode === 'stacking' && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between text-xs">
                    <label
                      htmlFor="stack-k"
                      className="font-medium text-slate-700 dark:text-slate-300"
                    >
                      CV Folds (K)
                    </label>
                    <span className="font-mono text-sm font-bold tabular-nums text-blue-700 dark:text-blue-400">
                      {stackFolds}
                    </span>
                  </div>
                  <input
                    id="stack-k"
                    type="range"
                    min={2}
                    max={6}
                    step={1}
                    value={stackFolds}
                    onChange={(e) => setStackFolds(Number(e.target.value))}
                    className="ml-slider w-full bg-slate-200 dark:bg-slate-700"
                  />
                </div>

                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                  <button
                    type="button"
                    onClick={() => setStackLeaky(false)}
                    className={`rounded-md py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                      !stackLeaky
                        ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Proper K-Fold OOF
                  </button>
                  <button
                    type="button"
                    onClick={() => setStackLeaky(true)}
                    className={`rounded-md py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                      stackLeaky
                        ? 'bg-white dark:bg-slate-700 text-rose-700 dark:text-rose-300 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Leaky In-Sample
                  </button>
                </div>
              </div>
            )}

            {mode === 'blending' && (
              <div className="space-y-2">
                <div className="flex items-baseline justify-between text-xs">
                  <label
                    htmlFor="blend-ratio"
                    className="font-medium text-slate-700 dark:text-slate-300"
                  >
                    Holdout Validation Split
                  </label>
                  <span className="font-mono text-sm font-bold tabular-nums text-teal-700 dark:text-teal-400">
                    {Math.round(blendHoldout * 100)}%
                  </span>
                </div>
                <input
                  id="blend-ratio"
                  type="range"
                  min={0.2}
                  max={0.5}
                  step={0.05}
                  value={blendHoldout}
                  onChange={(e) => setBlendHoldout(Number(e.target.value))}
                  className="ml-slider w-full bg-slate-200 dark:bg-slate-700"
                />
                <div className="flex justify-between font-mono text-[11px] text-slate-400">
                  <span>Base: {blending.baseCount} pts</span>
                  <span>Holdout: {blending.holdoutCount} pts</span>
                </div>
              </div>
            )}

            {/* Meta-Learner Weight Readout for Stacking & Blending */}
            {(mode === 'stacking' || mode === 'blending') && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Meta-Learner Weights
                  </span>
                  <span className="font-mono text-slate-500">
                    {mode === 'stacking'
                      ? `OOF Acc: ${(stacking.oofAcc * 100).toFixed(0)}%`
                      : `Val Acc: ${(blending.holdoutAcc * 100).toFixed(0)}%`}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {activeMetaWeights.map((mw) => {
                    const pct = Math.min(
                      100,
                      (Math.abs(mw.weight) / maxMetaAbs) * 100
                    );
                    return (
                      <div key={mw.name} className="space-y-0.5">
                        <div className="flex justify-between font-mono text-[11px]">
                          <span className="text-slate-600 dark:text-slate-400">
                            {mw.name}
                          </span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {mw.weight >= 0 ? '+' : ''}
                            {mw.weight.toFixed(2)}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              mw.weight >= 0 ? 'bg-blue-600' : 'bg-rose-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500">Train Accuracy</div>
                <div className="mt-1 font-mono text-base font-bold tabular-nums text-blue-700 dark:text-blue-400">
                  {(trainAcc * 100).toFixed(1)}%
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500">Test Accuracy</div>
                <div
                  className={`mt-1 font-mono text-base font-bold tabular-nums ${
                    testAcc >= 0.85
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {(testAcc * 100).toFixed(1)}%
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowTest((v) => !v)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {showTest ? 'Hide Holdout Test Dots' : 'Show Holdout Test Dots'}
            </button>
          </div>

          <LiveEquation
            label={equationProps.label}
            formula={equationProps.formula}
            footnote={equationProps.footnote}
          />
        </div>
      </div>
    </div>
  );
}
