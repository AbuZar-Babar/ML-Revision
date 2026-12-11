'use client';

import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  GraduationCap,
  SlidersHorizontal,
} from 'lucide-react';
import {
  STAGE_SECTIONS,
  StageSection,
  TOTAL_CHAPTERS,
  useApp,
} from '@/context/AppContext';
import {
  CURRICULUM_STAGES,
  getStageById,
  getUnitById,
} from '@/data/curriculum';
import StageSidebar from '@/components/common/StageSidebar';
import TabStrip from '@/components/common/TabStrip';
import TeacherDrawer from '@/components/common/TeacherDrawer';
import VisualLabExamplesBar from '@/components/common/VisualLabExamplesBar';
import ConceptFormulaSection from '@/components/sections/ConceptFormulaSection';
import PythonCodeSection from '@/components/sections/PythonCodeSection';
import QuizSection from '@/components/sections/QuizSection';
import Stage1Intro from '@/components/stages/Stage1Intro';
import Stage2ParadigmsRL from '@/components/stages/Stage2ParadigmsRL';
import Stage2TrainingLoop from '@/components/stages/Stage2TrainingLoop';
import Stage3Preprocessing from '@/components/stages/Stage3Preprocessing';
import Stage4LinearReg from '@/components/stages/Stage4LinearReg';
import Stage5BiasVariance from '@/components/stages/Stage5BiasVariance';
import Stage5LogisticReg from '@/components/stages/Stage5LogisticReg';
import Stage7SVM from '@/components/stages/Stage7SVM';
import Stage6NonLinear from '@/components/stages/Stage6NonLinear';
import Stage7NaiveBayes from '@/components/stages/Stage7NaiveBayes';
import Stage11VotingDiversity from '@/components/stages/Stage11VotingDiversity';
import Stage12BaggingOOB from '@/components/stages/Stage12BaggingOOB';
import Stage13RandomForest from '@/components/stages/Stage13RandomForest';
import Stage14AdaBoost from '@/components/stages/Stage14AdaBoost';
import Stage15GradientBoostingXGBoost from '@/components/stages/Stage15GradientBoostingXGBoost';
import Stage16StackingAndComparison from '@/components/stages/Stage16StackingAndComparison';
import Stage17KMeans from '@/components/stages/Stage17KMeans';
import Stage18Hierarchical from '@/components/stages/Stage18Hierarchical';
import Stage12PCA from '@/components/stages/Stage12PCA';
import Stage13NeuralNet from '@/components/stages/Stage13NeuralNet';
import Stage14Backprop from '@/components/stages/Stage14Backprop';
import Stage16CNN from '@/components/stages/Stage16CNN';
import Stage17Transformers from '@/components/stages/Stage17Transformers';

const SECTION_ICONS: Record<StageSection, React.ReactNode> = {
  concept: <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />,
  lab: <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />,
  code: <Code2 className="h-3.5 w-3.5" aria-hidden="true" />,
  quiz: <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />,
};

