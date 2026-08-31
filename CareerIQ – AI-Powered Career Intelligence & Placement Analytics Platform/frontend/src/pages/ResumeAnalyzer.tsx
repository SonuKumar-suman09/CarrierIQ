import { useState } from 'react';
import { EmptyState, ErrorState, LoadingCard } from '@/components/AsyncStates';
import { SectionCard } from '@/components/SectionCard';
import { StatCard } from '@/components/StatCard';
import { useAnalyzeResumeMutation, useResumeAnalysisQuery } from '@/api/hooks';

type ResumeAnalyzerProps = {
  studentId: number | undefined;
};

export function ResumeAnalyzer({ studentId }: ResumeAnalyzerProps) {
  const resumeQuery = useResumeAnalysisQuery(studentId);
  const analyzeMutation = useAnalyzeResumeMutation(studentId);

  const [customText, setCustomText] = useState('');
  const [activeTab, setActiveTab] = useState<'parsed' | 'scanner'>('parsed');

  if (resumeQuery.isLoading) {
    return <LoadingCard />;
  }

  if (resumeQuery.isError) {
    return <ErrorState title="Resume analysis unavailable" message="The live resume analysis endpoint could not be loaded." />;
  }

  const resume = resumeQuery.data;

  const handleAnalyzeCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customText.trim()) return;

    analyzeMutation.mutate(customText, {
      onSuccess: () => {
        setActiveTab('parsed');
      },
    });
  };

  const sampleResumeTemplates = [
    {
      label: 'Fullstack React & Python Engineer',
      text: 'Senior Full Stack Engineer with 3+ years experience. Proficient in Python, React, TypeScript, FastAPI, PostgreSQL, Docker, and AWS. Built high-concurrency placement portal serving 10,000+ users. Certified AWS Developer.',
    },
    {
      label: 'Data Scientist & AI Specialist',
      text: 'AI/ML Engineer skilled in Python, PyTorch, Scikit-Learn, SQL, Pandas, Computer Vision, and NLP. Trained XGBoost models achieving 94% accuracy. Published paper on automated resume scoring.',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Top Interactive Scanner Header */}
      <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 backdrop-blur-xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-accent-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent-300 border border-accent-500/30">
                AI ATS Resume Scanner
              </span>
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/30">
                Live NLP Parsing
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">Resume Intelligence & ATS Optimization</h2>
            <p className="mt-1 text-sm text-slate-300">
              Upload your resume or paste plain text to extract technical skills, evaluate keyword density, and compute ATS scores in real-time.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('parsed')}
              type="button"
              className={`rounded-2xl px-5 py-2.5 text-sm font-semibold transition ${activeTab === 'parsed' ? 'bg-accent-400 text-slate-950 shadow-lg shadow-accent-400/20' : 'bg-white/5 text-slate-200 hover:bg-white/10'}`}
            >
              Current Score
            </button>
            <button
              onClick={() => setActiveTab('scanner')}
              type="button"
              className={`rounded-2xl px-5 py-2.5 text-sm font-semibold transition ${activeTab === 'scanner' ? 'bg-accent-400 text-slate-950 shadow-lg shadow-accent-400/20' : 'bg-white/5 text-slate-200 hover:bg-white/10'}`}
            >
              ⚡ Live Scanner Tool
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'scanner' ? (
        <SectionCard title="Live ATS Resume Scanner" eyebrow="AI Extraction Engine">
          <form onSubmit={handleAnalyzeCustom} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs uppercase tracking-wider text-slate-300 font-semibold">Paste Resume Text or Load Preset</label>
                <div className="flex gap-2">
                  {sampleResumeTemplates.map((tpl) => (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() => setCustomText(tpl.text)}
                      className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-accent-300 hover:bg-white/10"
                    >
                      Preset: {tpl.label}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={7}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Paste your resume content, technical projects, work experience, and certifications here..."
                className="w-full rounded-2xl border border-white/10 bg-slate-950/80 p-4 text-sm text-white placeholder-slate-500 outline-none focus:border-accent-400"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="submit"
                disabled={analyzeMutation.isPending || !customText.trim()}
                className="rounded-2xl bg-accent-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-accent-500/20 transition hover:bg-accent-400 disabled:opacity-50"
              >
                {analyzeMutation.isPending ? 'Analyzing Resume...' : '🚀 Run AI ATS Scanner'}
              </button>
            </div>
          </form>
        </SectionCard>
      ) : null}

      {!resume ? (
        <EmptyState title="No resume parsed" message="Upload or paste resume text above to analyze." />
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="ATS Resume score" value={`${resume.resume_score.toFixed(0)} / 100`} delta="Live score" tone="accent" />
            <StatCard label="Skills detected" value={String(resume.skills.length)} delta="Parsed keywords" tone="emerald" />
            <StatCard label="Key strengths" value={String(resume.strengths.length)} delta="Highlights" tone="ember" />
            <StatCard label="Weaknesses" value={String(resume.weaknesses.length)} delta="Improvement areas" tone="cyan" />
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <SectionCard title="Extracted Technical Skills" eyebrow="Keyword density">
              {resume.skills.length ? (
                <div className="flex flex-wrap gap-2">
                  {resume.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-xl border border-accent-500/30 bg-accent-500/10 px-3.5 py-2 text-sm font-medium text-accent-300"
                    >
                      ⚡ {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <EmptyState title="No skills found" message="Add technical keywords and project content to improve extraction." />
              )}
            </SectionCard>

            <SectionCard title="Strengths & Weaknesses Analysis" eyebrow="ATS Feedback">
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">✅ Strengths</p>
                  <div className="mt-2 space-y-2">
                    {resume.strengths.length ? (
                      resume.strengths.map((item) => (
                        <div key={item} className="rounded-2xl border border-emerald-500/20 bg-emerald-950/20 p-3 text-sm text-slate-200">
                          {item}
                        </div>
                      ))
                    ) : (
                      <EmptyState title="No strengths" message="Strengths will appear once parsed." />
                    )}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-400">⚠️ Improvement Recommendations</p>
                  <div className="mt-2 space-y-2">
                    {resume.weaknesses.length ? (
                      resume.weaknesses.map((item) => (
                        <div key={item} className="rounded-2xl border border-rose-500/20 bg-rose-950/20 p-3 text-sm text-slate-200">
                          {item}
                        </div>
                      ))
                    ) : (
                      <EmptyState title="No weaknesses" message="Weaknesses will appear when resume is parsed." />
                    )}
                  </div>
                </div>
              </div>
            </SectionCard>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <SectionCard title="Parsed Projects" eyebrow="Resume content">
              {resume.projects.length ? (
                <div className="space-y-3">
                  {resume.projects.map((project) => (
                    <div key={project} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-white">
                      📌 {project}
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState title="No projects detected" message="Project details from your resume will appear here." />
              )}
            </SectionCard>

            <SectionCard title="Certifications & Experience" eyebrow="Resume content">
              <div className="space-y-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">Certifications</p>
                  {resume.certifications.length ? (
                    <div className="space-y-2">
                      {resume.certifications.map((cert) => (
                        <div key={cert} className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-slate-200">
                          🏆 {cert}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">No certifications parsed yet.</p>
                  )}
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">Work / Internship Experience</p>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
                    {resume.experience || 'No formal experience recorded yet.'}
                  </div>
                </div>
              </div>
            </SectionCard>
          </section>
        </>
      )}
    </div>
  );
}
