'use client';

import React from 'react';
import { motion } from 'motion/react';

/* Chapter 03: Unscaled elongated canyon vs Z-Score circular bowl */
export function Stage3PrepIdeaSvg() {
  return (
    <svg
      viewBox="0 0 420 190"
      className="w-full h-auto"
      role="img"
      aria-label="Unscaled narrow canyon causing zig-zag gradient steps versus circular standardized contours"
    >
      <rect x={12} y={16} width={184} height={158} rx={10} className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800" />
      <text x={104} y={35} textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[10px] font-mono font-semibold">
        Unscaled (Canyon Zig-Zag)
      </text>
      <ellipse cx={104} cy={104} rx={72} ry={16} fill="none" stroke="#dc2626" strokeOpacity={0.35} strokeWidth={1.5} />
      <ellipse cx={104} cy={104} rx={44} ry={9} fill="none" stroke="#dc2626" strokeOpacity={0.5} strokeWidth={1.5} />
      <motion.polyline
        points="40,94 62,120 74,89 88,116 96,95 104,104"
        fill="none"
        stroke="#dc2626"
        strokeWidth={2.2}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, ease: 'easeInOut' }}
      />
      <circle cx={104} cy={104} r={4} fill="#059669" />

      <rect x={224} y={16} width={184} height={158} rx={10} className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800" />
      <text x={316} y={35} textAnchor="middle" className="fill-blue-700 dark:fill-blue-400 text-[10px] font-mono font-semibold">
        Standardized (Direct Path)
      </text>
      <circle cx={316} cy={104} r={54} fill="none" stroke="#1d4ed8" strokeOpacity={0.25} strokeWidth={1.5} />
      <circle cx={316} cy={104} r={32} fill="none" stroke="#1d4ed8" strokeOpacity={0.45} strokeWidth={1.5} />
      <motion.line
        x1={268}
        y1={76}
        x2={316}
        y2={104}
        stroke="#1d4ed8"
        strokeWidth={2.6}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
      />
      <circle cx={316} cy={104} r={4.5} fill="#059669" />
    </svg>
  );
}

/* Chapter 05: Overfit wiggle tamed by Regularization λ */
export function Stage5BiasVarIdeaSvg() {
  return (
    <svg
      viewBox="0 0 420 190"
      className="w-full h-auto"
      role="img"
      aria-label="Wildly oscillating unregularized overfit curve compared with smooth regularized curve"
    >
      <rect x={14} y={14} width={392} height={162} rx={10} className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800" />
      <text x={210} y={34} textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-mono font-semibold">
        λ = 0 Overfit Wiggles (Red) vs. Regularized Smooth Fit (Blue)
      </text>
      {/* Wild overfit path */}
      <motion.path
        d="M 42 132 C 65 55, 86 155, 114 78 C 142 30, 175 148, 210 92 C 245 40, 278 158, 308 82 C 334 36, 360 144, 378 72"
        fill="none"
        stroke="#dc2626"
        strokeWidth={2}
        strokeDasharray="4 4"
        initial={{ pathLength: 0, opacity: 0.3 }}
        animate={{ pathLength: 1, opacity: 0.75 }}
        transition={{ duration: 1.1 }}
      />
      {/* Smooth regularized curve */}
      <motion.path
        d="M 42 130 Q 130 62, 210 96 T 378 74"
        fill="none"
        stroke="#1d4ed8"
        strokeWidth={3}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.0, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
      />
      {[
        [48, 128], [108, 82], [164, 90], [214, 98], [272, 108], [326, 94], [374, 74],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={4.5} fill="#1d4ed8" />
      ))}
    </svg>
  );
}

