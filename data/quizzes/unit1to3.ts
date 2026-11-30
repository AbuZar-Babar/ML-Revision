import type { QuizQuestion } from '@/data/chapterQuizzes';

export const UNIT_1_TO_3_QUIZZES: Record<number, QuizQuestion[]> = {
  1: [
    {
      id: 'ch1-q1',
      tag: 'Decision Geometry',
      question:
        'A linear fruit classifier uses z = 0.08·weight + 0.12·redness − 18.0 (predicts Apple if z ≥ 0, else Citrus). For a 150 g fruit, what is the exact minimum redness percentage needed to be classified as an Apple?',
      options: [
        {
          id: 'A',
          text: '33.3%',
          feedback:
            'Trap: 0.08×150 = 12, leaving 6; dividing 6 by 0.18 instead of 0.12 gives 33.3%.',
        },
        {
          id: 'B',
          text: '50.0%',
          feedback:
            'Correct: 0.08(150) + 0.12(r) − 18 = 0 simplifies to 12 + 0.12r = 18, so r = 6 / 0.12 = 50.0%.',
        },
        {
          id: 'C',
          text: '62.5%',
          feedback:
            'Trap: 62.5% comes from dividing 18 − 12 by 0.096 or swapping the two weights.',
        },
        {
          id: 'D',
          text: '75.0%',
          feedback:
            'Trap: 75% would ignore the contribution of 150 g weight (0.08 × 150 = 12) or misplace the sign on b.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Set z = 0 with weight = 150 and solve for redness.',
      explanation:
        'Unlike a rigid single-feature threshold (if redness ≥ 55), a learned linear boundary trades off weight and redness simultaneously: a heavier 150 g fruit only needs 50% redness to cross z = 0.',
    },
    {
      id: 'ch1-q2',
      tag: 'Metric Trap',
      question:
        'Your warehouse sorts 96 Apples and 4 Rare Limes. A coworker writes `def predict(x): return "Apple"` (zero ML!) and brags it scores 96% accuracy. Why is raw accuracy misleading here, and what metric exposes the failure?',
      options: [
        {
          id: 'A',
          text: 'Accuracy is fine; 96% proves the dataset needs more Apples to hit 99%.',
          feedback:
            'Trap: Adding more Apples increases class imbalance and hides the Rare Lime failure even more.',
        },
        {
          id: 'B',
          text: 'Training MSE would be high, which immediately catches the bug.',
          feedback:
            'Trap: MSE is for continuous targets; discrete accuracy already hides the minority class failure.',
        },
        {
          id: 'C',
          text: 'The trivial rule gets 0% Recall on Rare Limes; per-class Recall / F1-score or Confusion Matrix exposes it.',
          feedback:
            'Correct: A constant majority-class baseline scores high accuracy under 96:4 imbalance while achieving 0% minority-class Recall.',
        },
        {
          id: 'D',
          text: 'If you switch to LogisticRegression, accuracy will drop below 50%.',
          feedback:
            'Trap: A learned classifier does not inherently drop below 50%—it tries to separate both classes.',
        },
      ],
      correctOptionId: 'C',
      hint: 'Check what happens specifically to the 4 Rare Limes in the Confusion Matrix.',
      explanation:
        'Class imbalance makes overall accuracy deceptive. Always inspect per-class Recall, Precision, or F1 alongside a Confusion Matrix when minority classes matter.',
    },
    {
      id: 'ch1-q3',
      tag: 'Spurious Correlation',
      question:
        'A fruit classifier trained on `[weight, redness, crate_id]` gets 99.8% validation accuracy in the lab, then collapses to 52% in production. Inspection shows Apples happened to arrive in even-numbered crates during collection. What happened?',
      options: [
        {
          id: 'A',
          text: 'Target leakage / spurious shortcut: the model latched onto crate_id instead of physical fruit traits.',
          feedback:
            'Correct: crate_id correlated accidentally with labels in the training batch but carries zero causal signal in production.',
        },
        {
          id: 'B',
          text: 'The learning rate was too small, so the weights never finished converging.',
          feedback:
            'Trap: Slow convergence hurts training accuracy too—here validation accuracy was 99.8%.',
        },
        {
          id: 'C',
          text: 'The feature matrix X had too few rows for NumPy floating-point precision.',
          feedback:
            'Trap: Floating-point precision does not cause a 99.8% → 52% distribution collapse.',
        },
        {
          id: 'D',
          text: 'LogisticRegression failed because crate_id was an integer instead of a float.',
          feedback:
            'Trap: Numeric dtypes do not explain why lab validation was 99.8% and production dropped to 52%.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Ask which feature changed distribution between the lab collection and the live warehouse.',
      explanation:
        'ML optimizers greedily exploit any predictive correlation in training data—including leaky IDs, timestamps, or collection artifacts that vanish at deployment.',
    },
    {
      id: 'ch1-q4',
      tag: 'Expressiveness Limit',
      question:
        'Suppose 2D fruit samples sit at corners: (0,0)=Apple, (1,1)=Apple, (0,1)=Citrus, (1,0)=Citrus. Can ANY single learned linear boundary `w₁x₁ + w₂x₂ + b = 0` achieve 100% accuracy here?',
      options: [
        {
          id: 'A',
          text: 'Yes—gradient descent will find a diagonal line separating the two Apples from the two Citruses.',
          feedback:
            'Trap: Opposite corners cannot be separated by any single straight line (classic XOR geometry).',
        },
        {
          id: 'B',
          text: 'Yes—if you increase the training epochs and use a smaller learning rate.',
          feedback:
            'Trap: Optimization settings cannot overcome a geometric impossibility in the hypothesis class.',
        },
        {
          id: 'C',
          text: 'No—this is linearly inseparable (XOR), so any single straight line gets at most 75% (3 of 4 points).',
          feedback:
            'Correct: No single hyperplane can isolate diagonally opposite corners; you need non-linear features, kernels, trees, or hidden layers.',
        },
        {
          id: 'D',
          text: 'No—because binary labels {0, 1} cannot be learned by linear weights.',
          feedback:
            'Trap: Linear boundaries easily separate linearly separable binary classes; the issue here is the diagonal XOR layout.',
        },
      ],
      correctOptionId: 'C',
      hint: 'Try drawing one straight line on a square that puts (0,0) and (1,1) on one side and (0,1) and (1,0) on the other.',
      explanation:
        'A linear model outperforms axis-aligned rules on tilted linear cuts, yet still draws a single hyperplane—making non-linear models essential for XOR-like patterns.',
    },
  ],
  2: [
    {
      id: 'ch2-q1',
      tag: 'Bellman Math Trap',
      question:
        'In the 4×4 Q-Learning Gridworld, current estimate `Q(s, Right) = 2.0`, learning rate `α = 0.5`, discount `γ = 0.9`, immediate step reward `r = −0.2`, and the next state `s′` has `max_a′ Q(s′, a′) = 8.0`. What is the updated `Q(s, Right)`?',
      snippet: 'Q(s,a) ← Q(s,a) + α · [ r + γ · max Q(s′,a′) − Q(s,a) ]',
      options: [
        {
          id: 'A',
          text: '4.5',
          feedback:
            'Correct: Target = −0.2 + 0.9(8.0) = 7.0; TD error = 7.0 − 2.0 = 5.0; Q_new = 2.0 + 0.5(5.0) = 4.5.',
        },
        {
          id: 'B',
          text: '7.0',
          feedback:
            'Trap: 7.0 is the full TD target (r + γ·max Q), ignoring α = 0.5 and the prior Q = 2.0.',
        },
        {
          id: 'C',
          text: '5.5',
          feedback:
            'Trap: Adding 0.5 × 7.0 directly to 2.0 forgets to subtract the old Q(s,a) = 2.0 inside the TD error.',
        },
        {
          id: 'D',
          text: '4.6',
          feedback:
            'Trap: 4.6 comes from dropping the negative step reward r = −0.2 (giving target 7.2 → 2.0 + 0.5×5.2 = 4.6).',
        },
      ],
      correctOptionId: 'A',
      hint: 'Compute the TD target `r + γ·max Q(s′,a′)` first, subtract old `Q(s,a)`, then scale by `α`.',
      explanation:
        'Q-learning blends the old estimate with the new Bellman target using α: α=1 would jump straight to 7.0, while α=0.5 moves halfway from 2.0 to 7.0 (4.5).',
    },
    {
      id: 'ch2-q2',
      tag: 'Reward Shaping Trap',
      question:
        'Suppose you change the Gridworld step reward from `r = −0.2` to `r = 0.0` AND set discount `γ = 1.0`. What pathological agent behavior can emerge once Q-values converge?',
      options: [
        {
          id: 'A',
          text: 'The agent can wander in long 50-step detours before entering the Goal, because time has zero penalty.',
          feedback:
            'Correct: With r = 0 per step and γ = 1.0, a 50-step path and a 4-step path both yield exact return +10.',
        },
        {
          id: 'B',
          text: 'All Q-values stay permanently at 0.0 because r = 0 cancels out the +10 Goal.',
          feedback:
            'Trap: The Goal cell still gives +10, which propagates backward even when step cost is 0.',
        },
        {
          id: 'C',
          text: 'The agent deliberately jumps into Hazards (−10) to terminate faster.',
          feedback:
            'Trap: −10 is worse than 0; the agent avoids hazards, it just has no incentive to hurry to the Goal.',
        },
        {
          id: 'D',
          text: 'Supervised learning automatically takes over to compute shortest paths.',
          feedback:
            'Trap: RL receives no labeled path supervision regardless of r or γ.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Compare the total discounted return of a 4-step path vs a 40-step path when step reward = 0 and γ = 1.',
      explanation:
        'Step penalties (r = −0.2) or discounting (γ < 1) create time urgency so shorter routes strictly dominate wandering trajectories.',
    },
    {
      id: 'ch2-q3',
      tag: 'Off-Policy Nuance',
      question:
        'During ε-greedy Q-learning, the agent is in state `s` and chooses a RANDOM exploratory move (`ε` triggered) that lands in `s′`. Which statement about the Q-update is true?',
      options: [
        {
          id: 'A',
          text: 'Q-learning skips the update completely whenever an exploratory random action is taken.',
          feedback:
            'Trap: Exploratory moves provide crucial new reward experience and definitely update Q.',
        },
        {
          id: 'B',
          text: 'It updates Q using the actual next random action it plans to take in s′ (on-policy SARSA).',
          feedback:
            'Trap: Using the next behavior-policy action is SARSA; Q-learning is off-policy and uses max_a′ Q(s′, a′).',
        },
        {
          id: 'C',
          text: 'It updates Q(s, a_random) using `max_a′ Q(s′, a′)`—evaluating the greedy future policy even while exploring.',
          feedback:
            'Correct: Q-learning is off-policy—it learns the optimal greedy value function via `max_a′` regardless of exploratory behavior.',
        },
        {
          id: 'D',
          text: 'Setting ε = 0 from Episode 1 guarantees faster convergence to the optimal policy.',
          feedback:
            'Trap: With ε = 0 from the start, the agent can lock onto the first negative-free or suboptimal route and miss the true optimum.',
        },
      ],
      correctOptionId: 'C',
      hint: 'Look closely at the `max Q(s′, a′)` term inside the Bellman update—does it depend on `ε`?',
      explanation:
        'Because Q-learning bootstraps with `max_a′ Q(s′, a′)` instead of the next exploratory action, it is off-policy and learns optimal values while still exploring.',
    },
    {
      id: 'ch2-q4',
      tag: 'Paradigm Boundary',
      question:
        'You strip labels `y` from a student dataset `(study_hours, sleep_hours)` and run Unsupervised Clustering (`K = 2`). One cluster turns out to mix 50% Pass and 50% Fail students. Why did clustering fail to separate Pass vs. Fail?',
      options: [
        {
          id: 'A',
          text: 'Because K = 2 is too small; setting K = 20 guarantees each cluster is 100% pure Pass or Fail.',
          feedback:
            'Trap: Without labels y, higher K still optimizes geometric proximity in x, not label purity.',
        },
        {
          id: 'B',
          text: 'Unsupervised clustering groups dense regions in input space x without knowing which boundary defines y.',
          feedback:
            'Correct: Without answer keys y, clustering optimizes feature proximity—which need not align with the label boundary.',
        },
        {
          id: 'C',
          text: 'Unsupervised models cannot process continuous numeric features like hours.',
          feedback:
            'Trap: Distance-based clustering is specifically built for continuous numeric feature spaces.',
        },
        {
          id: 'D',
          text: 'Clustering requires a discount factor γ > 0 to separate two classes.',
          feedback:
            'Trap: Discount factor γ belongs to Reinforcement Learning, not clustering.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Think about what objective Unsupervised Learning actually minimizes when y is absent.',
      explanation:
        'If two classes sit close together along a high-density direction, Unsupervised grouping merges them because it has zero supervision about target y.',
    },
  ],
  3: [
    {
      id: 'ch3-q1',
      tag: 'Gradient Calculus Trap',
      question:
        'For model `ŷ = w·x + b` and single-point MSE loss `L = (ŷ − y)²`, you currently have `w = 1, b = 0`, and training point `(x = 2, y = 5)`. What is `∂L/∂w` and which way does `w ← w − α(∂L/∂w)` move?',
      options: [
        {
          id: 'A',
          text: '∂L/∂w = −12, so w increases toward 2.5.',
          feedback:
            'Correct: ŷ = 2, error (ŷ − y) = −3; ∂L/∂w = 2(ŷ − y)·x = 2(−3)(2) = −12. Subtracting α(−12) adds +12α, increasing w.',
        },
        {
          id: 'B',
          text: '∂L/∂w = −6, so w increases.',
          feedback:
            'Trap: −6 is ∂L/∂ŷ = 2(ŷ − y), forgetting to multiply by the chain-rule derivative ∂ŷ/∂w = x = 2.',
        },
        {
          id: 'C',
          text: '∂L/∂w = +12, so w decreases.',
          feedback:
            'Trap: Sign error! When ŷ = 2 < y = 5, slope w is too small, so gradient must be negative to push w up.',
        },
        {
          id: 'D',
          text: '∂L/∂w = +9, because MSE squares the negative error (−3)².',
          feedback:
            'Trap: +9 is the loss value L itself, not its derivative ∂L/∂w.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Apply the chain rule: ∂[(wx + b − y)²]/∂w = 2(wx + b − y) · x.',
      explanation:
        'The chain rule scales the residual by input x: larger inputs x amplify ∂L/∂w, which is why unscaled huge x values cause steep gradients.',
    },
    {
      id: 'ch3-q2',
      tag: 'Code Bug',
      question:
        'Look at this manual Gradient Descent loop in Python. What subtle bug occurs inside every epoch?',
      snippet: `for epoch in range(200):
    dw = np.mean(2 * (w * x + b - y) * x)
    w = w - lr * dw
    db = np.mean(2 * (w * x + b - y))
    b = b - lr * db`,
      options: [
        {
          id: 'A',
          text: 'Nothing is wrong; sequential updates make gradient descent twice as fast.',
          feedback:
            'Trap: Sequential parameter mutation computes db at the new w instead of the point (w, b).',
        },
        {
          id: 'B',
          text: 'Non-simultaneous update: db is evaluated using the already-updated w rather than the old w.',
          feedback:
            'Correct: True gradient descent computes all partial derivatives (dw, db) at the current (w, b) BEFORE mutating either.',
        },
        {
          id: 'C',
          text: 'np.mean divides by n instead of 2n, causing NaN divergence for any lr.',
          feedback:
            'Trap: Constant factor 2 simply scales lr by 2; it is completely valid.',
        },
        {
          id: 'D',
          text: 'db is missing a multiplication by b.',
          feedback:
            'Trap: ∂(wx + b − y)/∂b = 1, not b.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Look at the value of `w` when line 4 computes `db`.',
      explanation:
        'A gradient vector ∇L(w, b) must evaluate every partial derivative at the exact same parameter snapshot before stepping.',
    },
    {
      id: 'ch3-q3',
      tag: 'Zero-Init Myth',
      question:
        'In Deep Neural Networks, initializing all weights to `0.0` ruins training. What happens if you initialize `w = 0.0, b = 0.0` in 1D Linear Regression with MSE loss?',
      options: [
        {
          id: 'A',
          text: 'Gradient descent gets permanently stuck at w = 0 because multiplying by w = 0 gives zero gradient.',
          feedback:
            'Trap: In ŷ = wx + b, ∂ŷ/∂w = x (not w!), so ∂L/∂w = −(2/n)Σ xᵢyᵢ ≠ 0.',
        },
        {
          id: 'B',
          text: 'It converges normally to the exact global minimum because MSE is strictly convex and ∂L/∂w ≠ 0.',
          feedback:
            'Correct: Linear regression has no hidden-layer symmetry trap; starting at (0, 0) produces non-zero gradients and finds the unique minimum.',
        },
        {
          id: 'C',
          text: 'It divides by zero in the first step because initial loss is undefined.',
          feedback:
            'Trap: Loss (0 − y)² is completely well-defined.',
        },
        {
          id: 'D',
          text: 'w updates properly, but b stays locked at 0 forever.',
          feedback:
            'Trap: ∂L/∂b = (2/n)Σ(0 − yᵢ) = −2ȳ, so b updates immediately whenever ȳ ≠ 0.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Compute ∂L/∂w when w = 0 and b = 0: does w appear inside ∂ŷ/∂w?',
      explanation:
        'Zero initialization fails in multi-layer neural nets due to hidden-unit symmetry (identical neurons). Linear regression has one output neuron and a convex bowl, so w = 0 works fine.',
    },
    {
      id: 'ch3-q4',
      tag: 'Loss Function Geometry',
      question:
        'Why does MSE `L = (1/n) Σ (ŷ − y)²` smoothly slow down near the minimum while MAE `L = (1/n) Σ |ŷ − y|` keeps constant gradient magnitude until jumping across `0`?',
      options: [
        {
          id: 'A',
          text: 'Because |∂MSE/∂ŷ| shrinks linearly toward 0 as error shrinks, whereas |∂MAE/∂ŷ| is constant (±1/n) everywhere except 0.',
          feedback:
            'Correct: MSE derivative 2(ŷ − y)/n vanishes at 0; MAE derivative sign(ŷ − y)/n stays ±1/n until crossing zero, causing oscillation without decaying lr.',
        },
        {
          id: 'B',
          text: 'Because MAE is non-convex and has multiple local minima.',
          feedback:
            'Trap: MAE |ŷ − y| is still convex—its issue is the sharp V-corner (non-differentiable at 0), not non-convexity.',
        },
        {
          id: 'C',
          text: 'Because MSE ignores errors smaller than 1.0.',
          feedback:
            'Trap: Squaring makes small errors smaller, not zero—and its derivative shrinks smoothly.',
        },
        {
          id: 'D',
          text: 'Because MAE cannot be evaluated on negative residuals.',
          feedback:
            'Trap: Absolute value specifically handles negative residuals.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Compare the derivative of `e²` vs `|e|` as `e → 0`.',
      explanation:
        'MSE gives automatic step damping near the optimum (2e → 0) at the cost of outlier sensitivity; MAE resists outliers but needs learning-rate decay near its V-shaped bottom.',
    },
  ],
  4: [
    {
      id: 'ch4-q1',
      tag: 'Data Leakage Bug',
      question:
        'Spot the critical pipeline bug in this preprocessing snippet—and why it silently inflates test metrics:',
      snippet: `scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)
X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2)`,
      options: [
        {
          id: 'A',
          text: 'Data leakage: fit_transform(X) computed μ and σ using test rows before splitting.',
          feedback:
            'Correct: Test statistics leaked into training scaling; you must split first, fit on X_train only, and .transform(X_test).',
        },
        {
          id: 'B',
          text: 'StandardScaler must also scale y using fit_transform(y).',
          feedback:
            'Trap: Regression targets y typically stay in original units; scaling y is optional and not the leakage bug.',
        },
        {
          id: 'C',
          text: 'train_test_split shuffles rows, which breaks z-score mean.',
          feedback:
            'Trap: Shuffling rows does not change μ or σ; fitting before splitting leaks test info.',
        },
        {
          id: 'D',
          text: 'test_size=0.2 is invalid unless MinMaxScaler is used instead.',
          feedback:
            'Trap: Split ratio is unrelated to the scaler choice.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Look at the order of `scaler.fit_transform` vs `train_test_split`.',
      explanation:
        'Any transformation that estimates dataset statistics (mean, std, min, max, PCA axes, imputation) must fit strictly on training data—never on unseen test data.',
    },
    {
      id: 'ch4-q2',
      tag: 'Test-Scaling Bug',
      question:
        'A student fixes the leakage by splitting first, then writes `X_train_s = scaler.fit_transform(X_train)` and `X_test_s = scaler.fit_transform(X_test)`. Why is this STILL severely broken?',
      options: [
        {
          id: 'A',
          text: 'Calling fit_transform on X_test centers/scales test points by test mean/std, shifting them into a different coordinate system.',
          feedback:
            'Correct: Test features must be transformed using the training μ and σ (`scaler.transform(X_test)`); fitting on test shifts a single test point to 0!',
        },
        {
          id: 'B',
          text: 'Scikit-learn throws a ValueError if you call fit_transform twice on the same scaler.',
          feedback:
            'Trap: Sklearn silently overwrites `scaler.mean_` and `scaler.scale_`—which is why the bug is so sneaky!',
        },
        {
          id: 'C',
          text: 'fit_transform on X_test reverses the Z-score back to raw units.',
          feedback:
            'Trap: It does not reverse scaling; it computes a brand-new z-score using the test distribution.',
        },
        {
          id: 'D',
          text: 'Only MinMaxScaler supports calling transform() separately.',
          feedback:
            'Trap: Every sklearn transformer implements fit() and transform().',
        },
      ],
      correctOptionId: 'A',
      hint: 'What happens if `X_test` contains only 1 patient or only high-income houses when you call `fit_transform(X_test)`?',
      explanation:
        'A model expects test inputs in the exact coordinate frame learned during training. Always call `scaler.transform(X_test)`—never `fit_transform(X_test)`.',
    },
    {
      id: 'ch4-q3',
      tag: 'Model Sensitivity',
      question:
        'You convert House Area from square feet (`500–3000`) into square millimeters (`× 92,903`) while keeping Bedrooms (`1–5`) untouched. Which model’s predictions remain mathematically IDENTICAL without scaling?',
      options: [
        {
          id: 'A',
          text: 'k-Nearest Neighbors (Euclidean distance)',
          feedback:
            'Trap: Enormous Area_mm² values completely drown out Bedroom differences in Euclidean distance.',
        },
        {
          id: 'B',
          text: 'RBF-Kernel SVM (SVC)',
          feedback:
            'Trap: RBF kernel uses ‖x − x′‖² and default gamma="scale"; unscaled features distort distances unless handled carefully.',
        },
        {
          id: 'C',
          text: 'Unregularized Decision Tree / Random Forest',
          feedback:
            'Correct: Axis-aligned tree splits compare single features to thresholds (`Area > t`), which are invariant to any strictly monotonic rescaling.',
        },
        {
          id: 'D',
          text: 'Ridge Regression (L2 Penalty)',
          feedback:
            'Trap: Scaling Area by 92,903× shrinks its weight w₁ by 92,903×, drastically changing the L2 penalty λw₁².',
        },
      ],
      correctOptionId: 'C',
      hint: 'Ask which model never adds different features together in distances or dot products.',
      explanation:
        'Tree-based splits inspect one column at a time via rank-order thresholds, making them invariant to unit changes—unlike distance, dot-product, gradient, and regularized models.',
    },
    {
      id: 'ch4-q4',
      tag: 'Outlier Trap',
      question:
        'A salary feature has 99 entries between `$40k` and `$90k`, plus 1 billionaire outlier at `$1,000,000,000`. Why does `MinMaxScaler` damage the 99 normal entries far worse than `StandardScaler` (or `RobustScaler`)?',
      options: [
        {
          id: 'A',
          text: 'MinMaxScaler divides by (x_max − x_min ≈ 10⁹), squashing all 99 normal salaries into [0.00004, 0.00009].',
          feedback:
            'Correct: One extreme max compresses 99% of normal points into a tiny sliver near 0, destroying resolution.',
        },
        {
          id: 'B',
          text: 'MinMaxScaler drops negative numbers completely.',
          feedback:
            'Trap: Salaries are positive, and MinMax maps min → 0 cleanly without dropping negatives.',
        },
        {
          id: 'C',
          text: 'StandardScaler ignores outliers automatically when computing the mean.',
          feedback:
            'Trap: Mean/std are still pulled by the outlier (though less catastrophically than 10⁹ range compression); RobustScaler (median/IQR) is fully outlier-resistant.',
        },
        {
          id: 'D',
          text: 'MinMaxScaler is only valid for binary classification targets.',
          feedback:
            'Trap: MinMax is widely used for bounded features like 0–255 image pixels.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Compute `(90,000 − 40,000) / (1,000,000,000 − 40,000)`.',
      explanation:
        'MinMax relies purely on the two most extreme points (min and max). Under heavy outliers, prefer Z-score or IQR-based RobustScaler.',
    },
  ],
  5: [
    {
      id: 'ch5-q1',
      tag: 'Divergence Threshold',
      question:
        'For 1D MSE loss `L(w) = ½(4w − 8)²` (so `L′(w) = 16(w − 2)` and curvature `L″(w) = 16`), beyond what learning rate `α` does Gradient Descent overshoot and DIVERGE to infinity?',
      options: [
        {
          id: 'A',
          text: 'α > 0.0625 (1/16)',
          feedback:
            'Trap: At α = 1/16, w jumps straight to the minimum in 1 step; between 1/16 and 2/16 it oscillates back and forth while STILL converging!',
        },
        {
          id: 'B',
          text: 'α > 0.125 (2/16)',
          feedback:
            'Correct: Error evolves as w_{t+1} − 2 = (1 − 16α)(w_t − 2). Divergence occurs when |1 − 16α| > 1, i.e., α > 2/16 = 0.125.',
        },
        {
          id: 'C',
          text: 'α > 0.5',
          feedback:
            'Trap: α = 0.5 gives multiplier 1 − 8 = −7, already exploding 7× per step!',
        },
        {
          id: 'D',
          text: 'α > 1.0',
          feedback:
            'Trap: The maximum stable step size scales inversely with curvature (2 / L″), not 1.0.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Plug `w_{t+1} = w_t − α·16(w_t − 2)` and check when `|w_{t+1} − 2| > |w_t − 2|`.',
      explanation:
        'Stability requires α < 2 / L″(w). Between 1/L″ and 2/L″, steps zig-zag across the parabola bottom yet shrink; above 2/L″, each jump lands higher up the opposite wall.',
    },
    {
      id: 'ch5-q2',
      tag: 'Linear Algebra Trap',
      question:
        'You include `temp_C`, `temp_F = 1.8·temp_C + 32`, and an intercept column `1` inside feature matrix `X`, then run exact Normal Equations `w = (XᵀX)⁻¹Xᵀy`. What breaks?',
      options: [
        {
          id: 'A',
          text: 'Perfect multicollinearity makes XᵀX singular (determinant 0), so (XᵀX)⁻¹ does not exist.',
          feedback:
            'Correct: temp_F is an exact linear combination of temp_C and the intercept 1, making columns linearly dependent and XᵀX non-invertible.',
        },
        {
          id: 'B',
          text: 'Gradient descent runs too slowly because temp_F is negative below freezing.',
          feedback:
            'Trap: The Normal Equation is closed-form (not iterative), and negative values are fine.',
        },
        {
          id: 'C',
          text: 'Train MSE becomes negative because redundant features double-count the target.',
          feedback:
            'Trap: Squared error can never be negative.',
        },
        {
          id: 'D',
          text: 'XᵀX becomes diagonal instead of symmetric.',
          feedback:
            'Trap: Redundant columns create off-diagonal correlation, making XᵀX rank-deficient (not diagonal).',
        },
      ],
      correctOptionId: 'A',
      hint: 'Notice that `1·temp_F − 1.8·temp_C − 32·(1) = 0` for every row.',
      explanation:
        'Exact redundant features (or one-hot encoding all categories alongside an intercept—the dummy variable trap) make XᵀX singular; pseudoinverse or Ridge (XᵀX + λI)⁻¹ resolves it.',
    },
    {
      id: 'ch5-q3',
      tag: 'Degrees of Freedom',
      question:
        'You fit unregularized OLS Linear Regression on `n = 12` noisy training rows using `11` independent features plus an intercept (`12` parameters total). What happens to Train MSE vs. Test MSE?',
      options: [
        {
          id: 'A',
          text: 'Both Train MSE and Test MSE converge to 0.00 because 11 features capture all information.',
          feedback:
            'Trap: Memorizing 12 noisy points with 12 parameters fits the training noise, ruining unseen test error.',
        },
        {
          id: 'B',
          text: 'Train MSE = 0.00 (exact interpolation), while Test MSE explodes due to fitting noise.',
          feedback:
            'Correct: With p = n parameters and linearly independent rows, OLS solves an exact n×n system (0 residual) and overfits horribly.',
        },
        {
          id: 'C',
          text: 'Train MSE increases whenever you add more features.',
          feedback:
            'Trap: Adding features to unregularized OLS can NEVER increase Training MSE (it can only stay flat or decrease).',
        },
        {
          id: 'D',
          text: 'OLS refuses to fit when p = n.',
          feedback:
            'Trap: p = n is square and invertible when rows are linearly independent; p > n is underdetermined.',
        },
      ],
      correctOptionId: 'B',
      hint: 'How many unknowns vs equations do you have when fitting 12 parameters to 12 points?',
      explanation:
        'Fitting p = n parameters solves every training point exactly—showing why Training MSE alone cannot validate model quality.',
    },
    {
      id: 'ch5-q4',
      tag: 'R² Metric Trap',
      question:
        'Can a Linear Regression model evaluated on a holdout Test Set ever produce a NEGATIVE `R² = 1 − (SS_res / SS_tot)`?',
      options: [
        {
          id: 'A',
          text: 'No—since it is "R-squared", squaring guarantees R² ≥ 0 always.',
          feedback:
            'Trap: Despite the name, R² = 1 − SS_res/SS_tot is NOT literally the square of a number on general test evaluations!',
        },
        {
          id: 'B',
          text: 'Yes—whenever test prediction error SS_res exceeds the variance around the test mean SS_tot.',
          feedback:
            'Correct: A badly overfit or misaligned model performs worse than guessing constant ȳ_test, making SS_res > SS_tot and R² < 0.',
        },
        {
          id: 'C',
          text: 'Only if the slope w is negative.',
          feedback:
            'Trap: A downward-sloping perfect line still has R² = +1.0.',
        },
        {
          id: 'D',
          text: 'Only when the target values y are negative.',
          feedback:
            'Trap: Both SS_res and SS_tot are squared differences, so negative y values have no bearing on sign.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Check what happens to `1 − SS_res / SS_tot` when your model predicts worse than a flat horizontal mean line.',
      explanation:
        'On training data with an intercept, OLS beats or ties the mean line (0 ≤ R² ≤ 1). On unseen test data, bad predictions easily drive R² negative.',
    },
  ],
  6: [
    {
      id: 'ch6-q1',
      tag: 'Diagnostic Curve Trap',
      question:
        'Your polynomial model has `Train MSE = 42.1` and `Test MSE = 43.0` (both unacceptably high and almost identical). Will collecting 10× more training rows from the same distribution fix the model?',
      options: [
        {
          id: 'A',
          text: 'Yes—10× more data always lowers both Train and Test error to zero.',
          feedback:
            'Trap: Extra data shrinks the gap (variance), NOT an underfitting model’s capacity ceiling (bias).',
        },
        {
          id: 'B',
          text: 'No—equal high Train & Test error signals High Bias (underfitting); you need higher complexity or better features.',
          feedback:
            'Correct: When Train Error ≈ Test Error and both are high, the model lacks expressive capacity—more rows won’t bend a straight line to fit a wave.',
        },
        {
          id: 'C',
          text: 'Yes—if you also increase Ridge penalty λ from 0 to 100.',
          feedback:
            'Trap: Raising λ shrinks capacity even further, worsening High Bias!',
        },
        {
          id: 'D',
          text: 'No—equal errors mean High Variance overfitting, so you need degree = 1.',
          feedback:
            'Trap: High Variance shows LOW Train Error and HIGH Test Error (a wide gap).',
        },
      ],
      correctOptionId: 'B',
      hint: 'Distinguish High Bias (both high, small gap) from High Variance (train low, test high, wide gap).',
      explanation:
        'Before tuning or collecting data, always compare Train vs Test error: large gap → reduce variance (more data, higher λ); both high → reduce bias (more features/capacity, lower λ).',
    },
    {
      id: 'ch6-q2',
      tag: 'L1 vs L2 Geometry',
      question:
        'Why does Lasso (`λ Σ |wⱼ|`) commonly force irrelevant feature weights to EXACT `0.0`, whereas Ridge (`λ Σ wⱼ²`) shrinks them close to zero without reaching exact `0.0`?',
      options: [
        {
          id: 'A',
          text: 'The L1 constraint diamond has sharp corners on the coordinate axes where MSE ellipses first touch; L2’s smooth circle rarely meets on an axis.',
          feedback:
            'Correct: Geometrically, the rotated loss ellipses typically hit the pointy vertices of the L1 diamond (where wⱼ = 0), producing sparse feature selection.',
        },
        {
          id: 'B',
          text: 'Because Lasso uses a much larger λ than Ridge by default.',
          feedback:
            'Trap: Even with equal small λ, L1 induces sparsity while L2 stays dense.',
        },
        {
          id: 'C',
          text: 'Because Ridge squares weights, making negative weights positive.',
          feedback:
            'Trap: Ridge allows negative weights—it only squares them inside the penalty term.',
        },
        {
          id: 'D',
          text: 'Because L1 derivative is 0 at wⱼ = 0, pulling weights gently.',
          feedback:
            'Trap: It’s the exact opposite! L2 derivative 2λwⱼ vanishes near 0, whereas L1 subgradient ±λ pushes with full constant force right down to 0.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Picture a diamond `|w₁| + |w₂| ≤ t` vs a circle `w₁² + w₂² ≤ t` intersecting elliptical MSE contours.',
      explanation:
        'Both geometry (sharp axis corners on L1) and gradient behavior (constant ±λ slope down to 0 vs decaying 2λw) explain why Lasso performs automatic feature selection.',
    },
    {
      id: 'ch6-q3',
      tag: 'Bias Penalty Trap',
      question:
        'In Ridge (`MSE + λ Σ wⱼ²`), why do libraries deliberately EXCLUDE the intercept/bias term `b` from the penalty sum?',
      options: [
        {
          id: 'A',
          text: 'Because squaring b causes floating-point overflow in NumPy.',
          feedback:
            'Trap: Squaring a single scalar b causes no overflow.',
        },
        {
          id: 'B',
          text: 'Penalizing b pulls predictions toward 0 and makes the fit depend on shifting the target origin (y + 100); b adds zero wiggliness.',
          feedback:
            'Correct: Only slope/polynomial weights wⱼ create oscillation; shrinking b merely biases the vertical offset toward zero.',
        },
        {
          id: 'C',
          text: 'Because b is always zero once features are standardized.',
          feedback:
            'Trap: Standardizing X centers x̄ = 0, leaving b ≈ ȳ, which is zero only if y is also centered.',
        },
        {
          id: 'D',
          text: 'Because Ridge is only defined when b = 0.',
          feedback:
            'Trap: Ridge supports intercepts cleanly; it simply omits b from the regularization sum.',
        },
      ],
      correctOptionId: 'B',
      hint: 'What happens to a curve’s "wiggliness" if you change b from 0 to 1,000?',
      explanation:
        'Regularization aims to limit model curvature and sensitivity to input noise. The intercept b only shifts the curve up/down uniformly.',
    },
    {
      id: 'ch6-q4',
      tag: 'Scaling × Ridge Trap',
      question:
        'Suppose `x₁` (house area) is measured in `km²` (`0.0001–0.0003`) and `x₂` (rooms) is in counts (`1–5`), and you run unscaled Ridge (`λ = 1.0`). Which feature is penalized disproportionately?',
      options: [
        {
          id: 'A',
          text: 'x₁ (km²) is penalized far more heavily because tiny values force a huge weight w₁, inflating w₁².',
          feedback:
            'Correct: To produce the same price change, tiny x₁ needs a ~10,000× larger weight w₁, so w₁² explodes by 10⁸× in the penalty!',
        },
        {
          id: 'B',
          text: 'x₂ (rooms) is penalized more heavily because its numbers are bigger.',
          feedback:
            'Trap: Bigger x₂ needs a SMALLER weight w₂, so w₂² is tiny and barely penalized!',
        },
        {
          id: 'C',
          text: 'Neither—Ridge automatically normalizes weights by feature variance.',
          feedback:
            'Trap: Standard Ridge applies one uniform λ to all wⱼ² regardless of feature scale.',
        },
        {
          id: 'D',
          text: 'Both receive zero penalty because 0.0001 < 1.',
          feedback:
            'Trap: Small x values make w large, not zero.',
        },
      ],
      correctOptionId: 'A',
      hint: 'If `x₁` shrinks by `10,000×`, how must `w₁` change to keep `w₁·x₁` unchanged—and what happens to `λw₁²`?',
      explanation:
        'Regularized models (Ridge, Lasso, ElasticNet, SVM) MUST have standardized features so penalty λ treats every predictor fairly.',
    },
  ],
  7: [
    {
      id: 'ch7-q1',
      tag: 'Convexity Trap',
      question:
        'Why do we train Logistic Regression (`p = σ(wx + b)`) using Binary Cross-Entropy (Log Loss) instead of squaring errors with MSE `(σ(wx + b) − y)²`?',
      options: [
        {
          id: 'A',
          text: 'Sigmoid + MSE is non-convex with flat saturated plateaus where σ′(z) ≈ 0 stalls gradient descent, whereas Sigmoid + BCE is convex.',
          feedback:
            'Correct: Under MSE, if p ≈ 0 while y = 1, σ′(z) ≈ 0 zeroes out the gradient; BCE’s −log(p) cancels σ′(z) and stays convex.',
        },
        {
          id: 'B',
          text: 'MSE cannot be computed when y is 0 or 1.',
          feedback:
            'Trap: (0.8 − 1)² = 0.04 is easily computable; the problem is optimization geometry and flat gradients.',
        },
        {
          id: 'C',
          text: 'BCE produces probabilities in [0, 1] while MSE produces negative probabilities.',
          feedback:
            'Trap: Sigmoid σ(z) already forces predictions into (0, 1) regardless of loss.',
        },
        {
          id: 'D',
          text: 'MSE requires 10× more memory per sample.',
          feedback:
            'Trap: Both losses use O(1) memory per sample.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Check what `∂/∂w (σ(wx) − y)²` equals when `σ(wx) = 0.0001` and `y = 1`.',
      explanation:
        'BCE gives gradient ∂L/∂z = p − y (maximally strong when p = 0 and y = 1), whereas Sigmoid+MSE multiplies by σ′(z) = p(1−p) ≈ 0 and gets stuck.',
    },
    {
      id: 'ch7-q2',
      tag: 'Sigmoid Derivative Cancellation',
      question:
        'With `p = σ(z)` and Binary Cross-Entropy `L = −[y log p + (1 − y) log(1 − p)]`, what does the exact derivative `∂L/∂z` simplify to?',
      options: [
        {
          id: 'A',
          text: 'p(1 − p)(p − y)',
          feedback:
            'Trap: The p(1 − p) from σ′(z) cancels the p(1 − p) in the denominator of ∂L/∂p!',
        },
        {
          id: 'B',
          text: 'p − y',
          feedback:
            'Correct: ∂L/∂p = (p − y)/[p(1 − p)] multiplied by σ′(z) = p(1 − p) cancels cleanly to p − y!',
        },
        {
          id: 'C',
          text: '−y / p',
          feedback:
            'Trap: −y/p omits the (1 − y) term and skips the Sigmoid chain rule.',
        },
        {
          id: 'D',
          text: 'log(p) − y',
          feedback:
            'Trap: Differentiating log(p) removes the logarithm.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Multiply `∂L/∂p = −y/p + (1−y)/(1−p)` by `dp/dz = p(1−p)`.',
      explanation:
        'That clean algebraic cancellation (`∂L/∂z = p − y`) is why Sigmoid + Cross-Entropy is mathematically paired in binary classification and Softmax + Cross-Entropy in multi-class.',
    },
    {
      id: 'ch7-q3',
      tag: 'Threshold Tradeoff',
      question:
        'In a cancer screening model, missing an actual positive (`False Negative`) is catastrophic, while a `False Positive` only triggers a cheap follow-up lab test. How should you tune the probability threshold from `0.50`?',
      options: [
        {
          id: 'A',
          text: 'Lower the threshold (e.g., 0.20) to boost Recall, accepting lower Precision (more follow-up tests).',
          feedback:
            'Correct: Lowering the cutoff classifies borderline cases as Positive, reducing False Negatives (higher Recall) while adding some False Positives.',
        },
        {
          id: 'B',
          text: 'Raise the threshold (e.g., 0.85) to boost Recall.',
          feedback:
            'Trap: Raising the threshold makes Positive harder to trigger—boosting Precision while hurting Recall (more missed cancers!).',
        },
        {
          id: 'C',
          text: 'Lower the threshold to 0.20, which increases BOTH Precision and Recall simultaneously.',
          feedback:
            'Trap: Lowering threshold normally increases Recall and decreases Precision on overlapping distributions.',
        },
        {
          id: 'D',
          text: 'Keep 0.50 because Sigmoid mathematically forces 0.50 to minimize False Negatives.',
          feedback:
            'Trap: 0.50 assumes equal False Positive and False Negative costs.',
        },
      ],
      correctOptionId: 'A',
      hint: 'If `p = 0.30` cancer risk is flagged Positive, does `FN` go up or down?',
      explanation:
        'Probability calibration separates risk estimation (`p`) from decision policy (`threshold`), letting domain costs dictate the cutoff.',
    },
    {
      id: 'ch7-q4',
      tag: 'Unregularized Weight Explosion',
      question:
        'What happens if you train UNREGULARIZED Logistic Regression (`λ = 0`) with gradient descent for 1,000,000 steps on two perfectly linearly separable classes?',
      options: [
        {
          id: 'A',
          text: 'Weights w stop growing as soon as accuracy hits 100%.',
          feedback:
            'Trap: 100% accuracy happens early, yet BCE loss keeps decreasing as σ(w·x) gets closer to 0 and 1!',
        },
        {
          id: 'B',
          text: 'Weights ‖w‖ diverge toward ∞ because scaling w up pushes σ(w·x) ever closer to 0 and 1, driving BCE → 0.',
          feedback:
            'Correct: On separable data, BCE has no finite minimum unless regularized—doubling w keeps lowering BCE toward 0.',
        },
        {
          id: 'C',
          text: 'Gradient descent oscillates wildly because outliers dominate BCE.',
          feedback:
            'Trap: Outliers in the right class saturate p → 1 so their gradient (p − y) → 0.',
        },
        {
          id: 'D',
          text: 'Probabilities collapse to 0.50 for all points.',
          feedback:
            'Trap: Growing ‖w‖ makes Sigmoid steeper toward 0 and 1, not flat at 0.50.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Does `−log(σ(10·z))` get smaller than `−log(σ(z))` when every point is correctly classified (`y=1, z>0`)?',
      explanation:
        'Sklearn sets L2 regularization (`C = 1.0`) on LogisticRegression by default specifically to keep weights bounded and well-calibrated on separable data.',
    },
  ],
  8: [
    {
      id: 'ch8-q1',
      tag: 'Margin Width Formula',
      question:
        'An SVM learns hyperplane `3x₁ + 4x₂ − 5 = 0` with canonical margin rails `3x₁ + 4x₂ − 5 = +1` and `3x₁ + 4x₂ − 5 = −1`. What is the exact TOTAL width of the separating street?',
      options: [
        {
          id: 'A',
          text: '0.2',
          feedback:
            'Trap: 0.2 = 1/‖w‖ is the half-margin from the center line to ONE rail, not the total street width.',
        },
        {
          id: 'B',
          text: '0.4',
          feedback:
            'Correct: ‖w‖ = √(3² + 4²) = 5, so total street width between +1 and −1 rails is 2 / ‖w‖ = 2 / 5 = 0.4.',
        },
        {
          id: 'C',
          text: '0.08',
          feedback:
            'Trap: 2 / 25 = 0.08 forgot the square root in ‖w‖ = √(w₁² + w₂²).',
        },
        {
          id: 'D',
          text: '2.5',
          feedback:
            'Trap: 2.5 = ‖w‖ / 2 inverted the margin formula.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Compute `‖w‖ = √(3² + 4²)` and plug into `2 / ‖w‖`.',
      explanation:
        'Minimizing ½‖w‖² maximizes street width 2/‖w‖; notice bias b shifts the street position without changing its width.',
    },
    {
      id: 'ch8-q2',
      tag: 'C Parameter Direction Trap',
      question:
        'In `SVC(C=...)`, your training data has one noisy outlier sitting inside the opposite class. What happens when you DECREASE `C` from `100` to `0.05`?',
      snippet: 'Objective: min  ½‖w‖² + C · Σ ξᵢ',
      options: [
        {
          id: 'A',
          text: 'The margin gets NARROWER and tries harder to classify every outlier correctly.',
          feedback:
            'Trap: That describes INCREASING C (C = 100); small C lowers the cost of slack ξᵢ.',
        },
        {
          id: 'B',
          text: 'The margin gets WIDER, ignoring the outlier to generalize better (lower variance, higher bias).',
          feedback:
            'Correct: Small C makes slack violations cheap, prioritizing a wide ½‖w‖² street over fitting outliers. Note C acts inversely to Ridge λ (C ∝ 1/λ)!',
        },
        {
          id: 'C',
          text: 'Support vectors drop to zero because C = 0.05 disables the margin.',
          feedback:
            'Trap: Wider soft margins actually include MORE points inside/on the margin as support vectors!',
        },
        {
          id: 'D',
          text: 'RBF kernel automatically turns into a linear kernel.',
          feedback:
            'Trap: C controls slack regularization, independent of kernel choice.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Notice `C` multiplies the violation sum `Σ ξᵢ`—if `C` is tiny, how expensive is a margin violation?',
      explanation:
        'Students frequently confuse C with λ: large λ increases regularization, whereas SMALL C increases regularization (wider margin).',
    },
    {
      id: 'ch8-q3',
      tag: 'Support Vector Invariance',
      question:
        'On a linearly separable dataset of 200 points, Hard-Margin SVM identifies 3 Support Vectors sitting right on the ±1 rails. If you delete the 100 points FARTHEST from the boundary and retrain, how does the hyperplane change?',
      options: [
        {
          id: 'A',
          text: 'It stays mathematically IDENTICAL.',
          feedback:
            'Correct: In the SVM dual, non-support vectors have Lagrange multipliers αᵢ = 0 and contribute zero to w = Σ αᵢyᵢxᵢ.',
        },
        {
          id: 'B',
          text: 'It shifts away from the deleted points toward the remaining cluster.',
          feedback:
            'Trap: That happens in centroid-based or Naive Bayes/mean models, not maximum-margin SVM.',
        },
        {
          id: 'C',
          text: 'The margin widens because there is less data.',
          feedback:
            'Trap: Margin width is pinned purely by the closest Support Vectors.',
        },
        {
          id: 'D',
          text: 'It crashes unless at least 50% of points are kept.',
          feedback:
            'Trap: Even keeping just the 3 Support Vectors reproduces the exact same boundary.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Ask which points actually touch the ±1 margin constraints.',
      explanation:
        'This sparsity property (`αᵢ = 0` off the margin) makes SVM boundaries resilient to bulk points far from the boundary—only boundary points anchor it.',
    },
    {
      id: 'ch8-q4',
      tag: 'RBF Gamma Trap',
      question:
        'In `K_RBF(x, x′) = exp(−γ‖x − x′‖²)`, what happens if you crank `γ` way up (e.g., `γ = 500`)?',
      options: [
        {
          id: 'A',
          text: 'The decision boundary becomes nearly linear (severe underfitting).',
          feedback:
            'Trap: Very SMALL γ (γ → 0) makes RBF broad and smooth like a linear boundary.',
        },
        {
          id: 'B',
          text: 'Each training point’s kernel drops to 0 almost immediately with distance, wrapping tiny islands around every point (severe overfitting).',
          feedback:
            'Correct: Large γ makes similarity ultra-local, memorizing every individual point with near-zero generalization.',
        },
        {
          id: 'C',
          text: 'Training accuracy drops to 50% because large γ blurs all points together.',
          feedback:
            'Trap: Training accuracy usually hits ~100% under extreme γ, while Test accuracy collapses.',
        },
        {
          id: 'D',
          text: 'Feature scaling stops mattering because exp() normalizes distances.',
          feedback:
            'Trap: ‖x − x′‖² inside exp() is still completely dominated by large-scale features!',
        },
      ],
      correctOptionId: 'B',
      hint: 'Check what `exp(−500 · d²)` equals when `d = 0.2` vs `d = 0`.',
      explanation:
        'γ controls the radius of influence of each Support Vector: high γ = tiny radius (high variance); low γ = wide smooth radius (high bias).',
    },
  ],
  9: [
    {
      id: 'ch9-q1',
      tag: 'Entropy vs IG Trap',
      question:
        'A root node has `4 Yes, 4 No` (`H(parent) = 1.0` bit). A split sends `(3 Yes, 1 No)` left and `(1 Yes, 3 No)` right (`H(3/4, 1/4) ≈ 0.811` bits). What is the Information Gain of this split?',
      options: [
        {
          id: 'A',
          text: '0.811 bits',
          feedback:
            'Trap: 0.811 is the weighted CHILD entropy after splitting—not the gain!',
        },
        {
          id: 'B',
          text: '0.189 bits',
          feedback:
            'Correct: Weighted child entropy = 0.5(0.811) + 0.5(0.811) = 0.811; Information Gain = 1.0 − 0.811 = 0.189 bits.',
        },
        {
          id: 'C',
          text: '0.500 bits',
          feedback:
            'Trap: A pure (4,0)/(0,4) split achieves IG = 1.0; (3,1)/(1,3) still leaves 0.811 bits of disorder.',
        },
        {
          id: 'D',
          text: '−0.622 bits',
          feedback:
            'Trap: Subtracting both children without weighting by 4/8 = 0.5 violates the weighted-average child entropy formula.',
        },
      ],
      correctOptionId: 'B',
      hint: 'IG = H(parent) − Σ (|S_v| / |S|) · H(S_v).',
      explanation:
        'Decision Trees greedily pick the feature/threshold maximizing reduction in impurity (Information Gain or Gini drop) at each node.',
    },
    {
      id: 'ch9-q2',
      tag: 'Extrapolation Trap',
      question:
        'You train a `DecisionTreeRegressor` and a `LinearRegression` model on house prices for sizes `500–2,500 sq ft` (up to `$500k`), then query both at `6,000 sq ft`. What does the Decision Tree predict?',
      options: [
        {
          id: 'A',
          text: 'Roughly $1.2M by continuing the upward stair-step slope.',
          feedback:
            'Trap: Trees cannot project slopes beyond the training box!',
        },
        {
          id: 'B',
          text: 'The constant average price of its highest training leaf (≤ $500k)—trees cannot extrapolate trends.',
          feedback:
            'Correct: Every point beyond the rightmost training split falls into the same terminal box and receives that leaf’s constant mean.',
        },
        {
          id: 'C',
          text: '0, because 6,000 is outside every training branch.',
          feedback:
            'Trap: Split inequalities like `area > 2200` simply route 6,000 into the rightmost leaf.',
        },
        {
          id: 'D',
          text: 'NaN unless max_depth is increased.',
          feedback:
            'Trap: Deeper trees still cap at the highest training region’s constant value.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Look at the rightmost split rule `if x > threshold:`—what value does that leaf store?',
      explanation:
        'Because trees partition space into piecewise-constant boxes, they excel at non-linear interpolation within training bounds but never extrapolate trends.',
    },
    {
      id: 'ch9-q3',
      tag: 'Curse of Dimensionality',
      question:
        'Your 2-feature KNN classifier gets 95% test accuracy. A teammate appends 50 random Gaussian noise columns to `X` without feature selection. What happens to KNN?',
      options: [
        {
          id: 'A',
          text: 'Accuracy drops sharply because the 50 noisy dimensions dominate Euclidean distance and make all points nearly equidistant.',
          feedback:
            'Correct: In high dimensions, irrelevant coordinates drown out the 2 informative ones, destroying local neighborhood fidelity.',
        },
        {
          id: 'B',
          text: 'Accuracy stays 95% because noise cancels out on average.',
          feedback:
            'Trap: Squared differences `(noise_a − noise_b)²` are strictly positive and SUM across all 50 dimensions—they do not cancel!',
        },
        {
          id: 'C',
          text: 'Setting k = 1 fixes it completely.',
          feedback:
            'Trap: Nearest neighbors are already corrupted by noise distances; k = 1 worsens variance.',
        },
        {
          id: 'D',
          text: 'Accuracy increases because KNN now has more features.',
          feedback:
            'Trap: Uninformative features hurt non-parametric distance metrics.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Notice squared terms `(a − b)²` are all ≥ 0—do 50 random coordinates cancel or accumulate in √Σ(Δxᵢ)²?',
      explanation:
        'Unlike Decision Trees (which ignore noisy columns with zero Information Gain), KNN weighs every dimension equally unless scaled/selected/projected via PCA.',
    },
    {
      id: 'ch9-q4',
      tag: 'Bias–Variance in KNN',
      question:
        'In a binary dataset of `N = 100` samples (`60` Class A, `40` Class B), what does KNN predict everywhere on the map when `k = 100`?',
      options: [
        {
          id: 'A',
          text: 'A smooth curved boundary between Class A and Class B.',
          feedback:
            'Trap: When k = N, EVERY query point sees the exact same 100 neighbors!',
        },
        {
          id: 'B',
          text: 'It predicts Class A (the majority class) everywhere—maximum bias, zero variance.',
          feedback:
            'Correct: Including all N points makes every neighborhood identical (60 A vs 40 B), collapsing to a constant majority predictor.',
        },
        {
          id: 'C',
          text: '100% training accuracy because all 100 points vote.',
          feedback:
            'Trap: k = 1 hits 100% training accuracy (excluding ties); k = N hits 60% training accuracy!',
        },
        {
          id: 'D',
          text: 'It always triggers a 50-50 tie.',
          feedback:
            'Trap: The vote counts are 60 vs 40, not 50 vs 50.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Which 100 points are the "100 nearest neighbors" of ANY point in a 100-point dataset?',
      explanation:
        'In KNN, smaller k (e.g., k=1) means low bias / high variance (jagged islands), whereas larger k smooths boundaries until k=N underfits to the global majority.',
    },
  ],
  10: [
    {
      id: 'ch10-q1',
      tag: 'Laplace Denominator Trap',
      question:
        'In a Naive Bayes spam filter, `Spam` emails contain `N_spam = 10` total word tokens across a vocabulary of `|V| = 100` unique words. `"crypto"` appears `0` times in `Spam`. With Laplace smoothing `α = 1`, what is `P("crypto" | Spam)`?',
      snippet: 'P(w | C) = ( count(w, C) + α ) / ( N_C + α · |V| )',
      options: [
        {
          id: 'A',
          text: '1 / 11 (≈ 0.0909)',
          feedback:
            'Trap: Adding +1 instead of +|V| (= 100) to the denominator makes probabilities across all 100 words sum to > 1!',
        },
        {
          id: 'B',
          text: '1 / 110 (≈ 0.0091)',
          feedback:
            'Correct: (0 + 1) / (10 + 1×100) = 1 / 110. Every word gets +1 pseudo-count, so total denominator grows by |V| to keep Σ P(w|Spam) = 1.',
        },
        {
          id: 'C',
          text: '1 / 10 (0.1000)',
          feedback:
            'Trap: Forgetting to update the denominator leaves the distribution unnormalized (> 1).',
        },
        {
          id: 'D',
          text: '0 / 110 = 0',
          feedback:
            'Trap: Numerator adds +α (+1) specifically to prevent zero probability!',
        },
      ],
      correctOptionId: 'B',
      hint: 'Ensure `Σ_{w ∈ V} P(w | Spam)` still equals `1.0` after adding `+1` to all 100 words.',
      explanation:
        'Because Laplace smoothing adds α to the count of every word in V, the denominator must add α|V| so the smoothed likelihoods remain a valid probability distribution.',
    },
    {
      id: 'ch10-q2',
      tag: 'Numerical Underflow',
      question:
        'Why do production Naive Bayes libraries compute `log P(C) + Σ log P(wᵢ | C)` instead of multiplying `P(C) · ∏ P(wᵢ | C)` directly?',
      options: [
        {
          id: 'A',
          text: 'Multiplying hundreds of small word probabilities underflows 64-bit floats to exact 0.0; log turns products into stable sums.',
          feedback:
            'Correct: Even 200 words at p ≈ 0.005 yield 0.005²⁰⁰ ≈ 10⁻⁴⁶⁰, far below float64 min (~10⁻³⁰⁸). Taking logs preserves argmax without underflow.',
        },
        {
          id: 'B',
          text: 'Logarithms remove the need for Laplace smoothing.',
          feedback:
            'Trap: log(0) = −∞, which is even MORE fatal without Laplace smoothing!',
        },
        {
          id: 'C',
          text: 'Log transforms correlated words into independent words.',
          feedback:
            'Trap: Logs do not alter statistical independence assumptions.',
        },
        {
          id: 'D',
          text: 'Multiplying probabilities in Python is O(N²) whereas adding logs is O(N).',
          feedback:
            'Trap: Both iterate once over the N words in O(N); the issue is floating-point underflow.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Check what `(0.001)¹⁵⁰` evaluates to in IEEE-754 float64.',
      explanation:
        'Because log(x) is strictly increasing, argmax_C P(C)∏P(wᵢ|C) equals argmax_C [log P(C) + Σ log P(wᵢ|C)] with rock-solid numerical stability.',
    },
    {
      id: 'ch10-q3',
      tag: 'Why "Naive" Still Works',
      question:
        'Suppose the words `"credit"` and `"card"` ALWAYS appear together (`100%` correlated), blatantly violating conditional independence. Why does Naive Bayes often STILL predict the right class label, even though its probability score becomes distorted?',
      options: [
        {
          id: 'A',
          text: 'Double-counting correlated evidence pushes the posterior closer to 0 or 1 (overconfident), which often keeps it on the right side of 0.5.',
          feedback:
            'Correct: Naive Bayes is a poor probability calibrator under correlated features, yet its decision ranking frequently remains accurate.',
        },
        {
          id: 'B',
          text: 'Naive Bayes automatically detects identical columns and drops one.',
          feedback:
            'Trap: Naive Bayes assumes independence blindly; it multiplies both likelihoods.',
        },
        {
          id: 'C',
          text: 'Correlated features multiply to 1.0 and cancel out.',
          feedback:
            'Trap: Multiplying two numbers < 1 squares the effect rather than canceling.',
        },
        {
          id: 'D',
          text: 'Prior P(C) overrides all word likelihoods whenever correlation exists.',
          feedback:
            'Trap: Word likelihoods still dominate long messages.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Does doubling an already-positive log-odds score flip its sign, or just push sigmoid further toward 1.0?',
      explanation:
        'Classification accuracy only cares whether P(Spam|W) > 0.5 (the ranking), whereas calibrated probabilities get distorted toward 0.0 and 1.0 by correlated features.',
    },
    {
      id: 'ch10-q4',
      tag: 'OOV Inference Trap',
      question:
        'A trained Naive Bayes model has vocabulary `V` from training emails. At test time, a spam email contains a brand-new gibberish token `"xzq99"` that never appeared in ANY training email (`xzq99 ∉ V`). What should happen?',
      options: [
        {
          id: 'A',
          text: 'Multiply both Spam and Ham scores by 0 so nothing breaks.',
          feedback:
            'Trap: Multiplying by 0 zeroes out both classes and makes argmax arbitrary!',
        },
        {
          id: 'B',
          text: 'Ignore out-of-vocabulary tokens (they carry equal 0/unknown evidence for both classes) or map to a shared <UNK> bucket.',
          feedback:
            'Correct: Ignoring unseen OOV words (or mapping to <UNK>) treats P(w|Spam) = P(w|Ham), preserving all known word evidence cleanly.',
        },
        {
          id: 'C',
          text: 'Refit the entire vocabulary on the test email first.',
          feedback:
            'Trap: Changing |V| per test sample leaks test data and shifts training likelihood normalization.',
        },
        {
          id: 'D',
          text: 'Set P("xzq99"|Spam) = 1.0 and P("xzq99"|Ham) = 0.0.',
          feedback:
            'Trap: An unknown token gives zero reason to favor Spam over Ham.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Notice the difference between a word in `V` seen only in Ham (0 times in Spam → Laplace fixes) vs a word never seen in ANY training class.',
      explanation:
        'Laplace smoothing protects against zero counts in one class for known vocabulary words; truly out-of-vocabulary words are skipped or pooled under <UNK>.',
    },
  ],
};
