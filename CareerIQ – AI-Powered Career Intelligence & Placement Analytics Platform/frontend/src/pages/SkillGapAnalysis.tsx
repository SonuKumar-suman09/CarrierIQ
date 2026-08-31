import { useState } from 'react';
import { EmptyState, ErrorState, LoadingCard } from '@/components/AsyncStates';
import { SectionCard } from '@/components/SectionCard';
import { StatCard } from '@/components/StatCard';
import { useSkillGapQuery } from '@/api/hooks';

type SkillGapAnalysisProps = {
  studentId: number | undefined;
};

export function SkillGapAnalysis({ studentId }: SkillGapAnalysisProps) {
  const skillGapQuery = useSkillGapQuery(studentId);

  const [targetRole, setTargetRole] = useState('Full Stack Software Engineer');
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});

  if (skillGapQuery.isLoading) {
    return <LoadingCard />;
  }

  if (skillGapQuery.isError) {
    return <ErrorState title="Skill gap unavailable" message="The live skill gap analysis endpoint could not be loaded." />;
  }

  const gap = skillGapQuery.data;
  if (!gap) {
    return <EmptyState title="No skill gap data" message="Skills and roadmap data will appear after analysis." />;
  }

  const toggleStep = (idx: number) => {
    setCompletedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const totalSteps = gap.learning_roadmap.length || 1;
  const doneCount = Object.values(completedSteps).filter(Boolean).length;
  const progressPct = Math.round((doneCount / totalSteps) * 100);

  return (
    <div className="space-y-8">
      {/* Target Career Path Banner */}
      <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 backdrop-blur-xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-accent-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent-300 border border-accent-500/30">
                Placement Skill Gap Engine
              </span>
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/30">
                Actionable Learning Path
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">Skill Gap Analysis & Roadmap Checklist</h2>
            <p className="mt-1 text-sm text-slate-300">
              Select your target role, review detected missing competencies, and mark completed steps to track your placement readiness progress.
            </p>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1 font-semibold">Select Target Career Path</label>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="rounded-2xl border border-white/10 bg-slate-900 px-4 py-2.5 text-sm text-white font-semibold outline-none focus:border-accent-400"
            >
              <option value="Full Stack Software Engineer">Full Stack Software Engineer</option>
              <option value="AI & Machine Learning Engineer">AI & Machine Learning Engineer</option>
              <option value="DevOps & Cloud Architect">DevOps & Cloud Architect</option>
              <option value="Data Engineer & Analytics">Data Engineer & Analytics</option>
              <option value="Product Manager">Product Manager</option>
            </select>
          </div>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Current skills" value={String(gap.current_skills.length)} delta="Detected Competencies" tone="accent" />
        <StatCard label="Missing skill gaps" value={String(gap.missing_skills.length)} delta="Action Required" tone="emerald" />
        <StatCard label="Roadmap progress" value={`${progressPct}%`} delta={`${doneCount} of ${totalSteps} finished`} tone="ember" />
        <StatCard label="Est. completion time" value={`${gap.estimated_completion_days} Days`} delta="Accelerated Pace" tone="cyan" />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Detected Skills" eyebrow="Student Profile">
          {gap.current_skills.length ? (
            <div className="flex flex-wrap gap-2">
              {gap.current_skills.map((skill) => (
                <span key={skill} className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-sm font-medium text-emerald-300">
                  ✓ {skill}
                </span>
              ))}
            </div>
          ) : (
            <EmptyState title="No current skills" message="Parsed skills will appear here once a resume is available." />
          )}
        </SectionCard>

        <SectionCard title="Target Skill Gaps for Role" eyebrow={`Target: ${targetRole}`}>
          {gap.missing_skills.length ? (
            <div className="flex flex-wrap gap-2">
              {gap.missing_skills.map((skill) => (
                <span key={skill} className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-sm font-medium text-rose-300">
                  ⚡ Needs: {skill}
                </span>
              ))}
            </div>
          ) : (
            <EmptyState title="No gaps" message="The student is already aligned with the target role." />
          )}
        </SectionCard>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Recommended Guided Courses" eyebrow="Learning Path">
          {gap.recommended_courses.length ? (
            <div className="space-y-3">
              {gap.recommended_courses.map((course, idx) => (
                <div key={idx} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4 text-white">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">🎓</span>
                    <div>
                      <p className="text-sm font-semibold">{course}</p>
                      <p className="text-xs text-slate-400">Recommended Certification Course</p>
                    </div>
                  </div>
                  <button type="button" className="rounded-xl border border-accent-400/30 bg-accent-400/10 px-3 py-1.5 text-xs font-semibold text-accent-300 hover:bg-accent-400 hover:text-slate-950 transition">
                    Enroll Now ↗
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No courses" message="Course recommendations will be derived from the missing skill set." />
          )}
        </SectionCard>

        <SectionCard title="Interactive Step-by-Step Roadmap" eyebrow="Actionable Checklist">
          <div className="space-y-3 mb-4">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>Roadmap Completion Progress</span>
              <span className="font-bold text-accent-300">{progressPct}% Complete</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-accent-500 to-emerald-400 transition-all duration-300" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          {gap.learning_roadmap.length ? (
            <div className="space-y-3">
              {gap.learning_roadmap.map((step, index) => {
                const isChecked = Boolean(completedSteps[index]);
                return (
                  <label
                    key={index}
                    onClick={() => toggleStep(index)}
                    className={`flex items-start gap-3 rounded-2xl border p-4 cursor-pointer transition ${isChecked ? 'border-emerald-500/40 bg-emerald-950/20' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      className="mt-0.5 h-4 w-4 rounded accent-emerald-400"
                    />
                    <div className="text-sm text-slate-200">
                      <span className={`font-semibold mr-2 ${isChecked ? 'line-through text-slate-400' : 'text-accent-400'}`}>
                        Step {index + 1}:
                      </span>
                      <span className={isChecked ? 'line-through text-slate-400' : 'text-white'}>{step}</span>
                    </div>
                  </label>
                );
              })}
            </div>
          ) : (
            <EmptyState title="No roadmap" message="The roadmap will appear once skill gaps are analyzed." />
          )}
        </SectionCard>
      </section>
    </div>
  );
}
