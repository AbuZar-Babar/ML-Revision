import type { StagePrimer } from '@/data/primers';

export const NEW_STAGE_PRIMERS: Record<number, StagePrimer> = {
  3: {
    stageId: 3,
    intuition:
      'Real-world datasets mix wildly different units—like house area in thousands of square feet next to bedroom counts from 1 to 5. Unscaled inputs stretch loss surfaces into narrow canyons where Gradient Descent zig-zags and distance models ignore smaller features. Feature scaling puts every column on a fair playing field before training.',
    analogyTitle: 'Everyday Analogy: Comparing Height in Millimeters vs. Age in Years',
    analogyText:
      'If you measure someone’s height in millimeters (1,750) and age in years (22), a distance calculator treats a 10mm hair difference as bigger than a 5-year age gap! Standardizing converts both into "how many standard deviations above or below average," making comparisons fair.',
    formulas: [
      {
        label: '1. Z-Score Standardization (Mean 0, Std 1)',
        parts: [
          { text: 'x_std', symbolKey: 'xstd' },
          { text: ' = ( ' },
          { text: 'x', symbolKey: 'x' },
          { text: ' − ' },
          { text: 'μ', symbolKey: 'mu' },
          { text: ' ) / ' },
          { text: 'σ', symbolKey: 'sigma' },
        ],
        caption: 'Preferred default for Gradient Descent, SVM, PCA, and Neural Networks.',
      },
      {
        label: '2. Min-Max Normalization (Bounded [0, 1])',
        parts: [
          { text: 'x_norm', symbolKey: 'xnorm' },
          { text: ' = ( ' },
          { text: 'x', symbolKey: 'x' },
          { text: ' − ' },
          { text: 'x_min', symbolKey: 'minmax' },
          { text: ' ) / ( ' },
          { text: 'x_max − x_min', symbolKey: 'minmax' },
          { text: ' )' },
        ],
        caption: 'Useful when you need strict [0, 1] pixel or sensor bounds—watch out for extreme outliers.',
      },
    ],
    glossary: [
      {
        key: 'x',
        symbol: 'x',
        name: 'Raw Feature Value',
        meaning: 'Original unscaled measurement directly from your CSV column.',
        example: 'House Area x = 2,200 sq ft',
      },
      {
        key: 'mu',
        symbol: 'μ',
        name: 'Training Feature Mean',
        meaning: 'Average value of the column computed strictly on the Training Set (preventing data leakage).',
        example: 'μ = 1,794 sq ft',
      },
      {
        key: 'sigma',
        symbol: 'σ',
        name: 'Training Standard Deviation',
        meaning: 'Typical spread around the mean used to divide all features to unit scale.',
        example: 'σ = 710 sq ft',
      },
      {
        key: 'xstd',
        symbol: 'x_std',
        name: 'Standardized Z-Score',
        meaning: 'Number of standard deviations above (+) or below (−) the mean.',
        example: '(2200 − 1794) / 710 = +0.57',
      },
      {
        key: 'xnorm',
        symbol: 'x_norm',
        name: 'Normalized [0, 1] Value',
        meaning: 'Relative position between the column’s minimum (0) and maximum (1).',
        example: '(2200 − 750) / (2950 − 750) = 0.659',
      },
      {
        key: 'minmax',
        symbol: 'x_min, x_max',
        name: 'Column Bounds',
        meaning: 'Smallest and largest observed training values for that feature.',
        example: 'Area spans 750 to 2,950 sq ft',
      },
    ],
    workedExample: {
      scenario: 'Standardize a house with Area = 2,200 sq ft where training μ = 1,800 and σ = 600.',
      steps: [
        {
          label: 'Subtract Training Mean',
          math: '2200 − 1800 = +400 sq ft',
          note: 'Centers the dataset around zero.',
        },
        {
          label: 'Divide by Standard Deviation',
          math: 'x_std = +400 / 600 = +0.67',
          note: 'Now Area sits right beside standardized Bedrooms (e.g., +0.71) on a clean unit scale.',
        },
      ],
      conclusion: 'Standardized features turn elongated canyon loss surfaces into circular bowls so Gradient Descent converges in far fewer steps.',
    },
  },

  5: {
    stageId: 5,
    intuition:
      'Every model walks a tightrope between two failures: a model that is too simple misses the real pattern (High Bias / Underfitting), while an overly flexible model memorizes random training noise (High Variance / Overfitting). Regularization adds a complexity penalty λ directly to the loss function so weights stay calm and curves generalize smoothly.',
    analogyTitle: 'Everyday Analogy: Studying Principles vs. Memorizing Practice Test Answers',
    analogyText:
      'A student who barely studies (High Bias) scores poorly on both practice and final exams. A student who memorizes exact wording of 10 practice questions (High Variance) scores 100% on practice but fails slightly reworded final questions. Regularization rewards simpler explanations that actually transfer to the real exam.',
    formulas: [
      {
        label: '1. Ridge Regression (L2 Regularization)',
        parts: [
          { text: 'L_Ridge', symbolKey: 'loss' },
          { text: ' = MSE + ' },
          { text: 'λ', symbolKey: 'lambda' },
          { text: ' · Σ ' },
          { text: 'wⱼ²', symbolKey: 'l2' },
        ],
        caption: 'Shrinks all large weights smoothly toward zero—calms wild high-degree curves.',
      },
      {
        label: '2. Lasso Regression (L1 Regularization)',
        parts: [
          { text: 'L_Lasso', symbolKey: 'loss' },
          { text: ' = MSE + ' },
          { text: 'λ', symbolKey: 'lambda' },
          { text: ' · Σ ' },
          { text: '|wⱼ|', symbolKey: 'l1' },
        ],
        caption: 'Pushes weak or redundant feature weights all the way to exact 0 (automatic feature selection).',
      },
    ],
    glossary: [
      {
        key: 'loss',
        symbol: 'L_Reg',
        name: 'Regularized Objective',
        meaning: 'Balances fitting training points (MSE) against keeping weights small (Penalty).',
        example: 'Trades tiny +0.02 Train MSE for huge −4.5 Test MSE improvement',
      },
      {
        key: 'lambda',
        symbol: 'λ',
        name: 'Regularization Strength',
        meaning: 'Hyperparameter controlling penalty severity. λ = 0 turns off regularization; huge λ flattens into underfitting.',
        example: 'λ = 0.05 calms a degree-9 curve cleanly',
      },
      {
        key: 'l2',
        symbol: 'Σ wⱼ²',
        name: 'L2 Squared Penalty (Ridge)',
        meaning: 'Heavily punishes huge individual coefficients while keeping correlated features shared smoothly.',
        example: 'Weights [12, −9] incur penalty 144 + 81 = 225',
      },
      {
        key: 'l1',
        symbol: 'Σ |wⱼ|',
        name: 'L1 Absolute Penalty (Lasso)',
        meaning: 'Creates sparse solutions where weak terms drop to exact 0.000.',
        example: 'Zeros out unnecessary x⁷, x⁸, x⁹ terms automatically',
      },
    ],
    workedExample: {
      scenario: 'Compare total Ridge Loss when two models have Train MSE = 0.08, with λ = 0.05.',
      steps: [
        {
          label: 'Wild Overfit Weights [w₁ = 12, w₂ = −10]',
          math: 'L = 0.08 + 0.05·(12² + 10²) = 0.08 + 12.20 = 12.28',
          note: 'Huge penalty rejects the wildly oscillating solution.',
        },
        {
          label: 'Calm Smooth Weights [w₁ = 1.8, w₂ = −0.6]',
          math: 'L = 0.12 + 0.05·(1.8² + 0.6²) = 0.12 + 0.18 = 0.30',
          note: 'Even with slightly higher Train MSE, the calm curve wins overwhelmingly!',
        },
      ],
      conclusion: 'Always tune polynomial degree and λ using Holdout Test Error—never Train Error alone.',
    },
  },

  7: {
    stageId: 7,
    intuition:
      'Countless straight lines can separate two clusters with 100% training accuracy—so which one is best? Support Vector Machines (SVM) choose the single widest "street" (maximum margin) between classes, anchored only by the closest critical points called Support Vectors. When data is curved like concentric rings, the Kernel Trick lifts similarity into higher dimensions so a clean boundary wraps right around it.',
    analogyTitle: 'Everyday Analogy: Painting the Center Line of the Widest Highway',
    analogyText:
      'Imagine two rival neighborhoods separated by empty land. Instead of building a fence millimeters from someone’s front porch (risking mistakes on new houses), SVM builds the widest possible buffer street between the two closest border houses (the Support Vectors) and places the boundary right down the middle.',
    formulas: [
      {
        label: '1. Maximum-Margin Hyperplane & Street Width',
        parts: [
          { text: 'w·x + b = 0', symbolKey: 'hyper' },
          { text: '   |   Margin Width = ' },
          { text: '2 / ‖w‖', symbolKey: 'margin' },
          { text: '   (minimize ½‖w‖² + ' },
          { text: 'C', symbolKey: 'cparam' },
          { text: ' Σ ' },
          { text: 'ξᵢ', symbolKey: 'slack' },
          { text: ')' },
        ],
        caption: 'Smaller ‖w‖ widens the street; C controls how strictly margin violations ξᵢ are punished.',
      },
      {
        label: '2. RBF (Gaussian) Kernel Trick for Non-Linear Data',
        parts: [
          { text: 'K(x, x′)', symbolKey: 'kernel' },
          { text: ' = exp( −' },
          { text: 'γ', symbolKey: 'gamma' },
          { text: ' · ‖x − x′‖² )' },
        ],
        caption: 'Measures local radial similarity—separates concentric rings without explicit high-D coordinates.',
      },
    ],
    glossary: [
      {
        key: 'hyper',
        symbol: 'w·x + b = 0',
        name: 'Separating Hyperplane',
        meaning: 'Center decision line dividing Class +1 (score ≥ 0) from Class −1 (score < 0).',
        example: 'Gutters sit at w·x + b = +1 and w·x + b = −1',
      },
      {
        key: 'margin',
        symbol: '2 / ‖w‖',
        name: 'Geometric Margin Width',
        meaning: 'Empty safety distance between the two class gutters—maximizing this improves generalization.',
        example: 'If ‖w‖ = 0.5, street width = 2 / 0.5 = 4.0 units',
      },
      {
        key: 'cparam',
        symbol: 'C',
        name: 'Soft-Margin Regularization',
        meaning: 'Low C allows a wider street ignoring an outlier; high C forces strict classification with a narrower margin.',
        example: 'C = 0.2 ignores noisy crossover dot; C = 20 bends strictly around it',
      },
      {
        key: 'slack',
        symbol: 'ξᵢ',
        name: 'Slack Variable (Violation)',
        meaning: 'Measures how far point i trespasses inside or across the margin street (0 for safe points).',
        example: 'ξᵢ = 0 outside gutter; ξᵢ > 1 means misclassified',
      },
      {
        key: 'kernel',
        symbol: 'K(x, x′)',
        name: 'Kernel Similarity Function',
        meaning: 'Computes dot products in an implicit lifted feature space cheaply.',
        example: 'Linear, Polynomial (degree 2), or Radial Basis Function (RBF)',
      },
      {
        key: 'gamma',
        symbol: 'γ',
        name: 'RBF Kernel Bandwidth',
        meaning: 'Controls how tightly each Support Vector’s influence wraps around it (huge γ overfits islands).',
        example: 'γ = 1.2 wraps smoothly around inner ring',
      },
    ],
    workedExample: {
      scenario: 'Compare two candidate separating hyperplanes: Model A has ‖w‖ = 2.0 and Model B has ‖w‖ = 0.8 (both classify all points cleanly).',
      steps: [
        {
          label: 'Compute Model A Margin Width',
          math: 'Margin_A = 2 / 2.0 = 1.00 unit',
          note: 'Narrow clearance leaves little room for noisy test points.',
        },
        {
          label: 'Compute Model B Margin Width',
          math: 'Margin_B = 2 / 0.8 = 2.50 units',
          note: '2.5× wider street! SVM strictly prefers Model B by minimizing ½‖w‖².',
        },
      ],
      conclusion: 'Because only Support Vectors touch the +1/−1 gutters, SVM stays rock-solid even when interior points move.',
    },
  },

  101: {
    stageId: 11,
    simpleVisualMode: true,
    intuition:
      'One model can easily slip up on unusual cases. If three different models each get ~80% accuracy by making DIFFERENT mistakes, voting between them pushes accuracy much higher—even up to 100%! Copycat models making the same mistake cannot help each other.',
    analogyTitle: 'Everyday Analogy: Asking Three Different Specialists',
    analogyText:
      'Think of getting three independent opinions from a heart doctor, a radiologist, and a blood specialist. In Hard Voting everyone just raises a Yes/No hand; in Soft Voting they share confidence percentages (like 90% vs 45%), so one very confident expert can break a nervous tie.',
    formulas: [
      {
        label: 'Rule 1: Why Diversity Matters (Different Mistakes Win)',
        parts: [
          { text: 'Combine ' },
          { text: 'Different Models', symbolKey: 'div' },
          { text: ' (Line + Tree + Neighbor) so their blind spots are ' },
          { text: 'Spread Apart', symbolKey: 'err' },
          { text: ' instead of stacked on the same question.' },
        ],
        caption: 'Identical clones repeating the same mistake score zero extra gain.',
      },
      {
        label: 'Rule 2: Hard Voting vs. Soft Voting vs. Weighted Voting',
        parts: [
          { text: 'Hard Vote', symbolKey: 'hard' },
          { text: ' counts Yes/No labels, ' },
          { text: 'Soft Vote', symbolKey: 'soft' },
          { text: ' averages % confidence scores, and ' },
          { text: 'Weighted Vote', symbolKey: 'wt' },
          { text: ' gives stronger models extra voice.' },
        ],
        caption: 'Example: Scores [45%, 45%, 90%] → Hard says No (2 vs 1), but Soft averages 60% → Yes!',
      },
    ],
    glossary: [
      {
        key: 'div',
        symbol: 'Team Mix',
        name: 'Different Model Families',
        meaning: 'Mixing a smooth trend line, rule-splitting tree, and nearest-neighbor matcher.',
        example: 'Logistic Regression + Decision Tree + KNN working together',
      },
      {
        key: 'err',
        symbol: 'Spread Errors',
        name: 'Low Mistake Overlap (Diversity)',
        meaning: 'When Model A misses Question 1, Models B and C get Question 1 right.',
        example: 'Three 80% models missing different cases hit 100% together',
      },
      {
        key: 'hard',
        symbol: 'Count Hands',
        name: 'Hard Majority Voting',
        meaning: 'Each model turns its guess into Yes or No, and the majority wins.',
        example: 'Votes [Yes, No, Yes] → 2 to 1 → Yes',
      },
      {
        key: 'soft',
        symbol: 'Avg % Score',
        name: 'Soft Probability Voting',
        meaning: 'Averages each model’s confidence percentage so strong certainty counts.',
        example: 'Chances [45%, 45%, 90%] → Average = 60% → Yes!',
      },
      {
        key: 'wt',
        symbol: 'Extra Voice',
        name: 'Weighted Voting',
        meaning: 'Multiplies the most reliable model’s opinion (like counting it twice).',
        example: 'Give Neighbor model 2× voice when curved boundaries matter',
      },
    ],
    workedExample: {
      scenario: 'Three models check an email: Spam Filter [90%, 60%, 30%], and a tricky case [45%, 45%, 90%].',
      steps: [
        {
          label: 'Spam Check [90%, 60%, 30%]',
          math: 'Hard: Spam, Spam, Clean (2-1 Spam) | Soft: Average = 60% Spam',
          note: 'Both agree here because confidence leans strongly toward Spam.',
        },
        {
          label: 'Tie-Break Case [45%, 45%, 90%]',
          math: 'Hard: No, No, Yes (No wins) | Soft: Average = 60% (Yes wins!)',
          note: 'Soft Voting rescues the strong 90% signal instead of throwing it away.',
        },
      ],
      conclusion: 'Voting shines when models come from different families and Soft Voting keeps confidence intact.',
    },
  },

  102: {
    stageId: 12,
    simpleVisualMode: true,
    intuition:
      'Instead of training totally different kinds of models, Bagging builds a team of identical Decision Trees—by giving each tree its own shuffled bag of training rows drawn with replacement (put-back). That both smooths away erratic tree jumps AND leaves ~37% of rows untouched as a free check!',
    analogyTitle: 'Everyday Analogy: Drawing Tickets Out of a Hat (With Put-Back)',
    analogyText:
      'Imagine drawing 100 tickets out of a hat of 100 tickets—putting each ticket back before picking the next. Some tickets appear twice or three times, while ~37 tickets never get pulled! Each tree learns from its ~63 unique tickets and gets tested for free on the ~37 it never saw.',
    formulas: [
      {
        label: 'Rule 1: What Fits Inside Each Bootstrap Bag',
        parts: [
          { text: 'Pick N cards randomly with put-back → each tree trains on ' },
          { text: '~63% unique cards', symbolKey: 'inbag' },
          { text: ' (with duplicates) and skips ' },
          { text: '~37% Left-Out cards', symbolKey: 'oob' },
          { text: '.' },
        ],
        caption: 'Those skipped ~37% rows act as an automatic built-in practice test (Out-Of-Bag score)!',
      },
      {
        label: 'Rule 2: Why Averaging Calms Wild Trees',
        parts: [
          { text: 'Tall Flexible Trees', symbolKey: 'deep' },
          { text: ' wobble wildly on noise, so ' },
          { text: 'Averaging Many Trees', symbolKey: 'avg' },
          { text: ' cancels wiggles—unlike ' },
          { text: 'Tiny Shallow Stumps', symbolKey: 'shallow' },
          { text: ' that stay flat.' },
        ],
        caption: 'Bagging cures over-jumpy predictions, not under-powered simple models.',
      },
    ],
    glossary: [
      {
        key: 'inbag',
        symbol: '~63% In-Bag',
        name: 'Bootstrap Training Sample',
        meaning: 'Random draw of N rows with replacement; ~63% distinct rows enter a tree.',
        example: 'From [A, B, C, D, E], a random bag might be [A, D, A, B, E]',
      },
      {
        key: 'oob',
        symbol: '~37% Left Out',
        name: 'Out-Of-Bag (OOB) Free Check',
        meaning: 'Rows never picked for that tree act as a free unseen test without extra splitting.',
        example: 'If C was left out of Bag 1, Tree 1 is graded honestly on C!',
      },
      {
        key: 'deep',
        symbol: 'Tall Trees',
        name: 'Unstable High-Variance Learners',
        meaning: 'Deep trees trace every wiggle and noise bump differently on different samples.',
        example: 'Tree 1 jumps up on a noisy point; Tree 2 jumps down',
      },
      {
        key: 'avg',
        symbol: 'Team Average',
        name: 'Smoothing Out Random Noise',
        meaning: 'Averaging 20–50 parallel trees makes random opposing jumps cancel out cleanly.',
        example: '1 jumpy curve becomes 1 smooth curve when 15 trees average together',
      },
      {
        key: 'shallow',
        symbol: 'Tiny Stumps',
        name: 'Rigid High-Bias Learners',
        meaning: '1-cut stumps barely vary from bag to bag, so Bagging barely improves them.',
        example: 'Averaging 20 flat horizontal steps still gives a flat step',
      },
    ],
    workedExample: {
      scenario: 'Put 5 students {A, B, C, D, E} in a hat and draw 5 names with put-back for Tree 1 and Tree 2.',
      steps: [
        {
          label: 'Bag 1 Draw',
          math: 'Picked: [A, D, A, B, E] (4 unique = 80%) | Left out for free check: [C]',
          note: 'Tree 1 gets evaluated honestly on C because it never trained on C.',
        },
        {
          label: 'Repeat Across 20 Deep Trees',
          math: 'Single wild tree wiggles badly → Average of 20 trees follows the true curve smoothly!',
          note: 'Try toggling Deep Trees vs. Shallow Stumps in the Visual Lab next.',
        },
      ],
      conclusion: 'Bootstrap Bagging gives you free built-in validation (~37% left out) and tames noisy flexible trees.',
    },
  },

  103: {
    stageId: 13,
    simpleVisualMode: true,
    intuition:
      'Plain Bagging has one subtle flaw: if one super-loud clue exists (like tumor size in medical scans), almost every tree grabs that same loud clue at the very top—making all the trees look like copycats! Random Forest fixes this by hiding random clues at every split so trees stay creative and different.',
    analogyTitle: 'Everyday Analogy: Blindfolding Scouts to Force Fresh Ideas',
    analogyText:
      'Imagine 15 chefs judging a dish where everyone only tastes Salt first because it is strongest—every chef writes the same review. Random Forest hands each chef only 2 random ingredients per question so some discover Sweetness, Spice, or Texture too. And to tell which ingredient actually mattered, shuffle that ingredient randomly on the test dish!',
    formulas: [
      {
        label: 'Rule 1: Why Random Forest Hides Clues at Every Split',
        parts: [
          { text: 'Instead of checking all clues, each split checks only a ' },
          { text: 'Random Handful of Clues', symbolKey: 'subset' },
          { text: ' so trees stay ' },
          { text: 'Independent (Not Copycats)', symbolKey: 'decorr' },
          { text: '.' },
        ],
        caption: 'Without hiding clues, one dominant feature makes every Bagging tree split identically at the root.',
      },
      {
        label: 'Rule 2: Two Ways to Measure Which Clues Matter Most',
        parts: [
          { text: 'Counting Tree Splits', symbolKey: 'mdi' },
          { text: ' can be fooled by noisy numbers, whereas the ' },
          { text: 'Test-Set Shuffle Check', symbolKey: 'perm' },
          { text: ' drops fake clues straight to zero.' },
        ],
        caption: 'Shuffle one column on test data: real clues cause accuracy to drop sharply; fake ID columns change nothing.',
      },
    ],
    glossary: [
      {
        key: 'subset',
        symbol: 'Random Clues',
        name: 'Feature Subsampling per Split',
        meaning: 'At each branch decision, the tree picks the best cut from only a small random subset of columns.',
        example: 'With 30 columns, try only ~5 random columns at each split',
      },
      {
        key: 'decorr',
        symbol: 'No Copycats',
        name: 'Making Trees Independent',
        meaning: 'When dominant Clue #1 sits hidden during some splits, Clues #2 and #3 build diverse trees.',
        example: 'Tree 1 starts with Age, Tree 2 with Blood Pressure, Tree 3 with Glucose',
      },
      {
        key: 'mdi',
        symbol: 'Split Count',
        name: 'Training Impurity Importance',
        meaning: 'Quick score built from training splits—but easily fooled by continuous random IDs with many cut points.',
        example: 'A random badge number 1–1000 can sneakily rack up training splits!',
      },
      {
        key: 'perm',
        symbol: 'Shuffle Test',
        name: 'Permutation Importance (Reliable)',
        meaning: 'Randomly scrambles one test column at a time and measures how much accuracy actually falls.',
        example: 'Scrambling "Random ID" keeps test accuracy flat (~0% real importance!)',
      },
    ],
    workedExample: {
      scenario: 'Dataset has 3 real clues plus 1 noisy random badge number (1..1000). Compare Plain Bagging vs. Random Forest.',
      steps: [
        {
          label: 'Plain Bagging vs. Random Forest Root Splits',
          math: 'Bagging: Tree 1, 2, 3 all start with Clue #1 | RF: Tree 1 uses Clue #1, Tree 2 uses Clue #2, Tree 3 uses Clue #3',
          note: 'Diverse trees do not repeat the same errors when voted together.',
        },
        {
          label: 'Exposing the Fake Random Column',
          math: 'Training Split Count says Badge # = 28% important! | Test Shuffle Check drops Badge # → 0%!',
          note: 'Always double-check feature rankings with Permutation Importance on unseen data.',
        },
      ],
      conclusion: 'Random Forest = Bagging + Random Feature Subsets—giving you independent trees and reliable shuffle-tested feature insights.',
    },
  },

  104: {
    stageId: 14,
    simpleVisualMode: true,
    intuition:
      'Bagging and Random Forest train all trees independently at the same time. AdaBoost takes the opposite approach: helpers work ONE AFTER ANOTHER like a relay team. Whenever Helper #1 misses certain hard examples, AdaBoost puts a bigger spotlight on those missed examples so Helper #2 focuses straight on them!',
    analogyTitle: 'Everyday Analogy: Highlighting Flashcards You Got Wrong',
    analogyText:
      'Think of studying 50 flashcards. After Quiz 1, you shrink the 40 easy cards you nailed and double the size of the 10 cards you missed—so Tutor #2 drills mostly on those 10 tricky cards! Just beware: if 5 cards had misprinted wrong answers, Tutor #2 might obsess over the typos.',
    formulas: [
      {
        label: 'Rule 1: How Each Round Spotlights Mistakes',
        parts: [
          { text: 'Start equal → fit a ' },
          { text: 'Tiny 1-Cut Stump', symbolKey: 'stump' },
          { text: ' → grow the size of ' },
          { text: 'Missed Examples', symbolKey: 'spotlight' },
          { text: ' so the next stump focuses there.' },
        ],
        caption: 'Notice in the Visual Lab how misclassified dots physically swell larger between rounds!',
      },
      {
        label: 'Rule 2: Who Gets a Loud Voice—and When Noise Hurts',
        parts: [
          { text: 'Accurate Helpers', symbolKey: 'voice' },
          { text: ' earn loud votes (50/50 coin flips get zero voice), but ' },
          { text: 'Wrong Training Labels', symbolKey: 'noise' },
          { text: ' can pull later rounds off track.' },
        ],
        caption: 'Turning down the step speed helps protect AdaBoost from chasing isolated label typos.',
      },
    ],
    glossary: [
      {
        key: 'stump',
        symbol: '1-Cut Stump',
        name: 'Simple Weak Learner',
        meaning: 'A tiny tree with only one question (like Weight > 150g?). Alone it makes plenty of errors, together it shines.',
        example: 'Round 1 cuts vertically; Round 2 cuts horizontally',
      },
      {
        key: 'spotlight',
        symbol: 'Bigger Dots',
        name: 'Raising Weight on Mistakes',
        meaning: 'Every point missed in the current round gets weighted heavier before training the next stump.',
        example: 'With 20% error rate, missed examples count 2× as much next round',
      },
      {
        key: 'voice',
        symbol: 'Expert Voice',
        name: 'Helper Voting Power',
        meaning: 'Better-scoring stumps earn louder final votes; a random 50% coin-flip helper is ignored (0% vote).',
        example: '90% right helper outweighs 55% hesitant helper',
      },
      {
        key: 'noise',
        symbol: 'Typo Trap',
        name: 'Sensitivity to Bad Labels',
        meaning: 'If an example has a wrong label, AdaBoost keeps spotlighting it harder until later stumps bend around the typo.',
        example: 'Random Forest ignores 10% typos cleanly; AdaBoost can lose test accuracy',
      },
    ],
    workedExample: {
      scenario: 'Train AdaBoost round by round on 10 examples (clean vs. 1 misprinted label).',
      steps: [
        {
          label: 'Round 1 → Round 2 Spotlight',
          math: 'Stump 1 misses 2 dots out of 10 (80% right) → Those 2 dots double in visual weight!',
          note: 'Stump 2 shifts its 1-cut split straight through the heavy pair to rescue them.',
        },
        {
          label: 'When 10% of Labels Are Typos',
          math: 'Later stumps keep chasing the wrong-label dots → Train climbs, Unseen Test dips!',
          note: 'Toggle Label Noise ON in the Visual Lab to watch this happen live.',
        },
      ],
      conclusion: 'AdaBoost turns weak one-cut helpers into an accurate relay team—just watch out for mislabeled noisy outliers.',
    },
  },

  105: {
    stageId: 15,
    simpleVisualMode: true,
    intuition:
      'Gradient Boosting uses teamwork in an even simpler, super-practical way: start with an average guess, look at how far off every prediction still is (the leftover error gap), and train each new tiny tree specifically to close part of that gap! XGBoost supercharges this with smart safety brakes so tiny trees never over-fit noise.',
    analogyTitle: 'Everyday Analogy: Adjusting Golf Putts Closer to the Hole',
    analogyText:
      'Suppose a house is worth $300k. Shot #1 (the average) lands at $200k—you are $100k short. Instead of hitting a blind full-strength swing from the tee, Shot #2 simply tries to fix that remaining $100k gap gently (+$50k → now $250k, gap drops to $50k). Shot #3 closes part of $50k, and so on!',
    formulas: [
      {
        label: 'Rule 1: Predict the Leftover Gap, Not the Original Answer',
        parts: [
          { text: 'Start at ' },
          { text: 'Average Guess', symbolKey: 'base' },
          { text: ' → measure ' },
          { text: 'Leftover Error Gap', symbolKey: 'gap' },
          { text: ' → add a new tree multiplied by a ' },
          { text: 'Cautious Step Size', symbolKey: 'step' },
          { text: '.' },
        ],
        caption: 'Taking small cautious steps (like 10%–30% at a time) lets hundreds of tiny fixes glide onto the right curve smoothly.',
      },
      {
        label: 'Rule 2: XGBoost Safety Brakes & Early Stopping',
        parts: [
          { text: 'XGBoost adds ' },
          { text: 'Safety Brakes', symbolKey: 'xgb' },
          { text: ' on giant leaf jumps, ' },
          { text: 'Row Subsampling', symbolKey: 'sub' },
          { text: ', and ' },
          { text: 'Early Stopping', symbolKey: 'early' },
          { text: ' before memorizing noise.' },
        ],
        caption: 'Unlike Random Forest, adding too many unbraked boosting trees CAN overfit—safety guards stop that!',
      },
    ],
    glossary: [
      {
        key: 'base',
        symbol: 'Start Guess',
        name: 'Initial Baseline Prediction',
        meaning: 'Begins with one simple guess (e.g. average house price across training homes).',
        example: 'Start every house estimate at $200k before Tree 1 begins',
      },
      {
        key: 'gap',
        symbol: 'Leftover Gap',
        name: 'Residual Error to Fix',
        meaning: 'How much too low or too high the current prediction still is compared to the real answer.',
        example: 'Real $300k − Guess $200k = +$100k gap left for Tree 1 to trim',
      },
      {
        key: 'step',
        symbol: 'Step Size',
        name: 'Learning Rate (Cautiousness)',
        meaning: 'Controls how aggressively each new tree adjusts predictions (e.g., 10% gentle nudge vs 100% giant leap).',
        example: 'Small 10% steps generalize cleanly; huge 100% leaps chase outliers',
      },
      {
        key: 'xgb',
        symbol: 'XGBoost Brake',
        name: 'Built-in Complexity Penalty',
        meaning: 'Shrinks wild jumps when a leaf only holds a few noisy houses and refuses tiny useless splits.',
        example: 'Prefers simple 2-cut tree with small gap over over-complex 8-cut tree',
      },
      {
        key: 'sub',
        symbol: '80% Peek',
        name: 'Stochastic Row Subsampling',
        meaning: 'Trains each sequential tree on ~80% random rows so single noisy examples cannot dominate.',
        example: 'Blends Bagging randomness into Gradient Boosting!',
      },
      {
        key: 'early',
        symbol: 'Auto-Stop',
        name: 'Early Stopping on Validation',
        meaning: 'Watches a validation test and stops adding trees as soon as test accuracy plateaus.',
        example: 'Stops automatically around 40 trees instead of overfitting at 500',
      },
    ],
    workedExample: {
      scenario: 'Houses worth [$200k, $300k, $400k]. Start at average = $300k, so leftover gaps are [−$100k, $0k, +$100k].',
      steps: [
        {
          label: 'Round 1 With Cautious Step Size (50%)',
          math: 'Tree suggests [−$80k, $0k, +$80k] × 50% step = adjusts by [−$40k, $0k, +$40k]',
          note: 'New predictions: [$260k, $300k, $340k] — gaps already shrank cleanly without jumping past targets!',
        },
        {
          label: 'XGBoost Safety Guard on Small Noisy Leaf',
          math: 'Without guard: leaf tries jumping +$260k | With XGBoost brake: damped safely to +$100k',
          note: 'That extra damping prevents one unusual house from ruining test predictions.',
        },
      ],
      conclusion: 'Gradient Boosting closes errors step-by-step, and XGBoost adds the safety brakes and speed that make it a tabular champion.',
    },
  },

  106: {
    stageId: 16,
    simpleVisualMode: true,
    intuition:
      'In Voting (Ch. 11), every model got a fixed vote. Stacking goes one step further: it trains a smart Level-2 Manager model to learn WHICH helpers to trust most! The catch? Helpers must be graded fairly on unseen folds (Out-of-Fold)—never on training answers they already memorized.',
    analogyTitle: 'Everyday Analogy: Hiring a Team Manager Fairly',
    analogyText:
      'Imagine a Student Tree memorized the exact practice sheet (100% score!), while Neighbor & Line scored 85% honestly. If your Manager hires based on that memorized sheet, it fires Neighbor & Line and fails the real exam! Grading everyone on unseen practice rounds (Stacking or Holdout Blending) reveals who actually generalizes.',
    formulas: [
      {
        label: 'Rule 1: Why Stacking Needs Fair Practice Folds (No Cheating!)',
        parts: [
          { text: 'Never feed ' },
          { text: 'Memorized Training Guesses', symbolKey: 'leak' },
          { text: ' to the Manager! Split data into rotating rounds (' },
          { text: 'Out-of-Fold Stacking', symbolKey: 'stack' },
          { text: ') or one quiet quiz (' },
          { text: 'Holdout Blending', symbolKey: 'blend' },
          { text: ').' },
        ],
        caption: 'Stacking uses 100% of training rows fairly via rotating CV folds; Blending holds back ~25–30% for a faster single quiz.',
      },
      {
        label: 'Rule 2: How to Pick Between All 6 Ensemble Strategies Fairly',
        parts: [
          { text: 'Match strategy to your dataset using ' },
          { text: 'Repeated Fair Testing', symbolKey: 'cv' },
          { text: ': ' },
          { text: 'Random Forest', symbolKey: 'rf' },
          { text: ' for messy/noisy data, ' },
          { text: 'XGBoost', symbolKey: 'gb' },
          { text: ' for top accuracy, Stacking for maximum blend.' },
        ],
        caption: 'Always judge strategies across multiple rotated splits—never from one lucky train/test coin toss.',
      },
    ],
    glossary: [
      {
        key: 'leak',
        symbol: 'No Peeking',
        name: 'Information Leakage Trap',
        meaning: 'Judging base helpers on the same rows they just trained on makes overfit models look unbeatable.',
        example: 'Overfit tree looks 100% right in training, then drops to 72% on real tests',
      },
      {
        key: 'stack',
        symbol: 'Fold-by-Fold',
        name: 'Out-of-Fold Stacking',
        meaning: 'Trains helpers on 4 parts and predicts on the 5th rotating unseen part so every row gets an honest meta-clue.',
        example: 'Full training set helps train both base helpers and the Manager!',
      },
      {
        key: 'blend',
        symbol: 'Quiet Quiz',
        name: 'Holdout Blending',
        meaning: 'Simpler & faster cousin of Stacking: splits off one 25–30% quiz set strictly for teaching the Manager.',
        example: 'Faster to run, though base helpers train on slightly fewer rows',
      },
      {
        key: 'cv',
        symbol: 'Fair Scorecard',
        name: 'Repeated Stratified CV',
        meaning: 'Tests all 6 algorithms across identical repeated splits (with preprocessing sealed inside Pipelines).',
        example: '5 folds × 3 repeats = 15 fair exams instead of 1 lucky split',
      },
      {
        key: 'rf',
        symbol: 'Safe All-Rounder',
        name: 'When to Pick RF / Bagging',
        meaning: 'Hard to break, safe with wrong labels, great out-of-the-box with almost zero tuning.',
        example: 'First strong tabular baseline on messy or noisy datasets',
      },
      {
        key: 'gb',
        symbol: 'Accuracy Champ',
        name: 'When to Pick GBDT / XGBoost',
        meaning: 'Highest clean tabular accuracy when you tune cautious step sizes & early stopping.',
        example: 'Structured business tables, Kaggle competitions, pricing',
      },
    ],
    workedExample: {
      scenario: 'Three helpers predict Loan Approval: Rules (80%), Neighbor (60%), Pattern (90%). Compare Stacking vs. Cheating.',
      steps: [
        {
          label: 'Manager Reads Honest Out-of-Fold Guesses',
          math: 'Pattern earns highest trust weight → Combined confidence hits ~71% → Approved!',
          note: 'If Pattern drops to 20% warning, Manager flips Decision to Caution (~38%) automatically.',
        },
        {
          label: 'Picking the Winner Across All 6 Strategies',
          math: 'Small/diverse models → Voting | Noisy data → RF | Max accuracy → XGBoost/Stacking',
          note: 'Compare all 6 side-by-side in Tab 2 of Chapter 16’s Visual Lab.',
        },
      ],
      conclusion: 'Keep meta-features strictly out-of-sample, and use repeated splits to pick the simplest ensemble that wins reliably.',
    },
  },

  12: {
    stageId: 12,
    intuition:
      'High-dimensional datasets often contain redundant, correlated measurements (like height in cm and shoe size, or nearby sensor pixels). Principal Component Analysis (PCA) rotates your coordinate axes to line up with the directions of maximum spread (variance)—allowing you to drop tiny noisy axes while preserving nearly all the original information.',
    analogyTitle: 'Everyday Analogy: Taking the Best Camera Angle of a 3D Statue',
    analogyText:
      'If you photograph a long pencil head-on from the tip, it collapses into a tiny dot—almost all information is lost. Rotating your camera to capture the pencil lengthwise (Principal Component 1) preserves 99% of its shape in a single flat photo.',
    formulas: [
      {
        label: '1. Covariance Eigenvalue Equation',
        parts: [
          { text: 'Σ', symbolKey: 'cov' },
          { text: ' · ' },
          { text: 'v_k', symbolKey: 'vec' },
          { text: ' = ' },
          { text: 'λ_k', symbolKey: 'eig' },
          { text: ' · ' },
          { text: 'v_k', symbolKey: 'vec' },
        ],
        caption: 'Eigenvector v₁ points along maximum variance; eigenvalue λ₁ equals the exact variance captured along it.',
      },
      {
        label: '2. Explained Variance Ratio (Information Kept)',
        parts: [
          { text: 'EVR₁', symbolKey: 'evr' },
          { text: ' = ' },
          { text: 'λ₁', symbolKey: 'eig' },
          { text: ' / ( λ₁ + λ₂ + ... + λ_d )   |   Projection: ' },
          { text: 'z', symbolKey: 'proj' },
          { text: ' = (x − μ) · v₁' },
        ],
        caption: 'Maximizing projected variance automatically minimizes perpendicular squared reconstruction error.',
      },
    ],
    glossary: [
      {
        key: 'cov',
        symbol: 'Σ',
        name: 'Feature Covariance Matrix',
        meaning: 'Measures how pairs of centered features vary together (diagonal = variances, off-diagonal = correlation).',
        example: 'Positive off-diagonal c_xy means x and y rise together diagonally',
      },
      {
        key: 'vec',
        symbol: 'v₁, v₂',
        name: 'Principal Component Axes',
        meaning: 'Orthogonal unit eigenvectors forming the new rotated coordinate frame.',
        example: 'v₁ = [0.83, 0.56] aligns along the 34° diagonal cloud',
      },
      {
        key: 'eig',
        symbol: 'λ₁, λ₂',
        name: 'Eigenvalues (Captured Variance)',
        meaning: 'Exact variance of data points projected onto each principal component axis.',
        example: 'λ₁ = 3.80, λ₂ = 0.20 → PC1 holds 95% of total spread',
      },
      {
        key: 'evr',
        symbol: 'EVR',
        name: 'Explained Variance Ratio',
        meaning: 'Percentage of total information preserved when compressing down to the top k axes.',
        example: 'Keeping PC1 alone retains 95% of variance while cutting dimensions by 50%',
      },
      {
        key: 'proj',
        symbol: 'z',
        name: '1D Compressed Coordinate',
        meaning: 'Single scalar score locating a point along Principal Component 1.',
        example: 'z = (x − μ)·v₁ replaces two correlated features with one clean coordinate',
      },
    ],
    workedExample: {
      scenario: 'A standardized 2D sensor dataset has covariance eigenvalues λ₁ = 3.60 and λ₂ = 0.40.',
      steps: [
        {
          label: 'Sum Total Variance',
          math: 'Total Var = λ₁ + λ₂ = 3.60 + 0.40 = 4.00',
          note: 'Total spread across both original dimensions.',
        },
        {
          label: 'Compute PC1 Explained Variance Ratio',
          math: 'EVR₁ = 3.60 / 4.00 = 0.90 (90.0%)',
          note: 'Dropping PC2 cuts storage in half while keeping 90% of the data structure!',
        },
      ],
      conclusion: 'Because total distance is fixed by Pythagoras, the axis maximizing variance is simultaneously the axis minimizing reconstruction error.',
    },
  },

  13: {
    stageId: 13,
    intuition:
      'A single artificial neuron (Perceptron) computes a weighted sum and draws one straight boundary—meaning it fails completely on diagonally opposed patterns like XOR. Stacking a Hidden Layer with a non-linear activation function (like ReLU, Sigmoid, or Tanh) lets intermediate neurons learn simple sub-features and bend feature space so the output neuron can separate complex shapes cleanly.',
    analogyTitle: 'Everyday Analogy: Folding a Sheet of Paper Before Making One Straight Cut',
    analogyText:
      'Try separating two red corners from two blue corners on a flat square sheet of paper using a single straight scissor cut—it is impossible! A hidden layer with non-linear activations folds the paper first so the two blue corners touch, letting the final output neuron slice them cleanly in one straight cut.',
    formulas: [
      {
        label: '1. Hidden Layer Forward Pass (Non-Linear Feature Transform)',
        parts: [
          { text: 'h_j', symbolKey: 'hidden' },
          { text: ' = ' },
          { text: 'φ', symbolKey: 'act' },
          { text: '( ' },
          { text: 'w_j·x + b_j', symbolKey: 'lin' },
          { text: ' )   where   ReLU(z) = max(0, z)' },
        ],
        caption: 'Without non-linear φ(·), stacked layers collapse mathematically into one plain linear line.',
      },
      {
        label: '2. Output Layer Combination',
        parts: [
          { text: 'ŷ', symbolKey: 'out' },
          { text: ' = σ( ' },
          { text: 'v₁·h₁ + v₂·h₂ + c', symbolKey: 'outw' },
          { text: ' )' },
        ],
        caption: 'Combines transformed hidden features h₁ (OR-like) and h₂ (AND-like) to solve XOR.',
      },
    ],
    glossary: [
      {
        key: 'lin',
        symbol: 'z = w·x + b',
        name: 'Pre-Activation Linear Sum',
        meaning: 'Weighted evidence entering an artificial neuron before non-linear activation.',
        example: 'z₁ = 1·x₁ + 1·x₂ − 0.5',
      },
      {
        key: 'act',
        symbol: 'φ(z)',
        name: 'Activation Function',
        meaning: 'Non-linear bend (ReLU, Tanh, Sigmoid) enabling neural networks to approximate any curved function.',
        example: 'ReLU(−0.5) = 0, ReLU(+1.5) = +1.5',
      },
      {
        key: 'hidden',
        symbol: 'h₁, h₂',
        name: 'Hidden Layer Activations',
        meaning: 'Learned intermediate representations (for XOR: h₁ detects "at least one 1", h₂ detects "both 1").',
        example: 'Input (1, 1) maps to h₁ = 1.5, h₂ = 0.5',
      },
      {
        key: 'outw',
        symbol: 'v₁, v₂, c',
        name: 'Output Layer Weights & Bias',
        meaning: 'Weighs each hidden neuron positively or negatively to emit the final decision score.',
        example: '6·h₁ − 12·h₂ turns ON for (1,0)/(0,1) and cancels out for (1,1)',
      },
      {
        key: 'out',
        symbol: 'ŷ',
        name: 'Network Output Probability',
        meaning: 'Final prediction after passing the output score through Sigmoid.',
        example: 'ŷ = 0.96 for (0, 1) and ŷ = 0.04 for (1, 1)',
      },
    ],
    workedExample: {
      scenario: 'Trace XOR input (x₁ = 1, x₂ = 1) through two ReLU hidden neurons h₁ = ReLU(x₁+x₂−0.5) and h₂ = ReLU(x₁+x₂−1.5).',
      steps: [
        {
          label: 'Compute Hidden Neurons',
          math: 'h₁ = ReLU(1 + 1 − 0.5) = 1.5   |   h₂ = ReLU(1 + 1 − 1.5) = 0.5',
          note: 'Both hidden neurons activate because both inputs are 1.',
        },
        {
          label: 'Combine at Output Neuron',
          math: 'z_out = 6(1.5) − 12(0.5) − 1.2 = 9.0 − 6.0 − 1.2 = +1.8? Wait: with v₁=4, v₂=−10, c=−1 → 6 − 5 − 1 = 0',
          note: 'The negative weight on h₂ subtracts out the (1, 1) case while leaving (1, 0) and (0, 1) positive!',
        },
      ],
      conclusion: 'Non-linear hidden neurons fold the diagonally opposed (1, 1) corner back next to (0, 0) so the output layer separates XOR cleanly.',
    },
  },

  14: {
    stageId: 14,
    intuition:
      'Training a multi-layer neural network poses a deep question: when the final prediction is wrong, how much blame belongs to a weight buried two or ten layers earlier? Backpropagation answers this using the Calculus Chain Rule—passing error gradients backward layer by layer so every weight knows its exact downhill direction.',
    analogyTitle: 'Everyday Analogy: Tracing a Factory Defect Back Down the Assembly Line',
    analogyText:
      'If a finished car misses inspection (Loss), the inspector first tells the final painter how far off the finish is (∂L/∂w₂). The painter multiplies that signal by how sensitive their step was to the metal prep station (∂ŷ/∂h · ∂h/∂w₁) and passes exact correction instructions upstream.',
    formulas: [
      {
        label: '1. Chain Rule Backpropagation to Early Weight w₁',
        parts: [
          { text: '∂L / ∂w₁', symbolKey: 'dw1' },
          { text: ' = ' },
          { text: '(∂L / ∂ŷ)', symbolKey: 'dldy' },
          { text: ' · ' },
          { text: '(∂ŷ / ∂h)', symbolKey: 'dydh' },
          { text: ' · ' },
          { text: '(∂h / ∂z₁)', symbolKey: 'dhdz' },
          { text: ' · ' },
          { text: 'x', symbolKey: 'xin' },
        ],
        caption: 'Each backward hop simply multiplies the incoming gradient by its local derivative.',
      },
      {
        label: '2. Gradient Descent Parameter Update',
        parts: [
          { text: 'w_new', symbolKey: 'wupd' },
          { text: ' = w_old − ' },
          { text: 'α', symbolKey: 'lr' },
          { text: ' · (∂L / ∂w)' },
        ],
        caption: 'Watch out for Vanishing Gradients: Sigmoid has max ∂h/∂z₁ = 0.25, whereas positive ReLU keeps ∂h/∂z₁ = 1.0.',
      },
    ],
    glossary: [
      {
        key: 'dldy',
        symbol: '∂L / ∂ŷ',
        name: 'Output Error Signal',
        meaning: 'For squared loss L = ½(ŷ − y)², simply equals (ŷ − y).',
        example: 'Pred 0.40 − Target 1.00 = −0.60',
      },
      {
        key: 'dydh',
        symbol: '∂ŷ / ∂h',
        name: 'Output Weight Bridge (= w₂)',
        meaning: 'Routes blame from the output back to hidden activation h proportional to connection strength w₂.',
        example: 'If w₂ = 0.80, hidden unit h receives 80% of the output signal',
      },
      {
        key: 'dhdz',
        symbol: '∂h / ∂z₁',
        name: 'Local Activation Slope',
        meaning: 'Derivative of ReLU (1 if z₁>0 else 0) or Sigmoid (s·(1−s) ≤ 0.25).',
        example: 'Multiplying ≤0.25 across many Sigmoid layers causes Vanishing Gradients',
      },
      {
        key: 'xin',
        symbol: 'x',
        name: 'Upstream Input Multiplier',
        meaning: 'Local derivative ∂z₁/∂w₁ = x—larger inputs produce proportionally larger weight updates.',
        example: 'If x = 2.0, weight w₁ sees twice the gradient of x = 1.0',
      },
      {
        key: 'dw1',
        symbol: '∂L / ∂w₁',
        name: 'Hidden Weight Gradient',
        meaning: 'Total sensitivity of final Loss to tiny nudges in the first-layer weight w₁.',
        example: 'Negative gradient tells Gradient Descent to increase w₁',
      },
      {
        key: 'lr',
        symbol: 'α',
        name: 'Learning Rate',
        meaning: 'Controls how aggressively weights update each epoch after backpropagation.',
        example: 'α = 0.15 drives loss cleanly toward 0.00 in ~15 epochs',
      },
      {
        key: 'wupd',
        symbol: 'w_new',
        name: 'Updated Network Weight',
        meaning: 'New parameter ready for the next training epoch.',
        example: 'w₁ ← 0.50 − (0.15)(−0.96) = 0.644',
      },
    ],
    workedExample: {
      scenario: 'Trace one Chain-Rule backward pass with x = 2, target y = 1, w₁ = 0.5, w₂ = 0.8 (ReLU, biases 0).',
      steps: [
        {
          label: 'Forward Pass',
          math: 'z₁ = 0.5(2) = 1.0 → h = ReLU(1.0) = 1.0 → ŷ = 0.8(1.0) = 0.80',
          note: 'Prediction 0.80 is 0.20 below target 1.00 (Loss = ½(−0.20)² = 0.02).',
        },
        {
          label: 'Chain Rule Backward to w₁',
          math: '∂L/∂w₁ = (0.80 − 1.00) × 0.8 × 1.0 × 2.0 = −0.32',
          note: 'With α = 0.2, w₁ updates to 0.50 − 0.2(−0.32) = 0.564, raising ŷ closer to 1.0!',
        },
      ],
      conclusion: 'Every modern deep learning framework (PyTorch, TensorFlow) automates this exact Chain Rule across millions of weights.',
    },
  },
};
