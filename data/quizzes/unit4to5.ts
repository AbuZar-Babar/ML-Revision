import type { QuizQuestion } from '@/data/chapterQuizzes';

export const UNIT_4_TO_5_QUIZZES: Record<number, QuizQuestion[]> = {
  11: [
    {
      id: 'ch11-q1',
      tag: 'Why Diversity Matters',
      question:
        'Three teammates each score 80% accuracy on a quiz. When does combining them with a majority vote raise accuracy toward 100%?',
      options: [
        {
          id: 'A',
          text: 'When they make DIFFERENT mistakes—whenever one slips up on a question, the other two answer right.',
          feedback:
            'Correct: Different models have different blind spots, so majority voting cancels out isolated errors.',
        },
        {
          id: 'B',
          text: 'When all three models copy the exact same predictions row for row.',
          feedback:
            'Trap: Identical copycats repeat the exact same mistakes and gain zero ensemble improvement.',
        },
        {
          id: 'C',
          text: 'Only when every model uses the exact same algorithm and random seed.',
          feedback:
            'Trap: Mixing different model families (Line + Decision Tree + Neighbor) gives the best diversity.',
        },
        {
          id: 'D',
          text: 'Majority voting always hurts accuracy below the weakest teammate.',
          feedback:
            'Trap: When mistakes are spread across different examples, voting beats every individual model.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Think about the 5-case table where each model got 4/5 right on a DIFFERENT question.',
      explanation:
        'Voting boosts performance when diverse model families make non-overlapping mistakes.',
    },
    {
      id: 'ch11-q2',
      tag: 'Hard vs Soft Voting',
      question:
        'Three models predict Yes chances of `[45%, 45%, 90%]` on a medical test. What do Hard Voting and Soft Voting each decide?',
      options: [
        {
          id: 'A',
          text: 'Hard Voting says No (2 No hands vs 1 Yes hand), while Soft Voting averages 60% and picks Yes!',
          feedback:
            'Correct: Hard Voting throws away certainty (`[No, No, Yes]`), whereas Soft Voting preserves the third model’s strong 90% signal.',
        },
        {
          id: 'B',
          text: 'Both pick No because two numbers are below 50%.',
          feedback:
            'Trap: Soft Voting takes the average `(45 + 45 + 90) ÷ 3 = 60%`, which crosses 50%!',
        },
        {
          id: 'C',
          text: 'Both pick Yes because 90% is the biggest single number.',
          feedback:
            'Trap: Hard Voting turns 45% → No, 45% → No, 90% → Yes, so No wins 2 to 1.',
        },
        {
          id: 'D',
          text: 'Soft Voting refuses to predict whenever models disagree.',
          feedback:
            'Trap: Averaging confidence scores resolves disagreements cleanly.',
        },
      ],
      correctOptionId: 'A',
      hint: 'First convert each percentage into a Yes/No hand vote, then compute the average percentage.',
      explanation:
        'Soft Voting outperforms Hard Voting when base models give calibrated probability percentages.',
    },
  ],
  12: [
    {
      id: 'ch12-q1',
      tag: 'Free Out-of-Bag Check',
      question:
        'When Bagging picks N random rows WITH put-back for each tree, roughly what share of original rows gets skipped each round (giving a free test)?',
      options: [
        {
          id: 'A',
          text: 'About 37% of rows are left out untouched each round and can be used to test that tree honestly.',
          feedback:
            'Correct: Every tree trains on ~63% distinct rows (with repeats) and skips ~37% for a free built-in check.',
        },
        {
          id: 'B',
          text: '0% — every single row always appears at least once.',
          feedback:
            'Trap: Sampling with put-back pulls popular cards twice or three times and skips roughly 37% of cards.',
        },
        {
          id: 'C',
          text: 'Exactly 50% every single time.',
          feedback:
            'Trap: Random put-back draws leave ~37% out, not 50%.',
        },
        {
          id: 'D',
          text: '90% of rows are left out on every tree.',
          feedback:
            'Trap: About 63% of rows enter the bag, leaving ~37% outside.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Remember the Card Hat Draw visual showing ~63% picked and ~37% skipped!',
      explanation:
        'Out-of-Bag (OOB) scoring gives every tree a free practice quiz on the ~37% of rows missing from its bag.',
    },
    {
      id: 'ch12-q2',
      tag: 'Tall Trees vs Tiny Stumps',
      question:
        'Which type of model benefits dramatically more from averaging 20 bagged trees together—tall flexible trees or tiny 1-cut stumps?',
      options: [
        {
          id: 'A',
          text: 'Tall flexible trees, because they trace noise differently in each bag—so averaging cancels out their wild jumps.',
          feedback:
            'Correct: Bagging calms noisy, jumpy models into smooth predictions, whereas tiny stumps stay overly simple even when averaged.',
        },
        {
          id: 'B',
          text: 'Tiny 1-cut stumps, because averaging flat steps turns them into deep smooth curves.',
          feedback:
            'Trap: Averaging flat coarse steps stays fairly flat; sequential Boosting is what turns stumps into strong learners.',
        },
        {
          id: 'C',
          text: 'Neither—Bagging makes single trees more erratic.',
          feedback:
            'Trap: Averaging independent noisy predictions makes curves steadily smoother.',
        },
        {
          id: 'D',
          text: 'Both drop to zero error after 2 trees.',
          feedback:
            'Trap: Tiny stumps still underfit curves even with dozens of bagged copies.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Recall the 1D Curve Smoother where faint dashed curves averaged into one smooth blue line.',
      explanation:
        'Bagging excels with flexible, jumpy models (tall trees) whose random wiggles cancel out when averaged.',
    },
  ],
  13: [
    {
      id: 'ch13-q1',
      tag: 'Why Hide Clues per Split?',
      question:
        'Plain Bagging already gives every tree a different bag of rows. Why does Random Forest ALSO show only a random handful of clues at each split?',
      options: [
        {
          id: 'A',
          text: 'So trees do not all copy the single loudest clue at the top—forcing diverse, independent trees.',
          feedback:
            'Correct: Hiding some clues randomly prevents copycat trees so voting cancels far more errors.',
        },
        {
          id: 'B',
          text: 'Because Decision Trees crash if more than 5 columns exist.',
          feedback:
            'Trap: Normal trees handle plenty of columns without issue.',
        },
        {
          id: 'C',
          text: 'To make every single tree in the forest 100% identical.',
          feedback:
            'Trap: Identical copycat trees gain zero benefit over keeping just 1 tree!',
        },
        {
          id: 'D',
          text: 'To throw away real features permanently before training starts.',
          feedback:
            'Trap: Every split picks a fresh random subset—all features still participate across the forest.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Think of the Copycat Trees visual where Clue #1 dominated every Bagging tree until hidden randomly.',
      explanation:
        'Random feature selection per split breaks copycat behavior so trees look at data from different angles.',
    },
    {
      id: 'ch13-q2',
      tag: 'Split Count vs Shuffle Test',
      question:
        'Suppose your data includes a useless Random Badge Number (1–1000). Why does the Shuffle Test expose it better than Counting Training Splits?',
      options: [
        {
          id: 'A',
          text: 'Trees can make many fake lucky cuts on high-range ID numbers during training, whereas scrambling a useless column on unseen test data causes ~0% accuracy drop.',
          feedback:
            'Correct: Measuring real accuracy loss on shuffled test columns exposes noise immediately!',
        },
        {
          id: 'B',
          text: 'Scrambling a real important feature improves test accuracy.',
          feedback:
            'Trap: Breaking a genuine clue like Study Hours hurts test accuracy badly.',
        },
        {
          id: 'C',
          text: 'Counting Training Splits always scores random IDs at exactly 0%.',
          feedback:
            'Trap: High-cardinality random numbers give trees lots of fake cut points during training!',
        },
        {
          id: 'D',
          text: 'Shuffle Test only works on image pixels, never tabular features.',
          feedback:
            'Trap: Permutation importance works cleanly on any tabular column.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Try clicking "Shuffle It" on Student Badge ID in Chapter 13’s Visual Lab.',
      explanation:
        'Permutation (Shuffle) Importance on unseen test rows measures genuine predictive value without high-cardinality bias.',
    },
  ],
  14: [
    {
      id: 'ch14-q1',
      tag: 'AdaBoost Spotlight',
      question:
        'How does AdaBoost train helper #2 differently from helper #1?',
      options: [
        {
          id: 'A',
          text: 'It enlarges the importance of examples that helper #1 got wrong so helper #2 focuses directly on those hard cases.',
          feedback:
            'Correct: Each sequential helper focuses heavily on whatever mistakes earlier rounds made.',
        },
        {
          id: 'B',
          text: 'It deletes any wrong rows so helper #2 only sees easy examples.',
          feedback:
            'Trap: AdaBoost keeps all rows and zooms in harder on the ones it missed.',
        },
        {
          id: 'C',
          text: 'It trains all helpers independently at the same time like Random Forest.',
          feedback:
            'Trap: AdaBoost works sequentially one helper after another like a relay team.',
        },
        {
          id: 'D',
          text: 'It gives 50/50 coin-flip helpers the loudest final vote.',
          feedback:
            'Trap: Coin-flip helpers (50% right) get zero voice!',
        },
      ],
      correctOptionId: 'A',
      hint: 'Watch what happens to dot sizes in Visual 1 of Chapter 14 after clicking Next Round.',
      explanation:
        'AdaBoost turns simple 1-cut helpers into an accurate team by iteratively spotlighting difficult cases.',
    },
    {
      id: 'ch14-q2',
      tag: 'Noisy Labels Trap',
      question:
        'What happens to AdaBoost compared with Random Forest when 10% of training labels were typed wrong by accident?',
      options: [
        {
          id: 'A',
          text: 'AdaBoost keeps spotlighting those wrong labels harder every round and can overfit typos, while Random Forest averages out isolated flips calmly.',
          feedback:
            'Correct: Trying desperately to fix misprinted labels bends later AdaBoost helpers around outliers.',
        },
        {
          id: 'B',
          text: 'AdaBoost automatically detects and deletes misprinted labels.',
          feedback:
            'Trap: AdaBoost assumes missed examples are important hard cases—not typos!',
        },
        {
          id: 'C',
          text: 'Random Forest chases noisy typos much harder than AdaBoost.',
          feedback:
            'Trap: Reversed—parallel averaging cancels isolated mistakes cleanly.',
        },
        {
          id: 'D',
          text: 'Wrong labels never affect accuracy in any algorithm.',
          feedback:
            'Trap: Sequential reweighting is especially sensitive to label typos.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Notice what happens to the amber-ringed typo dots in Chapter 14 when you turn Label Noise ON.',
      explanation:
        'On messy datasets with mislabeled outliers, slow down AdaBoost’s step speed or prefer Random Forest.',
    },
  ],
  15: [
    {
      id: 'ch15-q1',
      tag: 'Fixing Leftover Errors',
      question:
        'In the House Price example ($300k target, starting guess $200k), what does the next Gradient Boosting tree try to predict?',
      options: [
        {
          id: 'A',
          text: 'The leftover error gap (+$100k), adding a cautious fraction of that fix onto the current guess.',
          feedback:
            'Correct: Every new mini-tree aims purely at shrinking whatever error earlier trees left behind.',
        },
        {
          id: 'B',
          text: 'It throws away the $200k guess and restarts predicting $300k from scratch.',
          feedback:
            'Trap: Predictions build step by step rather than starting over.',
        },
        {
          id: 'C',
          text: 'It predicts a random number to keep trees decorrelated.',
          feedback:
            'Trap: Each step directly targets the remaining gap!',
        },
        {
          id: 'D',
          text: 'It swaps house price targets for cluster labels.',
          feedback:
            'Trap: Gradient Boosting handles both numeric targets (like prices) and categories smoothly.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Look at the House Price Ladder cards in Visual 1 of Chapter 15.',
      explanation:
        'Fitting sequential mini-trees to leftover gaps lets the team creep smoothly right onto complex patterns.',
    },
    {
      id: 'ch15-q2',
      tag: 'Step Speed & XGBoost Guards',
      question:
        'Why do Gradient Boosting and XGBoost use small cautious step sizes, early auto-stopping, and safety brakes instead of taking 100% giant steps?',
      options: [
        {
          id: 'A',
          text: 'Because giant unbraked steps memorize noisy outliers quickly, whereas gentle steps + early stops generalize cleanly to unseen test data.',
          feedback:
            'Correct: Unlike Random Forest, boosting can overfit if pushed too fast for too many rounds—cautious steps and XGBoost safety brakes prevent that!',
        },
        {
          id: 'B',
          text: 'To stop training after just 1 single stump.',
          feedback:
            'Trap: Small steps deliberately combine dozens of tiny cautious fixes.',
        },
        {
          id: 'C',
          text: 'Because XGBoost ignores leftover errors completely.',
          feedback:
            'Trap: XGBoost still fits leftover errors—just with safety guards against giant noisy jumps.',
        },
        {
          id: 'D',
          text: 'Because boosting loses all accuracy if tree count exceeds 3.',
          feedback:
            'Trap: With small step sizes and safety brakes, 50–300 gentle trees often perform best.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Try sliding Step Speed to 100% and turning XGBoost Brake OFF in Chapter 15.',
      explanation:
        'Cautious shrinkage, row subsampling, early stopping, and XGBoost safety brakes turn Gradient Boosting into a top tabular performer.',
    },
  ],
  16: [
    {
      id: 'ch16-q1',
      tag: 'Stopping Manager Cheating',
      question:
        'Why must a Stacking Manager learn trust weights from unseen rotating folds (Out-of-Fold) rather than guesses made on training data the helpers already saw?',
      options: [
        {
          id: 'A',
          text: 'A helper that memorized training rows looks 100% perfect in-sample, tricking the Manager into trusting only that helper and failing on new test rows.',
          feedback:
            'Correct: Keeping Manager inputs strictly out-of-sample (via Stacking folds or a Blending holdout split) reveals honest real-world skill!',
        },
        {
          id: 'B',
          text: 'Training predictions make the Manager ignore all trees.',
          feedback:
            'Trap: Overfit trees score near 100% on training rows—making a cheating Manager OVER-trust them!',
        },
        {
          id: 'C',
          text: 'Rotating folds are only needed when all models are linear.',
          feedback:
            'Trap: Non-linear trees and neighbor models memorize easily and need honest validation folds most.',
        },
        {
          id: 'D',
          text: 'Stacking does not use a Manager model at all.',
          feedback:
            'Trap: A Level-2 Manager model is what distinguishes Stacking & Blending from plain Voting.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Click "Cheating (Memorized Training!)" vs. "Fair Stacking (Rotating Folds)" in Visual 1 of Chapter 16.',
      explanation:
        'Honest out-of-fold guesses prevent information leakage so the Manager combines genuinely complementary helpers.',
    },
    {
      id: 'ch16-q2',
      tag: 'Stacking vs Blending & Strategy Choice',
      question:
        'How does Holdout Blending differ from K-Fold Stacking—and which ensemble strategy works safest out-of-the-box on noisy data?',
      options: [
        {
          id: 'A',
          text: 'Blending uses one quiet holdout quiz (faster, slightly less data for base helpers), while Stacking uses rotating folds over all data; Random Forest is safest out-of-the-box on noisy labels.',
          feedback:
            'Correct: Compare speed vs. data efficiency between Blending & Stacking, and pick Random Forest when label noise or minimal tuning matters.',
        },
        {
          id: 'B',
          text: 'Blending runs 10 rotating folds while Stacking only splits once.',
          feedback:
            'Trap: Reversed! Stacking rotates across K folds; Blending uses a single holdout validation split.',
        },
        {
          id: 'C',
          text: 'AdaBoost is always safest when 20% of labels are corrupted typos.',
          feedback:
            'Trap: Remember Ch. 14—AdaBoost chases wrong labels, whereas Random Forest averages them away!',
        },
        {
          id: 'D',
          text: 'A single unpruned tree beats all 6 ensemble families consistently.',
          feedback:
            'Trap: Single trees are unstable—all ensemble strategies improve reliability over one tree.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Check the Visual 3 Strategy Showdown chart in Chapter 16.',
      explanation:
        'Use repeated cross-validation to compare strategies fairly, matching your pick to noise level, runtime, and accuracy goals.',
    },
  ],
  17: [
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
  18: [
    {
      id: 'ch18-q1',
      tag: 'Single vs. Complete Linkage',
      question:
        'On the 5-point dataset (A–E), why does Single Linkage merge all points by height 1.41 while Complete Linkage waits until height 5.00 for the final merge?',
      options: [
        {
          id: 'A',
          text: 'Single Linkage uses the nearest bridge point E (chaining {A,B}→E→C→D at 1.41), whereas Complete Linkage uses the farthest pair d(A, D) = 5.00.',
          feedback:
            'Correct: Single measures min cross-cluster distance (prone to chaining via E), while Complete measures max cross-cluster distance (keeping {A,B,E} and {C,D} compact and well separated).',
        },
        {
          id: 'B',
          text: 'Complete Linkage uses Manhattan distance while Single uses Euclidean distance.',
          feedback:
            'Trap: Both use the exact same Euclidean pairwise distance matrix — only the cross-cluster rule (min vs. max) changes!',
        },
        {
          id: 'C',
          text: 'Single Linkage always drops the farthest point D as an outlier.',
          feedback:
            'Trap: Hierarchical clustering keeps every point until all points merge into 1 root cluster.',
        },
        {
          id: 'D',
          text: 'Complete Linkage picks K = 2 before building the tree.',
          feedback:
            'Trap: Agglomerative clustering never needs K upfront; you slice the dendrogram afterward.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Compare D_single({A,B,E}, {C,D}) = min(all 6 pairs) vs. D_complete({A,B,E}, {C,D}) = max(all 6 pairs).',
      explanation:
        'Single linkage favors elongated chains; Complete linkage favors tight compact clusters (but is sensitive to outliers). Average linkage compromises using all pairs.',
    },
    {
      id: 'ch18-q2',
      tag: 'Dendrogram Horizontal Cut',
      question:
        'A dendrogram for 5 leaves has merge heights 1.0, 2.0, 2.5, and 8.0. Where is the best place for a horizontal cut, and how many clusters remain if 3 binary merges happen below the cut?',
      options: [
        {
          id: 'A',
          text: 'Cut between 2.5 and 8.0 (the widest vertical gap), leaving 5 − 3 = 2 clusters.',
          feedback:
            'Correct: A large vertical gap indicates a big jump in dissimilarity between clusters, and each binary merge reduces cluster count by 1 (5 − 3 = 2).',
        },
        {
          id: 'B',
          text: 'Cut at 1.5 so 3 clusters remain.',
          feedback:
            'Trap: Only 1 merge (at 1.0) happened below 1.5, leaving 5 − 1 = 4 clusters, and the gap 1.0–2.0 is narrow.',
        },
        {
          id: 'C',
          text: 'Cut above 8.0, leaving 2 clusters.',
          feedback:
            'Trap: Cutting above the highest merge crosses only 1 branch (all 5 points in 1 cluster).',
        },
        {
          id: 'D',
          text: 'Cut between 2.5 and 8.0, leaving 3 clusters.',
          feedback:
            'Trap: Every merge below the cut decreases the cluster count by 1: 5 starts − 3 merges = 2 clusters.',
        },
      ],
      correctOptionId: 'A',
      hint: 'Every agglomerative merge reduces the number of clusters by 1.',
      explanation:
        'A horizontal cut counts how many vertical dendrogram branches it crosses, which equals n − (merges below the cut).',
    },
    {
      id: 'ch18-q3',
      tag: 'Linkage Calculation',
      question:
        'Given cluster G₁ = {P, Q} and G₂ = {R, S} with pairwise distances d(P,R)=2, d(P,S)=6, d(Q,R)=4, d(Q,S)=8, what are (Single, Complete, Average) linkage distances?',
      options: [
        {
          id: 'A',
          text: 'Single = 2, Complete = 8, Average = 5',
          feedback:
            'Correct: min(2,6,4,8) = 2, max(2,6,4,8) = 8, and (2+6+4+8)/4 = 20/4 = 5.',
        },
        {
          id: 'B',
          text: 'Single = 4, Complete = 6, Average = 5',
          feedback:
            'Trap: Single takes the minimum (2) and Complete takes the maximum (8) across ALL cross-cluster pairs.',
        },
        {
          id: 'C',
          text: 'Single = 2, Complete = 8, Average = 4',
          feedback:
            'Trap: Sum is 2 + 6 + 4 + 8 = 20, divided by 4 pairs = 5 (not 4).',
        },
        {
          id: 'D',
          text: 'Single = 8, Complete = 2, Average = 5',
          feedback:
            'Trap: Single = minimum (nearest), Complete = maximum (farthest)!',
        },
      ],
      correctOptionId: 'A',
      hint: 'Remember: Single = min, Complete = max, Average = mean of all |G₁|·|G₂| pairs.',
      explanation:
        'All three linkage rules read from the exact same original pairwise cross-cluster distances.',
    },
    {
      id: 'ch18-q4',
      tag: 'Memory & Reassignment',
      question:
        'How does Hierarchical (Agglomerative) clustering differ from K-Means regarding memory scaling and whether points can switch clusters later?',
      options: [
        {
          id: 'A',
          text: 'Agglomerative needs O(n²) memory for the full pairwise distance matrix, and once points are merged they are never undone/reassigned.',
          feedback:
            'Correct: Unlike K-Means (where points can switch clusters across iterations and memory is linear in n), standard agglomerative clustering stores O(n²) pairwise distances and merges permanently.',
        },
        {
          id: 'B',
          text: 'Agglomerative uses O(n) memory and reassigns points every iteration.',
          feedback:
            'Trap: That describes K-Means’s low memory and reassignment loop — standard agglomerative builds an n × n matrix and never splits merged clusters.',
        },
        {
          id: 'C',
          text: 'Both methods require choosing K before running the algorithm.',
          feedback:
            'Trap: Only K-Means requires K upfront; Hierarchical lets you decide K afterward by cutting the dendrogram.',
        },
        {
          id: 'D',
          text: 'Agglomerative clustering guarantees the exact same tree even when ties exist in the distance matrix.',
          feedback:
            'Trap: Equal distances (ties) can produce different valid merge orders depending on tie-breaking!',
        },
      ],
      correctOptionId: 'A',
      hint: 'Check the size of the proximity matrix for n = 50,000 observations: 50,000 × 50,000 = 2.5 billion entries!',
      explanation:
        'K-Means scales better to massive datasets, while Hierarchical Clustering excels when you want a full nested tree without committing to K beforehand.',
    },
  ],
  19: [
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
  20: [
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
  21: [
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
  22: [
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
  23: [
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
