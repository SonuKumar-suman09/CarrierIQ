import { useEffect, useState } from 'react';
import { EmptyState, ErrorState, LoadingCard } from '@/components/AsyncStates';
import { SectionCard } from '@/components/SectionCard';
import { StatCard } from '@/components/StatCard';
import { usePlacementPredictionQuery, useSimulatePredictionMutation } from '@/api/hooks';
import { SimulatePredictionResult } from '@/api/client';

type PlacementPredictionProps = {
  studentId: number | undefined;
};

export function PlacementPrediction({ studentId }: PlacementPredictionProps) {
  const predictionQuery = usePlacementPredictionQuery(studentId);
  const simulateMutation = useSimulatePredictionMutation();

  const [mode, setMode] = useState<'live' | 'simulator'>('live');

  // Sliders state
  const [cgpa, setCgpa] = useState(8.2);
  const [coding, setCoding] = useState(78);
  const [aptitude, setAptitude] = useState(80);
  const [resume, setResume] = useState(82);
  const [projects, setProjects] = useState(3);
  const [internship, setInternship] = useState(true);
  const [attendance, setAttendance] = useState(90);

  const [simResult, setSimResult] = useState<SimulatePredictionResult | null>(null);

  // Recalculate simulation live on slider changes
  useEffect(() => {
    simulateMutation.mutate(
      {
        cgpa,
        coding_score: coding,
        aptitude_score: aptitude,
        resume_score: resume,
        projects,
        internship,
        attendance,
      },
      {
        onSuccess: (data) => setSimResult(data),
      }
    );
  }, [cgpa, coding, aptitude, resume, projects, internship, attendance]);

  if (predictionQuery.isLoading) {
    return <LoadingCard />;
  }

  if (predictionQuery.isError) {
    return <ErrorState title="Prediction unavailable" message="The live placement prediction endpoint could not be loaded." />;
  }

  const prediction = predictionQuery.data;

  return (
    <div className="space-y-8">
      {/* Interactive Header with Mode Toggle */}
      <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 backdrop-blur-xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-accent-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent-300 border border-accent-500/30">
                Machine Learning AI Model
              </span>
              <span className="rounded-full bg-purple-500/20 px-3 py-1 text-xs font-semibold text-purple-300 border border-purple-500/30">
                XGBoost + Neural Classifier
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">Placement Probability & What-If Simulator</h2>
            <p className="mt-1 text-sm text-slate-300">
              Analyze your current placement readiness or drag parameters in real-time to simulate how improving CGPA, coding, or internships impacts your career trajectory.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setMode('live')}
              type="button"
              className={`rounded-2xl px-5 py-2.5 text-sm font-semibold transition ${mode === 'live' ? 'bg-accent-400 text-slate-950 shadow-lg shadow-accent-400/20' : 'bg-white/5 text-slate-200 hover:bg-white/10'}`}
            >
              Current Profile
            </button>
            <button
              onClick={() => setMode('simulator')}
              type="button"
              className={`rounded-2xl px-5 py-2.5 text-sm font-semibold transition ${mode === 'simulator' ? 'bg-accent-400 text-slate-950 shadow-lg shadow-accent-400/20' : 'bg-white/5 text-slate-200 hover:bg-white/10'}`}
            >
              🎛️ Live What-If Simulator
            </button>
          </div>
        </div>
      </div>

      {mode === 'live' && prediction ? (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Placement Probability" value={`${prediction.placement_probability.toFixed(0)}%`} delta="Live AI Score" tone="accent" />
            <StatCard label="Expected CTC Package" value={`${prediction.expected_package.toFixed(1)} LPA`} delta="Estimated Salary" tone="emerald" />
            <StatCard label="Model Confidence" value={`${prediction.confidence.toFixed(0)}%`} delta="Feature Match" tone="ember" />
            <StatCard label="Top Matched Company" value={prediction.predicted_company || 'Pending'} delta="Tier Match" tone="cyan" />
          </section>

          <SectionCard title="Current Profile Breakdown" eyebrow="ML Features">
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-6 space-y-4">
                <h4 className="font-bold text-white text-lg">Probability Score Indicator</h4>
                <div className="relative flex items-center justify-center py-6">
                  <div className="h-44 w-44 rounded-full border-8 border-accent-400/30 flex items-center justify-center bg-accent-500/10 shadow-2xl">
                    <div className="text-center">
                      <p className="text-4xl font-extrabold text-white">{prediction.placement_probability.toFixed(0)}%</p>
                      <p className="text-xs uppercase tracking-wider text-accent-300 mt-1 font-semibold">Placement Fit</p>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-center text-slate-300">
                  Based on current CGPA, resume quality, coding metrics, and aptitude performance.
                </p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-6 space-y-4">
                <h4 className="font-bold text-white text-lg">Placement Insights</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                    <span className="text-slate-300 font-medium">Recommended Target Company</span>
                    <span className="font-bold text-accent-300">{prediction.predicted_company || 'Tier 1/2 Tech'}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                    <span className="text-slate-300 font-medium">Estimated Starting Package</span>
                    <span className="font-bold text-emerald-400">{prediction.expected_package.toFixed(1)} LPA</span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                    <span className="text-slate-300 font-medium">Model Precision</span>
                    <span className="font-bold text-purple-300">{prediction.confidence.toFixed(0)}% Match</span>
                  </div>
                </div>
              </div>
            </div>
          </SectionCard>
        </>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Sliders Form Controls */}
          <div className="lg:col-span-1 space-y-5 rounded-3xl border border-white/10 bg-slate-950/80 p-6 backdrop-blur-xl">
            <h3 className="text-lg font-bold text-white flex items-center justify-between">
              <span>Simulation Controls</span>
              <span className="text-xs font-normal text-accent-400">Drag to test</span>
            </h3>

            {/* CGPA Slider */}
            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span>CGPA</span>
                <span className="font-bold text-accent-300">{cgpa.toFixed(1)} / 10.0</span>
              </div>
              <input
                type="range"
                min="5.0"
                max="10.0"
                step="0.1"
                value={cgpa}
                onChange={(e) => setCgpa(parseFloat(e.target.value))}
                className="w-full accent-accent-400 cursor-pointer"
              />
            </div>

            {/* Coding Score Slider */}
            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span>Coding Score</span>
                <span className="font-bold text-cyan-300">{coding}%</span>
              </div>
              <input
                type="range"
                min="30"
                max="100"
                value={coding}
                onChange={(e) => setCoding(parseInt(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            {/* Aptitude Score Slider */}
            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span>Aptitude Score</span>
                <span className="font-bold text-purple-300">{aptitude}%</span>
              </div>
              <input
                type="range"
                min="30"
                max="100"
                value={aptitude}
                onChange={(e) => setAptitude(parseInt(e.target.value))}
                className="w-full accent-purple-400 cursor-pointer"
              />
            </div>

            {/* Resume Score Slider */}
            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span>Resume ATS Score</span>
                <span className="font-bold text-emerald-300">{resume}%</span>
              </div>
              <input
                type="range"
                min="30"
                max="100"
                value={resume}
                onChange={(e) => setResume(parseInt(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />
            </div>

            {/* Projects Count Slider */}
            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span>Completed Projects</span>
                <span className="font-bold text-ember-300">{projects} Projects</span>
              </div>
              <input
                type="range"
                min="0"
                max="6"
                value={projects}
                onChange={(e) => setProjects(parseInt(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            {/* Internship Checkbox */}
            <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <span>Completed Internship</span>
              <input
                type="checkbox"
                checked={internship}
                onChange={(e) => setInternship(e.target.checked)}
                className="h-4 w-4 rounded accent-accent-400"
              />
            </label>
          </div>

          {/* Real-time Output Display */}
          <div className="lg:col-span-2 space-y-6">
            {simResult ? (
              <>
                <section className="grid gap-4 sm:grid-cols-3">
                  <StatCard label="Simulated Probability" value={`${simResult.placement_probability.toFixed(0)}%`} delta="Real-time calculation" tone="accent" />
                  <StatCard label="Est. Salary CTC" value={`${simResult.expected_package.toFixed(1)} LPA`} delta={simResult.tier} tone="emerald" />
                  <StatCard label="Placement Tier" value={simResult.tier} delta="Market Benchmark" tone="cyan" />
                </section>

                <SectionCard title="Target Company & Recommendations" eyebrow="Real-time ML Output">
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-accent-500/30 bg-accent-950/20 p-5">
                      <p className="text-xs uppercase tracking-wider text-accent-400 font-semibold">Predicted Company Target</p>
                      <h4 className="text-2xl font-bold text-white mt-1">{simResult.predicted_company}</h4>
                      <p className="text-xs text-slate-300 mt-1">Expected package tier: <span className="font-bold text-emerald-400">{simResult.expected_package.toFixed(1)} LPA</span></p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">💡 AI Optimization Steps to Next Tier</p>
                      <div className="space-y-2">
                        {simResult.recommendations.map((rec, idx) => (
                          <div key={idx} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5 text-sm text-slate-200">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-500/20 text-xs font-bold text-accent-300">
                              {idx + 1}
                            </span>
                            <span>{rec}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </SectionCard>
              </>
            ) : (
              <LoadingCard />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
