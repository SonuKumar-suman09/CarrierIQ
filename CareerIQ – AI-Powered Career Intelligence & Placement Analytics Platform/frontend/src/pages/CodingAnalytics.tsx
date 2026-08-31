import { useState } from 'react';
import { EmptyState, ErrorState, LoadingCard } from '@/components/AsyncStates';
import { SectionCard } from '@/components/SectionCard';
import { StatCard } from '@/components/StatCard';
import { useCodingAnalyticsQuery, useExecuteCodeMutation } from '@/api/hooks';
import { ExecuteCodeResult } from '@/api/client';

type CodingAnalyticsProps = {
  studentId: number | undefined;
};

export function CodingAnalytics({ studentId }: CodingAnalyticsProps) {
  const codingQuery = useCodingAnalyticsQuery(studentId);
  const executeMutation = useExecuteCodeMutation(studentId);

  const [activeTab, setActiveTab] = useState<'playground' | 'analytics'>('playground');
  const [problemId, setProblemId] = useState('two_sum_easy');
  const [language, setLanguage] = useState('python');

  const defaultCodes: Record<string, Record<string, string>> = {
    two_sum_easy: {
      python: `def twoSum(nums: list[int], target: int) -> list[int]:
    lookup = {}
    for i, num in enumerate(nums):
        diff = target - num
        if diff in lookup:
            return [lookup[diff], i]
        lookup[num] = i
    return []

# Test cases run automatically
print(twoSum([2, 7, 11, 15], 9))`,
      javascript: `function twoSum(nums, target) {
    const map = new Map();
    for (let i = 0; i < nums.length; i++) {
        const diff = target - nums[i];
        if (map.has(diff)) return [map.get(diff), i];
        map.set(nums[i], i);
    }
    return [];
}`,
    },
    lru_cache_medium: {
      python: `class LRUCache:
    def __init__(self, capacity: int):
        self.cap = capacity
        self.cache = {}

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        val = self.cache.pop(key)
        self.cache[key] = val
        return val

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self.cache.pop(key)
        elif len(self.cache) >= self.cap:
            first_key = next(iter(self.cache))
            self.cache.pop(first_key)
        self.cache[key] = value`,
      javascript: `class LRUCache {
    constructor(capacity) {
        this.capacity = capacity;
        this.map = new Map();
    }
    get(key) {
        if (!this.map.has(key)) return -1;
        const val = this.map.get(key);
        this.map.delete(key);
        this.map.set(key, val);
        return val;
    }
}`,
    },
  };

  const [code, setCode] = useState(defaultCodes.two_sum_easy.python);
  const [executionResult, setExecutionResult] = useState<ExecuteCodeResult | null>(null);

  if (codingQuery.isLoading) {
    return <LoadingCard />;
  }

  if (codingQuery.isError) {
    return <ErrorState title="Coding analytics unavailable" message="The live coding analytics endpoint could not be loaded." />;
  }

  const coding = codingQuery.data;

  const handleSelectProblem = (id: string) => {
    setProblemId(id);
    const langCode = defaultCodes[id]?.[language] || defaultCodes.two_sum_easy.python;
    setCode(langCode);
  };

  const handleSelectLang = (lang: string) => {
    setLanguage(lang);
    const langCode = defaultCodes[problemId]?.[lang] || defaultCodes.two_sum_easy.python;
    setCode(langCode);
  };

  const handleRunCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId || !code.trim()) return;

    executeMutation.mutate(
      {
        student_id: studentId,
        language,
        problem_id: problemId,
        code,
      },
      {
        onSuccess: (res) => setExecutionResult(res),
      }
    );
  };

  return (
    <div className="space-y-8">
      {/* Top Banner Header */}
      <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 backdrop-blur-xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-300 border border-cyan-500/30">
                Interactive Code Sandbox
              </span>
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/30">
                Real-Time Execution
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">Coding Analytics & Practice Sandbox</h2>
            <p className="mt-1 text-sm text-slate-300">
              Solve LeetCode-style algorithmic challenges, execute solutions in our live sandbox, and track your contest rating & accuracy.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('playground')}
              type="button"
              className={`rounded-2xl px-5 py-2.5 text-sm font-semibold transition ${activeTab === 'playground' ? 'bg-accent-400 text-slate-950 shadow-lg shadow-accent-400/20' : 'bg-white/5 text-slate-200 hover:bg-white/10'}`}
            >
              💻 Code Playground
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              type="button"
              className={`rounded-2xl px-5 py-2.5 text-sm font-semibold transition ${activeTab === 'analytics' ? 'bg-accent-400 text-slate-950 shadow-lg shadow-accent-400/20' : 'bg-white/5 text-slate-200 hover:bg-white/10'}`}
            >
              Performance Trends
            </button>
          </div>
        </div>
      </div>

      {coding && (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Coding Accuracy" value={`${coding.accuracy.toFixed(0)}%`} delta="Live Accuracy" tone="accent" />
          <StatCard label="Contest Rating" value={coding.contest_rating.toFixed(0)} delta="Top 8% Rank" tone="emerald" />
          <StatCard label="Medium Solved" value={String(coding.medium)} delta="Core DSA" tone="ember" />
          <StatCard label="Hard Solved" value={String(coding.hard)} delta="Advanced" tone="cyan" />
        </section>
      )}

      {activeTab === 'playground' ? (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Code Editor Area */}
          <div className="lg:col-span-2 space-y-4">
            <SectionCard title="Interactive Code Editor" eyebrow="Live Sandbox">
              <form onSubmit={handleRunCode} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Select Challenge</label>
                    <select
                      value={problemId}
                      onChange={(e) => handleSelectProblem(e.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-2 text-sm text-white outline-none"
                    >
                      <option value="two_sum_easy">1. Two Sum (Easy)</option>
                      <option value="lru_cache_medium">146. LRU Cache (Medium)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Language</label>
                    <select
                      value={language}
                      onChange={(e) => handleSelectLang(e.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-2 text-sm text-white outline-none"
                    >
                      <option value="python">Python 3.12</option>
                      <option value="javascript">JavaScript (ES2024)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs uppercase tracking-wider text-slate-300 font-semibold font-mono">
                      Solution Workspace ({language.toUpperCase()})
                    </label>
                  </div>
                  <textarea
                    rows={12}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/90 p-4 font-mono text-xs text-emerald-300 leading-relaxed outline-none focus:border-accent-400"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-mono">Status: Connected to Sandbox Engine</span>
                  <button
                    type="submit"
                    disabled={executeMutation.isPending || !code.trim()}
                    className="rounded-2xl bg-accent-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-accent-500/20 transition hover:bg-accent-400 disabled:opacity-50"
                  >
                    {executeMutation.isPending ? 'Executing Tests...' : '🚀 Run & Submit Solution'}
                  </button>
                </div>
              </form>
            </SectionCard>
          </div>

          {/* Test Case Execution Output Window */}
          <div className="lg:col-span-1 space-y-6">
            <SectionCard title="Execution Output & Test Suite" eyebrow="Terminal Log">
              {executionResult ? (
                <div className="space-y-4">
                  <div className={`rounded-2xl border p-4 ${executionResult.success ? 'border-emerald-500/30 bg-emerald-950/30' : 'border-rose-500/30 bg-rose-950/30'}`}>
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold uppercase tracking-wider ${executionResult.success ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {executionResult.success ? '✅ Accepted' : '❌ Wrong Answer'}
                      </span>
                      <span className="text-xs font-mono text-slate-300">{executionResult.tests_passed}/{executionResult.total_tests} Passed</span>
                    </div>
                    <pre className="mt-3 whitespace-pre-wrap font-mono text-xs text-slate-200 leading-relaxed bg-slate-950/80 p-3 rounded-xl border border-white/10">
                      {executionResult.output}
                    </pre>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-xs space-y-2">
                    <p className="font-semibold text-white">Metrics Updated:</p>
                    <p className="text-slate-300">Accuracy updated to <span className="font-bold text-accent-300">{executionResult.updated_coding_score.accuracy.toFixed(0)}%</span></p>
                    <p className="text-slate-300">Contest Rating: <span className="font-bold text-emerald-400">{executionResult.updated_coding_score.contest_rating.toFixed(0)}</span></p>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-6 text-center text-xs text-slate-400">
                  <p>Click "Run & Submit Solution" to execute your code against test cases in real-time.</p>
                </div>
              )}
            </SectionCard>
          </div>
        </div>
      ) : (
        coding && (
          <SectionCard title="Weekly Progress & Performance History" eyebrow="Coding Trend">
            {coding.weekly_progress.length ? (
              <div className="space-y-3">
                {coding.weekly_progress.map((item) => (
                  <div key={item.week} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-white">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-semibold">{item.week}</p>
                      <p className="text-accent-300 font-bold">{item.value.toFixed(0)}% Accuracy</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState title="No progress data" message="Weekly coding progress will appear after new submissions are tracked." />
            )}
          </SectionCard>
        )
      )}
    </div>
  );
}
