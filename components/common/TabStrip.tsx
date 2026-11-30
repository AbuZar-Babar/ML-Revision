'use client';

import React, { useEffect, useRef } from 'react';

export interface TabStripItem<T extends string | number> {
  id: T;
  label: React.ReactNode;
  prefix?: React.ReactNode;
  icon?: React.ReactNode;
  tabId?: string;
}

interface TabStripProps<T extends string | number> {
  label: string;
  tabs: TabStripItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  size?: 'sm' | 'md';
  className?: string;
}

export default function TabStrip<T extends string | number>({
  label,
  tabs,
  activeId,
  onChange,
  size = 'sm',
  className = '',
}: TabStripProps<T>) {
  const buttonRefs = useRef<Map<T, HTMLButtonElement>>(new Map());

  useEffect(() => {
    const activeBtn = buttonRefs.current.get(activeId);
    activeBtn?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [activeId]);

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    if (tabs.length === 0) return;

    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % tabs.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + tabs.length) % tabs.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = tabs.length - 1;
    }

    if (nextIdx === null) return;
    e.preventDefault();
    const targetTab = tabs[nextIdx];
    onChange(targetTab.id);
    buttonRefs.current.get(targetTab.id)?.focus();
  };

  const paddingClass = size === 'md' ? 'px-3.5 py-2' : 'px-3 py-1.5';

  return (
    <div
      role="tablist"
      aria-label={label}
      className={`ml-tablist inline-flex flex-nowrap items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/90 dark:bg-slate-900 p-1 overflow-x-auto max-w-full ${className}`}
    >
      {tabs.map((tab, idx) => {
        const isActive = tab.id === activeId;
        return (
          <button
            key={String(tab.id)}
            id={tab.tabId}
            ref={(el) => {
              if (el) {
                buttonRefs.current.set(tab.id, el);
              } else {
                buttonRefs.current.delete(tab.id);
              }
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`ml-tab flex-none inline-flex items-center gap-1.5 rounded-lg ${paddingClass} text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isActive
                ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {tab.icon}
            {tab.prefix}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
