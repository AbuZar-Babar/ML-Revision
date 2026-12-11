'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, Scale, Sparkles, Users, XCircle } from 'lucide-react';
import {
  fitVotingEnsemble,
  generateEnsembleData,
  type VotingType,
} from '@/lib/ml-advanced-math';
import { useApp } from '@/context/AppContext';
import EnsembleCanvas from '@/components/stages/EnsembleCanvas';

const TRUE_CASES = [1, 0, 1, 0, 1];
const CASE_NAMES = ['Case 1', 'Case 2', 'Case 3', 'Case 4', 'Case 5'];

interface VotingScenario {
  id: string;
  label: string;
  description: string;
  probs: [number, number, number];
}

const SCENARIOS: VotingScenario[] = [
  {
    id: 'tie-break',
    label: 'Medical Scan Tie-Breaker',
    description: 'Two experts lean slightly No (45%, 45%), while Expert #3 is 90% sure it needs care!',
    probs: [0.45, 0.45, 0.9],
  },
  {
    id: 'spam',
    label: 'Spam Email Check',
    description: 'Classroom example: Line says 90% Spam, Tree says 60% Spam, Neighbor says 30%.',
    probs: [0.9, 0.6, 0.3],
  },
  {
    id: 'loan',
    label: 'Loan Risk Borderline',
    description: 'One strong 85% Safe vote faces two mild 42% and 44% caution flags.',
    probs: [0.85, 0.42, 0.44],
  },
];

