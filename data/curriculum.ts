export interface CourseUnit {
  id: number;
  numberLabel: string;
  shortTitle: string;
  title: string;
  description: string;
  chapterIds: number[];
}

export interface StageMeta {
  id: number;
  unitId: number;
  numberLabel: string;
  shortTitle: string;
  title: string;
  category: string;
  subtitle: string;
  keyTakeaway: string;
  datasetTag: string;
  socraticQuestion: string;
  followUpQuestion: string;
  instructorAnswer: string;
  proofLabel: string;
  proofDescription: string;
}

export const COURSE_UNITS: CourseUnit[] = [
  {
    id: 1,
    numberLabel: 'Unit 01',
    shortTitle: 'Foundations & Paradigms',
    title: 'Foundations & Learning Paradigms',
    description:
      'Compare rules vs. data-driven learning, contrast Supervised, Unsupervised, and Reinforcement Learning, and master gradient optimization and feature scaling.',
    chapterIds: [1, 2, 3, 4],
  },
  {
    id: 2,
    numberLabel: 'Unit 02',
    shortTitle: 'Regression & Generalization',
    title: 'Regression & Generalization',
    description:
      'Fit continuous targets with Ordinary Least Squares and Gradient Descent, then control overfitting with Bias–Variance analysis and L1/L2 Regularization.',
    chapterIds: [5, 6],
  },
  {
    id: 3,
    numberLabel: 'Unit 03',
    shortTitle: 'Classification & SVM',
    title: 'Classification & Margin Models',
    description:
      'Classify probabilities with Logistic Regression, maximize margin clearance with Support Vector Machines and Kernels, and explore KNN, Trees, and Naive Bayes.',
    chapterIds: [7, 8, 9, 10],
  },
  {
    id: 4,
    numberLabel: 'Unit 04',
    shortTitle: 'Ensemble Learning',
    title: 'Ensemble Learning: Combining Multiple Models',
    description:
      'Explore each ensemble idea in its own visual chapter: Diversity & Voting, Bootstrap & Bagging, Random Forests, AdaBoost, Gradient Boosting & XGBoost, and Stacking & Blending.',
    chapterIds: [11, 12, 13, 14, 15, 16],
  },
  {
    id: 5,
    numberLabel: 'Unit 05',
    shortTitle: 'Unsupervised Learning',
    title: 'Unsupervised Learning & Compression',
    description:
      'Discover hidden groups without labels using K-Means and Hierarchical Clustering (Dendrograms & Linkage), and compress overlapping features cleanly with PCA.',
    chapterIds: [17, 18, 19],
  },
  {
    id: 6,
    numberLabel: 'Unit 06',
    shortTitle: 'Deep Learning',
    title: 'Deep Learning & Modern Architectures',
    description:
      'Build from Perceptrons and Backpropagation up to Convolutional Neural Networks for images and Self-Attention Transformers for language.',
    chapterIds: [20, 21, 22, 23],
  },
];

