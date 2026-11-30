'use client';

import React from 'react';
import { Moon, Sigma, Sun } from 'lucide-react';
import { AppView, useApp } from '@/context/AppContext';

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'overview', label: 'Roadmap' },
  { id: 'stage', label: 'Chapters' },
  { id: 'compare', label: 'Compare' },
  { id: 'glossary', label: 'Glossary' },
  { id: 'labs', label: 'Labs' },
];

export default function Navbar() {
  const {
    view,
    setView,
    activeStageId,
    completedChapters,
    openStage,
    theme,
    toggleTheme,
    toggleCheatSheet,
  } = useApp();

  const handleNavClick = (id: AppView) => {
    if (id === 'stage') {
      openStage(activeStageId);
    } else {
      setView(id);
    }
  };

  const hasStarted = activeStageId > 1 || completedChapters.length > 0;
  const ctaChapterNum = String(activeStageId).padStart(2, '0');

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 px-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => setView('overview')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer rounded"
        >
          ML Studio Lab
        </button>

        {/* Zone 2: 5 single-word primary navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer rounded ${
                  isActive
                    ? 'text-blue-700 dark:text-blue-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[19px] h-0.5 bg-blue-700 dark:bg-blue-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Persistent Global Tools + Primary Resume/Start CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleCheatSheet}
            aria-label="Open Formula Cheat Sheet"
            title="Formula Cheat Sheet"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Sigma className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
            <span className="hidden sm:inline">Formulas</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'
            }
            aria-pressed={theme === 'dark'}
            title={
              theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'
            }
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => openStage(hasStarted ? activeStageId : 1)}
            className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-blue-700 dark:bg-blue-600 text-white hover:bg-blue-800 dark:hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {hasStarted ? `Resume Ch. ${ctaChapterNum}` : 'Start Ch. 01'}
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Mobile"
        className="flex md:hidden items-center justify-around border-t border-slate-200 dark:border-slate-800 px-3 py-2 text-xs font-medium overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => handleNavClick(item.id)}
              className={`relative px-2.5 py-1 whitespace-nowrap shrink-0 rounded cursor-pointer ${
                isActive
                  ? 'text-blue-700 dark:text-blue-400 font-semibold border-b-2 border-blue-700 dark:border-blue-400 rounded-b-none'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
