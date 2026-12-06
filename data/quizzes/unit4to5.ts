import type { QuizQuestion } from '@/data/chapterQuizzes';

export const UNIT_4_TO_5_QUIZZES: Record<number, QuizQuestion[]> = {
  11: [
    {
      id: 'ch11-q1',
      tag: 'Random Forest Secret',
      question:
        'Bagging already trains each tree on a different bootstrapped sample of rows. Why does Random Forest ALSO restrict every split to a random subset of `√d` features?',
      options: [
        {
          id: 'A',
          text: 'To decorrelate trees—if 1 dominant feature exists, pure Bagging trees all split on it at the root and make nearly identical mistakes.',
          feedback:
            'Correct: Averaging M correlated trees cannot reduce variance below ρσ²; random feature subsampling decorrelates trees so errors cancel.',
        },
        {
          id: 'B',
          text: 'Because Decision Trees cannot handle more than √d columns in memory.',
          feedback:
            'Trap: Single Decision Trees handle all d features easily.',
        },
        {
          id: 'C',
          text: 'To increase tree correlation so majority voting agrees 100% of the time.',
          feedback:
            'Trap: Identical trees give zero ensemble benefit over a single tree!',
        },
        {
          id: 'D',
          text: 'To convert variance errors into bias errors via L1 sparsity.',
          feedback:
            'Trap: Random Forest uses feature subsampling per split, not L1 penalties.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Recall the variance of an average of M correlated variables: `ρσ² + ((1 − ρ)/M)σ²`.',
      explanation:
        'Feature subsampling (`max_features="sqrt"`) is the defining difference between Bagged Trees and Random Forests—forcing diverse trees even when one predictor is dominant.',
    },
    {
      id: 'ch11-q2',
      tag: 'Label Noise Robustness',
      question:
        'Suppose 15% of training labels are accidentally flipped (wrong). Which ensemble usually overfits those corrupted points MORE aggressively—Random Forest or AdaBoost?',
      options: [
        {
          id: 'A',
          text: 'Random Forest, because deep trees memorize every flipped row.',
          feedback:
            'Trap: Each individual tree may memorize noise, but averaging many trees cancels out isolated flips.',
        },
        {
          id: 'B',
          text: 'AdaBoost, because sequential rounds exponentially increase weights on misclassified noisy points.',
          feedback:
            'Correct: AdaBoost treats hard-to-classify flipped labels as top-priority errors and warps later weak learners around them.',
        },
        {
          id: 'C',
          text: 'Both behave identically because both use Decision Trees.',
          feedback:
            'Trap: Parallel averaging (Bagging) vs sequential error-reweighting (Boosting) react oppositely to label noise.',
        },
        {
          id: 'D',
          text: 'Neither—ensembles are mathematically immune to label noise.',
          feedback:
            'Trap: Boosting is famously sensitive to mislabeled outliers.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Think about what happens to sample weight `wᵢ` in AdaBoost when point `i` is wrong 5 rounds in a row.',
      explanation:
        'Bagging reduces variance cleanly under noise, while AdaBoost reduces bias relentlessly—making it chase noisy outliers unless regularized.',
    },
    {
      id: 'ch11-q3',
      tag: 'Scaling `n_estimators`',
      question:
        'What happens if you increase `n_estimators` from `100` to `5,000` in a Random Forest vs. in unregularized Gradient Boosting (`learning_rate = 1.0`)?',
      options: [
        {
          id: 'A',
          text: 'Both overfit severely at 5,000 trees.',
          feedback:
            'Trap: Random Forest averages independent trees, so adding more trees does not overfit the expected forest!',
        },
        {
          id: 'B',
          text: 'Random Forest stabilizes safely without overfitting, whereas unregularized Boosting continues fitting residual noise and overfits.',
          feedback:
            'Correct: In Random Forest, each tree is i.i.d. given the data so variance decreases toward a plateau; in Boosting, later trees directly fit earlier errors.',
        },
        {
          id: 'C',
          text: 'Boosting stabilizes while Random Forest overfits.',
          feedback:
            'Trap: Reversed! Boosting reduces bias sequentially, which eventually memorizes noise if unstopped.',
        },
        {
          id: 'D',
          text: 'Neither changes after 100 trees because trees stop splitting.',
          feedback:
            'Trap: Boosting keeps adding corrective stumps as long as any residual remains.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Compare averaging parallel estimates vs summing sequential residual corrections.',
      explanation:
        'Random Forest is safe with huge `n_estimators` (only compute cost grows); Gradient Boosting needs small `learning_rate`, shallow depth, or early stopping.',
    },
    {
      id: 'ch11-q4',
      tag: 'Out-Of-Bag Math',
      question:
        'In a Random Forest, how can `oob_score=True` estimate test accuracy WITHOUT holding out a separate validation set, and roughly what fraction of rows are left out of each bootstrap sample?',
      options: [
        {
          id: 'A',
          text: '~36.8% (`e⁻¹`) of rows are absent from each tree’s bootstrap sample and can be evaluated cleanly by that tree.',
          feedback:
            'Correct: Sampling n rows with replacement leaves out (1 − 1/n)ⁿ → 1/e ≈ 36.8% of rows per tree, yielding a free built-in validation test.',
        },
        {
          id: 'B',
          text: '50% of rows are always held out deterministically.',
          feedback:
            'Trap: Sampling n with replacement gives e⁻¹ ≈ 36.8% out-of-bag, not 50%.',
        },
        {
          id: 'C',
          text: '0%—bootstrap samples include every unique row at least once.',
          feedback:
            'Trap: Sampling with replacement repeats some rows and skips ~36.8%.',
        },
        {
          id: 'D',
          text: '10% are held out using k-fold cross-validation.',
          feedback:
            'Trap: OOB comes directly from bootstrap sampling, no extra CV splits needed.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Evaluate `lim_{n→∞} (1 − 1/n)ⁿ`—the probability a given row is NEVER picked in `n` draws with replacement.',
      explanation:
        'Each sample gets predicted by the ~36.8% of trees that never saw it during training—providing a fast, unbiased validation estimate.',
    },
    {
      id: 'ch11-q5',
      tag: 'Hard vs Soft Voting',
      question:
        'Three models predict class-1 probabilities `[0.45, 0.45, 0.90]` on a test point. What do Hard Voting and Soft Voting predict respectively?',
      options: [
        {
          id: 'A',
          text: 'Hard Voting predicts Class 0 (2 votes vs 1), while Soft Voting predicts Class 1 (mean probability 0.60 ≥ 0.50).',
          feedback:
            'Correct: Hard Voting discards confidence and counts binary votes [0, 0, 1], whereas Soft Voting preserves the third model’s 0.90 confidence.',
        },
        {
          id: 'B',
          text: 'Both predict Class 0 because two models are below 0.50.',
          feedback:
            'Trap: Soft Voting averages the probabilities (0.45 + 0.45 + 0.90) / 3 = 0.60, which crosses 0.50!',
        },
        {
          id: 'C',
          text: 'Both predict Class 1 because 0.90 is the highest single score.',
          feedback:
            'Trap: Hard Voting converts 0.45 → 0, 0.45 → 0, 0.90 → 1, so Class 0 wins 2-to-1.',
        },
        {
          id: 'D',
          text: 'Soft Voting refuses to predict because the models disagree.',
          feedback:
            'Trap: Soft Voting resolves disagreements by averaging predicted probabilities.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Convert each probability to a 0/1 vote for Hard Voting, and take the arithmetic mean for Soft Voting.',
      explanation:
        'Soft Voting generally outperforms Hard Voting when base classifiers output well-calibrated probabilities, because confident predictions carry more weight than borderline 0.45 guesses.',
    },
    {
      id: 'ch11-q6',
      tag: 'GBDT & XGBoost Regularization',
      question:
        'In Gradient Boosting / XGBoost, how do learning rate `η` and L2 leaf penalty `λ` prevent overfitting compared to unregularized boosting?',
      options: [
        {
          id: 'A',
          text: 'Learning rate `η` shrinks each tree’s step along the residual gradient, while `λ` in `w* = G / (H + λ)` shrinks extreme leaf weights on small/noisy regions.',
          feedback:
            'Correct: Shrinkage (η) slows down residual fitting so later trees refine gently, and L2 regularization (λ) prevents small leaves with low Hessian H from exploding.',
        },
        {
          id: 'B',
          text: 'Learning rate `η` deletes misclassified training points, while `λ` forces all trees to have depth 1.',
          feedback:
            'Trap: GBDT keeps all points and fits pseudo-residuals; λ penalizes leaf weight magnitude rather than fixing tree depth.',
        },
        {
          id: 'C',
          text: 'Both `η` and `λ` increase the variance of individual trees to match Random Forests.',
          feedback:
            'Trap: η and λ regularize sequential boosting to reduce overfitting, not increase variance.',
        },
        {
          id: 'D',
          text: 'L2 penalty `λ` is only used in K-Means clustering and has no effect on tree leaves.',
          feedback:
            'Trap: XGBoost’s exact objective includes `½ λ Σ w_j²` directly in its split gain and leaf weight formula.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Look at XGBoost’s optimal leaf weight formula `w* = G / (H + λ)` and additive update `F_m = F_{m-1} + η·f_m(x)`.',
      explanation:
        'Smaller `η` (e.g. 0.05–0.1) and positive `λ` work together to keep sequential residual steps smooth and resistant to noisy outliers.',
    },
    {
      id: 'ch11-q7',
      tag: 'Stacking OOF vs Blending',
      question:
        'Why does `StackingClassifier` generate Out-Of-Fold (OOF) predictions via K-fold CV instead of training the meta-learner on base predictions over the same training set? And how does Blending differ?',
      options: [
        {
          id: 'A',
          text: 'In-sample base predictions leak memorized training accuracy to the meta-learner; Stacking avoids leakage using K-fold OOF over all data, while Blending avoids it using a single holdout split.',
          feedback:
            'Correct: If a deep tree memorizes training rows in-sample, a leaky meta-learner will give it near-100% weight and fail on test data. OOF and Holdout Blending both keep meta-features out-of-sample.',
        },
        {
          id: 'B',
          text: 'Stacking uses OOF only to speed up training; Blending uses K-fold CV to train on 100% of data.',
          feedback:
            'Trap: Reversed! Blending uses a single holdout split (faster, less data for base models), while Stacking uses K-fold CV.',
        },
        {
          id: 'C',
          text: 'In-sample meta-features are actually better because the meta-learner sees higher base accuracy.',
          feedback:
            'Trap: Inflated in-sample accuracy is classic data leakage—the meta-learner over-trusts overfit base models.',
        },
        {
          id: 'D',
          text: 'Stacking and Blending are identical to Hard Voting and do not train a meta-learner.',
          feedback:
            'Trap: Both Stacking and Blending train a level-2 meta-learner (e.g., Logistic Regression) on base-model outputs.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Think about what a depth-10 Decision Tree predicts on its own training set vs. on unseen validation rows.',
      explanation:
        'Proper Stacking trains base models K times to build leak-free OOF meta-features for the entire training set; Blending trades some training data for simplicity by using one holdout validation split.',
    },
  ],
  12: [
    {
      id: 'ch12-q1',
      tag: 'Elbow / Inertia Trap',
      question:
        'A student evaluates K-Means on `N = 50` points from `K = 1` to `K = 50`, finds `Inertia = 0.0` at `K = 50`, and declares `K = 50` optimal. What is fundamentally wrong?',
      options: [
        {
          id: 'A',
          text: 'Inertia ALWAYS decreases monotonically with K and hits 0 when every point is its own singleton cluster—giving zero compression.',
          feedback:
            'Correct: Adding centroids can only shrink within-cluster distances; you need an Elbow bend or Silhouette Score to pick meaningful K.',
        },
        {
          id: 'B',
          text: 'K-Means has a bug—inertia should increase when K > 10.',
          feedback:
            'Trap: Mathematically, splitting any cluster reduces or preserves Σ ‖x − μ‖².',
        },
        {
          id: 'C',
          text: 'Inertia is negative when K = N.',
          feedback:
            'Trap: Squared distances are always ≥ 0.',
        },
        {
          id: 'D',
          text: 'K = 50 maximizes silhouette separation.',
          feedback:
            'Trap: Silhouette is undefined/meaningless for singleton clusters.',
        },
      ],
      correctOptionId: 'A',
      hint: 'What is `‖xᵢ − μ_c‖²` when every single point gets its own dedicated centroid `μᵢ = xᵢ`?',
      explanation:
        'Never select K by lowest raw inertia alone; inspect the marginal drop (Elbow) or Silhouette Score balancing cohesion and separation.',
    },
    {
      id: 'ch12-q2',
      tag: 'Voronoi Geometry Failure',
      question:
        'Why does K-Means fail completely to separate two concentric rings (an inner circle surrounded by an outer ring), even with `K = 2` and perfect initialization?',
      options: [
        {
          id: 'A',
          text: 'Because nearest-centroid assignment always carves space with straight perpendicular bisectors (convex Voronoi cells).',
          feedback:
            'Correct: Every K-Means cluster is bounded by linear hyperplanes (convex cells) and cannot wrap one cluster completely around another.',
        },
        {
          id: 'B',
          text: 'Because K-Means only supports 1D data.',
          feedback:
            'Trap: K-Means works in any dimension d.',
        },
        {
          id: 'C',
          text: 'Because rings have zero variance.',
          feedback:
            'Trap: Rings have substantial variance in both axes; the issue is non-convex topology.',
        },
        {
          id: 'D',
          text: 'Because K-Means requires labeled targets to separate rings.',
          feedback:
            'Trap: Unsupervised methods like DBSCAN or Spectral Clustering separate concentric rings cleanly without labels.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Where do all points equidistant from two centroids `μ₁` and `μ₂` lie geometrically?',
      explanation:
        'Standard K-Means assumes spherical, roughly equal-sized, convex blobs around centroids. For rings or moons, use Spectral Clustering or DBSCAN.',
    },
    {
      id: 'ch12-q3',
      tag: 'Local Minima & Init',
      question:
        'Why can running K-Means twice on the same dataset with two different random seeds produce completely different clusters, and how does K-Means++ reduce this risk?',
      options: [
        {
          id: 'A',
          text: 'The inertia objective is non-convex with poor local minima; K-Means++ spreads initial centroids apart proportional to D(x)².',
          feedback:
            'Correct: Poorly clustered initial seeds trap K-Means in suboptimal splits; K-Means++ picks distant seeds probabilistically so centroids start well separated.',
        },
        {
          id: 'B',
          text: 'K-Means uses gradient descent with a random learning rate.',
          feedback:
            'Trap: K-Means uses alternating minimization (assign + mean), no learning rate.',
        },
        {
          id: 'C',
          text: 'K-Means++ places all initial centroids at the global origin (0, 0).',
          feedback:
            'Trap: Identical centroids collapse to one cluster; K-Means++ spreads them far apart.',
        },
        {
          id: 'D',
          text: 'K-Means++ guarantees the exact NP-hard global optimum in 1 step.',
          feedback:
            'Trap: K-Means++ gives an O(log K) expected guarantee and much better seeds, not a guaranteed global optimum in 1 step.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Look at `init="k-means++"` and `n_init=10` in Scikit-Learn—why do both defaults exist?',
      explanation:
        'Because K-Means converges to local minima, pairing K-Means++ initialization with multiple restarts (`n_init`) keeps clustering reliable.',
    },
    {
      id: 'ch12-q4',
      tag: 'Convergence Guarantee',
      question:
        'K-Means has NO learning rate `α` or stopping tolerance needed to prevent divergence. Why is it guaranteed to terminate in finite iterations?',
      options: [
        {
          id: 'A',
          text: 'Both the assignment step and centroid-mean step strictly decrease (or keep equal) inertia, and there are only finitely many ways to partition N points into K clusters.',
          feedback:
            'Correct: Monotonic decrease over a finite state space of K^N partitions guarantees termination without cycling.',
        },
        {
          id: 'B',
          text: 'Because centroids always move by at least 1.0 unit per step.',
          feedback:
            'Trap: Centroids move arbitrarily small distances near convergence.',
        },
        {
          id: 'C',
          text: 'Because Euclidean distance is bounded above by 1.',
          feedback:
            'Trap: Unscaled Euclidean distance can be arbitrarily large.',
        },
        {
          id: 'D',
          text: 'Actually it can oscillate infinitely without a learning rate.',
          feedback:
            'Trap: Strict decrease of inertia prevents returning to any earlier partition.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Ask: how many distinct cluster assignments exist for `N` finite points and `K` clusters, and can inertia ever go UP?',
      explanation:
        'Each step solves its half-problem globally (nearest centroid minimizes point distance; arithmetic mean minimizes squared distances within a cluster).',
    },
  ],
  13: [
    {
      id: 'ch13-q1',
      tag: 'Centering & Scaling Trap',
      question:
        'What goes wrong if you compute PCA directly on raw uncentered, unscaled data `(house_area_mm², bedrooms)` centered far from `(0, 0)`?',
      options: [
        {
          id: 'A',
          text: 'Without centering, PC1 points toward the dataset mean vector instead of spread; without scaling, area_mm² variance hijacks PC1 100%.',
          feedback:
            'Correct: Covariance requires zero-mean features, and PCA maximizes raw variance—so huge-unit columns hijack PC1.',
        },
        {
          id: 'B',
          text: 'PCA crashes whenever any feature mean is non-zero.',
          feedback:
            'Trap: SVD runs without crashing, silently returning the wrong direction!',
        },
        {
          id: 'C',
          text: 'PCA always standardizes features automatically inside covariance eigenvectors.',
          feedback:
            'Trap: Standard PCA operates on the covariance matrix, NOT correlation—you must apply StandardScaler first.',
        },
        {
          id: 'D',
          text: 'Unscaled data causes eigenvalues to become negative.',
          feedback:
            'Trap: Covariance matrices XᵀX/(n−1) are positive semi-definite (eigenvalues ≥ 0).',
        },
      ],
      correctOptionId: 'A',
      hint: 'Check what `max ‖X·u‖²` maximizes if `X` sits around `(10000, 10000)` instead of `(0, 0)`.',
      explanation:
        'Always center (and standardize when units differ!) before PCA so eigenvectors capture true correlation structure rather than arbitrary measurement units.',
    },
    {
      id: 'ch13-q2',
      tag: 'Variance vs Error Equivalence',
      question:
        'Why does rotating the 1D PCA line to MAXIMIZE projected variance along PC1 simultaneously MINIMIZE perpendicular reconstruction error?',
      options: [
        {
          id: 'A',
          text: 'By Pythagoras: ‖x‖² = (x·u)² + ‖x − (x·u)u‖² is constant for centered data, so maximizing one minimizes the other.',
          feedback:
            'Correct: Projected squared length plus perpendicular error squared equals total fixed squared norm!',
        },
        {
          id: 'B',
          text: 'Because PCA uses Linear Regression slopes inside the covariance matrix.',
          feedback:
            'Trap: OLS minimizes vertical y-residuals; PCA minimizes perpendicular orthogonal distances across all features symmetrically.',
        },
        {
          id: 'C',
          text: 'Because orthogonal vectors always have equal eigenvalues.',
          feedback:
            'Trap: PC1 has λ₁ ≥ PC2 λ₂.',
        },
        {
          id: 'D',
          text: 'They are actually conflicting objectives; PCA compromises between them.',
          feedback:
            'Trap: They are mathematically dual halves of the same Pythagorean identity.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Draw a right triangle from the origin to centered point `x` and its projection `(x·u)u` on unit axis `u`.',
      explanation:
        'Both interpretations of PCA—maximum retained variance and minimum orthogonal projection error—yield the exact same top eigenvectors.',
    },
    {
      id: 'ch13-q3',
      tag: 'Explained Variance Math',
      question:
        'A standardized 3-feature dataset yields covariance eigenvalues `λ₁ = 2.1`, `λ₂ = 0.7`, `λ₃ = 0.2`. If you compress 3D down to 2D (`PC1` + `PC2`), how much total variance is retained?',
      options: [
        {
          id: 'A',
          text: '70.0%',
          feedback:
            'Trap: 2.1 / 3.0 = 70% is PC1 alone, ignoring PC2 (0.7).',
        },
        {
          id: 'B',
          text: '93.3%',
          feedback:
            'Correct: Total variance = 2.1 + 0.7 + 0.2 = 3.0; keeping top 2 retains (2.1 + 0.7) / 3.0 = 2.8 / 3.0 = 93.3%.',
        },
        {
          id: 'C',
          text: '66.7%',
          feedback:
            'Trap: 2 of 3 dimensions is 66.7% of axes, not 66.7% of variance.',
        },
        {
          id: 'D',
          text: '97.0%',
          feedback:
            'Trap: Check (2.1 + 0.7) / 3.0 = 2.8 / 3.0.',
        },
      ],
      correctOptionId: 'B',
      hint: 'For `d` standardized features, notice `Σ λₖ` always equals `d` (= 3.0 here).',
      explanation:
        'Explained Variance Ratio `λₖ / Σλ` lets you pick the minimum number of components capturing ≥ 90–95% of data variance.',
    },
    {
      id: 'ch13-q4',
      tag: 'PCA × Classification Trap',
      question:
        'You have two parallel cigar-shaped classes separated slightly along the narrow axis `y = ±0.5` while both stretch `x ∈ [−20, +20]`. You run PCA to reduce 2D → 1D before classifying. What happens?',
      options: [
        {
          id: 'A',
          text: 'PCA keeps the x-axis (largest variance) and discards the narrow y-axis, collapsing both classes completely on top of each other!',
          feedback:
            'Correct: PCA is unsupervised—it preserves highest total variance, even when the discriminative signal sits in a low-variance component.',
        },
        {
          id: 'B',
          text: 'PCA automatically chooses the vertical axis because it separates the two classes.',
          feedback:
            'Trap: PCA never sees class labels; supervised LDA (Linear Discriminant Analysis) optimizes class separation.',
        },
        {
          id: 'C',
          text: 'PCA guarantees better classification accuracy whenever dimensions drop.',
          feedback:
            'Trap: Dropping discriminative low-variance components can destroy accuracy.',
        },
        {
          id: 'D',
          text: 'PCA becomes identical to Logistic Regression on 1 component.',
          feedback:
            'Trap: PCA produces orthogonal projections, not logistic probabilities.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Does PCA look at `y` labels when picking `PC1`?',
      explanation:
        'High variance ≠ high predictive power. Always verify downstream validation metrics when compressing features with unsupervised PCA.',
    },
  ],
  14: [
    {
      id: 'ch14-q1',
      tag: 'Linear Collapse Trap',
      question:
        'You stack 5 hidden layers (`2 → 64 → 64 → 64 → 64 → 64 → 1`) with NO non-linear activation functions (`f(z) = z` everywhere). Can this deep network solve XOR?',
      options: [
        {
          id: 'A',
          text: 'Yes—64 wide hidden neurons provide plenty of capacity to bend space.',
          feedback:
            'Trap: Width and depth without non-linearity still compute pure matrix multiplication!',
        },
        {
          id: 'B',
          text: 'No—multiplying linear layers algebraically collapses to a single matrix W_eff·x + b_eff, identical in expressive power to 1 Perceptron.',
          feedback:
            'Correct: W₆(W₅(…W₁x)) = (W₆W₅…W₁)x is strictly linear; non-linear activations (ReLU, Tanh, Sigmoid) are essential to bend feature space.',
        },
        {
          id: 'C',
          text: 'Yes—if trained with Adam instead of SGD.',
          feedback:
            'Trap: No optimizer can turn a linear function into a non-linear boundary.',
        },
        {
          id: 'D',
          text: 'No—only because 5 layers always vanish to zero without ReLU.',
          feedback:
            'Trap: Linear layers do not necessarily vanish; they simply cannot represent non-linear curves.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Expand `W₂(W₁x + b₁) + b₂` algebraically when there is no ReLU or Sigmoid between them.',
      explanation:
        'Without non-linear activations, a 100-layer neural net is mathematically no stronger than single-layer linear/logistic regression.',
    },
    {
      id: 'ch14-q2',
      tag: 'Symmetry Breaking Trap',
      question:
        'Why does initializing ALL weights in a `2-4-1` ReLU MLP to `0.0` (unlike Linear Regression!) break hidden-layer learning?',
      options: [
        {
          id: 'A',
          text: 'Every hidden neuron receives identical inputs, outputs identical values, and receives identical gradients—staying identical clones forever.',
          feedback:
            'Correct: Zero-init leaves all hidden units symmetric; random small weights (e.g., He/Xavier) break symmetry so neurons specialize.',
        },
        {
          id: 'B',
          text: 'Because 0.0 is outside the domain of ReLU.',
          feedback:
            'Trap: ReLU(0) = 0 is valid; symmetry (or zero dead-ReLU output with zero weights) prevents specialization.',
        },
        {
          id: 'C',
          text: 'Because PyTorch converts 0.0 weights into NaNs.',
          feedback:
            'Trap: Zero floats never create NaNs in forward multiplication.',
        },
        {
          id: 'D',
          text: 'Because output bias cannot update when hidden weights start at 0.',
          feedback:
            'Trap: Output bias updates to the mean target, while hidden units stay dead/symmetric.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Compare hidden neuron 1 and hidden neuron 2 after 1, 10, and 1,000 steps if both start with identical weights.',
      explanation:
        'Symmetry breaking via proper random initialization (He for ReLU, Xavier/Glorot for Tanh/Sigmoid) allows each hidden neuron to carve a distinct boundary.',
    },
    {
      id: 'ch14-q3',
      tag: 'Dying ReLU Trap',
      question:
        'After one huge gradient step, hidden neuron `h₁` has negative pre-activation `z₁ < 0` for EVERY sample in the training set. Why can `h₁` become permanently "dead"?',
      options: [
        {
          id: 'A',
          text: 'For z₁ < 0, both ReLU(z₁) = 0 AND ReLU′(z₁) = 0—zero gradient flows back through h₁ to repair its weights.',
          feedback:
            'Correct: Once stuck completely on the negative side across all data, its local derivative is identically 0, freezing its weights forever.',
        },
        {
          id: 'B',
          text: 'ReLU flips negative outputs to +∞, overflowing the optimizer.',
          feedback:
            'Trap: ReLU clamps negatives to 0, not infinity.',
        },
        {
          id: 'C',
          text: 'The output layer deletes neurons whose output equals 0.',
          feedback:
            'Trap: Nothing deletes the neuron; zero gradient simply stops updating it.',
        },
        {
          id: 'D',
          text: 'Because ReLU has a smaller maximum value than Sigmoid.',
          feedback:
            'Trap: ReLU is unbounded above, unlike Sigmoid [0, 1].',
        },
      ],
      correctOptionId: 'A',
      hint: 'Check the derivative of `max(0, z)` when `z < 0`.',
      explanation:
        'Moderate learning rates, He initialization, or LeakyReLU (`max(0.01z, z)`) prevent neurons from getting stranded in the zero-gradient negative region.',
    },
    {
      id: 'ch14-q4',
      tag: 'XOR Hidden-Space Folding',
      question:
        'In a `2-2-1` MLP solving XOR, what geometric role do the 2 hidden units `h₁, h₂` play before the final output neuron draws a single line?',
      options: [
        {
          id: 'A',
          text: 'They map input coordinates (x₁, x₂) into a warped hidden representation (h₁, h₂) where (0,0) and (1,1) collapse near the same side, making XOR linearly separable!',
          feedback:
            'Correct: Hidden layers transform curved/diagonal inputs into a new coordinate space where the final linear layer succeeds.',
        },
        {
          id: 'B',
          text: 'Each hidden unit memorizes 2 training points in a hash table.',
          feedback:
            'Trap: Neurons compute continuous affine + activation projections, not discrete hash lookups.',
        },
        {
          id: 'C',
          text: 'They convert XOR into an Unsupervised clustering problem.',
          feedback:
            'Trap: Training stays supervised via loss on XOR targets.',
        },
        {
          id: 'D',
          text: 'They remove the bias terms so all lines pass through the origin.',
          feedback:
            'Trap: Hidden biases b₁ are crucial to shift the two ReLU hinge lines.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Think of the final output neuron `σ(w₂₁h₁ + w₂₂h₂ + b₂)`—it is still just a single straight line in `(h₁, h₂)` space!',
      explanation:
        'Deep learning works by stacking learned coordinate transformations: early layers bend/fold space so the final layer only needs a simple linear separator.',
    },
  ],
  15: [
    {
      id: 'ch15-q1',
      tag: 'Chain Rule Trace Trap',
      question:
        'Trace Backprop on `z = w₁·x`, `h = ReLU(z)`, `ŷ = w₂·h`, `L = ½(ŷ − y)²`. Given `x = 2, w₁ = −1, w₂ = 3, y = 1`, what are the exact gradients `(∂L/∂w₁, ∂L/∂w₂)`?',
      options: [
        {
          id: 'A',
          text: '(−6, 0)',
          feedback:
            'Trap: Look at z = (−1)(2) = −2 < 0! What is ReLU′(−2)?',
        },
        {
          id: 'B',
          text: '(0, 0)',
          feedback:
            'Correct: z = −2 → h = ReLU(−2) = 0, so ∂L/∂w₂ = (ŷ−y)·h = 0, AND ReLU′(−2) = 0 kills ∂L/∂w₁ = (ŷ−y)·w₂·0·x = 0!',
        },
        {
          id: 'C',
          text: '(−6, −2)',
          feedback:
            'Trap: That treats ReLU as linear identity h = z = −2 rather than clamping to 0.',
        },
        {
          id: 'D',
          text: '(0, −1)',
          feedback:
            'Trap: ∂L/∂w₂ multiplies (ŷ − y) by h (= 0), not 1.',
        },
      ],
      correctOptionId: 'B',
      hint: 'First run the Forward Pass carefully: compute `z`, then `h = ReLU(z)`, then `ŷ`.',
      explanation:
        'Backprop depends directly on Forward Pass activations cached at every gate: when a ReLU gate clamps z = −2 to 0, both upstream and downstream weight gradients through it become 0.',
    },
    {
      id: 'ch15-q2',
      tag: 'Vanishing Gradient Math',
      question:
        'In a 6-layer Sigmoid network (`5` Sigmoid gates between layer 1 and output) where each weight is ~1.0, what is the MAXIMUM factor by which the Sigmoid derivatives alone shrink the gradient reaching layer 1?',
      options: [
        {
          id: 'A',
          text: '0.25 (shrinks by 4×)',
          feedback:
            'Trap: 0.25 is for ONE Sigmoid gate—across 5 gates, derivatives multiply!',
        },
        {
          id: 'B',
          text: '(0.25)⁵ ≈ 0.00098 (shrinks by > 1,000×)',
          feedback:
            'Correct: Max σ′(z) = σ(0)(1 − σ(0)) = 0.5 × 0.5 = 0.25. Multiplying ≤ 0.25 across 5 layers yields ≤ 1/1024 ≈ 0.00098!',
        },
        {
          id: 'C',
          text: '5 × 0.25 = 1.25 (grows by 25%)',
          feedback:
            'Trap: The Chain Rule MULTIPLIES local derivatives along a path, it never adds them!',
        },
        {
          id: 'D',
          text: '(0.5)⁵ ≈ 0.031',
          feedback:
            'Trap: σ(0) = 0.5, but σ′(0) = σ(0)(1 − σ(0)) = 0.25!',
        },
      ],
      correctOptionId: 'B',
      hint: 'Compute the maximum of `p(1 − p)` over `p ∈ [0, 1]`, then raise it to the 5th power.',
      explanation:
        'Because σ′(z) ≤ 0.25 everywhere (and near 0 in saturated tails), deep Sigmoid chains suffer exponential gradient decay—solved by ReLU (derivative 1 for z > 0) and residual skip connections.',
    },
    {
      id: 'ch15-q3',
      tag: 'PyTorch Training Bug',
      question:
        'In a PyTorch-style training loop, a student deletes `optimizer.zero_grad()` before `loss.backward()`. What happens to the gradients across batches?',
      options: [
        {
          id: 'A',
          text: 'All gradients stay permanently 0.',
          feedback:
            'Trap: Backward still computes gradients—it ADDS them onto existing `.grad` buffers instead of overwriting.',
        },
        {
          id: 'B',
          text: 'New gradients accumulate onto old gradients from all prior steps, corrupting step directions and often causing explosion.',
          feedback:
            'Correct: PyTorch accumulates `.grad += dL/dw` by design (useful for gradient accumulation across microbatches), so forgetting zero_grad() piles up stale gradients.',
        },
        {
          id: 'C',
          text: 'PyTorch throws a RuntimeError on step 2.',
          feedback:
            'Trap: No error is thrown—it silently sums stale gradients!',
        },
        {
          id: 'D',
          text: 'Loss automatically runs twice as fast because zeroing memory is skipped.',
          feedback:
            'Trap: Training diverges or steps in stale directions.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Remember why PyTorch requires explicit `zero_grad()` on every training step.',
      explanation:
        'Gradient accumulation is intentional for large virtual batch sizes, so forgetting `zero_grad()` silently breaks standard mini-batch SGD.',
    },
    {
      id: 'ch15-q4',
      tag: 'Autodiff Complexity',
      question:
        'Why do we compute gradients via Backpropagation instead of numerical finite differences `(L(w + ε) − L(w − ε)) / (2ε)` on a 10-million-parameter neural network?',
      options: [
        {
          id: 'A',
          text: 'Finite differences need 2 full forward passes PER parameter (20M passes per step!), whereas Backprop computes all 10M derivatives in 1 forward + 1 backward pass.',
          feedback:
            'Correct: Reverse-mode autodiff computes ∇_w L in O(1) graph passes regardless of parameter count P, vs O(P) passes for finite differences.',
        },
        {
          id: 'B',
          text: 'Finite differences cannot be used on ReLU networks at all.',
          feedback:
            'Trap: Finite differences still evaluate ReLU (except right at 0)—the killer issue is computational scaling O(P).',
        },
        {
          id: 'C',
          text: 'Backpropagation avoids floating-point division.',
          feedback:
            'Trap: Scaling/normalization layers still divide during Backprop.',
        },
        {
          id: 'D',
          text: 'Finite differences give exact answers only when ε = 1.0.',
          feedback:
            'Trap: Finite differences require tiny ε ≈ 10⁻⁵ and are still used for unit-testing small custom gradients ("gradcheck"), never large training.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Count how many times you must re-evaluate `L` to perturb `w₁`, then `w₂`, ..., up to `w₁₀,₀₀₀,₀₀₀`.',
      explanation:
        'Reverse-mode autodiff shares intermediate activations across every parameter, reducing O(P) work down to O(1) backward pass—making modern deep learning computationally feasible.',
    },
  ],
  16: [
    {
      id: 'ch16-q1',
      tag: 'CNN Output Shape Math',
      question:
        'You feed a `7×7` image into a `3×3` Convolution (`stride = 1, padding = 0`), followed by `2×2` Max Pooling (`stride = 2`). What are the exact output grid sizes after Conv and after Max Pool?',
      options: [
        {
          id: 'A',
          text: 'Conv: 7×7 → Max Pool: 3×3',
          feedback:
            'Trap: Without padding (padding=0), a 3×3 kernel cannot center on border pixels, shrinking 7×7 down to 5×5!',
        },
        {
          id: 'B',
          text: 'Conv: 5×5 → Max Pool: 2×2',
          feedback:
            'Correct: Conv size = (7 − 3)/1 + 1 = 5 (5×5). Stride-2 2×2 pooling fits ⌊(5 − 2)/2⌋ + 1 = 2 windows across (2×2)!',
        },
        {
          id: 'C',
          text: 'Conv: 5×5 → Max Pool: 3×3',
          feedback:
            'Trap: With 5×5 input and 2×2 stride-2 pooling (without padding), only rows/cols [0..1] and [2..3] form full 2×2 windows (2×2).',
        },
        {
          id: 'D',
          text: 'Conv: 6×6 → Max Pool: 3×3',
          feedback:
            'Trap: Check (7 − 3) + 1 = 5, not 6.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Use `(W − K + 2P)/S + 1` for Conv (`7, 3, 0, 1`) and `⌊(5 − 2)/2⌋ + 1` for Max Pool.',
      explanation:
        'Knowing exact spatial dimensions across Conv and Pooling layers prevents shape mismatches when flattening into the final linear classifier.',
    },
    {
      id: 'ch16-q2',
      tag: 'Parameter Count Trap',
      question:
        'An RGB image is `64 × 64 × 3` (`12,288` input values). How many learnable parameters (weights + 1 bias) does ONE `3×3` Conv2D filter have?',
      options: [
        {
          id: 'A',
          text: '10 (3×3 weights + 1 bias)',
          feedback:
            'Trap: 3×3+1 = 10 is for a 1-channel grayscale image! An RGB filter spans all 3 color channels.',
        },
        {
          id: 'B',
          text: '28 (3×3×3 weights + 1 bias)',
          feedback:
            'Correct: A 3×3 spatial filter on a 3-channel input is a 3×3×3 cube (27 weights) plus 1 bias = 28 parameters—regardless of whether the image is 64×64 or 4K!',
        },
        {
          id: 'C',
          text: '12,289 parameters',
          feedback:
            'Trap: 12,289 is for ONE Dense (fully connected) neuron, not a weight-shared Conv filter.',
        },
        {
          id: 'D',
          text: '3 × 64 × 64 = 12,288 parameters',
          feedback:
            'Trap: Conv weights depend on kernel size and input channels, NOT image width/height.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Does a 2D Conv filter on an RGB image slide a 2D `3×3` slice or a `3×3×3` volume across width and height?',
      explanation:
        'Each Conv2D filter extends through the full input channel depth (`C_in = 3`) while sharing those 28 weights across every spatial patch.',
    },
    {
      id: 'ch16-q3',
      tag: 'Polarity & ReLU Trap',
      question:
        'Look at the Vertical Edge kernel `[[-1,0,1], [-1,0,1], [-1,0,1]]` followed by `ReLU`. On a dark-to-bright vertical edge (`left=0, right=1`) it outputs `ReLU(+3) = 3`. What does it output on a bright-to-dark edge (`left=1, right=0`)?',
      options: [
        {
          id: 'A',
          text: '+3, because edges are symmetric.',
          feedback:
            'Trap: Left=1×(−1) + Right=0×(+1) gives −3, and ReLU clamps negatives to 0!',
        },
        {
          id: 'B',
          text: '0, because dot product −3 is clamped by ReLU—making a single ReLU kernel directional!',
          feedback:
            'Correct: That is why CNN layers learn multiple filters (one for dark→bright edges, another inverted for bright→dark edges).',
        },
        {
          id: 'C',
          text: '−3, because ReLU passes negative edge scores.',
          feedback:
            'Trap: ReLU(−3) = max(0, −3) = 0.',
        },
        {
          id: 'D',
          text: '+1, because Max Pooling flips signs positive.',
          feedback:
            'Trap: ReLU clamps to 0 BEFORE pooling runs.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Compute the 9-term dot product on `[1, 1, 0]` columns, then apply `max(0, sum)`.',
      explanation:
        'Because ReLU discards negative responses, convolutional layers use dozens of filters so opposing edge polarities and orientations are captured separately.',
    },
    {
      id: 'ch16-q4',
      tag: 'Equivariance vs Invariance',
      question:
        'What is the technical difference between Convolution’s property and `2×2` Max Pooling’s property when an object shifts by 1 pixel inside the input image?',
      options: [
        {
          id: 'A',
          text: 'Convolution is translation-equivariant (feature map peak shifts by 1 pixel too), while Max Pooling adds local translation invariance (same max inside the 2×2 box).',
          feedback:
            'Correct: Conv preserves shifted position (equivariance); Max Pooling absorbs tiny local shifts inside each 2×2 window (invariance).',
        },
        {
          id: 'B',
          text: 'Both are strictly invariant—shifting an object changes neither the Feature Map nor the Pooled Map.',
          feedback:
            'Trap: Shifting an edge shifts where it lights up in the 5×5 Feature Map!',
        },
        {
          id: 'C',
          text: 'Convolution is rotation-invariant for any angle (0° to 360°).',
          feedback:
            'Trap: A vertical edge filter is NOT automatically invariant to 90° rotation!',
        },
        {
          id: 'D',
          text: 'Max Pooling increases spatial resolution to catch tiny shifts.',
          feedback:
            'Trap: Max Pooling downsamples spatial resolution (5×5 → 2×2).',
        },
      ],
      correctOptionId: 'A',
      hint: 'Does the peak cell inside the `5×5` Feature Map stay in place or move when the vertical bar moves 1 column right?',
      explanation:
        'Equivariance + local pooling invariance lets CNNs detect features anywhere in an image while tolerating slight positional jitter.',
    },
  ],
  17: [
    {
      id: 'ch17-q1',
      tag: '√d_k Scaling Proof',
      question:
        'Suppose entries of `Q` and `K` are independent random numbers with `mean = 0, var = 1`, and head dimension `d_k = 64`. What is the variance of `Q·K` BEFORE dividing by `√d_k`, and why does that break Softmax?',
      snippet: 'Attention(Q, K, V) = softmax( Q·Kᵀ / √d_k ) · V',
      options: [
        {
          id: 'A',
          text: 'Var = 1; dividing by √64 = 8 only reduces runtime.',
          feedback:
            'Trap: Summing 64 independent variance-1 products yields variance 64, not 1!',
        },
        {
          id: 'B',
          text: 'Var = 64 (std = 8); huge logits saturate Softmax near [1, 0, 0…], causing vanishing gradients.',
          feedback:
            'Correct: Var(Σ_{i=1}^{64} qᵢkᵢ) = 64. Dividing by √64 = 8 restores unit variance 1, keeping Softmax smooth and trainable.',
        },
        {
          id: 'C',
          text: 'Var = 1/64; dividing by √64 makes Softmax sharper.',
          feedback:
            'Trap: Dot product sums variances UP to d_k, not 1/d_k.',
        },
        {
          id: 'D',
          text: 'Var = 64² = 4096; √d_k prevents integer overflow.',
          feedback:
            'Trap: Independent term variances add linearly (`d_k = 64`), not `d_k²`.',
        },
      ],
      correctOptionId: 'B',
      hint: 'Recall `Var(X₁ + X₂ + … + X₆₄) = 64 · Var(Xᵢ)` for independent zero-mean terms.',
      explanation:
        'Just like Temperature < 1 sharpens Softmax in the Visual Lab, unscaled large `d_k` blows up dot-product spread and kills Softmax gradients.',
    },
    {
      id: 'ch17-q2',
      tag: 'Positional Encoding Trap',
      question:
        'If you feed `"Dog bites man"` vs `"Man bites dog"` into a raw Self-Attention layer WITHOUT Positional Encodings, how do the self-attention weights on `"bites"` compare?',
      options: [
        {
          id: 'A',
          text: 'They are completely IDENTICAL (for the matching words)—raw Self-Attention is permutation-equivariant and blind to word order.',
          feedback:
            'Correct: Because Q·Kᵀ compares every pair regardless of index, shuffling tokens yields the exact same attention pairs unless Positional Encodings are added.',
        },
        {
          id: 'B',
          text: 'Self-Attention naturally processes tokens left-to-right like an RNN, so order is already encoded.',
          feedback:
            'Trap: Unlike RNNs, Transformers process all tokens in parallel with zero built-in sequence order.',
        },
        {
          id: 'C',
          text: '`"bites"` attends 100% to the first token only.',
          feedback:
            'Trap: Attention weights depend on Q·K similarity, not fixed position 0 (without positional vectors).',
        },
        {
          id: 'D',
          text: 'Softmax outputs negative weights whenever order swaps.',
          feedback:
            'Trap: Softmax outputs are always strictly in [0, 1].',
        },
      ],
      correctOptionId: 'A',
      hint: 'Does `softmax(Q·Kᵀ / √d_k)·V` contain any variable representing index `i` unless you inject it into the token embeddings?',
      explanation:
        'Parallelism is Self-Attention’s superpower—and why Positional Encodings (sinusoidal or RoPE) are mandatory to inject word order.',
    },
    {
      id: 'ch17-q3',
      tag: 'Causal Masking Trap',
      question:
        'In an autoregressive LLM decoder predicting token `t+1`, why must future attention scores `(j > i)` be masked to `−∞` BEFORE Softmax rather than setting them to `0` before Softmax?',
      options: [
        {
          id: 'A',
          text: 'Because e⁰ = 1—setting score 0 BEFORE Softmax still leaks non-zero probability weight to future tokens!',
          feedback:
            'Correct: Softmax exponentiates scores: e⁰ = 1 gives positive probability, whereas e^{−∞} = 0 cleanly blocks future leakage while keeping past weights summing to 1.',
        },
        {
          id: 'B',
          text: 'Because zeroing after Softmax is impossible in matrix form.',
          feedback:
            'Trap: Even if you zeroed after Softmax, the remaining past weights would no longer sum to 1 without re-normalizing.',
        },
        {
          id: 'C',
          text: 'Because 0 causes division by zero inside Softmax.',
          feedback:
            'Trap: e⁰ = 1 makes denominator ≥ 1, never zero.',
        },
        {
          id: 'D',
          text: 'Because −∞ boosts the learning rate on future tokens.',
          feedback:
            'Trap: −∞ sends probability and gradient to future tokens to 0.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Evaluate `exp(0)` vs `exp(−1e9)` inside `softmax(scores)`.',
      explanation:
        'Masking future logits with `−∞` prior to Softmax ensures exact zero attention on future tokens AND automatic normalization across allowed past tokens.',
    },
    {
      id: 'ch17-q4',
      tag: 'Quadratic Memory Scaling',
      question:
        'Increasing context length from `1,024` tokens to `4,096` tokens (`4×` longer prompt) increases the size of the full Self-Attention score matrix `Q·Kᵀ` by what factor?',
      options: [
        {
          id: 'A',
          text: '4×',
          feedback:
            'Trap: Sequence length N appears on BOTH rows (Queries) and columns (Keys) of the N×N matrix.',
        },
        {
          id: 'B',
          text: '8×',
          feedback:
            'Trap: 4×4 = 16, not 8.',
        },
        {
          id: 'C',
          text: '16× (O(N²) scaling)',
          feedback:
            'Correct: Q·Kᵀ is an N × N matrix comparing every token against every other token, so 4× context requires 4² = 16× memory and attention work!',
        },
        {
          id: 'D',
          text: '64×',
          feedback:
            'Trap: Attention matrix scales as N² (16×), not N³.',
        },
      ],
      correctOptionId: 'C',
      hint: 'What are the dimensions of `Q·Kᵀ` when `Q` and `K` both have shape `(N, d_k)`?',
      explanation:
        'O(N²) self-attention complexity is why long-context LLMs rely on FlashAttention (tiling without materializing N×N in slow HBM), sparse/sliding-window, or linear attention.',
    },
  ],
};
