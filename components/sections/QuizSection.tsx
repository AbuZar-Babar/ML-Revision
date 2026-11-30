'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  Lightbulb,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { TOTAL_CHAPTERS, useApp } from '@/context/AppContext';
import { CHAPTER_QUIZZES, QuizOptionId } from '@/data/chapterQuizzes';
import { getStageById, getUnitById } from '@/data/curriculum';

interface QuizSectionProps {
  stageId: number;
}

function renderInlineCode(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 font-mono text-[0.9em] font-semibold text-blue-800 dark:text-blue-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function QuizSection({ stageId }: QuizSectionProps) {
  const {
    completedChapters,
    markChapterCompleted,
    setActiveSection,
    nextStage,
    setView,
  } = useApp();

  const questions = useMemo(
    () => CHAPTER_QUIZZES[stageId] ?? CHAPTER_QUIZZES[1] ?? [],
    [stageId]
  );
  const currentStage = getStageById(stageId);
  const nextChapter =
    stageId < TOTAL_CHAPTERS ? getStageById(stageId + 1) : null;
  const isNextNewUnit =
    nextChapter !== null && nextChapter.unitId !== currentStage.unitId;
  const nextUnit = nextChapter ? getUnitById(nextChapter.unitId) : null;
  const isCompleted = completedChapters.includes(stageId);

  const [selected, setSelected] = useState<Record<string, QuizOptionId>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [revealedOnly, setRevealedOnly] = useState<Record<string, boolean>>({});
  const [hintsOpen, setHintsOpen] = useState<Record<string, boolean>>({});

  const stats = useMemo(() => {
    let checkedCount = 0;
    let answeredCount = 0;
    let correctCount = 0;

    for (const q of questions) {
      if (checked[q.id]) {
        checkedCount += 1;
        if (!revealedOnly[q.id]) {
          answeredCount += 1;
          if (selected[q.id] === q.correctOptionId) {
            correctCount += 1;
          }
        }
      }
    }

    return { checkedCount, answeredCount, correctCount };
  }, [questions, checked, revealedOnly, selected]);

  const handleSelectOption = (questionId: string, optionId: QuizOptionId) => {
    if (checked[questionId]) return;
    setSelected((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleCheckAnswer = (questionId: string) => {
    if (!selected[questionId]) return;
    setChecked((prev) => ({ ...prev, [questionId]: true }));
    setRevealedOnly((prev) => ({ ...prev, [questionId]: false }));
  };

  const handleRevealKey = (questionId: string) => {
    setChecked((prev) => ({ ...prev, [questionId]: true }));
    if (!selected[questionId]) {
      setRevealedOnly((prev) => ({ ...prev, [questionId]: true }));
    }
  };

  const handleResetQuestion = (questionId: string) => {
    setSelected((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
    setChecked((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
    setRevealedOnly((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
  };

  const handleRevealAll = () => {
    const nextChecked: Record<string, boolean> = {};
    const nextRevealedOnly: Record<string, boolean> = {};
    for (const q of questions) {
      nextChecked[q.id] = true;
      nextRevealedOnly[q.id] = !selected[q.id] || Boolean(revealedOnly[q.id]);
    }
    setChecked(nextChecked);
    setRevealedOnly(nextRevealedOnly);
  };

  const handleResetAll = () => {
    setSelected({});
    setChecked({});
    setRevealedOnly({});
    setHintsOpen({});
  };

  const handleToggleHint = (questionId: string) => {
    setHintsOpen((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const handleScrollToQuestion = (questionId: string) => {
    const el = document.getElementById(`quiz-${questionId}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCompleteAndContinue = () => {
    markChapterCompleted(stageId);
    if (stageId < TOTAL_CHAPTERS) {
      nextStage();
    } else {
      setView('labs');
    }
  };

  return (
    <div className="space-y-6">
      {/* Classroom Quiz Header Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-400">
              <ClipboardCheck className="h-4 w-4" />
              <span>
                Class Discussion Quiz · {currentStage.numberLabel}
              </span>
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              Tricky Technical Checkpoints to Solve Together
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Debate each edge case, math trap, or bug with the class before checking. Pick the class consensus vote (or reveal a hint first) and inspect why every distractor fails.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 font-mono text-xs tabular-nums font-semibold text-slate-700 dark:text-slate-200">
              Score: {stats.correctCount} / {questions.length}
              <span className="text-slate-400 font-normal ml-1.5">
                ({stats.checkedCount}/{questions.length} checked)
              </span>
            </div>

            {stats.checkedCount < questions.length && (
              <button
                type="button"
                onClick={handleRevealAll}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
                Reveal All
              </button>
            )}

            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Quiz
            </button>
          </div>
        </div>

        {/* Question Jump Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
            Jump to:
          </span>
          {questions.map((q, idx) => {
            const isQChecked = Boolean(checked[q.id]);
            const isQRevealedOnly = Boolean(revealedOnly[q.id]);
            const picked = selected[q.id];
            const isCorrect = isQChecked && !isQRevealedOnly && picked === q.correctOptionId;
            const isWrong = isQChecked && !isQRevealedOnly && picked !== q.correctOptionId;

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => handleScrollToQuestion(q.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                  isCorrect
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                    : isWrong
                    ? 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                    : isQChecked
                    ? 'border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                    : picked
                    ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <span>Q{idx + 1}</span>
                <span className="font-sans font-medium text-[11px] opacity-80">
                  · {q.tag}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stacked Question Cards */}
      <div className="space-y-6">
        {questions.map((q, qIdx) => {
          const picked = selected[q.id];
          const isChecked = Boolean(checked[q.id]);
          const isRevealedOnly = Boolean(revealedOnly[q.id]);
          const isCorrect = isChecked && !isRevealedOnly && picked === q.correctOptionId;
          const isWrong = isChecked && !isRevealedOnly && picked !== q.correctOptionId;
          const hintVisible = Boolean(hintsOpen[q.id]);

          return (
            <article
              key={q.id}
              id={`quiz-${q.id}`}
              className="scroll-mt-24 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4"
            >
              {/* Question Metadata Row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-400">
                    Question 0{qIdx + 1} / 0{questions.length}
                  </span>
                  <span className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    {q.tag}
                  </span>
                </div>

                {isCorrect && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Correct
                  </span>
                )}
                {isWrong && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
                    <XCircle className="h-3.5 w-3.5" />
                    Trap Triggered
                  </span>
                )}
                {isChecked && isRevealedOnly && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:text-blue-300">
                    <Eye className="h-3.5 w-3.5" />
                    Key Revealed
                  </span>
                )}
              </div>

              {/* Prompt */}
              <h3 className="text-sm sm:text-base font-semibold leading-relaxed text-slate-900 dark:text-slate-100">
                {renderInlineCode(q.question)}
              </h3>

              {/* Optional Code / Equation Snippet */}
              {q.snippet && (
                <pre className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 font-mono text-xs leading-relaxed text-slate-100 overflow-x-auto">
                  {q.snippet}
                </pre>
              )}

              {/* Option Cards A-D */}
              <div className="grid gap-2.5">
                {q.options.map((opt) => {
                  const isPicked = picked === opt.id;
                  const isRightOption = opt.id === q.correctOptionId;

                  let cardStyle =
                    'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 hover:border-blue-400 dark:hover:border-blue-500';
                  let badgeStyle =
                    'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300';

                  if (!isChecked && isPicked) {
                    cardStyle =
                      'border-blue-600 dark:border-blue-400 bg-blue-50/70 dark:bg-blue-950/40';
                    badgeStyle =
                      'border-blue-600 dark:border-blue-400 bg-blue-700 dark:bg-blue-500 text-white dark:text-slate-950';
                  } else if (isChecked && isRightOption) {
                    cardStyle =
                      'border-emerald-500 dark:border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/35';
                    badgeStyle =
                      'border-emerald-600 bg-emerald-600 text-white';
                  } else if (isChecked && isPicked && !isRightOption) {
                    cardStyle =
                      'border-rose-400 dark:border-rose-500 bg-rose-50/70 dark:bg-rose-950/35';
                    badgeStyle = 'border-rose-600 bg-rose-600 text-white';
                  } else if (isChecked) {
                    cardStyle =
                      'border-slate-200/80 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-950/30 opacity-90';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isChecked}
                      onClick={() => handleSelectOption(q.id, opt.id)}
                      className={`w-full text-left rounded-xl border p-3.5 transition-colors flex items-start gap-3 ${
                        isChecked ? 'cursor-default' : 'cursor-pointer'
                      } ${cardStyle}`}
                    >
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold ${badgeStyle}`}
                      >
                        {opt.id}
                      </span>
                      <div className="flex-1 space-y-1.5">
                        <div className="text-xs sm:text-sm font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                          {renderInlineCode(opt.text)}
                        </div>
                        {isChecked && (
                          <div
                            className={`text-xs leading-relaxed ${
                              isRightOption
                                ? 'text-emerald-800 dark:text-emerald-300 font-medium'
                                : isPicked
                                ? 'text-rose-800 dark:text-rose-300'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {renderInlineCode(opt.feedback)}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  {!isChecked ? (
                    <>
                      <button
                        type="button"
                        disabled={!picked}
                        onClick={() => handleCheckAnswer(q.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 dark:bg-blue-500 px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 hover:bg-blue-800 dark:hover:bg-blue-400 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Check Class Pick
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleHint(q.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer"
                      >
                        <Lightbulb className="h-3.5 w-3.5" />
                        {hintVisible ? 'Hide Hint' : 'Show Hint'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRevealKey(q.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Reveal Key
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleResetQuestion(q.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Retry Question
                    </button>
                  )}
                </div>
              </div>

              {/* Optional Socratic Hint Callout */}
              {hintVisible && !isChecked && (
                <div className="rounded-xl border border-amber-200 dark:border-amber-900/70 bg-amber-50/70 dark:bg-amber-950/30 px-4 py-3 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                  <span className="font-semibold">Class Hint:</span>{' '}
                  {renderInlineCode(q.hint)}
                </div>
              )}

              {/* Technical Explanation Card (After Checking / Revealing) */}
              {isChecked && (
                <div className="rounded-xl border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/25 px-4 py-3.5 space-y-1">
                  <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                    Technical Takeaway · Answer: {q.correctOptionId}
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                    {renderInlineCode(q.explanation)}
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Progression Footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setActiveSection('code')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to 03. Python Code
        </button>

        <div className="flex flex-wrap items-center gap-3">
          {!isCompleted && (
            <button
              type="button"
              onClick={() => markChapterCompleted(stageId)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              Mark Complete
            </button>
          )}

          <button
            type="button"
            onClick={handleCompleteAndContinue}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 dark:bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-950 hover:bg-blue-800 dark:hover:bg-blue-400 transition-colors cursor-pointer"
          >
            {nextChapter ? (
              isNextNewUnit && nextUnit ? (
                <>
                  Start {nextUnit.numberLabel}: {nextUnit.shortTitle}
                  <ArrowRight className="h-4 w-4" />
                </>
              ) : (
                <>
                  Continue to Ch. {String(nextChapter.id).padStart(2, '0')}:{' '}
                  {nextChapter.shortTitle}
                  <ArrowRight className="h-4 w-4" />
                </>
              )
            ) : (
              <>
                Open Full Python Datasets
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
