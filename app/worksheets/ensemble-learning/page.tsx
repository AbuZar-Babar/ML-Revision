import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Ensemble Learning Worksheet | ML Studio Lab',
};

const topics = [
  {
    "id": "voting",
    "title": "Ensemble Learning and Voting",
    "intro": "Three classifiers predict the probability of class 1. Use a threshold of 0.50 throughout. A probability of 0.50 or higher gives class 1.",
    "columns": [
      "Case",
      "Model A",
      "Model B",
      "Model C"
    ],
    "rows": [
      [
        "X",
        "0.51",
        "0.55",
        "0.10"
      ],
      [
        "Y",
        "0.95",
        "0.40",
        "0.35"
      ]
    ],
    "numerical": [
      "For case X, convert each probability into a class label, count the votes for each class, and give the hard-voting prediction.",
      "For case X, calculate the mean probability of class 1 and apply the threshold to give the soft-voting prediction.",
      "For case Y, calculate both predictions. Show the hard vote count and the mean probability."
    ],
    "theory": [
      "What information does each model contribute in hard voting and in soft voting?",
      "In case Y, how does Model A change the soft-voting result even though it is outvoted in hard voting?",
      "Three classifiers make exactly the same predictions and mistakes on a test set. Would hard voting improve their accuracy on that set? What does this show about diversity?"
    ]
  },
  {
    "id": "bagging",
    "title": "Bagging",
    "intro": "The training dataset has six rows, numbered 1 through 6. Each tree trains on its own bootstrap sample and predicts the label of the same test example.",
    "columns": [
      "Tree",
      "Training row IDs in bootstrap sample",
      "Test prediction"
    ],
    "rows": [
      [
        "T1",
        "1, 1, 2, 4, 4, 6",
        "1"
      ],
      [
        "T2",
        "2, 3, 3, 5, 6, 6",
        "0"
      ],
      [
        "T3",
        "1, 2, 2, 3, 5, 5",
        "1"
      ]
    ],
    "numerical": [
      "How many draws and how many distinct rows are in T1’s sample? Which IDs appear more than once?",
      "List the omitted row IDs for each tree. Which row appears in all three samples?",
      "Calculate the fraction of trees voting for class 1 and give the majority-vote prediction. What does the ensemble predict if T3 changes its prediction to 0?"
    ],
    "theory": [
      "What does sampling with replacement mean? How can a six-draw sample omit some of the six original rows?",
      "Do these trees need to be trained in sequence? Explain.",
      "Why can combining trees trained on different bootstrap samples make predictions less sensitive to changes in the training data?"
    ]
  },
  {
    "id": "random-forest",
    "title": "Random Forest",
    "intro": "These eight rows reach one node. The randomly selected candidate features are B and C. A split sends feature value 0 to one child and value 1 to the other. Use Gini impurity G = 1 − p₀² − p₁², where p₀ and p₁ are the class proportions. Weight each child’s impurity by its fraction of the rows.",
    "columns": [
      "Row",
      "Feature A",
      "Feature B",
      "Feature C",
      "Class"
    ],
    "rows": [
      [
        "1",
        "0",
        "0",
        "0",
        "0"
      ],
      [
        "2",
        "0",
        "0",
        "1",
        "0"
      ],
      [
        "3",
        "0",
        "0",
        "0",
        "0"
      ],
      [
        "4",
        "0",
        "1",
        "1",
        "0"
      ],
      [
        "5",
        "1",
        "0",
        "0",
        "1"
      ],
      [
        "6",
        "1",
        "1",
        "0",
        "1"
      ],
      [
        "7",
        "1",
        "1",
        "1",
        "1"
      ],
      [
        "8",
        "1",
        "1",
        "1",
        "1"
      ]
    ],
    "numerical": [
      "For B, give both children’s class counts, their Gini impurities, and the weighted impurity of the split.",
      "Repeat the calculation for C. Which of the two candidate features should the tree choose?",
      "If A were allowed, what would its weighted Gini impurity be? Compare it with that of the selected split."
    ],
    "theory": [
      "Can the tree split on A at this node under the stated candidate selection? Explain.",
      "Is the candidate feature subset sampled again at later split nodes, or fixed for the whole tree?",
      "What extra source of randomness does Random Forest introduce compared with standard bagging of decision trees? Why can it help when one feature is especially strong?"
    ]
  }
];

function Questions({ title, questions, marks, start }: {
  title: string;
  questions: string[];
  marks: number[];
  start: number;
}) {
  return (
    <div className="space-y-2">
      <h3 className="font-semibold">{title}</h3>
      <ol start={start} className="list-decimal space-y-2 pl-6">
        {questions.map((question, index) => (
          <li key={question} className="pl-1">
            {question} <span className="whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">({marks[index]} {marks[index] === 1 ? 'mark' : 'marks'})</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function EnsembleWorksheet() {
  return (
    <main className="mx-auto max-w-4xl space-y-8 px-5 py-8 sm:px-8 sm:py-12">
      <Link href="/" className="text-sm font-semibold text-blue-700 underline dark:text-blue-400 print:hidden">Back to ML Studio Lab</Link>
      <header className="space-y-3">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">AIC354 Machine Learning Fundamentals</p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Ensemble Learning Worksheet</h1>
        <p className="text-slate-600 dark:text-slate-300">35–40 minutes · 30 marks</p>
        <p>Show your calculations. Answer each theory question in one or two sentences.</p>
        <nav aria-label="Worksheet topics" className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-blue-700 dark:text-blue-400 print:hidden">
          {topics.map(({ id, title }) => <a key={id} href={`#${id}`} className="underline">{title}</a>)}
        </nav>
      </header>
      {topics.map(({ id, title, intro, columns, rows, numerical, theory }) => (
        <section key={id} id={id} aria-labelledby={`${id}-title`} className="scroll-mt-6 space-y-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-7 dark:border-slate-700 dark:bg-slate-900">
          <h2 id={`${id}-title`} className="font-display text-2xl font-bold">{title}</h2>
          <p>{intro}</p>
          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
            <table className="w-full text-left text-sm tabular-nums" aria-label={`${title} question data`}>
              <thead className="bg-slate-100 dark:bg-slate-800">
                <tr>{columns.map(column => <th key={column} scope="col" className="px-3 py-2">{column}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {rows.map(([label, ...values]) => (
                  <tr key={label}>
                    <th scope="row" className="px-3 py-2 font-medium">{label}</th>
                    {values.map((value, index) => <td key={columns[index + 1]} className="px-3 py-2">{value}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Questions title="Numerical questions" questions={numerical} marks={[2, 2, 2]} start={1} />
          <Questions title="Theory quiz" questions={theory} marks={[1, 1, 2]} start={4} />
        </section>
      ))}
    </main>
  );
}