/* Chapter 07: Support Vector Machine Maximum-Margin Street & Support Vectors */
export function Stage7SVMIdeaSvg() {
  return (
    <svg
      viewBox="0 0 420 190"
      className="w-full h-auto"
      role="img"
      aria-label="Support vector machine widest separating street anchored by support vector points"
    >
      <rect x={14} y={14} width={392} height={162} rx={10} className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800" />
      <text x={210} y={34} textAnchor="middle" className="fill-blue-700 dark:fill-blue-400 text-[10px] font-mono font-semibold">
        Widest Margin Street (2 / ‖w‖) Anchored by Support Vectors
      </text>

      {/* Margin band expanding */}
      <motion.polygon
        points="160,168 250,40 302,40 212,168"
        fill="#2563eb"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.12 }}
        transition={{ duration: 0.7, delay: 0.3 }}
      />
      {/* Gutters */}
      <motion.line x1={160} y1={168} x2={250} y2={40} stroke="#1d4ed8" strokeWidth={1.6} strokeDasharray="5 4" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.2 }} />
      <motion.line x1={212} y1={168} x2={302} y2={40} stroke="#dc2626" strokeWidth={1.6} strokeDasharray="5 4" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.2 }} />
      {/* Center Hyperplane */}
      <motion.line x1={186} y1={168} x2={276} y2={40} className="stroke-slate-900 dark:stroke-slate-100" strokeWidth={2.8} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />

      {/* Class -1 Blue points */}
      {[[74, 80], [108, 128], [134, 66], [190, 124], [220, 82]].map(([cx, cy], idx) => (
        <g key={`b-${idx}`}>
          {idx >= 3 && (
            <motion.circle
              cx={cx}
              cy={cy}
              r={10.5}
              fill="none"
              stroke="#0f172a"
              className="stroke-slate-900 dark:stroke-amber-300"
              strokeWidth={2}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.7 }}
              style={{ transformOrigin: `${cx}px ${cy}px` }}
            />
          )}
          <circle cx={cx} cy={cy} r={5.5} fill="#1d4ed8" />
        </g>
      ))}

      {/* Class +1 Red points */}
      {[[268, 88], [244, 124], [322, 108], [352, 74], [336, 146]].map(([cx, cy], idx) => (
        <g key={`r-${idx}`}>
          {idx <= 1 && (
            <motion.circle
              cx={cx}
              cy={cy}
              r={10.5}
              fill="none"
              className="stroke-slate-900 dark:stroke-amber-300"
              strokeWidth={2}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.7 }}
              style={{ transformOrigin: `${cx}px ${cy}px` }}
            />
          )}
          <circle cx={cx} cy={cy} r={5.5} fill="#dc2626" />
        </g>
      ))}
    </svg>
  );
}

/* Chapter 11: Diversity & Voting (Different mistakes cancel; Soft Voting keeps confidence) */
export function Stage11VotingIdeaSvg() {
  return (
    <svg
      viewBox="0 0 420 190"
      className="w-full h-auto"
      role="img"
      aria-label="Three different models voting together with confidence scores to fix individual mistakes"
    >
      <rect x={14} y={14} width={392} height={162} rx={10} className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800" />
      <text x={210} y={32} textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-sans font-bold">
        Ask Three Different Models, Then Combine Votes
      </text>

      {[
        { cx: 78, name: 'Line Model', score: '45% Yes', sub: '(Hesitant No)' },
        { cx: 210, name: 'Tree Rules', score: '45% Yes', sub: '(Hesitant No)' },
        { cx: 342, name: 'Neighbor Check', score: '90% Yes!', sub: '(Very Sure!)' },
      ].map((m, i) => (
        <motion.g
          key={m.name}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: i * 0.1 }}
        >
          <rect
            x={m.cx - 56}
            y={46}
            width={112}
            height={44}
            rx={8}
            className="fill-blue-50/80 dark:fill-blue-950/40 stroke-blue-300 dark:stroke-blue-700"
          />
          <text x={m.cx} y={62} textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[9.5px] font-sans font-bold">
            {m.name}
          </text>
          <text x={m.cx} y={76} textAnchor="middle" className="fill-blue-700 dark:fill-blue-300 text-[9px] font-mono font-semibold">
            {m.score}
          </text>
          <text x={m.cx} y={86} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[7.5px] font-sans">
            {m.sub}
          </text>
          <line x1={m.cx} y1={90} x2={m.cx === 78 ? 130 : m.cx === 342 ? 290 : 210} y2={114} stroke="#1d4ed8" strokeWidth={1.6} strokeOpacity={0.65} />
        </motion.g>
      ))}

      <rect x={28} y={114} width={174} height={42} rx={8} className="fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-700" />
      <text x={115} y={132} textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[9px] font-sans font-bold">
        Hard Vote (Count Hands)
      </text>
      <text x={115} y={147} textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[8.5px] font-sans font-semibold">
        2 No vs 1 Yes → Misses strong 90%!
      </text>

      <rect x={218} y={114} width={174} height={42} rx={8} fill="#1d4ed8" />
      <text x={305} y={132} textAnchor="middle" className="fill-white text-[9px] font-sans font-bold">
        Soft Vote (Average %)
      </text>
      <text x={305} y={147} textAnchor="middle" className="fill-blue-100 text-[8.5px] font-sans font-semibold">
        (45+45+90) ÷ 3 = 60% → Wins Yes!
      </text>
    </svg>
  );
}

