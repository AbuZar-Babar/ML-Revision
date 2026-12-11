'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Play, RotateCcw, Sparkles, TrendingUp } from 'lucide-react';
import { fitAdaBoostStumps, generateEnsembleData } from '@/lib/ml-advanced-math';
import { useApp } from '@/context/AppContext';
import EnsembleCanvas from '@/components/stages/EnsembleCanvas';

export default function Stage14AdaBoost() {
  const { registerProofHandler } = useApp();
  const { train, test } = useMemo(() => generateEnsembleData(), []);

  const [rounds, setRounds] = useState<number>(5);
  const [stepSpeed, setStepSpeed] = useState<number>(1.0);
  const [wrongLabels, setWrongLabels] = useState<boolean>(false);
  const [sampleMistakes, setSampleMistakes] = useState<number>(4); // out of 20
  const timersRef = useRef<number[]>([]);

  const ada = useMemo(
    () => fitAdaBoostStumps(train, rounds, stepSpeed, wrongLabels),
    [train, rounds, stepSpeed, wrongLabels]
  );

  const testCurve = useMemo(() => ada.stagedTestAcc(test), [ada, test]);
  const currentStump = ada.stumps[ada.stumps.length - 1];

  useEffect(() => {
    const clearT = () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    };
    const unregister = registerProofHandler(14, () => {
      clearT();
      setWrongLabels(false);
      setStepSpeed(1.0);
      setRounds(1);

      timersRef.current.push(
        window.setTimeout(() => setRounds(4), 900)
      );
      timersRef.current.push(
        window.setTimeout(() => setRounds(10), 1800)
      );
      timersRef.current.push(
        window.setTimeout(() => setWrongLabels(true), 2800)
      );
    });
    return () => {
      unregister();
      clearT();
    };
  }, [registerProofHandler]);

  // Helper voice power meter without exposing ln()
  const errFrac = sampleMistakes / 20;
  const clamped = Math.max(0.05, Math.min(0.49, errFrac));
  const rawVoice = Math.min(100, Math.round((0.5 * Math.log((1 - clamped) / clamped)) * 65));
  const boostMult = Math.min(4.0, (1 - clamped) / clamped / 1.5);
  const voiceLabel =
    sampleMistakes >= 10
      ? 'Zero Voice (Pure Coin Toss!)'
      : sampleMistakes <= 2
      ? 'Huge Expert Voice!'
      : sampleMistakes <= 5
      ? 'Strong Helper Voice'
      : 'Gentle Small Voice';

  // Learning Curve Chart SVG (rounds 1..rounds)
  const lcW = 460;
  const lcH = 155;
  const lcPad = 24;
  const maxPts = Math.max(2, ada.stagedTrainAcc.length);
  const toLx = (i: number) => lcPad + (i / (maxPts - 1)) * (lcW - lcPad * 2);
  const toLy = (acc: number) => lcH - lcPad - Math.max(0.4, Math.min(1.0, acc) - 0.4) / 0.6 * (lcH - lcPad * 2);
  const makeLine = (vals: number[]) =>
    vals.map((v, i) => `${i === 0 ? 'M' : 'L'} ${toLx(i).toFixed(1)} ${toLy(v).toFixed(1)}`).join(' ');

  const currentTrainAcc = ada.stagedTrainAcc[ada.stagedTrainAcc.length - 1] ?? ada.trainAcc;
  const currentTestAcc = testCurve[testCurve.length - 1] ?? ada.testAcc(test);

  return (
    <div className="space-y-6">
      {/* Visual 1: Interactive Spotlight 2D Stepper + Controls */}
      <section className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7">
          <EnsembleCanvas
            train={ada.effectiveTrain}
            test={test}
            predictProb={(x, y) => 1 / (1 + Math.exp(-ada.predictScore(x, y)))}
            weights={ada.sampleWeights}
            flaggedMask={ada.flippedMask}
            splitLine={
              currentStump
                ? {
                    axis: currentStump.axis,
                    threshold: currentStump.threshold,
                    label: `Helper #${rounds} Cut`,
                  }
                : null
            }
            title={`AdaBoost Relay Team · Round ${rounds} (Bigger Dots = Bigger Spotlight!)`}
            subtitle="Notice how points missed earlier grow physically bigger so the next helper focuses on them"
          />
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 dark:text-purple-400">
                <Sparkles className="h-4 w-4" />
                <span>Visual 1 · Relay Controls</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRounds(1);
                  setWrongLabels(false);
                  setStepSpeed(1.0);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>Sequential Helpers (Rounds)</span>
                <span>Round {rounds} of 15</span>
              </div>
              <input
                type="range"
                aria-label="Number of AdaBoost rounds"
                min={1}
                max={15}
                step={1}
                value={rounds}
                onChange={(e) => setRounds(Number(e.target.value))}
                className="ml-slider w-full"
              />
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setRounds((r) => Math.max(1, r - 1))}
                  className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
                >
                  Prev Round
                </button>
                <button
                  type="button"
                  onClick={() => setRounds((r) => Math.min(15, r + 1))}
                  className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-purple-700 py-1.5 text-xs font-semibold text-white hover:bg-purple-800 cursor-pointer"
                >
                  <Play className="h-3 w-3 fill-current" />
                  Next Round
                </button>
              </div>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>Team Step Caution</span>
                <span>{stepSpeed <= 0.55 ? 'Gentle (Safe 50%)' : 'Fast (Full 100%)'}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setStepSpeed(0.5)}
                  className={`rounded-lg py-1.5 text-xs font-semibold cursor-pointer ${
                    stepSpeed <= 0.55
                      ? 'bg-blue-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  Gentle (Safer)
                </button>
                <button
                  type="button"
                  onClick={() => setStepSpeed(1.0)}
                  className={`rounded-lg py-1.5 text-xs font-semibold cursor-pointer ${
                    stepSpeed > 0.55
                      ? 'bg-purple-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  Full Speed
                </button>
              </div>
            </div>

            {/* Label Noise Switch */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <button
                type="button"
                onClick={() => setWrongLabels((w) => !w)}
                className={`w-full flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                  wrongLabels
                    ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  Add 10% Wrong Labels (Typos)
                </span>
                <span>{wrongLabels ? 'ON (Ringed)' : 'OFF'}</span>
              </button>
              {wrongLabels && (
                <p className="text-[11px] leading-relaxed text-amber-800 dark:text-amber-300">
                  Amber-ringed dots have misprinted wrong answers! Watch how AdaBoost keeps making them huge in later rounds—hurting unseen test accuracy.
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
                <div className="text-[11px] text-slate-500">Training Accuracy</div>
                <div className="text-lg font-bold text-purple-700 dark:text-purple-400">
                  {Math.round(currentTrainAcc * 100)}%
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
                <div className="text-[11px] text-slate-500">Unseen Test Accuracy</div>
                <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  {Math.round(currentTestAcc * 100)}%
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visual 2: Plain-English Voice Meter + Practice vs Test Chart */}
      <section className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Visual 2 · How Loud Should Each Helper&apos;s Vote Be?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Slide how many mistakes out of 20 a helper made. Accurate helpers earn a strong voice; 50/50 coin tosses get silenced!
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
              <span>Helper Mistakes: {sampleMistakes} out of 20 ({Math.round((1 - errFrac) * 100)}% right)</span>
              <span className="text-purple-700 dark:text-purple-400">{voiceLabel}</span>
            </div>
            <input
              type="range"
              aria-label="Helper mistakes out of 20"
              min={1}
              max={10}
              step={1}
              value={sampleMistakes}
              onChange={(e) => setSampleMistakes(Number(e.target.value))}
              className="ml-slider w-full"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 space-y-2">
              <div className="text-[11px] font-semibold text-slate-500">Helper Voting Power</div>
              <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-purple-600 rounded-full transition-all duration-200"
                  style={{ width: `${sampleMistakes >= 10 ? 0 : rawVoice}%` }}
                />
              </div>
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {sampleMistakes >= 10 ? '0% (Ignored)' : `${rawVoice}% Strong Voice`}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 space-y-2">
              <div className="text-[11px] font-semibold text-slate-500">Spotlight on Missed Dots</div>
              <div className="flex items-center gap-3">
                <span
                  className="inline-block rounded-full bg-blue-600 transition-all duration-200"
                  style={{
                    width: `${Math.round(12 * (sampleMistakes >= 10 ? 1 : Math.max(1, boostMult / 1.5)))}px`,
                    height: `${Math.round(12 * (sampleMistakes >= 10 ? 1 : Math.max(1, boostMult / 1.5)))}px`,
                  }}
                />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {sampleMistakes >= 10 ? '1.0× (No Change)' : `${boostMult.toFixed(1)}× Larger Next Round`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Practice vs Unseen Test Accuracy Over Rounds */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
              <TrendingUp className="h-4 w-4" />
              <span>Visual 3 · Practice vs. Test Progress Over Rounds</span>
            </div>
          </div>

          <svg
            viewBox={`0 0 ${lcW} ${lcH}`}
            className="w-full h-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            role="img"
            aria-label="AdaBoost training and test accuracy over sequential rounds"
          >
            {ada.stagedTrainAcc.length > 1 && (
              <>
                <path
                  d={makeLine(ada.stagedTrainAcc)}
                  fill="none"
                  stroke="#7c3aed"
                  strokeWidth={2.5}
                />
                <path
                  d={makeLine(testCurve)}
                  fill="none"
                  stroke="#059669"
                  strokeWidth={2.5}
                  strokeDasharray="5 3"
                />
              </>
            )}
            {ada.stagedTrainAcc.map((acc, i) => (
              <circle key={`tr-${i}`} cx={toLx(i)} cy={toLy(acc)} r={3} fill="#7c3aed" />
            ))}
            {testCurve.map((acc, i) => (
              <circle key={`te-${i}`} cx={toLx(i)} cy={toLy(acc)} r={3} fill="#059669" />
            ))}
          </svg>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1 w-4 bg-purple-600 inline-block rounded" /> Practice Score
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-emerald-600 inline-block" /> Unseen Test Quiz Score
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
