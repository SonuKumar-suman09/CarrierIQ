import { useState } from 'react';
import { EmptyState, ErrorState, LoadingCard } from '@/components/AsyncStates';
import { SectionCard } from '@/components/SectionCard';
import { StatCard } from '@/components/StatCard';
import { useEvaluateInterviewMutation, useInterviewAnalyticsQuery } from '@/api/hooks';
import { EvaluateInterviewResult } from '@/api/client';

type InterviewAnalyticsProps = {
  studentId: number | undefined;
};

export function InterviewAnalytics({ studentId }: InterviewAnalyticsProps) {
  const interviewQuery = useInterviewAnalyticsQuery(studentId);
  const evaluateMutation = useEvaluateInterviewMutation(studentId);

  const [activeTab, setActiveTab] = useState<'overview' | 'simulator'>('simulator');
  const [role, setRole] = useState('Full Stack Software Engineer');
  const [topic, setTopic] = useState('System Design & APIs');
  const [userAnswer, setUserAnswer] = useState('');
  const [evaluationResult, setEvaluationResult] = useState<EvaluateInterviewResult | null>(null);

  const sampleQuestions: Record<string, string> = {
    'System Design & APIs': 'How would you design a rate limiter middleware for a high-traffic REST API to handle 10,000 requests per second?',
    'Data Structures & Algorithms': 'Explain how you would find the longest palindromic substring in a string with O(N^2) or O(N) complexity.',
    'Database & Indexing': 'Describe the difference between B-Tree and Hash indexing in PostgreSQL and when to use each for query optimization.',
    'Behavioral & Leadership': 'Describe a technical conflict you had with a teammate regarding system architecture and how you resolved it.',
  };

  const currentQuestion = sampleQuestions[topic] || sampleQuestions['System Design & APIs'];

  if (interviewQuery.isLoading) {
    return <LoadingCard />;
  }

  if (interviewQuery.isError) {
    return <ErrorState title="Interview analytics unavailable" message="The live interview analytics endpoint could not be loaded." />;
  }

  const interview = interviewQuery.data;

  const handleEvaluate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userAnswer.trim() || !studentId) return;

    evaluateMutation.mutate(
      {
        student_id: studentId,
        role,
        topic,
        question: currentQuestion,
        user_answer: userAnswer,
      },
      {
        onSuccess: (data) => setEvaluationResult(data),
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
              <span className="rounded-full bg-accent-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent-300 border border-accent-500/30">
                AI Voice & Text Evaluator
              </span>
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/30">
                Live STAR Rubric
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">Interactive AI Mock Interview Room</h2>
            <p className="mt-1 text-sm text-slate-300">
              Practice real-time technical & behavioral interviews with instant feedback on clarity, technical depth, problem-solving, and confidence.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('simulator')}
              type="button"
              className={`rounded-2xl px-5 py-2.5 text-sm font-semibold transition ${activeTab === 'simulator' ? 'bg-accent-400 text-slate-950 shadow-lg shadow-accent-400/20' : 'bg-white/5 text-slate-200 hover:bg-white/10'}`}
            >
              🎙️ Mock Interview Room
            </button>
            <button
              onClick={() => setActiveTab('overview')}
              type="button"
              className={`rounded-2xl px-5 py-2.5 text-sm font-semibold transition ${activeTab === 'overview' ? 'bg-accent-400 text-slate-950 shadow-lg shadow-accent-400/20' : 'bg-white/5 text-slate-200 hover:bg-white/10'}`}
            >
              Historical Analytics
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'simulator' ? (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Interview Question & Input Area */}
          <div className="lg:col-span-2 space-y-6">
            <SectionCard title="Live Interview Session" eyebrow="AI Interviewer Active">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Target Role</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-2.5 text-sm text-white outline-none"
                    >
                      <option value="Full Stack Software Engineer">Full Stack Software Engineer</option>
                      <option value="AI / Machine Learning Engineer">AI / Machine Learning Engineer</option>
                      <option value="Backend Systems Architect">Backend Systems Architect</option>
                      <option value="DevOps & Cloud Engineer">DevOps & Cloud Engineer</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Interview Topic</label>
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-2.5 text-sm text-white outline-none"
                    >
                      <option value="System Design & APIs">System Design & APIs</option>
                      <option value="Data Structures & Algorithms">Data Structures & Algorithms</option>
                      <option value="Database & Indexing">Database & Indexing</option>
                      <option value="Behavioral & Leadership">Behavioral & Leadership</option>
                    </select>
                  </div>
                </div>

                {/* AI Prompt Box */}
                <div className="rounded-2xl border border-accent-500/30 bg-accent-950/30 p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-accent-400">🤖 AI Interviewer Prompt</span>
                    <span className="text-xs text-slate-400">Live Recording Room</span>
                  </div>
                  <p className="mt-3 text-lg font-semibold text-white leading-relaxed">"{currentQuestion}"</p>
                </div>

                {/* Answer Form */}
                <form onSubmit={handleEvaluate} className="space-y-3">
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold">
                    Your Response (Type your explanation or use speech synthesis)
                  </label>
                  <textarea
                    rows={6}
                    required
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    placeholder="Structure your answer with: 1) High-level strategy 2) Technical implementation details 3) Complexity analysis 4) Edge cases..."
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/80 p-4 text-sm text-white placeholder-slate-500 outline-none focus:border-accent-400"
                  />

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setUserAnswer('I would implement a Token Bucket algorithm backed by Redis memory store. Each user IP gets a bucket initialized with N tokens. On every API call, we run atomic Lua scripts to check remaining tokens, decrements counter, and rejects requests exceeding the rate limit with HTTP 429 Too Many Requests.')}
                      className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10"
                    >
                      ✨ Insert Sample Solution
                    </button>

                    <button
                      type="submit"
                      disabled={evaluateMutation.isPending || !userAnswer.trim()}
                      className="rounded-2xl bg-accent-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-accent-500/20 transition hover:bg-accent-400 disabled:opacity-50"
                    >
                      {evaluateMutation.isPending ? 'Evaluating Answer...' : '⚡ Submit Answer for AI Scoring'}
                    </button>
                  </div>
                </form>
              </div>
            </SectionCard>
          </div>

          {/* AI Score Feedback Panel */}
          <div className="lg:col-span-1 space-y-6">
            {evaluationResult ? (
              <SectionCard title="Live AI Rubric Score" eyebrow="Evaluation Result">
                <div className="space-y-4">
                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/30 p-4 text-center">
                    <p className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">Overall Interview Score</p>
                    <p className="text-4xl font-extrabold text-white mt-1">{evaluationResult.overall_score.toFixed(0)} / 100</p>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div>
                      <div className="flex justify-between text-slate-300 mb-1">
                        <span>Technical Accuracy</span>
                        <span className="font-bold text-accent-300">{evaluationResult.technical_score}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-800">
                        <div className="h-full rounded-full bg-accent-400" style={{ width: `${evaluationResult.technical_score}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-300 mb-1">
                        <span>Communication Clarity</span>
                        <span className="font-bold text-emerald-300">{evaluationResult.communication_score}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-800">
                        <div className="h-full rounded-full bg-emerald-400" style={{ width: `${evaluationResult.communication_score}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-300 mb-1">
                        <span>Problem Solving</span>
                        <span className="font-bold text-purple-300">{evaluationResult.problem_solving_score}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-800">
                        <div className="h-full rounded-full bg-purple-400" style={{ width: `${evaluationResult.problem_solving_score}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4 text-xs text-slate-300 space-y-2">
                    <p className="font-semibold text-white">AI Feedback:</p>
                    <p>{evaluationResult.feedback}</p>
                    {evaluationResult.suggested_followup && (
                      <div className="mt-2 pt-2 border-t border-white/10 text-accent-300">
                        <span className="font-semibold text-white">Followup Question:</span> {evaluationResult.suggested_followup}
                      </div>
                    )}
                  </div>
                </div>
              </SectionCard>
            ) : (
              <SectionCard title="Evaluation Ready" eyebrow="Rubric System">
                <p className="text-sm text-slate-300">
                  Select a topic, type your answer, and click submit to trigger real-time AI scoring across 4 evaluation dimensions.
                </p>
              </SectionCard>
            )}
          </div>
        </div>
      ) : null}

      {activeTab === 'overview' && interview ? (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Technical score" value={interview.technical_score.toFixed(0)} delta="Live" tone="accent" />
            <StatCard label="Communication score" value={interview.communication_score.toFixed(0)} delta="Live" tone="emerald" />
            <StatCard label="Problem solving" value={interview.problem_solving_score.toFixed(0)} delta="Live" tone="ember" />
            <StatCard label="Confidence score" value={interview.confidence_score.toFixed(0)} delta="Live" tone="cyan" />
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <SectionCard title="Weak areas" eyebrow="Interview readiness">
              {interview.weak_areas.length ? (
                <div className="space-y-3">
                  {interview.weak_areas.map((item) => (
                    <div key={item} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-white">
                      ⚠️ {item}
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState title="No weak areas" message="Weak areas will appear after interview feedback is stored." />
              )}
            </SectionCard>

            <SectionCard title="Recommended topics" eyebrow="Practice plan">
              {interview.recommended_topics.length ? (
                <div className="space-y-3">
                  {interview.recommended_topics.map((item) => (
                    <div key={item} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-white">
                      📚 {item}
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState title="No topics" message="Recommended topics will appear once feedback is generated." />
              )}
            </SectionCard>
          </section>
        </>
      ) : null}
    </div>
  );
}