export default function SimulationWorkspace() {
  const {
    activeStageId,
    activeSection,
    setActiveSection,
    completedChapters,
    openStage,
    prevStage,
    teacherDrawerOpen,
    toggleTeacherDrawer,
  } = useApp();

  const stage = getStageById(activeStageId);
  const unit = getUnitById(stage.unitId);
  const isChapterDone = completedChapters.includes(activeStageId);
  const padNum = (n: number) => String(n).padStart(2, '0');

  const renderActiveLab = () => {
    switch (activeStageId) {
      case 1:
        return <Stage1Intro />;
      case 2:
        return <Stage2ParadigmsRL />;
      case 3:
        return <Stage2TrainingLoop />;
      case 4:
        return <Stage3Preprocessing />;
      case 5:
        return <Stage4LinearReg />;
      case 6:
        return <Stage5BiasVariance />;
      case 7:
        return <Stage5LogisticReg />;
      case 8:
        return <Stage7SVM />;
      case 9:
        return <Stage6NonLinear />;
      case 10:
        return <Stage7NaiveBayes />;
      case 11:
        return <Stage11VotingDiversity />;
      case 12:
        return <Stage12BaggingOOB />;
      case 13:
        return <Stage13RandomForest />;
      case 14:
        return <Stage14AdaBoost />;
      case 15:
        return <Stage15GradientBoostingXGBoost />;
      case 16:
        return <Stage16StackingAndComparison />;
      case 17:
        return <Stage17KMeans />;
      case 18:
        return <Stage18Hierarchical />;
      case 19:
        return <Stage12PCA />;
      case 20:
        return <Stage13NeuralNet />;
      case 21:
        return <Stage14Backprop />;
      case 22:
        return <Stage16CNN />;
      case 23:
        return <Stage17Transformers />;
      default:
        return <Stage1Intro />;
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row">
      {/* Collapsible Unit-Grouped Left Sidebar */}
      <StageSidebar />

      {/* Main Learning Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact Mobile Chapter Switcher */}
        <div className="flex lg:hidden items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5">
          <div className="flex items-center gap-1 overflow-x-auto pr-2">
            {CURRICULUM_STAGES.map((s) => {
              const isCurr = s.id === activeStageId;
              const isDone = completedChapters.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-current={isCurr ? 'page' : undefined}
                  aria-label={`${s.numberLabel}: ${s.title}`}
                  onClick={() => openStage(s.id)}
                  className={`rounded-md px-2 py-1.5 font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCurr
                      ? 'bg-blue-700 dark:bg-blue-600 text-white'
                      : isDone
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {padNum(s.id)}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            aria-pressed={teacherDrawerOpen}
            onClick={toggleTeacherDrawer}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold shrink-0 cursor-pointer ${
              teacherDrawerOpen
                ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
            aria-label="Toggle Instructor Mode"
          >
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Teach</span>
          </button>
        </div>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1240px] flex-1 px-6 sm:px-10 py-8 outline-none"
        >
          {/* Consistent Minimal Chapter Header + 4-Step Progression Rail */}
          <div className="mb-7 space-y-5 pb-5 border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                    {unit.numberLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    Ch. {padNum(stage.id)} / {TOTAL_CHAPTERS}
                  </span>
                  {isChapterDone && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Done
                      </span>
                    </>
                  )}
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
                  {stage.title}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {stage.subtitle}
                </p>
              </div>

              <button
                type="button"
                aria-pressed={teacherDrawerOpen}
                onClick={toggleTeacherDrawer}
                className={`hidden lg:inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                  teacherDrawerOpen
                    ? 'border-blue-600 dark:border-blue-400 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <GraduationCap className="h-4 w-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                {teacherDrawerOpen ? 'Instructor Mode: On' : 'Instructor Mode'}
              </button>
            </div>

            <TabStrip
              label="Chapter learning steps"
              size="md"
              activeId={activeSection}
              onChange={setActiveSection}
              tabs={STAGE_SECTIONS.map((sec) => {
                const isSimpleChapter = activeStageId >= 11 && activeStageId <= 16;
                const displayLabel =
                  sec.id === 'concept' && isSimpleChapter
                    ? 'Concept & Visuals'
                    : sec.label;
                return {
                  id: sec.id,
                  tabId: `step-tab-${sec.id}`,
                  icon: SECTION_ICONS[sec.id],
                  prefix: (
                    <span className="font-mono text-[11px] opacity-75">
                      {sec.num}.
                    </span>
                  ),
                  label: displayLabel,
                };
              })}
            />
          </div>

          {/* Optional Instructor Mode Drawer */}
          <TeacherDrawer />

          {/* Active Step Viewport */}
          <motion.section
            key={`${activeStageId}-${activeSection}`}
            role="tabpanel"
            aria-labelledby={`step-tab-${activeSection}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeSection === 'concept' && (
              <ConceptFormulaSection stageId={activeStageId} />
            )}

            {activeSection === 'lab' && (
              <div>
                <VisualLabExamplesBar
                  key={`presets-${activeStageId}`}
                  stageId={activeStageId}
                />
                {renderActiveLab()}
              </div>
            )}

            {activeSection === 'code' && (
              <PythonCodeSection stageId={activeStageId} />
            )}

            {activeSection === 'quiz' && (
              <QuizSection
                key={`quiz-${activeStageId}`}
                stageId={activeStageId}
              />
            )}
          </motion.section>

          {/* Clean Visual Lab Footer advancing to 03. Python Code */}
          {activeSection === 'lab' && (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800 pt-5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSection('concept')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  01. Concept
                </button>
                <button
                  type="button"
                  onClick={prevStage}
                  disabled={activeStageId <= 1}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  Prev Ch.
                </button>
              </div>

              <button
                type="button"
                onClick={() => setActiveSection('code')}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 dark:bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 dark:hover:bg-blue-500 transition-colors cursor-pointer"
              >
                <Code2 className="h-4 w-4" />
                Continue to 03. Python Code
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