export default function Stage11VotingDiversity() {
  const { registerProofHandler } = useApp();
  const { train, test } = useMemo(() => generateEnsembleData(), []);

  // Visual 1: Interactive Diversity Matrix
  const [guesses, setGuesses] = useState<number[][]>([
    [0, 0, 1, 0, 1], // misses Case 1
    [1, 1, 1, 0, 1], // misses Case 2
    [1, 0, 1, 1, 1], // misses Case 4 -> together 5/5!
  ]);

  // Visual 2: Confidence Voting Playground
  const [probs, setProbs] = useState<[number, number, number]>([0.45, 0.45, 0.9]);
  const [weights, setWeights] = useState<[number, number, number]>([1, 1, 1]);

  // Visual 3: 2D Live Voting Boundary
  const [votingType, setVotingType] = useState<VotingType>('soft');
  const [neighborBoost, setNeighborBoost] = useState<number>(2);
  const [inspectedIdx, setInspectedIdx] = useState<number | null>(null);
  const timersRef = useRef<number[]>([]);

  const boundaryWeights: [number, number, number] = useMemo(
    () => (votingType === 'weighted' ? [1, 1, neighborBoost] : [1, 1, 1]),
    [votingType, neighborBoost]
  );

  const voting = useMemo(
    () => fitVotingEnsemble(train, votingType, boundaryWeights),
    [train, votingType, boundaryWeights]
  );

  const testScore = useMemo(() => voting.testAcc(test), [voting, test]);

  const inspectedInfo = useMemo(() => {
    if (inspectedIdx === null || !train[inspectedIdx]) return null;
    const pt = train[inspectedIdx];
    return {
      pt,
      breakdown: voting.predictBreakdown(pt.x, pt.y),
    };
  }, [inspectedIdx, train, voting]);

  // Visual 1 calculations
  const modelAccs = guesses.map(
    (row) => row.filter((v, idx) => v === TRUE_CASES[idx]).length / TRUE_CASES.length
  );
  const teamVotes = TRUE_CASES.map((truth, cIdx) => {
    const ones = guesses.filter((row) => row[cIdx] === 1).length;
    const pred = ones >= 2 ? 1 : 0;
    return { truth, pred, ones, correct: pred === truth };
  });
  const teamAcc = teamVotes.filter((t) => t.correct).length / TRUE_CASES.length;

  const setDiversePreset = () => {
    setGuesses([
      [0, 0, 1, 0, 1],
      [1, 1, 1, 0, 1],
      [1, 0, 1, 1, 1],
    ]);
  };

  const setCopycatPreset = () => {
    setGuesses([
      [0, 0, 1, 0, 1],
      [0, 0, 1, 0, 1],
      [0, 0, 1, 0, 1],
    ]);
  };

  const toggleCell = (mIdx: number, cIdx: number) => {
    setGuesses((prev) =>
      prev.map((row, r) =>
        r === mIdx ? row.map((v, c) => (c === cIdx ? (v === 1 ? 0 : 1) : v)) : row
      )
    );
  };

  // Visual 2 calculations (in clean percentages)
  const hardYesCount = probs.filter((p) => p >= 0.5).length;
  const hardWins = hardYesCount >= 2;
  const softMean = (probs[0] + probs[1] + probs[2]) / 3;
  const wSum = weights[0] + weights[1] + weights[2];
  const weightedMean =
    (probs[0] * weights[0] + probs[1] * weights[1] + probs[2] * weights[2]) /
    Math.max(1, wSum);

  useEffect(() => {
    const clearT = () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    };
    const unregister = registerProofHandler(11, () => {
      clearT();
      setCopycatPreset();
      setVotingType('hard');
      setProbs([0.45, 0.45, 0.9]);
      setWeights([1, 1, 1]);

      timersRef.current.push(
        window.setTimeout(() => {
          setDiversePreset();
          setVotingType('soft');
          setInspectedIdx(4);
        }, 1200)
      );
      timersRef.current.push(
        window.setTimeout(() => {
          setVotingType('weighted');
          setNeighborBoost(2);
          setWeights([1, 1, 2]);
        }, 2500)
      );
    });
    return () => {
      unregister();
      clearT();
    };
  }, [registerProofHandler]);

  return (
    <div className="space-y-6">
      {/* Visual 1: Diverse Mistakes vs Copycat Clones */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
              <Users className="h-4 w-4" />
              <span>Visual 1 · Why Different Models Beat Copycats</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              Click Any Guess Below — Watch Different Mistakes Cancel Out
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-2xl">
              Each teammate scores 80% alone (4 out of 5 right). Compare when they miss <strong>different cases</strong> vs. when they copy the <strong>exact same error</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={setDiversePreset}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors cursor-pointer"
            >
              Diverse Mistakes (100%!)
            </button>
            <button
              type="button"
              onClick={setCopycatPreset}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              Same Mistakes (Copycats)
            </button>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-12 items-center">
          <div className="lg:col-span-8 overflow-x-auto">
            <table className="w-full text-xs text-center border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-3 text-left font-semibold">Teammate</th>
                  {CASE_NAMES.map((name, i) => (
                    <th key={name} className="py-2 px-2 font-semibold">
                      <div>{name}</div>
                      <div className="text-[10px] font-normal text-slate-400">
                        True: {TRUE_CASES[i] === 1 ? 'Yes' : 'No'}
                      </div>
                    </th>
                  ))}
                  <th className="py-2 pl-3 font-semibold">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {['Line Helper', 'Tree Helper', 'Neighbor Helper'].map((mName, mIdx) => (
                  <tr key={mName}>
                    <td className="py-2.5 pr-3 text-left font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {mName}
                    </td>
                    {guesses[mIdx].map((val, cIdx) => {
                      const ok = val === TRUE_CASES[cIdx];
                      return (
                        <td key={cIdx} className="py-2 px-1.5">
                          <button
                            type="button"
                            onClick={() => toggleCell(mIdx, cIdx)}
                            className={`inline-flex items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 font-semibold transition-all cursor-pointer ${
                              ok
                                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                                : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                            }`}
                          >
                            {val === 1 ? 'Yes' : 'No'}
                            {ok ? (
                              <CheckCircle2 className="h-3 w-3" />
                            ) : (
                              <XCircle className="h-3 w-3" />
                            )}
                          </button>
                        </td>
                      );
                    })}
                    <td className="py-2.5 pl-3 font-bold text-slate-800 dark:text-slate-100">
                      {Math.round(modelAccs[mIdx] * 100)}%
                    </td>
                  </tr>
                ))}

                <tr className="bg-blue-50/60 dark:bg-blue-950/30 font-bold">
                  <td className="py-2.5 pr-3 text-left text-blue-800 dark:text-blue-300">
                    Team Majority Vote
                  </td>
                  {teamVotes.map((tv, i) => (
                    <td key={i} className="py-2 px-1.5">
                      <span
                        className={`inline-block rounded-lg px-2.5 py-1 text-xs ${
                          tv.correct
                            ? 'bg-blue-700 text-white'
                            : 'bg-rose-600 text-white'
                        }`}
                      >
                        {tv.pred === 1 ? 'Yes' : 'No'}
                      </span>
                    </td>
                  ))}
                  <td className="py-2.5 pl-3 text-base text-blue-700 dark:text-blue-300">
                    {Math.round(teamAcc * 100)}%
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-3">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Team Accuracy Result
            </div>
            <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">
              {Math.round(teamAcc * 100)}% Accuracy
            </div>
            <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  teamAcc > Math.max(...modelAccs) ? 'bg-emerald-600' : 'bg-amber-500'
                }`}
                style={{ width: `${Math.round(teamAcc * 100)}%` }}
              />
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {teamAcc > Math.max(...modelAccs)
                ? 'Because mistakes happened on different cases, voting raised the team above every single member!'
                : 'When models miss the same cases together, voting repeats those mistakes and adds zero boost.'}
            </p>
          </div>
        </div>
      </section>

      {/* Visual 2: Hard vs Soft vs Weighted Voting on Real Scenarios */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
              <Scale className="h-4 w-4" />
              <span>Visual 2 · Hard Voting vs. Soft Confidence Voting</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              Try Real Scenarios or Slide Confidence Scores
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setProbs(sc.probs)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-700 dark:hover:text-blue-300 transition-colors cursor-pointer"
              >
                {sc.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-12 items-start">
          {/* 3 Model Sliders + Extra Voice */}
          <div className="lg:col-span-7 space-y-3">
            {['Expert #1 (Line)', 'Expert #2 (Tree)', 'Expert #3 (Neighbor)'].map((label, i) => {
              const pct = Math.round(probs[i] * 100);
              const isYes = pct >= 50;
              return (
                <div
                  key={label}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {label}
                    </span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 font-semibold ${
                          isYes
                            ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        Hand Vote: {isYes ? 'Yes' : 'No'} ({pct}%)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setWeights((prev) =>
                            prev.map((w, idx) => (idx === i ? (w === 1 ? 2 : w === 2 ? 3 : 1) : w)) as [
                              number,
                              number,
                              number,
                            ]
                          )
                        }
                        className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        Voice: {weights[i]}×
                      </button>
                    </div>
                  </div>

                  <input
                    type="range"
                    aria-label={`${label} confidence percentage`}
                    min={5}
                    max={95}
                    step={5}
                    value={pct}
                    onChange={(e) => {
                      const val = Number(e.target.value) / 100;
                      setProbs((prev) =>
                        prev.map((p, idx) => (idx === i ? val : p)) as [number, number, number]
                      );
                    }}
                    className="ml-slider w-full"
                  />
                </div>
              );
            })}
          </div>

          {/* 3 Verdict Cards */}
          <div className="lg:col-span-5 space-y-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>1. Hard Voting (Count Hands)</span>
                <span className={hardWins ? 'text-blue-700 dark:text-blue-400' : 'text-rose-600'}>
                  {hardWins ? 'Wins: YES' : 'Wins: NO'}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {hardYesCount} Yes votes vs. {3 - hardYesCount} No votes — ignores how confident anyone was!
              </p>
            </div>

            <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/30 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-blue-800 dark:text-blue-300">
                <span>2. Soft Voting (Average %)</span>
                <span>
                  {Math.round(softMean * 100)}% → {softMean >= 0.5 ? 'YES' : 'NO'}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-white dark:bg-slate-900 overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-200"
                  style={{ width: `${Math.round(softMean * 100)}%` }}
                />
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Averages all three percentages cleanly, so strong certainty shifts borderline ties.
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-emerald-800 dark:text-emerald-300">
                <span>3. Weighted Voting ({weights.join('× · ')}×)</span>
                <span>
                  {Math.round(weightedMean * 100)}% → {weightedMean >= 0.5 ? 'YES' : 'NO'}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-white dark:bg-slate-900 overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all duration-200"
                  style={{ width: `${Math.round(weightedMean * 100)}%` }}
                />
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Click any &ldquo;Voice: 1×&rdquo; button on the left to trust one expert more than others!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Visual 3: Live 2D Playground Boundary */}
      <section className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7">
          <EnsembleCanvas
            train={train}
            test={test}
            predictProb={voting.predictProb}
            title={`2D Voting Map (${votingType.toUpperCase()} Voting)`}
            subtitle="Click any dot on the map to see how Line, Tree, and Neighbor each voted"
            inspectedIdx={inspectedIdx}
            onSelectPoint={setInspectedIdx}
          />
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
              <Sparkles className="h-4 w-4" />
              <span>Visual 3 · Compare Team Boundaries</span>
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Switch Voting Method
            </h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'hard', label: 'Hard Vote' },
                { id: 'soft', label: 'Soft Vote (Avg %)' },
                { id: 'weighted', label: 'Weighted Vote' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setVotingType(btn.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  votingType === btn.id
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {votingType === 'weighted' && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Neighbor Model Extra Voice</span>
                <span>{neighborBoost}×</span>
              </div>
              <input
                type="range"
                aria-label="Neighbor model weight multiplier"
                min={1}
                max={4}
                step={1}
                value={neighborBoost}
                onChange={(e) => setNeighborBoost(Number(e.target.value))}
                className="ml-slider w-full"
              />
            </div>
          )}

          {/* Accuracy Scorecard */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
              <div className="text-[11px] text-slate-500">Team Test Score</div>
              <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                {Math.round(testScore * 100)}%
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
              <div className="text-[11px] text-slate-500">How Often Models Disagree</div>
              <div className="text-xl font-bold text-blue-700 dark:text-blue-400">
                {Math.round(voting.disagreementRate * 100)}%
              </div>
            </div>
          </div>

          {/* Base Models vs Selected Point */}
          {inspectedInfo ? (
            <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/60 dark:bg-blue-950/30 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-blue-800 dark:text-blue-300">
                <span>Inspecting Selected Dot</span>
                <button
                  type="button"
                  onClick={() => setInspectedIdx(null)}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" /> Clear
                </button>
              </div>
              {voting.learnerNames.map((name, i) => {
                const pPct = Math.round(inspectedInfo.breakdown.probs[i] * 100);
                return (
                  <div key={name} className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {name}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {pPct}% Coral (Weight {inspectedInfo.breakdown.weights[i]}×)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white dark:bg-slate-900 overflow-hidden">
                      <div
                        className="h-full bg-rose-500 rounded-full"
                        style={{ width: `${pPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              <div className="pt-1 text-xs font-bold text-slate-900 dark:text-slate-100">
                Final Team Verdict:{' '}
                {inspectedInfo.breakdown.finalLabel === 1 ? 'Group B (Coral)' : 'Group A (Blue)'}{' '}
                ({Math.round(inspectedInfo.breakdown.finalProb * 100)}%)
              </div>
            </div>
          ) : (
            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                Individual Teammate Scores:
              </div>
              {voting.learnerNames.map((name, i) => (
                <div key={name} className="flex justify-between">
                  <span>{name}</span>
                  <span className="font-semibold">{Math.round(voting.baseAccs[i] * 100)}% train</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
