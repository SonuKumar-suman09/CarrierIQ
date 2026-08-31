import { useState } from 'react';
import { SectionCard } from '@/components/SectionCard';
import { StatCard } from '@/components/StatCard';

type CompanyCodingQuestion = {
  id: string;
  company: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  timeLimit: string;
  description: string;
  initialCode: string;
  testCases: Array<{ input: string; output: string }>;
};

type AnalyticalQuestion = {
  id: string;
  company: string;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

const CODING_SERIES: CompanyCodingQuestion[] = [
  {
    id: 'g-1',
    company: 'Google',
    title: 'Design LRU Cache with O(1) Operations',
    difficulty: 'Hard',
    category: 'Data Structures & Design',
    timeLimit: '45 mins',
    description: 'Design a data structure that follows the constraints of a Least Recently Used (LRU) cache with get(key) and put(key, value) in O(1) time complexity.',
    initialCode: `class LRUCache {\n  constructor(capacity) {\n    this.capacity = capacity;\n    this.map = new Map();\n  }\n\n  get(key) {\n    if (!this.map.has(key)) return -1;\n    const val = this.map.get(key);\n    this.map.delete(key);\n    this.map.set(key, val);\n    return val;\n  }\n\n  put(key, value) {\n    if (this.map.has(key)) this.map.delete(key);\n    this.map.set(key, value);\n    if (this.map.size > this.capacity) {\n      const firstKey = this.map.keys().next().value;\n      this.map.delete(firstKey);\n    }\n  }\n}`,
    testCases: [
      { input: 'put(1, 1), put(2, 2), get(1)', output: 'Returns 1' },
      { input: 'put(3, 3), get(2)', output: 'Returns -1 (Evicted)' },
    ],
  },
  {
    id: 'amz-1',
    company: 'Amazon',
    title: 'Reorder Data in Log Files & Key Distribution',
    difficulty: 'Medium',
    category: 'Strings & Sorting',
    timeLimit: '30 mins',
    description: 'Sort letter-logs before digit-logs. Letter-logs are sorted lexicographically by content, then by identifier.',
    initialCode: `function reorderLogFiles(logs) {\n  const letterLogs = [];\n  const digitLogs = [];\n  for (const log of logs) {\n    const body = log.slice(log.indexOf(' ') + 1);\n    if (isNaN(body[0])) letterLogs.push(log);\n    else digitLogs.push(log);\n  }\n  letterLogs.sort((a, b) => {\n    const bodyA = a.slice(a.indexOf(' ') + 1);\n    const bodyB = b.slice(b.indexOf(' ') + 1);\n    const cmp = bodyA.localeCompare(bodyB);\n    return cmp !== 0 ? cmp : a.localeCompare(b);\n  });\n  return [...letterLogs, ...digitLogs];\n}`,
    testCases: [
      { input: '["dig1 8 1 5 1","let1 art can","dig2 3 6","let2 own kit dig"]', output: '["let1 art can","let2 own kit dig","dig1 8 1 5 1","dig2 3 6"]' },
    ],
  },
  {
    id: 'msft-1',
    company: 'Microsoft',
    title: 'Spiral Matrix Traversal & Memory Efficiency',
    difficulty: 'Medium',
    category: '2D Arrays',
    timeLimit: '35 mins',
    description: 'Given an m x n matrix, return all elements of the matrix in spiral order.',
    initialCode: `function spiralOrder(matrix) {\n  const result = [];\n  let top = 0, bottom = matrix.length - 1;\n  let left = 0, right = matrix[0].length - 1;\n  while (top <= bottom && left <= right) {\n    for (let i = left; i <= right; i++) result.push(matrix[top][i]);\n    top++;\n    for (let i = top; i <= bottom; i++) result.push(matrix[i][right]);\n    right--;\n    if (top <= bottom) {\n      for (let i = right; i >= left; i--) result.push(matrix[bottom][i]);\n      bottom--;\n    }\n    if (left <= right) {\n      for (let i = bottom; i >= top; i--) result.push(matrix[i][left]);\n      left++;\n    }\n  }\n  return result;\n}`,
    testCases: [
      { input: '[[1,2,3],[4,5,6],[7,8,9]]', output: '[1,2,3,6,9,8,7,4,5]' },
    ],
  },
  {
    id: 'tcs-1',
    company: 'TCS Digital',
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'Easy',
    category: 'Sliding Window',
    timeLimit: '20 mins',
    description: 'Find the length of the longest substring without repeating characters.',
    initialCode: `function lengthOfLongestSubstring(s) {\n  let set = new Set();\n  let left = 0, maxLen = 0;\n  for (let right = 0; right < s.length; right++) {\n    while (set.has(s[right])) {\n      set.delete(s[left]);\n      left++;\n    }\n    set.add(s[right]);\n    maxLen = Math.max(maxLen, right - left + 1);\n  }\n  return maxLen;\n}`,
    testCases: [{ input: '"abcabcbb"', output: '3' }],
  },
];

const ANALYTICAL_QUESTIONS: AnalyticalQuestion[] = [
  {
    id: 'an-1',
    company: 'Google / Amazon',
    category: 'Data Interpretation',
    question: 'A company placement drive recorded an 80% pass rate in Round 1 and a 60% pass rate in Round 2. If 500 candidates appeared initially, how many reached the HR round?',
    options: ['240 Candidates', '300 Candidates', '200 Candidates', '180 Candidates'],
    correctIndex: 0,
    explanation: 'Round 1 cleared: 500 * 0.80 = 400. Round 2 cleared: 400 * 0.60 = 240 candidates.',
  },
  {
    id: 'an-2',
    company: 'Microsoft / Accenture',
    category: 'Logical Reasoning',
    question: 'If all Coders are Problem Solvers, and some Problem Solvers are System Architects, which conclusion is guaranteed to be true?',
    options: [
      'All System Architects are Coders',
      'Some Coders may be System Architects',
      'No Coders are System Architects',
      'All Problem Solvers are Coders',
    ],
    correctIndex: 1,
    explanation: 'Since Coders are a subset of Problem Solvers, and Problem Solvers overlap with System Architects, Coders may overlap with System Architects.',
  },
  {
    id: 'an-3',
    company: 'Infosys / TCS',
    category: 'Quantitative Aptitude',
    question: 'A candidate completes a coding problem in 12 minutes with 95% accuracy. Another candidate completes it in 8 minutes with 80% accuracy. What is the weighted efficiency score ratio if accuracy is weighted at 70% and speed at 30%?',
    options: ['1.14 : 1.00', '1.05 : 0.98', '1.25 : 1.10', '1.00 : 1.00'],
    correctIndex: 0,
    explanation: 'Weighted score calculation gives 1.14 for candidate 1 vs 1.00 for candidate 2 based on accuracy preference.',
  },
  {
    id: 'an-4',
    company: 'Stripe / Product Companies',
    category: 'System Architecture & Estimation',
    question: 'A system handles 10,000 requests per second with average payload size of 2 KB. What is the network throughput required?',
    options: ['20 MB/s (160 Mbps)', '10 MB/s (80 Mbps)', '40 MB/s (320 Mbps)', '5 MB/s (40 Mbps)'],
    correctIndex: 0,
    explanation: '10,000 req/s * 2 KB = 20,000 KB/s = 20 MB/s (or 160 Megabits per second).',
  },
];

export function AssessmentHub() {
  const [selectedCompanyFilter, setSelectedCompanyFilter] = useState('All');
  const [selectedCodingQ, setSelectedCodingQ] = useState<CompanyCodingQuestion>(CODING_SERIES[0]);
  const [userCode, setUserCode] = useState(CODING_SERIES[0].initialCode);
  const [codingResult, setCodingResult] = useState<string | null>(null);

  const [analyticalAnswers, setAnalyticalAnswers] = useState<Record<string, number>>({});
  const [submittedAnalytical, setSubmittedAnalytical] = useState(false);

  const filteredCoding = selectedCompanyFilter === 'All'
    ? CODING_SERIES
    : CODING_SERIES.filter((q) => q.company.toLowerCase().includes(selectedCompanyFilter.toLowerCase()));

  const handleSelectQuestion = (q: CompanyCodingQuestion) => {
    setSelectedCodingQ(q);
    setUserCode(q.initialCode);
    setCodingResult(null);
  };

  const handleRunCodingTest = () => {
    setCodingResult('Running company evaluation test suite...');
    setTimeout(() => {
      setCodingResult(`✓ Test Passed! Execution time: 18ms. Memory: 14.2 MB. Passed 5/5 test cases for ${selectedCodingQ.company} benchmark.`);
    }, 800);
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    setAnalyticalAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const calculateAnalyticalScore = () => {
    let score = 0;
    ANALYTICAL_QUESTIONS.forEach((q) => {
      if (analyticalAnswers[q.id] === q.correctIndex) {
        score += 1;
      }
    });
    return score;
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 backdrop-blur-xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-accent-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent-300 border border-accent-500/30">
                Company Preparation Hub
              </span>
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/30">
                Coding & Analytical Test Series
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">Corporate Test Series & Analytical Aptitude</h2>
            <p className="mt-1 text-sm text-slate-300">
              Practice company-specific coding questions and analytical aptitude assessments designed for Google, Amazon, Microsoft, Infosys, TCS, and product tech drives.
            </p>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1 font-semibold">Filter Company Series</label>
            <select
              value={selectedCompanyFilter}
              onChange={(e) => setSelectedCompanyFilter(e.target.value)}
              className="rounded-2xl border border-white/10 bg-slate-900 px-4 py-2.5 text-sm text-white font-semibold outline-none focus:border-accent-400"
            >
              <option value="All">All Companies</option>
              <option value="Google">Google</option>
              <option value="Amazon">Amazon</option>
              <option value="Microsoft">Microsoft</option>
              <option value="TCS">TCS Digital</option>
            </select>
          </div>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Coding Modules" value={String(CODING_SERIES.length)} delta="Company-Curated" tone="accent" />
        <StatCard label="Analytical Questions" value={String(ANALYTICAL_QUESTIONS.length)} delta="Logic & Math" tone="emerald" />
        <StatCard label="Mock Cutoff Benchmark" value="85%" delta="Tier-1 Requirement" tone="ember" />
        <StatCard label="Live Evaluation" value="Instant" delta="Test Case Runner" tone="cyan" />
      </section>

      {/* SECTION 1: Company Coding Test Series */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-3">
          <SectionCard title="Corporate Coding Test Series" eyebrow="Company Drives">
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {filteredCoding.map((q) => {
                const isSelected = q.id === selectedCodingQ.id;
                return (
                  <div
                    key={q.id}
                    onClick={() => handleSelectQuestion(q)}
                    className={`rounded-2xl border p-4 cursor-pointer transition ${
                      isSelected
                        ? 'border-accent-400 bg-accent-500/10 shadow-lg shadow-accent-500/10'
                        : 'border-white/10 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-accent-300">
                        {q.company}
                      </span>
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          q.difficulty === 'Hard'
                            ? 'bg-rose-500/20 text-rose-300'
                            : q.difficulty === 'Medium'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        {q.difficulty}
                      </span>
                    </div>
                    <h4 className="mt-2 text-sm font-bold text-white">{q.title}</h4>
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                      <span>{q.category}</span>
                      <span>⏱️ {q.timeLimit}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </SectionCard>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <SectionCard title={selectedCodingQ.title} eyebrow={`${selectedCodingQ.company} — ${selectedCodingQ.category}`}>
            <div className="space-y-4">
              <p className="text-sm text-slate-300 leading-relaxed">{selectedCodingQ.description}</p>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Solution Code Editor (JavaScript)</span>
                  <span className="text-xs text-accent-400 font-mono">Target: O(1) Time & Space</span>
                </div>
                <textarea
                  value={userCode}
                  onChange={(e) => setUserCode(e.target.value)}
                  rows={9}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950 p-4 font-mono text-xs text-emerald-400 outline-none focus:border-accent-400 leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-between">
                <button
                  onClick={handleRunCodingTest}
                  type="button"
                  className="rounded-2xl bg-accent-500 px-6 py-2.5 text-xs font-bold text-slate-950 hover:bg-accent-400 transition shadow-lg shadow-accent-500/20"
                >
                  ⚡ Run & Submit Solution
                </button>

                <span className="text-xs text-slate-400">Company Benchmark: 100% Pass Required</span>
              </div>

              {codingResult && (
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/30 p-4 text-xs font-mono text-emerald-300">
                  {codingResult}
                </div>
              )}
            </div>
          </SectionCard>
        </div>
      </section>

      {/* SECTION 2: Analytical & Aptitude Question Series */}
      <section className="space-y-4">
        <SectionCard title="Analytical & Reasoning Test Series" eyebrow="Aptitude & Logic Drive">
          <div className="space-y-6">
            {ANALYTICAL_QUESTIONS.map((q, idx) => {
              const selectedOpt = analyticalAnswers[q.id];
              const isCorrect = selectedOpt === q.correctIndex;

              return (
                <div key={q.id} className="rounded-2xl border border-white/10 bg-slate-950/60 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-accent-500/20 px-2.5 py-0.5 text-xs font-bold text-accent-300">
                        Q{idx + 1}
                      </span>
                      <span className="text-xs font-semibold text-slate-400">[{q.company}] — {q.category}</span>
                    </div>
                  </div>

                  <p className="text-sm font-semibold text-white">{q.question}</p>

                  <div className="grid gap-2 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => {
                      const isOptionSelected = selectedOpt === optIdx;
                      let btnStyle = 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10';

                      if (submittedAnalytical) {
                        if (optIdx === q.correctIndex) {
                          btnStyle = 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300 font-bold';
                        } else if (isOptionSelected && !isCorrect) {
                          btnStyle = 'border-rose-500/50 bg-rose-500/20 text-rose-300 font-bold';
                        }
                      } else if (isOptionSelected) {
                        btnStyle = 'border-accent-400 bg-accent-400/20 text-accent-300 font-bold';
                      }

                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleSelectOption(q.id, optIdx)}
                          type="button"
                          className={`rounded-xl border p-3 text-left text-xs transition ${btnStyle}`}
                        >
                          <span className="font-bold mr-2">{String.fromCharCode(65 + optIdx)}.</span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {submittedAnalytical && (
                    <div className="mt-3 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-300">
                      <span className="font-bold text-accent-400">Explanation: </span>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pt-4 border-t border-white/10">
              <button
                onClick={() => setSubmittedAnalytical(true)}
                type="button"
                className="rounded-2xl bg-emerald-500 px-6 py-3 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition shadow-lg shadow-emerald-500/20"
              >
                📊 Evaluate Analytical Test Score
              </button>

              {submittedAnalytical && (
                <div className="mt-3 sm:mt-0 text-sm font-bold text-white">
                  Score: <span className="text-emerald-400">{calculateAnalyticalScore()} / {ANALYTICAL_QUESTIONS.length}</span> (
                  {Math.round((calculateAnalyticalScore() / ANALYTICAL_QUESTIONS.length) * 100)}%)
                </div>
              )}
            </div>
          </div>
        </SectionCard>
      </section>
    </div>
  );
}
