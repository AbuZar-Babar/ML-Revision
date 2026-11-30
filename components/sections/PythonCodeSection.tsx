'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ClipboardCheck,
  Code2,
  Copy,
  Download,
  FolderOpen,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { CHAPTER_CODE } from '@/data/chapterCode';

interface PythonCodeSectionProps {
  stageId: number;
}

function downloadPy(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/x-python;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function renderPythonLines(code: string) {
  return code.split('\n').map((line, i) => {
    const trimmed = line.trim();
    let cls = 'text-slate-200';
    if (trimmed.startsWith('#')) {
      cls = 'text-slate-400';
    } else if (
      trimmed.startsWith('import ') ||
      trimmed.startsWith('from ') ||
      trimmed.startsWith('def ') ||
      trimmed.startsWith('for ') ||
      trimmed.startsWith('while ') ||
      trimmed.startsWith('if ') ||
      trimmed.startsWith('return ')
    ) {
      cls = 'text-blue-300';
    }
    return (
      <div key={i} className="table-row">
        <span className="table-cell select-none pr-4 text-right text-slate-600 font-mono text-[11px] tabular-nums">
          {i + 1}
        </span>
        <span className={`table-cell whitespace-pre ${cls}`}>{line}</span>
      </div>
    );
  });
}

export default function PythonCodeSection({ stageId }: PythonCodeSectionProps) {
  const { setActiveSection, setView } = useApp();

  const [copied, setCopied] = useState(false);

  const spec = CHAPTER_CODE[stageId] ?? CHAPTER_CODE[1];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(spec.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = spec.code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      {/* Compact 1-Line Summary + Action Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-4">
        <div className="space-y-0.5 max-w-2xl">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Code2 className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
              {spec.filename}
            </span>
            <span aria-hidden="true">·</span>
            <span>{spec.framework}</span>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {spec.summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Code
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => downloadPy(spec.filename, spec.code)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
            Download .py
          </button>

          {spec.labDatasetId && (
            <button
              type="button"
              onClick={() => setView('labs')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-medium text-blue-700 dark:text-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
            >
              <FolderOpen className="h-3.5 w-3.5" />
              Dataset CSV
            </button>
          )}
        </div>
      </div>

      {/* Code Viewport + Code Breakdown Cards */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5 overflow-x-auto font-mono text-xs sm:text-[13px] leading-6">
        <div className="table w-full">{renderPythonLines(spec.code)}</div>
      </div>

      {spec.annotations.length > 0 && (
        <section className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Code Breakdown
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {spec.annotations.map((ann) => (
              <div
                key={ann.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1.5"
              >
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                    {ann.lineHint}
                  </span>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {ann.label}
                  </h3>
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {ann.explanation}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Clean Progression Footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setActiveSection('lab')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to 02. Visual Lab
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('quiz')}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 dark:bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 dark:hover:bg-blue-500 transition-colors cursor-pointer"
        >
          <ClipboardCheck className="h-4 w-4" />
          Continue to 04. Class Quiz
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