/* Chapter 12: Bootstrap Sampling & Bagging */
export function Stage12BaggingIdeaSvg() {
  return (
    <svg
      viewBox="0 0 420 190"
      className="w-full h-auto"
      role="img"
      aria-label="Bootstrap card hat draw picking random bags with repeats and leaving ~37 percent out as a free test"
    >
      <rect x={14} y={14} width={392} height={162} rx={10} className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800" />
      <text x={210} y={32} textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-sans font-bold">
        Bootstrap Bagging: Pick With Put-Back &amp; Smooth Wild Trees
      </text>

      <motion.g initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
        <rect x={26} y={44} width={128} height={118} rx={8} className="fill-amber-50/70 dark:fill-amber-950/30 stroke-amber-200 dark:stroke-amber-800" />
        <text x={90} y={60} textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 text-[9px] font-sans font-bold">
          1. Original Hat
        </text>
        {['A', 'B', 'C', 'D', 'E'].map((ch, idx) => (
          <g key={ch}>
            <rect x={36 + idx * 22} y={70} width={18} height={22} rx={4} className="fill-white dark:fill-slate-900 stroke-amber-400" />
            <text x={45 + idx * 22} y={85} textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[9px] font-mono font-bold">
              {ch}
            </text>
          </g>
        ))}
        <text x={90} y={114} textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[8px] font-sans font-semibold">
          Draw 5 with put-back:
        </text>
        <text x={90} y={130} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[8.5px] font-mono font-bold">
          In Bag (~63%): A, D, A, B, E
        </text>
        <text x={90} y={146} textAnchor="middle" className="fill-blue-700 dark:fill-blue-400 text-[8.5px] font-sans font-bold">
          Left Out (~37%): Free Test on C!
        </text>
      </motion.g>

      <line x1={154} y1={103} x2={176} y2={103} stroke="#059669" strokeWidth={2} />

      <motion.g initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, delay: 0.15 }}>
        <rect x={176} y={44} width={218} height={118} rx={8} className="fill-emerald-50/70 dark:fill-emerald-950/30 stroke-emerald-200 dark:stroke-emerald-800" />
        <text x={285} y={60} textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-300 text-[9px] font-sans font-bold">
          2. Average Tall Trees to Stop Wild Jumps
        </text>
        <polyline points="190,126 218,84 246,136 278,80 310,128 345,78 378,108" fill="none" stroke="#94a3b8" strokeWidth={1.3} strokeDasharray="3 3" />
        <polyline points="190,110 218,128 246,84 278,122 310,76 345,118 378,86" fill="none" stroke="#94a3b8" strokeWidth={1.3} strokeDasharray="3 3" />
        <motion.path
          d="M 190 118 Q 245 104 295 100 T 378 96"
          fill="none"
          stroke="#059669"
          strokeWidth={3}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8 }}
        />
        <text x={285} y={150} textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-300 text-[8.5px] font-sans font-semibold">
          Wild dashed tree jumps cancel → Smooth green average!
        </text>
      </motion.g>
    </svg>
  );
}

