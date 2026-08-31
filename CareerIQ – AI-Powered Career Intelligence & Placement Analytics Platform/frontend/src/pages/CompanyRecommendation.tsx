import { useState } from 'react';
import { EmptyState, ErrorState, LoadingCard } from '@/components/AsyncStates';
import { SectionCard } from '@/components/SectionCard';
import { StatCard } from '@/components/StatCard';
import { useCompanyRecommendationsQuery } from '@/api/hooks';

type CompanyRecommendationProps = {
  studentId: number | undefined;
};

export function CompanyRecommendation({ studentId }: CompanyRecommendationProps) {
  const recommendationQuery = useCompanyRecommendationsQuery(studentId);

  const [appliedCompanies, setAppliedCompanies] = useState<Record<string, boolean>>({});
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);

  if (recommendationQuery.isLoading) {
    return <LoadingCard />;
  }

  if (recommendationQuery.isError) {
    return <ErrorState title="Company recommendations unavailable" message="The live recommendation endpoint could not be loaded." />;
  }

  const recommendation = recommendationQuery.data;
  if (!recommendation) {
    return <EmptyState title="No recommendations" message="Recommended companies will appear after the backend scores the profile." />;
  }

  const handleApply = (company: string) => {
    setAppliedCompanies((prev) => ({ ...prev, [company]: true }));
  };

  const getCompanyDetails = (name: string) => {
    const map: Record<string, { role: string; package: string; rounds: string[]; logo: string }> = {
      Google: { role: 'Software Engineer (L3)', package: '32.5 LPA', rounds: ['Resume Screening', 'Coding Test (2 DSA Problems)', '3x Technical Rounds', 'Googliness Round'], logo: '🌐' },
      Microsoft: { role: 'Software Development Engineer', package: '28.0 LPA', rounds: ['Online Assessment', 'System Design Round', 'Problem Solving Round', 'AA Round'], logo: '💻' },
      Amazon: { role: 'SDE-1', package: '26.5 LPA', rounds: ['OA (2 Coding + Work Simulation)', 'Technical Round 1', 'Technical Round 2', 'Bar Raiser Round'], logo: '📦' },
      Stripe: { role: 'Backend Engineer', package: '38.0 LPA', rounds: ['Technical Screening', 'Bug Squash Challenge', 'System Architecture', 'Culture Fit'], logo: '💳' },
      Adobe: { role: 'Member of Technical Staff', package: '22.0 LPA', rounds: ['Coding Test', 'Algorithmic Round', 'Design Round'], logo: '🎨' },
    };

    return map[name] || { role: 'Full Stack Engineer', package: '18.0 LPA', rounds: ['Online Test', 'Technical Round 1', 'HR Round'], logo: '🏢' };
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 backdrop-blur-xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-accent-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent-300 border border-accent-500/30">
                AI Matching Engine
              </span>
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/30">
                Real-Time Eligibility Matrix
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">Corporate Placement Opportunities & Recommendations</h2>
            <p className="mt-1 text-sm text-slate-300">
              Personalized company recommendations based on technical skills, CGPA cutoffs, and coding performance.
            </p>
          </div>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Recommended Companies" value={String(recommendation.recommended_companies.length)} delta="Matched Tier 1/2" tone="accent" />
        <StatCard label="Avg Fit Score" value={`${(recommendation.eligibility_score.reduce((a, b) => a + b, 0) / (recommendation.eligibility_score.length || 1)).toFixed(0)}%`} delta="Eligibility Rating" tone="emerald" />
        <StatCard label="Applied Applications" value={String(Object.keys(appliedCompanies).length)} delta="Tracked Status" tone="ember" />
        <StatCard label="Highest Package Offer" value="38.0 LPA" delta="Stripe Tier" tone="cyan" />
      </section>

      <SectionCard title="Recommended Target Hiring Partners" eyebrow="Placement Portal">
        {recommendation.recommended_companies.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recommendation.recommended_companies.map((company, index) => {
              const elScore = recommendation.eligibility_score[index] ?? 85;
              const missing = recommendation.missing_skills[index] ?? [];
              const info = getCompanyDetails(company);
              const isApplied = Boolean(appliedCompanies[company]);

              return (
                <div key={company} className="rounded-3xl border border-white/10 bg-white/5 p-6 flex flex-col justify-between transition hover:border-accent-500/40 hover:bg-white/10">
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{info.logo}</span>
                        <div>
                          <h4 className="font-bold text-white text-lg">{company}</h4>
                          <p className="text-xs text-slate-400 font-medium">{info.role}</p>
                        </div>
                      </div>
                      <span className="rounded-full bg-accent-500/20 px-3 py-1 text-xs font-bold text-accent-300 border border-accent-500/30">
                        {elScore.toFixed(0)}% Fit
                      </span>
                    </div>

                    <div className="mt-4 space-y-2">
                      <div className="flex justify-between text-xs text-slate-300">
                        <span>Offered CTC Package</span>
                        <span className="font-bold text-emerald-400">{info.package}</span>
                      </div>
                      <div className="flex justify-between text-xs text-slate-300">
                        <span>Eligibility Rank</span>
                        <span className="font-semibold text-slate-200">Priority #{recommendation.priority_rank[index]}</span>
                      </div>
                    </div>

                    {missing.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-white/10">
                        <p className="text-xs text-rose-400 font-semibold">Missing Skill Gaps:</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {missing.map((sk) => (
                            <span key={sk} className="rounded-lg bg-rose-500/10 px-2 py-0.5 text-[11px] text-rose-300 border border-rose-500/20">
                              {sk}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex items-center gap-2 pt-3 border-t border-white/10">
                    <button
                      onClick={() => setSelectedCompany(company)}
                      type="button"
                      className="w-1/2 rounded-2xl border border-white/20 bg-white/5 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition"
                    >
                      📋 Interview Prep
                    </button>

                    <button
                      onClick={() => handleApply(company)}
                      disabled={isApplied}
                      type="button"
                      className={`w-1/2 rounded-2xl py-2.5 text-xs font-bold transition ${isApplied ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-accent-500 text-slate-950 hover:bg-accent-400 shadow-lg shadow-accent-500/20'}`}
                    >
                      {isApplied ? '✓ Applied' : '⚡ Apply Now'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState title="No recommendations" message="Recommendations will appear after the backend evaluates company fit." />
        )}
      </SectionCard>

      {/* Prep Cheat Sheet Modal */}
      {selectedCompany && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
          <div className="w-full max-w-xl rounded-3xl border border-white/20 bg-slate-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-accent-400">AI Interview Cheat Sheet</span>
                <h3 className="text-2xl font-bold text-white">{selectedCompany} Placement Guide</h3>
              </div>
              <button
                onClick={() => setSelectedCompany(null)}
                className="rounded-full border border-white/10 p-2 text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {(() => {
              const details = getCompanyDetails(selectedCompany);
              return (
                <div className="space-y-4 text-sm text-slate-200">
                  <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                    <p className="font-semibold text-white">Offered CTC & Role:</p>
                    <p className="text-accent-300 font-bold text-lg">{details.role} — {details.package}</p>
                  </div>

                  <div>
                    <p className="font-semibold text-white mb-2">Selection Rounds Workflow:</p>
                    <div className="space-y-2">
                      {details.rounds.map((rnd, idx) => (
                        <div key={idx} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3 text-xs">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-500/20 text-accent-300 font-bold">
                            {idx + 1}
                          </span>
                          <span>{rnd}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4 text-xs">
                    <p className="font-bold text-emerald-400 mb-1">💡 Top Preparation Advice:</p>
                    <p>Focus on Data Structures (Trees, Graphs, DP), System Design trade-offs, and clear communication when presenting your technical projects.</p>
                  </div>
                </div>
              );
            })()}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedCompany(null)}
                className="rounded-xl bg-accent-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-accent-400"
              >
                Close Guide
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
