import { useEffect, useState } from 'react';
import { SectionCard } from '@/components/SectionCard';

type WrongQuestion = {
  question_id: number;
  question: string;
  type: string;
  topic: string;
  difficulty: string;
  selected_option: string;
  correct_answer: string;
  explanation: string;
  attempted_at: string;
};

export function WrongQuestionsPage({ studentId = 1 }: { studentId?: number }) {
  const [wrongQuestions, setWrongQuestions] = useState<WrongQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchWrongQuestions();
  }, [studentId]);

  const fetchWrongQuestions = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/questions/wrong/${studentId}`);
      const data = await res.json();
      setWrongQuestions(data || []);
    } catch (err) {
      console.error('Failed to load wrong questions:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-rose-500/10 px-3 py-1 text-xs font-bold text-rose-400 border border-rose-500/20">
                Targeted Practice Notebook
              </span>
            </div>
            <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white">My Wrong Questions Notebook</h2>
            <p className="mt-1 text-sm text-slate-300">
              Review all questions answered incorrectly during practice tests. Re-attempt them to fix concept gaps.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 text-center">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Notebook Count</p>
            <p className="text-xl font-black text-rose-400">{wrongQuestions.length} Questions</p>
          </div>
        </div>
      </div>

      <SectionCard title="Saved Incorrect Questions" eyebrow="Adaptive Practice Notebook">
        {isLoading ? (
          <div className="p-8 text-center text-slate-400 font-medium">Loading notebook items...</div>
        ) : wrongQuestions.length === 0 ? (
          <div className="p-8 text-center text-slate-400 font-medium space-y-2">
            <p className="text-base text-emerald-400 font-bold">🎉 Great job! Your wrong questions notebook is empty.</p>
            <p className="text-xs text-slate-400">Answer practice questions incorrectly during tests to save them here automatically.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {wrongQuestions.map((q) => (
              <div key={q.question_id} className="rounded-2xl border border-slate-800 bg-slate-950 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-cyan-500/10 px-2.5 py-0.5 text-xs font-bold text-cyan-400 border border-cyan-500/20">
                      {q.topic}
                    </span>
                    <span className="text-xs font-bold text-amber-300 border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 rounded-full">
                      {q.difficulty}
                    </span>
                  </div>
                  <span className="text-xs text-slate-400">{q.attempted_at}</span>
                </div>

                <p className="text-sm font-bold text-white leading-relaxed">{q.question}</p>

                <div className="grid gap-2 sm:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 font-semibold text-rose-300">
                    Your Choice: {q.selected_option}
                  </div>
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 font-semibold text-emerald-300">
                    Correct Answer: {q.correct_answer}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900 p-3 text-xs text-slate-300">
                  <span className="font-bold text-cyan-400">Step-by-Step Explanation: </span>
                  {q.explanation}
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