/* Chapter 13: Random Forest & Feature Importance */
export function Stage13RandomForestIdeaSvg() {
  return (
    <svg
      viewBox="0 0 420 190"
      className="w-full h-auto"
      role="img"
      aria-label="Random Forest hides random clues at each tree split so trees avoid copying the same top feature"
    >
      <rect x={14} y={14} width={392} height={162} rx={10} className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800" />
      <text x={210} y={32} textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-sans font-bold">
        Random Forest: Hide Clues So Trees Stay Independent
      </text>

      <rect x={24} y={44} width={178} height={120} rx={8} className="fill-rose-50/70 dark:fill-rose-950/30 stroke-rose-200 dark:stroke-rose-900" />
      <text x={113} y={60} textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-sans font-bold">
        Plain Bagging (All Clues Visible)
      </text>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={36 + i * 54} y={72} width={48} height={54} rx={6} className="fill-white dark:fill-slate-900 stroke-rose-300 dark:stroke-rose-700" />
          <text x={60 + i * 54} y={88} textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[8px] font-sans font-bold">
            Tree {i + 1}
          </text>
          <rect x={41 + i * 54} y={96} width={38} height={18} rx={4} fill="#dc2626" />
          <text x={60 + i * 54} y={108} textAnchor="middle" className="fill-white text-[7.5px] font-sans font-bold">
            Size!
          </text>
        </g>
      ))}
      <text x={113} y={148} textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[8px] font-sans font-semibold">
        Every tree copies the same #1 clue!
      </text>

      <rect x={218} y={44} width={178} height={120} rx={8} className="fill-emerald-50/70 dark:fill-emerald-950/30 stroke-emerald-200 dark:stroke-emerald-900" />
      <text x={307} y={60} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[9px] font-sans font-bold">
        Random Forest (Random Clues)
      </text>
      {[
        { clue: 'Size', color: '#059669' },
        { clue: 'Age', color: '#1d4ed8' },
        { clue: 'Score', color: '#7c3aed' },
      ].map((t, i) => (
        <g key={t.clue}>
          <rect x={230 + i * 54} y={72} width={48} height={54} rx={6} className="fill-white dark:fill-slate-900 stroke-emerald-300 dark:stroke-emerald-700" />
          <text x={254 + i * 54} y={88} textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[8px] font-sans font-bold">
            Tree {i + 1}
          </text>
          <rect x={235 + i * 54} y={96} width={38} height={18} rx={4} fill={t.color} />
          <text x={254 + i * 54} y={108} textAnchor="middle" className="fill-white text-[7.5px] font-sans font-bold">
            {t.clue}
          </text>
        </g>
      ))}
      <text x={307} y={148} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[8px] font-sans font-semibold">
        Different trees + Shuffle Test finds real clues!
      </text>
    </svg>
  );
}

