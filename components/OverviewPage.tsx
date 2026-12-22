'use client';

import Link from 'next/link';
import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Compass } from 'lucide-react';
import { TOTAL_CHAPTERS, useApp } from '@/context/AppContext';
import { COURSE_UNITS, CURRICULUM_STAGES } from '@/data/curriculum';
import TabStrip from '@/components/common/TabStrip';

export default function OverviewPage() {
  const { activeStageId, completedChapters, openStage, setView } = useApp();

  const [selectedUnitId, setSelectedUnitId] = useState<number | 'all'>('all');

  const padNum = (n: number) => String(n).padStart(2, '0');
  const hasStarted = activeStageId > 1 || completedChapters.length > 0;
  const visibleUnits =
    selectedUnitId === 'all'
      ? COURSE_UNITS
      : COURSE_UNITS.filter((u) => u.id === selectedUnitId);

  const unitTabs = [
    { id: 'all' as const, label: 'All 6 Units' },
    ...COURSE_UNITS.map((u) => ({
      id: u.id as number | 'all',
      label: u.numberLabel,
    })),
  ];

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-[1320px] px-6 sm:px-8 py-8 sm:py-10 space-y-7 outline-none"
    >
      {/* Clean Academic Hero */}
      <section className="flex flex-wrap items-end justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-3 max-w-2xl">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {COURSE_UNITS.length} Units <span aria-hidden="true">·</span> {TOTAL_CHAPTERS}{' '}
            Interactive Chapters <span aria-hidden="true">·</span> Concept, Lab,
            Python &amp; Quiz
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-[1.12] [text-wrap:balance]">
            Learn Machine Learning Visually, Then Code It
          </h1>
          <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
            From Supervised, Unsupervised, and Reinforcement Learning basics all
            the way through SVM, CNNs, and Transformers—each chapter follows one
            clean flow: Concept &amp; Formula, Visual Lab, Python Code, and Class
            Quiz.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => openStage(hasStarted ? activeStageId : 1, 'concept')}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 dark:bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 dark:hover:bg-blue-500 transition-colors cursor-pointer"
          >
            {hasStarted
              ? `Resume Chapter ${padNum(activeStageId)}`
              : 'Start Chapter 01'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setView('compare')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Compass
              className="h-4 w-4 text-blue-700 dark:text-blue-400"
              aria-hidden="true"
            />
            Compare Models
          </button>
        </div>
      </section>

      <Link
        href="/worksheets/ensemble-learning"
        className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 font-semibold text-blue-700 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-900 dark:text-blue-400"
      >
        Ensemble Learning Worksheet
        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </Link>

      {/* Unit Filter Strip + Progress */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <TabStrip
          label="Filter roadmap by unit"
          tabs={unitTabs}
          activeId={selectedUnitId}
          onChange={setSelectedUnitId}
        />

        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-300">
            {completedChapters.length} / {TOTAL_CHAPTERS} completed
          </span>
          <div
            role="progressbar"
            aria-label="Course completion progress"
            aria-valuemin={0}
            aria-valuemax={TOTAL_CHAPTERS}
            aria-valuenow={completedChapters.length}
            className="h-2 w-28 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-blue-700 dark:bg-blue-500 transition-[width] duration-300"
              style={{
                width: `${(completedChapters.length / TOTAL_CHAPTERS) * 100}%`,
              }}
            />
          </div>
        </div>
      </section>

      {/* Sequential 6-Unit, 22-Chapter Grid */}
      <div
        role="tabpanel"
        aria-label="Filtered course units"
        className="space-y-9"
      >
        {visibleUnits.map((unit, uIdx) => {
          const unitStages = unit.chapterIds
            .map((id) => CURRICULUM_STAGES.find((s) => s.id === id))
            .filter((s): s is NonNullable<typeof s> => Boolean(s));

          return (
            <motion.section
              key={unit.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: uIdx * 0.04 }}
              className="space-y-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                    {unit.numberLabel}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-slate-300 dark:text-slate-700"
                  >
                    ·
                  </span>
                  <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                    {unit.title}
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400 max-w-3xl">
                  {unit.description}
                </p>
              </div>

              <div
                className={`grid gap-4 ${
                  unitStages.length === 2
                    ? 'md:grid-cols-2'
                    : unitStages.length === 4
                    ? 'md:grid-cols-2'
                    : 'md:grid-cols-3'
                }`}
              >
                {unitStages.map((stage) => {
                  const isDone = completedChapters.includes(stage.id);
                  const isCurrent = stage.id === activeStageId;

                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => openStage(stage.id, 'concept')}
                      className={`group text-left flex flex-col justify-between rounded-2xl border bg-white dark:bg-slate-900 p-5 transition-colors cursor-pointer ${
                        isCurrent
                          ? 'border-blue-600/80 dark:border-blue-400/80 ring-1 ring-blue-600/20'
                          : 'border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                            Ch. {padNum(stage.id)}
                          </span>
                          {isDone ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 shrink-0">
                              <CheckCircle2
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                              Done
                            </span>
                          ) : (
                            <ArrowRight
                              className="h-3.5 w-3.5 text-slate-400 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors"
                              aria-hidden="true"
                            />
                          )}
                        </div>

                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors leading-snug">
                          {stage.title}
                        </h3>

                        <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-2">
                          {stage.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.section>
          );
        })}
      </div>
    </main>
  );
}
