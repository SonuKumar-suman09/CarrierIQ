import { useEffect, useState } from 'react';
import { SectionCard } from '@/components/SectionCard';
import { StatCard } from '@/components/StatCard';

type QuestionItem = {
  id: number;
  question: string;
  type: string;
  topic: string;
  subtopic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert';
  options: string[];
  correct_answer: string;
  explanation: string;
  company_tags: string[];
  role_tags: string[];
};

export function QuestionBankPage({ studentId = 1 }: { studentId?: number }) {
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [selectedType, setSelectedType] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedCompany, setSelectedCompany] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [evaluated, setEvaluated] = useState<Record<number, { is_correct: boolean; explanation: string }>>({});
  const [bookmarkedIds, setBookmarkedIds] = useState<number[]>([]);

  useEffect(() => {
    fetchQuestions();
  }, [page, selectedType, selectedDifficulty, selectedCompany, searchQuery]);

  const fetchQuestions = async () => {
    setIsLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: String(page),
        limit: '15',
        type: selectedType,
        difficulty: selectedDifficulty,
        company: selectedCompany,
        search: searchQuery,
      });

      const res = await fetch(`http://127.0.0.1:8000/api/questions?${queryParams.toString()}`);
      const data = await res.json();

      setQuestions(data.items || []);
      setTotalCount(data.total || 0);
    } catch (err) {
      console.error('Failed to fetch questions:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectOption = (questionId: number, opt: string) => {
    setUserAnswers((prev) => ({ ...prev, [questionId]: opt }));
  };

  const handleCheckAnswer = async (q: QuestionItem) => {
    const selected = userAnswers[q.id];
    if (!selected) return;

    try {
      const res = await fetch('http://127.0.0.1:8000/api/questions/attempt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: studentId,
          question_id: q.id,
          selected_option: selected,
        }),
      });

      const data = await res.json();
      setEvaluated((prev) => ({
        ...prev,
        [q.id]: { is_correct: data.is_correct, explanation: data.explanation },
      }));
    } catch (err) {
      console.error('Failed to submit question attempt:', err);
    }
  };

  const handleToggleBookmark = async (q: QuestionItem) => {
    const isBookmarked = bookmarkedIds.includes(q.id);
    if (isBookmarked) {
      setBookmarkedIds((prev) => prev.filter((id) => id !== q.id));
    } else {
      setBookmarkedIds((prev) => [...prev, q.id]);
    }

    try {
      await fetch('http://127.0.0.1:8000/api/bookmarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_id: studentId, item: q }),
      });
    } catch (err) {
      console.error('Failed to update bookmark:', err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-400 border border-cyan-500/20">
                Verified Question Bank
              </span>
              <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/20">
                3,100+ Unique Questions
              </span>
            </div>
            <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white">Placement Practice Question Repository</h2>
            <p className="mt-1 text-sm text-slate-300">
              Practice verified questions categorized by Quant, Logical Reasoning, Verbal, Programming, DSA, SQL, Technical, and HR.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-semibold">Total Filtered:</span>
            <span className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2 text-sm font-bold text-cyan-300">
              {totalCount} Questions
            </span>
          </div>
        </div>
      </div>

      {/* Primary Metrics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Aptitude Bank" value="1,050" delta="Quant & Math" tone="cyan" icon="📐" />
        <StatCard label="Reasoning Bank" value="450" delta="Logic & Puzzles" tone="indigo" icon="🧠" />
        <StatCard label="Coding & DSA" value="940" delta="Multi-Language" tone="emerald" icon="💻" />
        <StatCard label="SQL & Tech" value="380" delta="Database & OS" tone="ember" icon="🗄️" />
      </section>

      {/* Filter Controls */}
      <SectionCard title="Question Directory Filters" eyebrow="Search & Segment">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1 font-semibold">Category Type</label>
            <select
              value={selectedType}
              onChange={(e) => { setSelectedType(e.target.value); setPage(1); }}
              className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white outline-none focus:border-cyan-400 font-medium"
            >
              <option value="all">All Categories</option>
              <option value="aptitude">Quantitative Aptitude</option>
              <option value="reasoning">Logical Reasoning</option>
              <option value="verbal">Verbal Ability</option>
              <option value="programming">Programming Fundamentals</option>
              <option value="dsa">Data Structures & Algorithms</option>
              <option value="sql">SQL Practice</option>
              <option value="technical">Technical CS</option>
              <option value="hr">HR & Behavioral</option>
            </select>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1 font-semibold">Difficulty Level</label>
            <select
              value={selectedDifficulty}
              onChange={(e) => { setSelectedDifficulty(e.target.value); setPage(1); }}
              className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white outline-none focus:border-cyan-400 font-medium"
            >
              <option value="all">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
              <option value="Expert">Expert</option>
            </select>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1 font-semibold">Target Company Tag</label>
            <select
              value={selectedCompany}
              onChange={(e) => { setSelectedCompany(e.target.value); setPage(1); }}
              className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white outline-none focus:border-cyan-400 font-medium"
            >
              <option value="all">All Companies</option>
              <option value="Google">Google</option>
              <option value="Amazon">Amazon</option>
              <option value="Microsoft">Microsoft</option>
              <option value="TCS">TCS Digital</option>
              <option value="Infosys">Infosys</option>
              <option value="Accenture">Accenture</option>
            </select>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1 font-semibold">Search Keywords</label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
              placeholder="Search topic, concept..."
              className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white outline-none focus:border-cyan-400"
            />
          </div>
        </div>
      </SectionCard>

      {/* Question Cards List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="p-8 text-center text-slate-400 font-medium">Loading question bank...</div>
        ) : questions.length === 0 ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-8 text-center text-slate-400 font-medium">
            No questions matched your exact filters. Try clearing search or choosing another difficulty.
          </div>
        ) : (
          questions.map((q) => {
            const selectedOpt = userAnswers[q.id];
            const evalResult = evaluated[q.id];
            const isBookmarked = bookmarkedIds.includes(q.id);

            return (
              <div key={q.id} className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 space-y-4 shadow-xl backdrop-blur-xl">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-cyan-500/10 px-2.5 py-0.5 text-xs font-bold text-cyan-400 border border-cyan-500/20">
                      {q.topic}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">[{q.subtopic}]</span>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        q.difficulty === 'Hard' || q.difficulty === 'Expert'
                          ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                          : q.difficulty === 'Medium'
                          ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                          : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                      }`}
                    >
                      {q.difficulty}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {q.company_tags.map((c) => (
                      <span key={c} className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                        {c}
                      </span>
                    ))}
                    <button
                      onClick={() => handleToggleBookmark(q)}
                      type="button"
                      className={`ml-2 text-sm transition ${isBookmarked ? 'text-amber-400' : 'text-slate-500 hover:text-white'}`}
                    >
                      {isBookmarked ? '⭐ Bookmarked' : '☆ Bookmark'}
                    </button>
                  </div>
                </div>

                <p className="text-sm sm:text-base font-bold text-white leading-relaxed">{q.question}</p>

                {/* Multiple choice options */}
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = selectedOpt === opt;
                    let style = 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700';

                    if (evalResult) {
                      if (opt === q.correct_answer) {
                        style = 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300 font-bold';
                      } else if (isSelected && !evalResult.is_correct) {
                        style = 'border-rose-500/50 bg-rose-500/10 text-rose-300 font-bold';
                      }
                    } else if (isSelected) {
                      style = 'border-cyan-400 bg-cyan-500/10 text-cyan-300 font-bold';
                    }

                    return (
                      <button
                        key={optIdx}
                        onClick={() => handleSelectOption(q.id, opt)}
                        type="button"
                        className={`rounded-2xl border p-3.5 text-left text-xs sm:text-sm transition ${style}`}
                      >
                        <span className="font-bold mr-2 text-slate-400">{String.fromCharCode(65 + optIdx)}.</span>
                        {opt}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => handleCheckAnswer(q)}
                    disabled={!selectedOpt}
                    type="button"
                    className="rounded-2xl bg-cyan-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400 transition shadow-lg shadow-cyan-500/20 disabled:opacity-50"
                  >
                    Check & Verify Solution
                  </button>

                  {evalResult && (
                    <span className={`text-xs font-bold ${evalResult.is_correct ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {evalResult.is_correct ? '✓ Correct Answer!' : '✗ Incorrect. Saved to My Wrong Questions Notebook.'}
                    </span>
                  )}
                </div>

                {evalResult && (
                  <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 text-xs text-slate-300 leading-relaxed">
                    <span className="font-bold text-cyan-400">Step-by-Step Explanation: </span>
                    {evalResult.explanation}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between border-t border-slate-800 pt-4">
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
          type="button"
          className="rounded-2xl border border-slate-800 bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          ← Previous Page
        </button>

        <span className="text-xs font-semibold text-slate-400">
          Page <span className="text-cyan-300">{page}</span> of {Math.ceil(totalCount / 15)}
        </span>

        <button
          onClick={() => setPage((p) => p + 1)}
          disabled={page >= Math.ceil(totalCount / 15)}
          type="button"
          className="rounded-2xl border border-slate-800 bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          Next Page →
        </button>
      </div>
    </div>
  );
}