/* Chapter 14: AdaBoost — Spotlight on Mistakes */
export function Stage14AdaBoostIdeaSvg() {
  return (
    <svg
      viewBox="0 0 420 190"
      className="w-full h-auto"
      role="img"
      aria-label="AdaBoost sequential rounds putting larger spotlight size on misclassified points"
    >
      <rect x={14} y={14} width={392} height={162} rx={10} className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800" />
      <text x={210} y={32} textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-sans font-bold">
        AdaBoost Relay: Put a Bigger Spotlight on Mistakes
      </text>

      {[
        { x: 24, title: 'Round 1: Equal Size', note: 'Misses 2 blue dots →', splitX: 74, bigMiss: false },
        { x: 156, title: 'Round 2: Spotlight!', note: 'Missed dots grow 2×!', splitX: 222, bigMiss: true },
        { x: 288, title: 'Team Vote Combined', note: 'Simple cuts team up!', splitX: 0, bigMiss: false },
      ].map((panel, idx) => (
        <g key={panel.title}>
          <rect x={panel.x} y={44} width={108} height={116} rx={8} className="fill-slate-50 dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" />
          <text x={panel.x + 54} y={59} textAnchor="middle" className="fill-purple-700 dark:fill-purple-400 text-[8.5px] font-sans font-bold">
            {panel.title}
          </text>
          {panel.splitX > 0 && (
            <line x1={panel.splitX} y1={68} x2={panel.splitX} y2={132} stroke="#9333ea" strokeWidth={2} strokeDasharray="4 3" />
          )}
          {idx === 2 && (
            <path d={`M ${panel.x + 14} 102 L ${panel.x + 56} 102 L ${panel.x + 56} 76 L ${panel.x + 94} 76`} fill="none" stroke="#059669" strokeWidth={2.5} />
          )}
          <circle cx={panel.x + 26} cy={84} r={5} fill="#dc2626" />
          <circle cx={panel.x + 34} cy={112} r={5} fill="#dc2626" />
          <circle cx={panel.x + 68} cy={86} r={panel.bigMiss ? 10 : 5} fill="#1d4ed8" stroke={panel.bigMiss ? '#f59e0b' : 'none'} strokeWidth={2} />
          <circle cx={panel.x + 76} cy={114} r={panel.bigMiss ? 10 : 5} fill="#1d4ed8" stroke={panel.bigMiss ? '#f59e0b' : 'none'} strokeWidth={2} />
          <text x={panel.x + 54} y={148} textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[7.8px] font-sans font-semibold">
            {panel.note}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* Chapter 15: Gradient Boosting & XGBoost — Fix Leftover Error Gap */
export function Stage15GBDTIdeaSvg() {
  return (
    <svg
      viewBox="0 0 420 190"
      className="w-full h-auto"
      role="img"
      aria-label="Gradient Boosting house price ladder closing the leftover error gap step by step"
    >
      <rect x={14} y={14} width={392} height={162} rx={10} className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800" />
      <text x={210} y={32} textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-sans font-bold">
        Gradient Boosting: Fix Leftover Error Step by Step (Target: $300k House)
      </text>

      {[
        { x: 26, title: 'Start Guess', barW: 96, val: '$200k', gap: 'Gap: +$100k left', color: '#64748b' },
        { x: 158, title: '+ Tree 1 (Cautious Step)', barW: 120, val: '$250k', gap: 'Gap: +$50k left', color: '#2563eb' },
        { x: 290, title: '+ Tree 2 (With Brake)', barW: 140, val: '$285k', gap: 'Gap: +$15k left', color: '#059669' },
      ].map((step, i) => (
        <motion.g
          key={step.title}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: i * 0.14 }}
        >
          <rect x={step.x} y={46} width={104} height={114} rx={8} className="fill-slate-50 dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" />
          <text x={step.x + 52} y={63} textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[8px] font-sans font-bold">
            {step.title}
          </text>
          <rect x={step.x + 12} y={76} width={80} height={18} rx={4} className="fill-slate-200 dark:fill-slate-800" />
          <rect x={step.x + 12} y={76} width={Math.round((step.barW / 148) * 80)} height={18} rx={4} fill={step.color} />
          <text x={step.x + 52} y={114} textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[12px] font-mono font-bold">
            {step.val}
          </text>
          <rect x={step.x + 10} y={126} width={84} height={22} rx={5} className="fill-amber-100 dark:fill-amber-950/60" />
          <text x={step.x + 52} y={140} textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 text-[8px] font-sans font-bold">
            {step.gap}
          </text>
        </motion.g>
      ))}
    </svg>
  );
}

/* Chapter 16: Stacking, Blending & Strategy Choice */
export function Stage16StackingIdeaSvg() {
  return (
    <svg
      viewBox="0 0 420 190"
      className="w-full h-auto"
      role="img"
      aria-label="Stacking trains base models on unseen folds before teaching a Manager model how to combine them"
    >
      <rect x={14} y={14} width={392} height={162} rx={10} className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800" />
      <text x={210} y={32} textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-sans font-bold">
        Stacking: Grade Helpers on Unseen Folds Before Hiring the Manager
      </text>

      <rect x={28} y={46} width={364} height={44} rx={8} className="fill-blue-50/70 dark:fill-blue-950/30 stroke-blue-200 dark:stroke-blue-800" />
      <text x={210} y={62} textAnchor="middle" className="fill-blue-800 dark:fill-blue-300 text-[8.5px] font-sans font-bold">
        Step 1 (Level-1 Helpers Practice Without Peeking)
      </text>
      <text x={210} y={79} textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[8px] font-sans">
        Logistic Line + Decision Tree + Neighbor each predict on rotating unseen validation folds
      </text>

      <line x1={210} y1={90} x2={210} y2={110} stroke="#059669" strokeWidth={2} />

      <rect x={54} y={110} width={312} height={48} rx={8} fill="#059669" />
      <text x={210} y={130} textAnchor="middle" className="fill-white text-[9.5px] font-sans font-bold">
        Step 2 (Level-2 Manager Learns Fair Trust Weights)
      </text>
      <text x={210} y={146} textAnchor="middle" className="fill-emerald-100 text-[8px] font-sans font-semibold">
        No cheating memorization! Blending uses 1 quiet holdout quiz; Stacking uses all folds
      </text>
    </svg>
  );
}

/* Chapter 12: PCA rotating axis onto diagonal cloud & projecting points */
export function Stage12PCAIdeaSvg() {
  return (
    <svg
      viewBox="0 0 420 190"
      className="w-full h-auto"
      role="img"
      aria-label="Principal component axis PC1 aligned along maximum variance of a 2D point cloud"
    >
      <rect x={14} y={14} width={392} height={162} rx={10} className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800" />
      <text x={210} y={34} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-mono font-semibold">
        PC1 Aligns Along Maximum Data Spread (Minimal Loss)
      </text>

      <motion.line
        x1={76}
        y1={148}
        x2={344}
        y2={58}
        stroke="#059669"
        strokeWidth={2.8}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      />
      {[
        [114, 122], [148, 134], [176, 102], [212, 112], [244, 84], [282, 92], [312, 64],
      ].map(([cx, cy], i) => (
        <motion.circle
          key={i}
          cx={cx}
          cy={cy}
          r={5}
          fill="#1d4ed8"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 + i * 0.08 }}
        />
      ))}
      <text x={346} y={54} className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-mono font-bold">
        PC1
      </text>
    </svg>
  );
}

/* Chapter 13: Multi-Layer Neural Network Forward Pass */
export function Stage13NeuralIdeaSvg() {
  return (
    <svg
      viewBox="0 0 420 190"
      className="w-full h-auto"
      role="img"
      aria-label="Two-layer neural network mapping inputs through hidden ReLU units to output prediction"
    >
      <rect x={14} y={14} width={392} height={162} rx={10} className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800" />
      <text x={210} y={34} textAnchor="middle" className="fill-blue-700 dark:fill-blue-400 text-[10px] font-mono font-semibold">
        Input → Hidden ReLU Layer (Bends Space) → Output ŷ
      </text>

      {/* Connections */}
      {[78, 134].map((iy) =>
        [72, 140].map((hy) => (
          <line key={`${iy}-${hy}`} x1={96} y1={iy} x2={210} y2={hy} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth={1.8} />
        ))
      )}
      {[72, 140].map((hy) => (
        <line key={`out-${hy}`} x1={210} y1={hy} x2={326} y2={106} stroke="#1d4ed8" strokeWidth={2.2} />
      ))}

      {/* Input Nodes */}
      {[{ y: 78, lbl: 'x₁' }, { y: 134, lbl: 'x₂' }].map((n) => (
        <g key={n.lbl}>
          <circle cx={96} cy={n.y} r={16} className="fill-slate-800 dark:fill-slate-700" />
          <text x={96} y={n.y + 4} textAnchor="middle" className="fill-white text-[11px] font-mono font-bold">{n.lbl}</text>
        </g>
      ))}
      {/* Hidden ReLU Nodes */}
      {[{ y: 72, lbl: 'h₁' }, { y: 140, lbl: 'h₂' }].map((n, i) => (
        <motion.g
          key={n.lbl}
          initial={{ scale: 0.8, opacity: 0.4 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.35 + i * 0.15 }}
          style={{ transformOrigin: `210px ${n.y}px` }}
        >
          <circle cx={210} cy={n.y} r={18} fill="#1d4ed8" />
          <text x={210} y={n.y + 4} textAnchor="middle" className="fill-white text-[11px] font-mono font-bold">{n.lbl}</text>
        </motion.g>
      ))}
      {/* Output Node */}
      <motion.g
        initial={{ scale: 0.8, opacity: 0.4 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.7 }}
        style={{ transformOrigin: '326px 106px' }}
      >
        <circle cx={326} cy={106} r={19} fill="#059669" />
        <text x={326} y={110} textAnchor="middle" className="fill-white text-[12px] font-mono font-bold">ŷ</text>
      </motion.g>
    </svg>
  );
}

/* Chapter 14: Forward Signal → Loss → Backward Chain Rule Wave */
export function Stage14BackpropIdeaSvg() {
  return (
    <svg
      viewBox="0 0 420 190"
      className="w-full h-auto"
      role="img"
      aria-label="Forward prediction pass followed by backward chain-rule gradient propagation"
    >
      <rect x={14} y={14} width={392} height={162} rx={10} className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800" />
      <text x={210} y={34} textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-mono font-semibold">
        Forward Pass (Blue →) · Backward Chain-Rule Gradients (← Red)
      </text>

      {/* Forward arrow */}
      <motion.line
        x1={74}
        y1={84}
        x2={346}
        y2={84}
        stroke="#1d4ed8"
        strokeWidth={3}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.8 }}
      />
      {/* Backward gradient wave */}
      <motion.line
        x1={346}
        y1={124}
        x2={74}
        y2={124}
        stroke="#dc2626"
        strokeWidth={3}
        strokeDasharray="6 4"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, delay: 0.7 }}
      />

      {[
        { x: 74, label: 'w₁' },
        { x: 165, label: 'h' },
        { x: 256, label: 'w₂' },
        { x: 346, label: 'Loss' },
      ].map((node) => (
        <g key={node.label}>
          <circle cx={node.x} cy={104} r={20} className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth={2} />
          <text x={node.x} y={108} textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[11px] font-mono font-bold">
            {node.label}
          </text>
        </g>
      ))}
      <text x={210} y={70} textAnchor="middle" className="fill-blue-700 dark:fill-blue-400 text-[9.5px] font-mono font-semibold">
        Forward Prediction →
      </text>
      <text x={210} y={154} textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[9.5px] font-mono font-semibold">
        ← Backward ∂L/∂w₁ = (∂L/∂ŷ)(∂ŷ/∂h)(∂h/∂w₁)
      </text>
    </svg>
  );
}