export const CURRICULUM_STAGES: StageMeta[] = [
  {
    id: 1,
    unitId: 1,
    numberLabel: 'Chapter 01',
    shortTitle: 'What Is Machine Learning?',
    title: 'What Is Machine Learning?',
    category: 'Foundations · Intuition',
    subtitle:
      'Compare rigid if/else rules against a learned boundary that adapts to edge cases.',
    keyTakeaway:
      'Traditional code requires explicit rules; ML learns mathematical parameters directly from labeled examples.',
    datasetTag: 'Fruit Sorting · 2D Features',
    socraticQuestion:
      'Why is it impossible to write explicit if/else rules for every possible image, voice command, or medical scan?',
    followUpQuestion:
      'What happens to a hardcoded rule tree every time nature introduces a valid exception like a yellow apple?',
    instructorAnswer:
      'Real-world features overlap continuously in high dimensions. Patching exceptions with nested if/else branches creates fragile logic, whereas ML learns parameters directly from data.',
    proofLabel: 'Inject Edge Cases',
    proofDescription:
      'Injects three tricky fruits (yellow apple, heavy lime, small red plum) to break if/else while the ML boundary adapts.',
  },
  {
    id: 2,
    unitId: 1,
    numberLabel: 'Chapter 02',
    shortTitle: 'Supervised, Unsupervised & RL',
    title: 'Supervised, Unsupervised & Reinforcement Learning',
    category: 'Foundations · 3 Paradigms',
    subtitle:
      'Contrast labeled learning, pattern discovery, and reward-driven agents in a live Q-Learning Gridworld.',
    keyTakeaway:
      'Supervised learns from labels (x→y), Unsupervised groups unlabeled structure (x), and Reinforcement Learning maximizes cumulative rewards via trial and error.',
    datasetTag: '3-Paradigm Switcher · 4×4 RL Gridworld',
    socraticQuestion:
      'How does a Reinforcement Learning agent learn to reach a goal without anyone ever labeling the "correct move" at each square?',
    followUpQuestion:
      'Why must an RL agent occasionally take random exploratory moves (ε > 0) instead of always picking the highest current Q-value?',
    instructorAnswer:
      'Delayed rewards propagate backward through the Bellman Q-update whenever the agent hits the goal or a hazard. Exploration (ε) prevents the agent from getting permanently stuck on a mediocre path before discovering the optimal route.',
    proofLabel: 'Train RL Agent 20 Episodes',
    proofDescription:
      'Switches to Reinforcement Learning and trains the Gridworld Q-Learning agent across 20 live episodes until optimal policy arrows emerge.',
  },
  {
    id: 3,
    unitId: 1,
    numberLabel: 'Chapter 03',
    shortTitle: 'The Training Loop',
    title: 'The Training Loop & Gradient Descent',
    category: 'Foundations · Optimization',
    subtitle:
      'Turn slope and intercept knobs to shrink residual errors, then watch Gradient Descent optimize automatically.',
    keyTakeaway:
      'Every supervised loop repeats four steps: Predict, Measure Loss, Compute Gradient, and Update Parameters.',
    datasetTag: '5-Point Calibration · MSE Loss',
    socraticQuestion:
      'When the computer adjusts slope w, how does it know whether to increase or decrease it?',
    followUpQuestion:
      'Why do we square each vertical error bar instead of adding positive and negative errors directly?',
    instructorAnswer:
      'The gradient points uphill; moving opposite to it walks downhill toward minimum loss. Squaring prevents opposite-signed errors from canceling out and penalizes large misses heavily.',
    proofLabel: 'Run Auto-Train',
    proofDescription:
      'Scrambles slope and intercept to high error, then animates Gradient Descent turning both dials into the global minimum.',
  },
  {
    id: 4,
    unitId: 1,
    numberLabel: 'Chapter 04',
    shortTitle: 'Preprocessing & Scaling',
    title: 'Data Preprocessing & Feature Scaling',
    category: 'Foundations · Data Pipeline',
    subtitle:
      'Watch mismatched feature units distort loss contours and fix them with Min-Max and Z-Score Scaling.',
    keyTakeaway:
      'Unscaled features stretch loss bowls into narrow canyons, making gradient descent zig-zag and distance models ignore small-scale columns.',
    datasetTag: 'House Area vs. Rooms · Scaling',
    socraticQuestion:
      'If Area ranges from 500 to 3,000 sq ft while Bedrooms range from 1 to 5, why does unscaled Gradient Descent bounce wildly?',
    followUpQuestion:
      'Why must scaler mean and standard deviation be fit on the Training Set only?',
    instructorAnswer:
      'Mismatched scales elongate contours into steep valleys. Fitting scalers on the full dataset leaks test distribution statistics into training.',
    proofLabel: 'Compare Unscaled vs. Standardized',
    proofDescription:
      'Runs Gradient Descent on unscaled features to show zig-zagging, then applies Z-Score Standardization for direct convergence.',
  },
  {
    id: 5,
    unitId: 2,
    numberLabel: 'Chapter 05',
    shortTitle: 'Linear Regression',
    title: 'Linear Regression & Ordinary Least Squares',
    category: 'Regression · Supervised',
    subtitle:
      'Drag points, inspect the convex MSE bowl, test learning-rate divergence, and compare Train vs. Test error.',
    keyTakeaway:
      'Gradient descent walks down the convex MSE parabola at step size α—too small crawls, too large overshoots and diverges.',
    datasetTag: 'Hours vs. Marks · Train/Test Split',
    socraticQuestion:
      'If a larger learning rate α takes bigger steps, why can setting α too high make MSE explode?',
    followUpQuestion:
      'Why should we monitor Test MSE separately from Train MSE?',
    instructorAnswer:
      'Overshooting lands higher up the opposite wall of the parabola, triggering runaway jumps. Test MSE measures generalization to unseen inputs.',
    proofLabel: 'Demonstrate α Divergence',
    proofDescription:
      'Sets learning rate α dangerously high to show bowl divergence, then resets to a stable α for smooth convergence.',
  },
  {
    id: 6,
    unitId: 2,
    numberLabel: 'Chapter 06',
    shortTitle: 'Bias–Variance & Regularization',
    title: 'Bias–Variance Tradeoff & Regularization',
    category: 'Regression · Generalization',
    subtitle:
      'Fit degree 1–9 polynomials to noisy data and tame wildly overfitting weights with Ridge (L2) and Lasso (L1).',
    keyTakeaway:
      'Too simple underfits (high bias), too complex memorizes noise (high variance), and penalty λ shrinks oversized weights.',
    datasetTag: 'Noisy Wave · Ridge (L2) & Lasso (L1)',
    socraticQuestion:
      'A degree-9 polynomial achieves nearly 0.00 Training Error. Why does it fail badly on new test points?',
    followUpQuestion:
      'How does λ·Σw² calm an oscillating curve without lowering the polynomial degree?',
    instructorAnswer:
      'Wiggling through every noisy point requires huge opposing weights. Penalizing squared weights forces smaller coefficients and smoother predictions.',
    proofLabel: 'Overfit & Tame with Ridge',
    proofDescription:
      'Sets degree to 9 with λ = 0 to expose Test MSE explosion, then raises Ridge λ to restore generalization.',
  },
  {
    id: 7,
    unitId: 3,
    numberLabel: 'Chapter 07',
    shortTitle: 'Logistic Regression',
    title: 'Logistic Regression & Decision Thresholds',
    category: 'Classification · Linear',
    subtitle:
      'Break a linear fit with an extreme outlier, squash scores with Sigmoid, and tune the Confusion Matrix threshold.',
    keyTakeaway:
      'Sigmoid maps any score cleanly to [0, 1] probabilities while resisting extreme outliers that tilt straight lines.',
    datasetTag: 'Exam Pass/Fail · Confusion Matrix',
    socraticQuestion:
      'Why does one student at X = 50 hours ruin a straight line fit yet barely move the Sigmoid curve?',
    followUpQuestion:
      'In medical screening, would you lower or raise the threshold from 0.5?',
    instructorAnswer:
      'OLS squares vertical error so X = 50 tilts the line flat; Sigmoid saturates safely near 1.0. Lowering threshold catches more positives (fewer False Negatives).',
    proofLabel: 'Extreme Outlier Test',
    proofDescription:
      'Switches to Linear Fit, drags an outlier to X = 50 to tilt the boundary, then activates Sigmoid to restore stability.',
  },
  {
    id: 8,
    unitId: 3,
    numberLabel: 'Chapter 08',
    shortTitle: 'Support Vector Machines (SVM)',
    title: 'Support Vector Machines (SVM) & Kernels',
    category: 'Classification · Maximum Margin',
    subtitle:
      'Maximize the separating street width via Support Vectors, tune Soft-Margin C, and separate rings with RBF Kernels.',
    keyTakeaway:
      'SVM picks the hyperplane with maximum margin 2/‖w‖ anchored by Support Vectors and uses Kernels for curved data.',
    datasetTag: 'Margin Street & Rings · SVM',
    socraticQuestion:
      'Why does SVM choose the single line with the widest empty margin instead of any line that achieves 100% training accuracy?',
    followUpQuestion:
      'What happens if you delete a point far from the margin versus deleting a Support Vector?',
    instructorAnswer:
      'Widest margin provides maximum safety against unseen test noise. Non-support points do not affect the boundary; moving a Support Vector shifts it immediately.',
    proofLabel: 'Soft Margin C & RBF Proof',
    proofDescription:
      'Lowers C to widen the street past an outlier, then switches to Concentric Rings where RBF Kernel separates both classes.',
  },
  {
    id: 9,
    unitId: 3,
    numberLabel: 'Chapter 09',
    shortTitle: 'KNN & Decision Trees',
    title: 'k-Nearest Neighbors & Decision Trees',
    category: 'Classification · Non-Linear',
    subtitle:
      'Compare local KNN neighborhood voting against axis-aligned Decision Tree splits on interlocking moons.',
    keyTakeaway:
      'KNN forms organic local boundaries controlled by k, while Decision Trees carve orthogonal rectangles using Information Gain.',
    datasetTag: 'Two Moons · Non-Linear Split',
    socraticQuestion:
      'At k = 1 or max_depth = 4, training accuracy hits ~100%—why does Test Accuracy drop?',
    followUpQuestion:
      'How do KNN and Decision Tree boundary shapes differ geometrically?',
    instructorAnswer:
      'Low k and deep trees memorize training noise (high variance). KNN builds smooth/organic distance regions whereas standard trees make stair-stepped axis cuts.',
    proofLabel: 'Linear Failure & Overfit',
    proofDescription:
      'Shows linear separation failing on Two Moons, then contrasts jagged k=1 overfitting with smooth k=9 generalization.',
  },
  {
    id: 10,
    unitId: 3,
    numberLabel: 'Chapter 10',
    shortTitle: 'Naive Bayes',
    title: 'Naive Bayes & Probabilistic Classifiers',
    category: 'Classification · Probabilistic',
    subtitle:
      'Tip a live Spam vs. Ham scale with word probabilities and prevent zero-frequency collapse via Laplace Smoothing.',
    keyTakeaway:
      'Naive Bayes multiplies Prior × independent word likelihoods; Laplace (+1) smoothing keeps unseen words from zeroing out predictions.',
    datasetTag: 'SMS Spam · Laplace (+1)',
    socraticQuestion:
      'Why does adding one unseen word like "CRYPTO" to a clear spam email collapse unsmoothed Naive Bayes to 0%?',
    followUpQuestion:
      'Why is conditional independence called "Naive" yet still effective for text?',
    instructorAnswer:
      'Multiplying any product chain by 0/N erases all other evidence; Laplace +1 keeps likelihoods strictly positive while preserving fast probabilistic ranking.',
    proofLabel: 'Zero-Frequency & Fix',
    proofDescription:
      'Adds unseen word "CRYPTO" to collapse Spam probability to 0%, then enables Laplace (+1) smoothing to recover.',
  },
  {
    id: 11,
    unitId: 4,
    numberLabel: 'Chapter 11',
    shortTitle: 'Diversity & Voting',
    title: 'Diversity & Voting Ensembles',
    category: 'Ensemble Learning · Voting',
    subtitle:
      'See why three different models making different mistakes beat a crowd of copycats—using Hard, Soft, and Weighted Voting.',
    keyTakeaway:
      'Combining different types of models only boosts accuracy when their mistakes do not overlap. Counting majority hands is Hard Voting; averaging confidence percentages is Soft Voting.',
    datasetTag: 'Spam Check · Patient Panel · Two Moons',
    socraticQuestion:
      'If three teammates each score 80% accuracy on a test, why can a vote hit 100% when they miss DIFFERENT questions—yet stay stuck at 80% when they copy each other?',
    followUpQuestion:
      'Why does averaging confidence percentages (Soft Voting) beat simple Yes/No counting (Hard Voting) on borderline cases like 45%, 45%, and 90%?',
    instructorAnswer:
      'When teammates disagree on different mistakes, the other two cover every slip-up. Soft Voting listens when one model is 90% certain instead of throwing away confidence with a flat Yes/No vote.',
    proofLabel: 'Compare Diverse vs. Copycat Vote',
    proofDescription:
      'Flips between diverse errors and copycat errors, tests Hard vs. Soft vs. Weighted Voting, and inspects single-dot confidence bars.',
  },
  {
    id: 12,
    unitId: 4,
    numberLabel: 'Chapter 12',
    shortTitle: 'Bootstrap & Bagging',
    title: 'Bootstrap Sampling & Bagging',
    category: 'Ensemble Learning · Bagging',
    subtitle:
      'Pick random samples with put-back, test on the left-out rows for free, and watch averaging calm wild, shaky decision trees.',
    keyTakeaway:
      'Bootstrap sampling picks cards at random with put-back, leaving ~37% out each round as a free practice check. Averaging many noisy, flexible trees cancels their wild jumps without memorizing noise.',
    datasetTag: 'Card Hat Draw · Curve Smoother · Two Moons',
    socraticQuestion:
      'When you draw 100 tickets out of a hat of 100 tickets—putting each ticket back after picking—why do roughly 37 tickets never get drawn?',
    followUpQuestion:
      'Why does averaging 20 trees help tall, wiggly trees far more than tiny flat stumps?',
    instructorAnswer:
      'With replacement, popular tickets repeat while ~37% sit out untouched, giving each tree a built-in validation quiz. Averaging cancels random wiggles in tall trees, whereas flat stumps stay too simple even when averaged.',
    proofLabel: 'Draw Bags & Smooth Wild Trees',
    proofDescription:
      'Draws fresh bootstrap bags, tracks the free left-out test fraction, and grows a Bagging forest from 1 shaky tree to 25 smooth trees.',
  },
  {
    id: 13,
    unitId: 4,
    numberLabel: 'Chapter 13',
    shortTitle: 'Random Forest',
    title: 'Random Forest & Feature Importance',
    category: 'Ensemble Learning · Trees',
    subtitle:
      'Stop trees from copying the same dominant clue at the top—and tell apart fake noisy clues from truly useful predictors.',
    keyTakeaway:
      'Random Forest forces every split to pick from a random handful of clues so trees stay creative and independent. To rank which clues truly help, shuffle each column on unseen test data instead of just counting training splits.',
    datasetTag: 'Dominant Clue · Feature Shuffle Test',
    socraticQuestion:
      'If Bagging already gives every tree a different sample of rows, why would all trees still end up picking the exact same first split?',
    followUpQuestion:
      'How can a purely random ID number trick a tree into looking "important", and how does shuffling clues on unseen test data expose the trick?',
    instructorAnswer:
      'One loud feature beats every other feature in every bag, making trees copy each other. Hiding random features lets other clues shine. Shuffling a fake column leaves test accuracy unchanged, proving it had zero real value.',
    proofLabel: 'Hide Clues & Run Shuffle Test',
    proofDescription:
      'Toggles between Copycat Bagging and Diverse Random Forest splits, then runs the Shuffle Test to expose decoy features.',
  },
  {
    id: 14,
    unitId: 4,
    numberLabel: 'Chapter 14',
    shortTitle: 'AdaBoost',
    title: 'AdaBoost: Learning From Mistakes',
    category: 'Ensemble Learning · Boosting',
    subtitle:
      'Watch a team of tiny one-rule helpers take turns—putting a giant spotlight on every hard point missed in the previous round.',
    keyTakeaway:
      'AdaBoost trains weak learners one after another, enlarging the importance of wrong examples so later helpers focus directly on tough cases. Because it tries so hard on mistakes, wrong labels in training data can pull it off track.',
    datasetTag: 'Relay Stumps · Wrong-Label Noise',
    socraticQuestion:
      'Why does AdaBoost shrink the voice of a helper that guesses 50/50 like a coin flip—and enlarge missed training points for the next helper?',
    followUpQuestion:
      'Suppose 10% of training labels were typed wrong by mistake. Why does AdaBoost suffer more from those typos than a Random Forest?',
    instructorAnswer:
      'A 50/50 guesser adds zero insight, while accurate helpers earn loud voices. Increasing weight on hard mistakes works cleanly until typos look like "ultra-hard cases" and pull later rounds around bad labels.',
    proofLabel: 'Spotlight Mistakes & Test Noise',
    proofDescription:
      'Steps through AdaBoost rounds watching missed dots grow larger, then flips wrong labels to reveal label-noise sensitivity.',
  },
  {
    id: 15,
    unitId: 4,
    numberLabel: 'Chapter 15',
    shortTitle: 'Gradient Boosting & XGBoost',
    title: 'Gradient Boosting & XGBoost',
    category: 'Ensemble Learning · Residual Boosting',
    subtitle:
      'Instead of restarting from scratch, each new small tree simply fixes part of the leftover error gap—guarded by cautious steps and XGBoost safety brakes.',
    keyTakeaway:
      'Gradient Boosting guesses an average first, checks how far off each point still is, and trains the next small tree purely on that leftover error using cautious step sizes. XGBoost adds extra safety brakes against noise and stops early when test error stops dropping.',
    datasetTag: 'House Price Ladder · Leftover Error Fitter',
    socraticQuestion:
      'In the House Price example, why does Tree 2 try to predict "+$100k" (the leftover error) instead of the full $300k house price?',
    followUpQuestion:
      'Why is taking 20 small cautious steps (small learning rate) safer than taking 2 giant leaps straight to the training targets?',
    instructorAnswer:
      'Predicting only the leftover error lets every new mini-tree clean up whatever earlier trees missed. Small cautious steps with XGBoost safety brakes stop single noisy points from warping predictions.',
    proofLabel: 'Step Through Leftover Errors',
    proofDescription:
      'Steps through the House Price residual ladder and compares cautious step sizes + XGBoost safety brakes against reckless overfitting.',
  },
  {
    id: 16,
    unitId: 4,
    numberLabel: 'Chapter 16',
    shortTitle: 'Stacking & Strategy Guide',
    title: 'Stacking, Blending & Choosing the Right Ensemble',
    category: 'Ensemble Learning · Meta-Learning',
    subtitle:
      'Train a Manager model on honest out-of-fold guesses (not memorized answers), compare Blending, and choose among all 6 ensemble families fairly.',
    keyTakeaway:
      'Stacking teaches a Manager model which base helpers to trust—always using cross-validated out-of-fold guesses so no overfit helper can cheat. Blending uses one quick holdout quiz, and repeated cross-validation compares every strategy fairly.',
    datasetTag: 'Fold-by-Fold Manager · 6-Strategy Showdown',
    socraticQuestion:
      'If a Decision Tree already memorized every training row at 100% accuracy, what happens if the Stacking Manager sees those same training guesses?',
    followUpQuestion:
      'When would you pick a simpler holdout Blend vs. K-Fold Stacking, or a Random Forest vs. Gradient Boosting?',
    instructorAnswer:
      'An overfit helper looks perfect on training rows, tricking a cheating Manager into trusting it alone and failing on new test rows. Out-of-fold Stacking uses all data honestly; Blending trades a tiny bit of data for speed.',
    proofLabel: 'Spot Leakage & Compare All 6',
    proofDescription:
      'Compares Cheating In-Sample vs. Fair Stacking vs. Holdout Blending, then benchmarks all 6 ensemble strategies cleanly.',
  },
  {
    id: 17,
    unitId: 5,
    numberLabel: 'Chapter 17',
    shortTitle: 'K-Means Clustering',
    title: 'K-Means Clustering & Choosing K',
    category: 'Unsupervised · Partitioning',
    subtitle:
      'Step through the 8-point lecture example (watch Point D switch clusters!), test K-Means++ vs. random starts, and pick K with WCSS & the Elbow Method.',
    keyTakeaway:
      'Without labels y, K-Means partitions data into K clusters by repeating nearest-centroid assignment and mean updates until inertia (WCSS) converges. Always scale features and pair K-Means++ with Elbow/Silhouette checks.',
    datasetTag: '8-Point Lecture · Elbow & Sandbox',
    socraticQuestion:
      'In the 8-point lecture example, why does Point D(2,2) initially join Cluster 2 and then switch to Cluster 1 in Round 2?',
    followUpQuestion:
      'Why does WCSS always drop to 0 when K = N, and how do we actually choose K in practice?',
    instructorAnswer:
      'Once Cluster 2 absorbs E–H, its centroid jumps far up to (6.4, 5.6), leaving D much closer to Cluster 1 (0.943 vs 5.685). Because WCSS shrinks monotonically with K, we choose K from domain requirements or the Elbow bend + Silhouette Score.',
    proofLabel: 'Run 8-Point K-Means Proof',
    proofDescription:
      'Animates the 8-point lecture example step by step, highlighting Point D switching clusters and final centroid convergence.',
  },
  {
    id: 18,
    unitId: 5,
    numberLabel: 'Chapter 18',
    shortTitle: 'Hierarchical Clustering',
    title: 'Hierarchical Clustering, Linkage & Dendrograms',
    category: 'Unsupervised · Hierarchy',
    subtitle:
      'Build nested cluster trees bottom-up without picking K upfront, update proximity matrices with Single/Complete/Average linkage, and slice dendrograms horizontally.',
    keyTakeaway:
      'Agglomerative clustering starts with every point alone and merges the closest pair step-by-step into a dendrogram. Linkage choice (Single = min, Complete = max, Average = mean) reshapes the tree, and a horizontal cut selects K afterward.',
    datasetTag: '5-Point Matrix · Dendrogram Cut',
    socraticQuestion:
      'Why does Single Linkage merge all 5 lecture points by height 1.41 while Complete Linkage waits until height 5.00 for the final merge?',
    followUpQuestion:
      'How do you decide where to place a horizontal cut across a finished dendrogram?',
    instructorAnswer:
      'Single Linkage follows the nearest bridge point E (chaining {A,B}→E→C→D at 1.41), whereas Complete Linkage measures the farthest cross-cluster distance (A to D = 5.00), keeping groups compact. Cutting across the widest vertical gap yields well-separated clusters.',
    proofLabel: 'Build Dendrogram & Slice Cut',
    proofDescription:
      'Animates all 4 Complete-Linkage merges on the 5-point dataset, updating the proximity matrix live and slicing at height 3.20 into 2 clean clusters.',
  },
  {
    id: 19,
    unitId: 5,
    numberLabel: 'Chapter 19',
    shortTitle: 'Dimensionality Reduction & PCA',
    title: 'Dimensionality Reduction & PCA',
    category: 'Unsupervised · Compression',
    subtitle:
      'Rotate a 1D projection axis through 2D data to align with PC1, maximizing variance and minimizing error.',
    keyTakeaway:
      'PCA rotates axes to orthogonal covariance eigenvectors so keeping top components preserves maximum variance with minimal loss.',
    datasetTag: 'Correlated Sensors · 2D → 1D',
    socraticQuestion:
      'Why does maximizing projected variance simultaneously minimize perpendicular reconstruction error?',
    followUpQuestion:
      'What do you trade off when compressing 2 features down to PC1 alone?',
    instructorAnswer:
      'By Pythagoras, total squared norm equals projected variance plus squared orthogonal error—so maximizing one minimizes the other.',
    proofLabel: 'Snap to Optimal PC1',
    proofDescription:
      'Starts at a poor projection angle, then smoothly rotates to the exact eigenvector PC1.',
  },
  {
    id: 20,
    unitId: 6,
    numberLabel: 'Chapter 20',
    shortTitle: 'Perceptrons & Neural Nets',
    title: 'Perceptrons & Multi-Layer Neural Networks',
    category: 'Deep Learning · MLP',
    subtitle:
      'Watch a single Perceptron fail on XOR, then add a non-linear hidden layer to warp space and solve it.',
    keyTakeaway:
      'One neuron draws one straight line; hidden layers with non-linear activations (ReLU, Tanh, Sigmoid) bend feature space to solve XOR.',
    datasetTag: 'Classic XOR · 2-2-1 MLP',
    socraticQuestion:
      'Why can no single straight line ever separate the four corners of XOR?',
    followUpQuestion:
      'Can 10 stacked linear hidden layers (no ReLU/Sigmoid) solve XOR?',
    instructorAnswer:
      'XOR has diagonal matching classes. Stacking linear matrices algebraically collapses into a single linear cut—non-linear activations are essential.',
    proofLabel: 'Fail Perceptron → Solve MLP',
    proofDescription:
      'Shows single Perceptron failure on XOR, then activates the ReLU hidden layer to achieve 100% separation.',
  },
  {
    id: 21,
    unitId: 6,
    numberLabel: 'Chapter 21',
    shortTitle: 'Backpropagation & Training',
    title: 'Backpropagation & Training Deep Networks',
    category: 'Deep Learning · Chain Rule',
    subtitle:
      'Trace forward activations and backward Chain-Rule gradients live, comparing ReLU against vanishing Sigmoid gradients.',
    keyTakeaway:
      'Backpropagation applies the Chain Rule backward from loss to every earlier weight; ReLU prevents deep vanishing gradients.',
    datasetTag: 'Micro Graph · Chain Rule',
    socraticQuestion:
      'How does a weight in layer 1 know how much it caused an error at the final output?',
    followUpQuestion:
      'Why do deep Sigmoid networks suffer from vanishing gradients compared to ReLU?',
    instructorAnswer:
      'Local partial derivatives multiply backward along the graph. Sigmoid derivatives max at 0.25 and shrink exponentially across layers, whereas ReLU passes gradient 1.',
    proofLabel: 'Animate Forward & Backprop',
    proofDescription:
      'Fires Forward and Backward gradient waves and trains 14 live epochs with ReLU.',
  },
  {
    id: 22,
    unitId: 6,
    numberLabel: 'Chapter 22',
    shortTitle: 'Convolutional Neural Nets (CNNs)',
    title: 'Convolutional Neural Networks (CNNs) & Filters',
    category: 'Deep Learning · Vision',
    subtitle:
      'Slide a 3×3 filter over a live pixel grid to inspect dot-product feature maps, ReLU, and 2×2 Max Pooling.',
    keyTakeaway:
      'CNNs share small spatial kernels across an image to detect local edges and shapes efficiently, then pool features for translation invariance.',
    datasetTag: '7×7 Pixel Grid · 3×3 Kernels',
    socraticQuestion:
      'Why is sliding one shared 3×3 kernel across an image far better than connecting every pixel to every dense neuron?',
    followUpQuestion:
      'What does 2×2 Max Pooling accomplish after convolution and ReLU?',
    instructorAnswer:
      'Weight sharing cuts parameters by orders of magnitude and detects the same edge anywhere in the image. Max Pooling keeps the strongest local signal while halving spatial size.',
    proofLabel: 'Slide Vertical Edge Filter',
    proofDescription:
      'Loads a clean vertical bar image, activates the Vertical Edge kernel, and animates the 3×3 receptive field sweeping across the grid.',
  },
  {
    id: 23,
    unitId: 6,
    numberLabel: 'Chapter 23',
    shortTitle: 'Attention & Transformers',
    title: 'Attention & Intro to Transformers',
    category: 'Deep Learning · Sequence AI',
    subtitle:
      'Click any word in a sentence to see Q·K Self-Attention weights connect pronouns to context across heads.',
    keyTakeaway:
      'Self-Attention lets every token weigh every other token in parallel via softmax(QKᵀ / √d_k)V, capturing long-range context instantly.',
    datasetTag: 'Pronoun Disambiguation · Self-Attention',
    socraticQuestion:
      'In "The animal didn\'t cross the street because it was too tired" vs. "too wide", how does Self-Attention decide what "it" refers to?',
    followUpQuestion:
      'Why do Transformers run multiple parallel Attention Heads instead of just one?',
    instructorAnswer:
      'The Query vector of "it" scores high dot-product similarity with the Key vector of "animal" when paired with "tired", and shifts to "street" when paired with "wide". Multi-head attention tracks syntax and semantics simultaneously.',
    proofLabel: 'Compare "Tired" vs. "Wide"',
    proofDescription:
      'Selects "it" on the "tired" sentence highlighting "animal", then flips to "wide" so students watch the attention arc jump live to "street".',
  },
];

export function getUnitById(unitId: number): CourseUnit {
  return COURSE_UNITS.find((u) => u.id === unitId) ?? COURSE_UNITS[0];
}

export function getStageById(stageId: number): StageMeta {
  return CURRICULUM_STAGES.find((s) => s.id === stageId) ?? CURRICULUM_STAGES[0];
}
