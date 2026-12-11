import type { StageInteractiveExample } from '@/data/interactiveExamples';

export const NEW_STAGE_INTERACTIVE_EXAMPLES: Record<number, StageInteractiveExample> = {
  3: {
    stageId: 3,
    title: 'Standardizing Mixed House Features (Area vs. Bedrooms)',
    prompt:
      'Change a house’s raw Square Footage and Bedroom Count to see how Z-Score Standardization and Min-Max Normalization place drastically different units onto the same scale.',
    inputs: [
      { key: 'area', label: 'House Area', symbol: 'x₁', min: 750, max: 2950, step: 50, unit: ' ft²' },
      { key: 'beds', label: 'Bedrooms', symbol: 'x₂', min: 1, max: 5, step: 1, unit: ' bd' },
    ],
    presets: [
      { id: 'starter-apt', title: 'Compact Studio', subtitle: 'Small area, 1 bedroom', values: { area: 850, beds: 1 } },
      { id: 'family-home', title: 'Typical Family Home', subtitle: 'Near training average', values: { area: 1850, beds: 3 } },
      { id: 'luxury-villa', title: 'Large Residence', subtitle: 'Upper scale outlier test', values: { area: 2900, beds: 5 } },
    ],
    evaluate: (v) => {
      const area = v.area ?? 1850;
      const beds = v.beds ?? 3;
      const muA = 1794, sdA = 710, minA = 750, maxA = 2950;
      const muB = 3.0, sdB = 1.22, minB = 1, maxB = 5;

      const zA = (area - muA) / sdA;
      const zB = (beds - muB) / sdB;
      const mmA = (area - minA) / (maxA - minA);
      const mmB = (beds - minB) / (maxB - minB);
      const rawRatio = area / Math.max(1, beds);

      return {
        steps: [
          {
            label: 'Inspect Raw Unscaled Ratio',
            math: `Area = ${area} ft²  vs.  Bedrooms = ${beds}  (Scale gap ≈ ${rawRatio.toFixed(0)}×)`,
            note: 'Raw Area is hundreds of times larger numerically, stretching Gradient Descent contours into a steep canyon.',
            highlight: 'danger',
          },
          {
            label: 'Compute Z-Score Standardization (x − μ) / σ',
            math: `z_area = (${area} − ${muA}) / ${sdA} = ${zA >= 0 ? '+' : ''}${zA.toFixed(2)}   |   z_beds = (${beds} − ${muB}) / ${sdB} = ${zB >= 0 ? '+' : ''}${zB.toFixed(2)}`,
            note: 'Both columns now center at 0 with standard deviation 1—no single unit dominates optimization.',
            highlight: 'primary',
          },
          {
            label: 'Compare Min-Max Normalization [0, 1]',
            math: `mm_area = ${(mmA * 100).toFixed(1)}% (${mmA.toFixed(2)})   |   mm_beds = ${(mmB * 100).toFixed(1)}% (${mmB.toFixed(2)})`,
            note: 'Bounded neatly between 0.00 and 1.00—great for image pixels or neural inputs without extreme outliers.',
            highlight: 'success',
          },
        ],
        resultBadge: 'Scale Balanced (≈ 1:1)',
        resultMetric: `z = [${zA >= 0 ? '+' : ''}${zA.toFixed(2)}, ${zB >= 0 ? '+' : ''}${zB.toFixed(2)}]`,
        resultTone: 'success',
        conclusion:
          'Standardizing both features eliminates the ~600× unit imbalance so Gradient Descent, KNN, SVM, and PCA weigh Area and Bedrooms fairly.',
      };
    },
  },

  5: {
    stageId: 5,
    title: 'Regularization Penalty Calculator: Ridge (L2) vs. Lasso (L1)',
    prompt:
      'Tune the Regularization Penalty λ and inspect how L2 (Ridge) and L1 (Lasso) penalize oversized weights from an overfitted model.',
    inputs: [
      { key: 'w1', label: 'Primary Weight', symbol: 'w₁', min: 0.5, max: 12, step: 0.5 },
      { key: 'w2', label: 'Noisy Weight', symbol: 'w₂', min: 0, max: 10, step: 0.5 },
      { key: 'lambda', label: 'Penalty Strength', symbol: 'λ', min: 0, max: 1.0, step: 0.05 },
    ],
    presets: [
      { id: 'unreg', title: 'Unregularized Overfit', subtitle: 'λ = 0 allows huge wild weights', values: { w1: 10, w2: 8.5, lambda: 0 } },
      { id: 'balanced', title: 'Balanced Regularization', subtitle: 'Moderate λ punishes giant weights', values: { w1: 2.0, w2: 0.5, lambda: 0.15 } },
      { id: 'heavy', title: 'Heavy Penalty (High Bias)', subtitle: 'Huge λ forces weights near zero', values: { w1: 1.0, w2: 0.0, lambda: 0.85 } },
    ],
    evaluate: (v) => {
      const w1 = v.w1 ?? 2.0;
      const w2 = v.w2 ?? 0.5;
      const lam = v.lambda ?? 0.15;
      const baseMse = 0.14;
      const l2Term = w1 * w1 + w2 * w2;
      const l1Term = Math.abs(w1) + Math.abs(w2);
      const ridgeLoss = baseMse + lam * l2Term;
      const lassoLoss = baseMse + lam * l1Term;

      return {
        steps: [
          {
            label: 'Measure Raw Weight Complexity',
            math: `L2 Norm² = ${w1.toFixed(1)}² + ${w2.toFixed(1)}² = ${l2Term.toFixed(2)}   |   L1 Norm = |${w1.toFixed(1)}| + |${w2.toFixed(1)}| = ${l1Term.toFixed(2)}`,
            note: 'Notice how squaring explodes when weights are large (10² = 100), flagging wiggly overfit curves immediately.',
            highlight: l2Term > 50 ? 'danger' : 'neutral',
          },
          {
            label: 'Compute Ridge (L2) Regularized Loss',
            math: `L_Ridge = ${baseMse.toFixed(2)} + ${lam.toFixed(2)} × ${l2Term.toFixed(2)} = ${ridgeLoss.toFixed(2)}`,
            note: lam === 0 ? 'With λ = 0, regularization is OFF—large weights pay zero penalty!' : 'Ridge shrinks both weights smoothly without hard-deleting features.',
            highlight: lam === 0 && l2Term > 40 ? 'danger' : 'primary',
          },
          {
            label: 'Compute Lasso (L1) Regularized Loss',
            math: `L_Lasso = ${baseMse.toFixed(2)} + ${lam.toFixed(2)} × ${l1Term.toFixed(2)} = ${lassoLoss.toFixed(2)}`,
            note: 'Because L1 has a sharp corner at 0, optimizing it drives noisy weight w₂ all the way to exact 0.0.',
            highlight: 'success',
          },
        ],
        resultBadge: lam === 0 ? 'Unregularized' : lam > 0.6 ? 'Strong Shrinkage' : 'Balanced Penalty',
        resultMetric: `Ridge = ${ridgeLoss.toFixed(2)} · Lasso = ${lassoLoss.toFixed(2)}`,
        resultTone: lam === 0 && l2Term > 40 ? 'danger' : lam > 0.6 ? 'amber' : 'success',
        conclusion:
          lam === 0
            ? 'At λ = 0, the optimizer chases training noise with huge weights. Raise λ slightly to penalize complexity.'
            : 'Regularization adds a smooth complexity tax so the model prefers calm, generalizable weights over wild oscillations.',
      };
    },
  },

  7: {
    stageId: 7,
    title: 'SVM Geometric Margin Width & Soft-Margin Tradeoff',
    prompt:
      'Adjust weight vector magnitude ‖w‖, violation slack ξ, and penalty C to see how SVM balances maximizing street width 2/‖w‖ against tolerating noisy margin violations.',
    inputs: [
      { key: 'normW', label: 'Weight Norm', symbol: '‖w‖', min: 0.4, max: 3.0, step: 0.1 },
      { key: 'slack', label: 'Margin Violation Slack', symbol: 'ξ', min: 0, max: 2.0, step: 0.1 },
      { key: 'cVal', label: 'Soft-Margin Penalty', symbol: 'C', min: 0.2, max: 10.0, step: 0.2 },
    ],
    presets: [
      { id: 'wide-clean', title: 'Wide Clean Street', subtitle: 'Small ‖w‖, zero violations', values: { normW: 0.6, slack: 0.0, cVal: 1.0 } },
      { id: 'soft-tolerate', title: 'Soft Margin (Low C)', subtitle: 'Tolerates 1 outlier to keep margin wide', values: { normW: 0.7, slack: 0.8, cVal: 0.4 } },
      { id: 'strict-narrow', title: 'Strict Margin (High C)', subtitle: 'Chases outlier, narrows street', values: { normW: 2.4, slack: 0.1, cVal: 8.0 } },
    ],
    evaluate: (v) => {
      const normW = v.normW ?? 0.7;
      const slack = v.slack ?? 0.8;
      const cVal = v.cVal ?? 0.4;
      const margin = 2 / normW;
      const regCost = 0.5 * normW * normW;
      const violationCost = cVal * slack;
      const totalObj = regCost + violationCost;

      return {
        steps: [
          {
            label: 'Calculate Geometric Margin Width (2 / ‖w‖)',
            math: `Margin Width = 2 / ${normW.toFixed(1)} = ${margin.toFixed(2)} units`,
            note: 'Smaller ‖w‖ creates a wider empty safety street between opposite-class Support Vectors.',
            highlight: margin >= 2.0 ? 'success' : 'amber',
          },
          {
            label: 'Evaluate Margin Complexity Cost (½‖w‖²)',
            math: `½ · (${normW.toFixed(1)})² = ${regCost.toFixed(2)}`,
            note: 'SVM minimizes ½‖w‖² directly to push the two gutter lines as far apart as possible.',
            highlight: 'primary',
          },
          {
            label: 'Add Soft-Margin Violation Tax (C · ξ)',
            math: `Total Objective = ${regCost.toFixed(2)} + (${cVal.toFixed(1)})(${slack.toFixed(1)}) = ${totalObj.toFixed(2)}`,
            note:
              cVal >= 5 && slack > 0.5
                ? 'High C heavily punishes the violation, forcing the boundary to bend toward the outlier!'
                : 'Low C keeps the violation affordable so the wide street stays intact.',
            highlight: totalObj > 5 ? 'danger' : 'success',
          },
        ],
        resultBadge: margin >= 2.0 ? 'Wide Safe Margin' : 'Narrow Margin',
        resultMetric: `Margin = ${margin.toFixed(2)} · Obj = ${totalObj.toFixed(2)}`,
        resultTone: margin >= 2.0 ? 'success' : 'amber',
        conclusion:
          'Tune C to navigate the classic SVM bias–variance trade-off: smaller C widens the street for noisy data, while larger C enforces tighter training accuracy.',
      };
    },
  },

  101: {
    stageId: 11,
    simpleVisualMode: true,
    title: 'Everyday Voting Scenarios: Spam Check & Tie-Breaker',
    prompt: 'Pick a preset below to watch Hard Voting vs. Soft Voting decide.',
    inputs: [
      { key: 'c3', label: '3rd Expert Confidence', symbol: '%', min: 55, max: 95, step: 5, unit: '%' },
    ],
    presets: [
      { id: 'tie-break', title: 'Borderline Tie-Break [45%, 45%, 90%]', subtitle: 'Hard counts 2 No vs 1 Yes; Soft sees 60% Yes!', values: { c3: 90 } },
      { id: 'spam-email', title: 'Spam Email Check [45%, 45%, 60%]', subtitle: 'Mild 60% vote is not strong enough to flip', values: { c3: 60 } },
    ],
    evaluate: (v) => {
      const p3 = v.c3 ?? 90;
      const avg = Math.round((45 + 45 + p3) / 3);
      const softYes = avg >= 50;
      return {
        steps: [
          {
            label: '1. Hard Voting (Yes / No Hands)',
            math: 'Votes = [No, No, Yes] → 2 No vs 1 Yes → Final Answer: No',
            note: 'Counts simple majority hands regardless of how strong Expert #3 felt.',
            highlight: 'amber',
          },
          {
            label: '2. Soft Voting (Average Confidence)',
            math: `(45% + 45% + ${p3}%) ÷ 3 = ${avg}% → Final Answer: ${softYes ? 'Yes!' : 'No'}`,
            note: softYes
              ? 'Strong confidence breaks the borderline deadlock cleanly.'
              : 'Even averaging still stays just under 50%.',
            highlight: softYes ? 'success' : 'neutral',
          },
        ],
        resultBadge: softYes ? 'Soft Vote Rescues Yes!' : 'Both Pick No',
        resultMetric: `Soft Average = ${avg}%`,
        resultTone: softYes ? 'success' : 'amber',
        conclusion: 'Soft Voting outperforms Hard Voting whenever models output calibrated confidence percentages.',
      };
    },
  },

  102: {
    stageId: 12,
    simpleVisualMode: true,
    title: 'Bootstrap Hat Check & Tree Averaging',
    prompt: 'Test how drawing with put-back leaves unseen rows for a free test and calms wild trees.',
    inputs: [
      { key: 'trees', label: 'Trees in Bag', symbol: 'Trees', min: 1, max: 25, step: 1 },
    ],
    presets: [
      { id: 'one-tree', title: '1 Tall Shaky Tree', subtitle: 'Chases random noise on its own', values: { trees: 1 } },
      { id: 'bag-15', title: '15 Averaged Trees', subtitle: 'Random wiggles cancel out smoothly', values: { trees: 15 } },
      { id: 'bag-25', title: '25 Averaged Trees', subtitle: 'Steady, reliable boundary', values: { trees: 25 } },
    ],
    evaluate: (v) => {
      const m = Math.max(1, Math.round(v.trees ?? 15));
      const wiggleDrop = Math.round((1 - 1 / m) * 100);
      return {
        steps: [
          {
            label: '1. Free Built-In Practice Check',
            math: 'Inside each bag: ~63% unique cards | Skipped for free test: ~37%',
            note: 'Every tree gets graded honestly on the ~37% it never saw.',
            highlight: 'neutral',
          },
          {
            label: '2. Noise Smoothing Power',
            math: m === 1 ? '1 tree = Full raw noise wiggles (0% smoothed)' : `${m} averaged trees → ~${wiggleDrop}% random wiggle reduced`,
            note: 'Adding more parallel trees makes predictions smoother without overfitting noise.',
            highlight: m >= 10 ? 'success' : 'amber',
          },
        ],
        resultBadge: m >= 10 ? 'Smooth & Stable' : 'Jumpy Single Tree',
        resultMetric: `${m} Tree${m === 1 ? '' : 's'} · ~${wiggleDrop}% Smoother`,
        resultTone: m >= 10 ? 'success' : 'amber',
        conclusion: 'Bagging uses bootstrap bags to test skipped rows for free and average unstable trees together.',
      };
    },
  },

  103: {
    stageId: 13,
    simpleVisualMode: true,
    title: 'Random Forest: Breaking Copycat Trees & Shuffle Test',
    prompt: 'Compare offering all clues at every split vs. hiding random clues per split.',
    inputs: [
      { key: 'hide', label: 'Clue Hiding Mode', symbol: 'Mode', min: 0, max: 1, step: 1, isBoolean: true, booleanLabels: ['All Clues (Copycats)', 'Random Handful (RF)'] },
    ],
    presets: [
      { id: 'copycat', title: 'Plain Bagging (All Clues)', subtitle: 'All trees grab the same #1 clue first', values: { hide: 0 } },
      { id: 'rf-mode', title: 'Random Forest (Hide Clues)', subtitle: 'Trees branch out and spot extra patterns', values: { hide: 1 } },
    ],
    evaluate: (v) => {
      const isRf = (v.hide ?? 1) >= 1;
      return {
        steps: [
          {
            label: '1. How Diverse Are the Trees?',
            math: isRf ? 'Random Clues Offered → Independent Trees (Great Vote!)' : 'All Clues Shown → Copycat Trees (~90% Look Alike)',
            note: isRf ? 'Hiding dominant Clue #1 lets Clues #2 and #3 build diverse trees.' : 'When one loud feature dominates, every tree picks the same top cut.',
            highlight: isRf ? 'success' : 'amber',
          },
          {
            label: '2. Shuffle Test vs. Split Count',
            math: 'Training Split Count over-credits noisy IDs | Test Shuffle Check drops fake IDs to ~0%',
            note: 'Always validate feature importance by scrambling test columns.',
            highlight: 'primary',
          },
        ],
        resultBadge: isRf ? 'Diverse Forest!' : 'Copycat Risk',
        resultMetric: isRf ? 'Independent Trees' : 'All Split Clue #1',
        resultTone: isRf ? 'success' : 'amber',
        conclusion: 'Random Forest prevents copycat trees by subsampling features at each split.',
      };
    },
  },

  104: {
    stageId: 14,
    simpleVisualMode: true,
    title: 'AdaBoost Spotlight & Typo Sensitivity',
    prompt: 'See how AdaBoost focuses on missed examples—and what happens when labels contain typos.',
    inputs: [
      { key: 'noisy', label: 'Wrong Training Labels', symbol: 'Noise', min: 0, max: 1, step: 1, isBoolean: true, booleanLabels: ['Clean Labels', '10% Label Typos'] },
    ],
    presets: [
      { id: 'clean-ada', title: 'Clean Training Data', subtitle: 'Hard boundary cases get spotlighted nicely', values: { noisy: 0 } },
      { id: 'noisy-ada', title: '10% Mislabeled Typos', subtitle: 'AdaBoost chases the misprinted rows!', values: { noisy: 1 } },
    ],
    evaluate: (v) => {
      const hasNoise = (v.noisy ?? 0) >= 1;
      return {
        steps: [
          {
            label: '1. Mistake Spotlight Effect',
            math: 'Correct dots shrink quietly | Missed dots double in spotlight weight next round',
            note: 'Simple 1-cut helpers team up cleanly on genuine hard cases.',
            highlight: 'primary',
          },
          {
            label: '2. Reaction to 10% Label Typos',
            math: hasNoise ? 'Warning: Later helpers bend around wrong labels → Test Score Drops' : 'Clean Data: Relay team sharpens boundary to high accuracy',
            note: hasNoise ? 'Lower the step speed or try Random Forest on noisy labels.' : 'Try toggling Wrong Labels ON in the lab below to watch noisy dots balloon.',
            highlight: hasNoise ? 'danger' : 'success',
          },
        ],
        resultBadge: hasNoise ? 'Typo Chasing Risk' : 'Sharp Relay Focus',
        resultMetric: hasNoise ? 'Noisy Outliers Swell' : 'Clean Boundary Gain',
        resultTone: hasNoise ? 'danger' : 'success',
        conclusion: 'AdaBoost turns weak 1-cut helpers into a sharp relay team, especially on clean datasets.',
      };
    },
  },

  105: {
    stageId: 15,
    simpleVisualMode: true,
    title: 'House Price Ladder: Fixing the Leftover Gap',
    prompt: 'Compare cautious small steps vs. reckless giant steps when closing leftover errors.',
    inputs: [
      { key: 'speed', label: 'Step Size %', symbol: '%', min: 10, max: 100, step: 10, unit: '%' },
    ],
    presets: [
      { id: 'safe-xgb', title: 'Cautious XGBoost (20% Step)', subtitle: 'Slow steady fixes + safety brake', values: { speed: 20 } },
      { id: 'fast-gb', title: 'Fast Reckless Step (100%)', subtitle: 'Jumps aggressively on every noise bump', values: { speed: 100 } },
    ],
    evaluate: (v) => {
      const spd = v.speed ?? 20;
      const fixAmt = Math.round(100 * (spd / 100));
      const newGuess = 200 + fixAmt;
      const remGap = 300 - newGuess;
      return {
        steps: [
          {
            label: '1. Starting House Estimate ($300k Target)',
            math: 'Start Guess = $200k → Leftover Gap = +$100k too low',
            note: 'Tree 1 looks ONLY at closing that +$100k gap.',
            highlight: 'neutral',
          },
          {
            label: `2. Apply ${spd}% Cautious Step`,
            math: `Adjust +$${fixAmt}k → New Guess = $${newGuess}k (Remaining Gap = +$${remGap}k)`,
            note: spd >= 90 ? 'Warning: 100% leaps can easily memorize noise! Small 10%–30% steps generalize best.' : 'Gentle steps let multiple tiny trees refine accurately with XGBoost safety brakes.',
            highlight: spd >= 90 ? 'danger' : 'success',
          },
        ],
        resultBadge: spd >= 90 ? 'Overfit Risk (No Brake)' : 'Safe Gentle Nudge',
        resultMetric: `Now $${newGuess}k ($${remGap}k left)`,
        resultTone: spd >= 90 ? 'danger' : 'success',
        conclusion: 'Gradient Boosting & XGBoost nudge predictions closer step-by-step using leftover errors and safety guards.',
      };
    },
  },

  106: {
    stageId: 16,
    simpleVisualMode: true,
    title: 'Stacking Manager: Fair Practice vs. Cheating',
    prompt: 'See why judging helpers on unseen folds prevents memorized trees from tricking the Manager.',
    inputs: [
      { key: 'honest', label: 'Training Style', symbol: 'Mode', min: 0, max: 1, step: 1, isBoolean: true, booleanLabels: ['Cheating In-Sample', 'Fair Out-of-Fold'] },
    ],
    presets: [
      { id: 'fair-oof', title: 'Fair Stacking (Out-of-Fold)', subtitle: 'Manager learns genuine real-world reliability', values: { honest: 1 } },
      { id: 'cheating', title: 'Cheating (In-Sample Peek)', subtitle: 'Overfit tree fakes 100% and fools Manager!', values: { honest: 0 } },
    ],
    evaluate: (v) => {
      const fair = (v.honest ?? 1) >= 1;
      return {
        steps: [
          {
            label: '1. What Scores Does the Manager See?',
            math: fair ? 'Unseen Validation Fold Guesses → Realistic ~84% helper scores' : 'Memorized Training Guesses → Overfit Tree fakes 100%!',
            note: fair ? 'Manager learns balanced trust weights across Line, Tree, and Neighbor.' : 'Cheating causes Manager to trust ONLY the memorized tree.',
            highlight: fair ? 'success' : 'danger',
          },
          {
            label: '2. Stacking vs. Holdout Blending',
            math: 'Stacking uses all data via rotating folds | Blending saves 1 quick 30% holdout quiz',
            note: 'Both keep Manager inputs honest and out-of-sample!',
            highlight: 'primary',
          },
        ],
        resultBadge: fair ? 'Leak-Free Stacking!' : 'Memorization Trap!',
        resultMetric: fair ? 'Fair Fold Practice' : 'Overfit Tree Cheated',
        resultTone: fair ? 'success' : 'danger',
        conclusion: 'Never train a Stacking Manager on in-sample training guesses—use rotating Out-of-Fold CV or Holdout Blending.',
      };
    },
  },

  12: {
    stageId: 12,
    title: 'PCA Explained Variance & Compression Trade-Off',
    prompt:
      'Adjust the top two covariance eigenvalues (λ₁ along PC1 and λ₂ along PC2) to see how much information is preserved when projecting 2D data down to 1D.',
    inputs: [
      { key: 'l1', label: 'PC1 Variance (Eigenvalue)', symbol: 'λ₁', min: 1.0, max: 6.0, step: 0.2 },
      { key: 'l2', label: 'PC2 Variance (Eigenvalue)', symbol: 'λ₂', min: 0.1, max: 3.0, step: 0.1 },
    ],
    presets: [
      { id: 'tight-corr', title: 'Highly Correlated Sensors', subtitle: 'Tight diagonal cloud (ideal for PCA)', values: { l1: 4.8, l2: 0.2 } },
      { id: 'moderate-corr', title: 'Moderate Correlation', subtitle: 'Noticeable spread along PC2', values: { l1: 3.6, l2: 0.9 } },
      { id: 'round-cloud', title: 'Uncorrelated Round Cloud', subtitle: 'Equal variance in both axes', values: { l1: 2.2, l2: 2.0 } },
    ],
    evaluate: (v) => {
      const l1 = Math.max(v.l1 ?? 3.6, v.l2 ?? 0.9);
      const l2 = Math.min(v.l1 ?? 3.6, v.l2 ?? 0.9);
      const total = l1 + l2;
      const evr1 = (l1 / total) * 100;
      const lossPct = (l2 / total) * 100;

      return {
        steps: [
          {
            label: 'Sum Total Dataset Variance',
            math: `Total Variance = λ₁ + λ₂ = ${l1.toFixed(2)} + ${l2.toFixed(2)} = ${total.toFixed(2)}`,
            note: 'The sum of eigenvalues always equals the total variance across the original coordinates.',
            highlight: 'neutral',
          },
          {
            label: 'Calculate Explained Variance Ratio (Keep PC1 Only)',
            math: `EVR₁ = ${l1.toFixed(2)} / ${total.toFixed(2)} = ${evr1.toFixed(1)}% retained`,
            note: 'Compressing 2D → 1D cuts storage by 50% while retaining this percentage of total variance.',
            highlight: evr1 >= 85 ? 'success' : 'amber',
          },
          {
            label: 'Measure Mean Squared Reconstruction Error',
            math: `Dropped PC2 Variance = λ₂ = ${l2.toFixed(2)} (${lossPct.toFixed(1)}% lost)`,
            note:
              lossPct <= 15
                ? 'Minimal information loss—dropping PC2 removes mostly measurement noise.'
                : 'High information loss—both dimensions carry essential structure.',
            highlight: lossPct <= 15 ? 'primary' : 'danger',
          },
        ],
        resultBadge: evr1 >= 85 ? 'Clean 2D → 1D Compression' : 'Keep Both Axes',
        resultMetric: `EVR₁ = ${evr1.toFixed(1)}%`,
        resultTone: evr1 >= 85 ? 'success' : 'amber',
        conclusion:
          evr1 >= 85
            ? 'PC1 captures nearly all geometric signal, making 1D compression accurate and lightweight.'
            : 'When λ₁ and λ₂ are close, the cloud is circular and compressing to 1D discards substantial information.',
      };
    },
  },

  13: {
    stageId: 13,
    title: 'Solving XOR: Single Neuron vs. 2-Neuron ReLU Hidden Layer',
    prompt:
      'Pick any of the four XOR input corners (x₁, x₂) to trace how two ReLU hidden neurons warp the input into a linearly separable representation.',
    inputs: [
      { key: 'x1', label: 'Input Bit 1', symbol: 'x₁', min: 0, max: 1, step: 1, isBoolean: true, booleanLabels: ['0 (Off)', '1 (On)'] },
      { key: 'x2', label: 'Input Bit 2', symbol: 'x₂', min: 0, max: 1, step: 1, isBoolean: true, booleanLabels: ['0 (Off)', '1 (On)'] },
    ],
    presets: [
      { id: 'xor-00', title: 'Corner (0, 0) → 0', subtitle: 'Both inputs off', values: { x1: 0, x2: 0 } },
      { id: 'xor-10', title: 'Corner (1, 0) → 1', subtitle: 'Exactly one input on', values: { x1: 1, x2: 0 } },
      { id: 'xor-11', title: 'Corner (1, 1) → 0', subtitle: 'Tricky corner that breaks Perceptrons', values: { x1: 1, x2: 1 } },
    ],
    evaluate: (v) => {
      const x1 = v.x1 >= 1 ? 1 : 0;
      const x2 = v.x2 >= 1 ? 1 : 0;
      const trueXor = x1 ^ x2;
      const z1 = x1 + x2 - 0.5;
      const z2 = x1 + x2 - 1.5;
      const h1 = Math.max(0, z1);
      const h2 = Math.max(0, z2);
      const zOut = 6 * h1 - 12 * h2 - 1.2;
      const prob = 1 / (1 + Math.exp(-zOut));
      const pred = prob >= 0.5 ? 1 : 0;

      return {
        steps: [
          {
            label: 'Hidden Neuron 1 (OR-Detector with ReLU)',
            math: `h₁ = ReLU(${x1} + ${x2} − 0.5) = ReLU(${z1.toFixed(1)}) = ${h1.toFixed(1)}`,
            note: 'Fires whenever at least one input is 1.',
            highlight: h1 > 0 ? 'primary' : 'neutral',
          },
          {
            label: 'Hidden Neuron 2 (AND-Detector with ReLU)',
            math: `h₂ = ReLU(${x1} + ${x2} − 1.5) = ReLU(${z2.toFixed(1)}) = ${h2.toFixed(1)}`,
            note: 'Fires ONLY when both x₁ = 1 and x₂ = 1 so it can cancel out the (1, 1) corner!',
            highlight: h2 > 0 ? 'amber' : 'neutral',
          },
          {
            label: 'Output Neuron Combines Hidden Features',
            math: `z_out = 6(${h1.toFixed(1)}) − 12(${h2.toFixed(1)}) − 1.2 = ${zOut.toFixed(1)}  →  ŷ = σ(z_out) = ${(prob * 100).toFixed(1)}%`,
            note: `Predicted class ${pred} matches true XOR(${x1}, ${x2}) = ${trueXor} cleanly!`,
            highlight: 'success',
          },
        ],
        resultBadge: `Matches XOR = ${trueXor}`,
        resultMetric: `ŷ = ${(prob * 100).toFixed(1)}% → Class ${pred}`,
        resultTone: 'success',
        conclusion:
          'By combining an excitatory OR neuron (+6·h₁) with an inhibitory AND neuron (−12·h₂), the hidden layer bends space and solves XOR at 100% accuracy.',
      };
    },
  },

  14: {
    stageId: 14,
    title: 'Chain-Rule Backpropagation Step Calculator',
    prompt:
      'Edit the input x, hidden weight w₁, output weight w₂, and activation choice to compute exact Forward Pass values and Chain-Rule gradients ∂L/∂w₁.',
    inputs: [
      { key: 'w1', label: 'Layer 1 Weight', symbol: 'w₁', min: -1.5, max: 2.0, step: 0.1 },
      { key: 'w2', label: 'Layer 2 Weight', symbol: 'w₂', min: 0.2, max: 2.0, step: 0.1 },
      { key: 'useRelu', label: 'Hidden Activation', symbol: 'φ', min: 0, max: 1, step: 1, isBoolean: true, booleanLabels: ['Sigmoid', 'ReLU'] },
    ],
    presets: [
      { id: 'healthy-relu', title: 'Healthy ReLU Flow', subtitle: 'Clean derivative ∂h/∂z₁ = 1.0', values: { w1: 0.5, w2: 0.8, useRelu: 1 } },
      { id: 'vanishing-sig', title: 'Saturated Sigmoid', subtitle: 'Tiny ∂h/∂z₁ shrinks gradient', values: { w1: 1.8, w2: 0.8, useRelu: 0 } },
      { id: 'dead-relu', title: 'Negative ("Dead") ReLU', subtitle: 'z₁ ≤ 0 blocks gradient flow', values: { w1: -0.6, w2: 0.8, useRelu: 1 } },
    ],
    evaluate: (v) => {
      const x = 2.0;
      const target = 1.0;
      const w1 = v.w1 ?? 0.5;
      const w2 = v.w2 ?? 0.8;
      const useRelu = (v.useRelu ?? 1) >= 1;
      const z1 = w1 * x;
      const h = useRelu ? Math.max(0, z1) : 1 / (1 + Math.exp(-z1));
      const yHat = w2 * h;
      const err = yHat - target;
      const loss = 0.5 * err * err;
      const dhDz = useRelu ? (z1 > 0 ? 1 : 0) : h * (1 - h);
      const dLdw2 = err * h;
      const dLdw1 = err * w2 * dhDz * x;
      const lr = 0.15;
      const nextW1 = w1 - lr * dLdw1;

      return {
        steps: [
          {
            label: 'Forward Pass & Squared Error Loss',
            math: `z₁ = ${z1.toFixed(2)} → h = ${h.toFixed(3)} → ŷ = ${yHat.toFixed(3)}   |   L = ½(ŷ − 1)² = ${loss.toFixed(4)}`,
            note: 'Compute activations left-to-right and measure distance to target y = 1.0.',
            highlight: 'primary',
          },
          {
            label: 'Backward Chain Rule to Layer 1 Weight w₁',
            math: `∂L/∂w₁ = (${err.toFixed(3)}) × w₂(${w2.toFixed(1)}) × φ′(${dhDz.toFixed(3)}) × x(2.0) = ${dLdw1.toFixed(4)}`,
            note:
              Math.abs(dhDz) < 0.08
                ? 'Warning: activation derivative φ′ is tiny/zero, choking the gradient reaching w₁!'
                : `Healthy local derivative φ′ = ${dhDz.toFixed(2)} carries strong error signal back to w₁ (∂L/∂w₂ = ${dLdw2.toFixed(3)}).`,
            highlight: Math.abs(dhDz) < 0.08 ? 'danger' : 'success',
          },
          {
            label: 'Apply Gradient Descent Update (α = 0.15)',
            math: `w₁_new = ${w1.toFixed(2)} − 0.15 × (${dLdw1.toFixed(4)}) = ${nextW1.toFixed(3)}`,
            note: 'Every epoch repeats Forward → Backward → Update until Loss approaches zero.',
            highlight: 'neutral',
          },
        ],
        resultBadge: Math.abs(dhDz) < 0.08 ? 'Blocked / Vanishing Gradient' : 'Strong Learning Signal',
        resultMetric: `∂L/∂w₁ = ${dLdw1.toFixed(3)}`,
        resultTone: Math.abs(dhDz) < 0.08 ? 'danger' : 'success',
        conclusion:
          Math.abs(dhDz) < 0.08
            ? 'When φ′(z₁) collapses near 0 (saturated Sigmoid or negative ReLU), weight w₁ barely updates even when Loss is high.'
            : 'The Chain Rule routes exact error credit backward so both w₁ and w₂ descend the loss surface together.',
      };
    },
  },

  107: {
    stageId: 107,
    title: 'K-Means Nearest-Centroid Assignment & Reassignment Check',
    prompt:
      'Compare how Point D = (2, 2) gets assigned before vs. after Cluster 2’s centroid moves up toward E–H.',
    inputs: [
      { key: 'mu2x', label: 'Cluster 2 Centroid X', symbol: 'μ₂ₓ', min: 2.0, max: 7.5, step: 0.5 },
      { key: 'mu2y', label: 'Cluster 2 Centroid Y', symbol: 'μ₂ᵧ', min: 1.5, max: 6.5, step: 0.5 },
    ],
    presets: [
      {
        id: 'round-1',
        title: 'Round 1 Initial μ₂(3.0, 2.0)',
        subtitle: 'Point D starts closer to Cluster 2',
        values: { mu2x: 3.0, mu2y: 2.0 },
      },
      {
        id: 'round-2',
        title: 'Round 2 Updated μ₂(6.5, 5.5)',
        subtitle: 'μ₂ jumps up → D switches to Cluster 1!',
        values: { mu2x: 6.5, mu2y: 5.5 },
      },
      {
        id: 'final',
        title: 'Converged μ₂(7.5, 6.5)',
        subtitle: 'Stable separation of {A–D} and {E–H}',
        values: { mu2x: 7.5, mu2y: 6.5 },
      },
    ],
    evaluate: (v) => {
      const dx = 2;
      const dy = 2;
      const mu1x = 1.33;
      const mu1y = 1.33;
      const mu2x = v.mu2x ?? 3.0;
      const mu2y = v.mu2y ?? 2.0;
      const d1 = Math.hypot(dx - mu1x, dy - mu1y);
      const d2 = Math.hypot(dx - mu2x, dy - mu2y);
      const assigned = d1 <= d2 ? 'Cluster 1' : 'Cluster 2';

      return {
        steps: [
          {
            label: 'Distance from Point D(2, 2) to Cluster 1 Centroid',
            math: `d(D, μ₁) = √((2 − 1.33)² + (2 − 1.33)²) = ${d1.toFixed(3)}`,
            note: 'Cluster 1 sits tightly around A, B, C in the bottom-left.',
            highlight: d1 <= d2 ? 'success' : 'neutral',
          },
          {
            label: 'Distance from Point D(2, 2) to Cluster 2 Centroid',
            math: `d(D, μ₂) = √((2 − ${mu2x.toFixed(1)})² + (2 − ${mu2y.toFixed(1)})²) = ${d2.toFixed(3)}`,
            note: 'As E, F, G, H pull μ₂ upward, distance from D to μ₂ grows rapidly.',
            highlight: d2 < d1 ? 'amber' : 'neutral',
          },
          {
            label: 'Compare & Assign to Nearest Centroid',
            math: `${Math.min(d1, d2).toFixed(3)} < ${Math.max(d1, d2).toFixed(3)}  →  D ∈ ${assigned}`,
            note: 'Points can switch clusters whenever a centroid update changes which center is nearest.',
            highlight: 'primary',
          },
        ],
        resultBadge: `D Assigned → ${assigned}`,
        resultMetric: `d₁=${d1.toFixed(2)} vs d₂=${d2.toFixed(2)}`,
        resultTone: d1 <= d2 ? 'success' : 'amber',
        conclusion:
          d1 <= d2
            ? 'Point D switches cleanly into Cluster 1 alongside A, B, C.'
            : 'Because initial μ₂(3,2) is closer to D(2,2), D temporarily joins Cluster 2 in Round 1.',
      };
    },
  },

  108: {
    stageId: 108,
    title: 'Cross-Cluster Linkage Calculator (Single, Complete, Average)',
    prompt:
      'Compare how Single, Complete, and Average linkage measure the distance between two clusters G₁ = {P, Q} and G₂ = {R, S} from their pairwise distances.',
    inputs: [
      { key: 'dpr', label: 'd(P, R)', symbol: 'd₁', min: 1, max: 10, step: 1 },
      { key: 'dqs', label: 'd(Q, S)', symbol: 'd₄', min: 1, max: 12, step: 1 },
    ],
    presets: [
      {
        id: 'slide-practice',
        title: 'Lecture Practice (min=2, max=8)',
        subtitle: 'Matches Practice Q2 from slides',
        values: { dpr: 2, dqs: 8 },
      },
      {
        id: 'outlier-spike',
        title: 'Outlier Pair Spike (max=12)',
        subtitle: 'Shows Complete Linkage sensitivity to outliers',
        values: { dpr: 2, dqs: 12 },
      },
      {
        id: 'tight-pair',
        title: 'Tight Cross-Cluster Gap',
        subtitle: 'All pairs close together',
        values: { dpr: 3, dqs: 5 },
      },
    ],
    evaluate: (v) => {
      const d1 = v.dpr ?? 2;
      const d2 = 6;
      const d3 = 4;
      const d4 = v.dqs ?? 8;
      const arr = [d1, d2, d3, d4];
      const single = Math.min(...arr);
      const complete = Math.max(...arr);
      const avg = arr.reduce((a, b) => a + b, 0) / 4;

      return {
        steps: [
          {
            label: 'Single Linkage (Minimum Cross-Cluster Pair)',
            math: `D_single = min(${arr.join(', ')}) = ${single.toFixed(2)}`,
            note: 'Uses only the closest pair — can chain groups together via a single close bridge.',
            highlight: 'primary',
          },
          {
            label: 'Complete Linkage (Maximum Cross-Cluster Pair)',
            math: `D_complete = max(${arr.join(', ')}) = ${complete.toFixed(2)}`,
            note: 'Uses only the farthest pair — favors compact groups, but one outlier spikes the distance.',
            highlight: complete >= 10 ? 'danger' : 'amber',
          },
          {
            label: 'Average Linkage (Mean of All 4 Pairs)',
            math: `D_avg = (${arr.join(' + ')}) / 4 = ${avg.toFixed(2)}`,
            note: 'Compromises smoothly between Single and Complete by averaging all cross pairs.',
            highlight: 'success',
          },
        ],
        resultBadge: `Single ${single} · Avg ${avg.toFixed(1)} · Complete ${complete}`,
        resultMetric: `Spread = ${complete - single}`,
        resultTone: complete >= 10 ? 'amber' : 'success',
        conclusion:
          'Single always gives the smallest distance, Complete gives the largest, and Average sits in between.',
      };
    },
  },
};
