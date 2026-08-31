import { Charts } from '@/components/Charts';
import { EmptyState, ErrorState, LoadingCard } from '@/components/AsyncStates';
import { SectionCard } from '@/components/SectionCard';
import { StatCard } from '@/components/StatCard';
import { useDashboardQuery, useLiveFeedQuery } from '@/api/hooks';

export function Dashboard() {
  const dashboardQuery = useDashboardQuery();
  const liveFeedQuery = useLiveFeedQuery();

  if (dashboardQuery.isLoading) {
    return <LoadingCard />;
  }

  if (dashboardQuery.isError) {
    return <ErrorState title="Dashboard unavailable" message="The live dashboard endpoint could not be loaded." />;
  }

  const dashboard = dashboardQuery.data;
  if (!dashboard) {
    return <EmptyState title="No dashboard data" message="There are no analytics records available yet." />;
  }

  const liveEvents = liveFeedQuery.data ?? [];

  return (
    <div className="space-y-8">
      {/* 📍 HERO BANNER */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-900 via-slate-900/90 to-indigo-950/80 p-6 sm:p-8 shadow-2xl backdrop-blur-2xl">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-cyan-400 animate-ping" />
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-400 font-bold">Real-Time Intelligence Engine</p>
            </div>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              Placement Command Cockpit
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base leading-relaxed">
              Real-time candidate readiness analytics, skill distributions, AI mock interview scores, and corporate hiring partner match rates across batch cohorts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-center backdrop-blur-md shadow-lg">
              <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Placement Target</p>
              <p className="text-xl font-black text-cyan-400">95% Goal</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-center backdrop-blur-md shadow-lg">
              <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Highest Package</p>
              <p className="text-xl font-black text-emerald-400">45.0 LPA</p>
            </div>
          </div>
        </div>
      </div>

      {/* 📍 PRIMARY STAT CARDS */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Placement Rate" value={`${dashboard.placement_percentage.toFixed(0)}%`} delta={`${dashboard.placed_students} of ${dashboard.total_students} Placed`} tone="cyan" icon="🚀" />
        <StatCard label="Average CGPA" value={dashboard.average_cgpa.toFixed(2)} delta="Cohort Batch Average" tone="emerald" icon="🎓" />
        <StatCard label="Average Resume Score" value={`${dashboard.average_resume_score.toFixed(0)}/100`} delta={`${dashboard.average_aptitude_score.toFixed(0)} Aptitude Avg`} tone="ember" icon="📄" />
        <StatCard label="Average Coding Score" value={`${dashboard.average_coding_score.toFixed(0)}/100`} delta={`${dashboard.average_interview_score.toFixed(0)} Interview Avg`} tone="indigo" icon="💻" />
      </section>

      {/* 📍 MAIN ANALYTICS COCKPIT CHARTS */}
      <SectionCard title="Batch Placement Analytics Cockpit" eyebrow="Real-Time Visual Metrics">
        <Charts metrics={dashboard} />
      </SectionCard>

      {/* 📍 LIVE ACTIVITY STREAM & DEPARTMENT BREAKDOWN */}
      <section className="grid gap-6 lg:grid-cols-3">
        {/* Real-time Activity Ticker */}
        <div className="lg:col-span-1 rounded-3xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-cyan-400 font-bold">Live Stream</p>
                <h3 className="text-lg font-bold text-white">Platform Activity Stream</h3>
              </div>
              <span className="flex h-3 w-3 rounded-full bg-emerald-500 animate-ping" />
            </div>

            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {liveEvents.map((evt) => (
                <div key={evt.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5 transition hover:border-slate-700">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-semibold text-cyan-400">{evt.event_type}</span>
                    <span>{evt.timestamp}</span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-white">{evt.student_name}</p>
                  <p className="mt-0.5 text-xs text-slate-300">{evt.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Skills & Hiring Partners */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <SectionCard title="Top Technical Skills" eyebrow="Candidate Skill Matrix">
              <div className="space-y-2.5">
                {dashboard.top_skills.length ? (
                  dashboard.top_skills.map((item) => (
                    <div key={item.name} className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/60 px-4 py-2.5">
                      <p className="text-sm font-bold text-white capitalize">{item.name}</p>
                      <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-300 border border-cyan-500/20">
                        {item.value} Candidates
                      </span>
                    </div>
                  ))
                ) : (
                  <EmptyState title="No skill data" message="Skill distribution will appear when resumes are parsed." />
                )}
              </div>
            </SectionCard>

            <SectionCard title="Top Target Hiring Partners" eyebrow="Placement Engine">
              <div className="space-y-2.5">
                {dashboard.top_companies.length ? (
                  dashboard.top_companies.map((item) => (
                    <div key={item.name} className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/60 px-4 py-2.5">
                      <p className="text-sm font-bold text-white">{item.name}</p>
                      <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-300 border border-emerald-500/20">
                        {item.value} Matches
                      </span>
                    </div>
                  ))
                ) : (
                  <EmptyState title="No company data" message="Company distribution will appear when recommendations are generated." />
                )}
              </div>
            </SectionCard>
          </div>

          {/* Department Placement Breakdown */}
          <SectionCard title="Department Placement Rates" eyebrow="Academic Analytics">
            <div className="grid gap-4 sm:grid-cols-2">
              {dashboard.department_wise_placements.map((dept) => (
                <div key={dept.department} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-white text-sm">{dept.department}</p>
                    <span className="text-sm font-black text-emerald-400">{dept.placement_rate}% Placed</span>
                  </div>
                  <div className="mt-3 h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-500"
                      style={{ width: `${dept.placement_rate}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-400">{dept.placed_students} of {dept.total_students} Candidates Placed</p>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      </section>
    </div>
  );
}
