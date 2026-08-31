import { useState } from 'react';
import { useCreateStudentMutation, useStudentsQuery } from '@/api/hooks';
import { SectionCard } from '@/components/SectionCard';
import { StatCard } from '@/components/StatCard';
import { EmptyState, LoadingCard } from '@/components/AsyncStates';

export function AdminPortal() {
  const studentsQuery = useStudentsQuery();
  const createStudentMutation = useCreateStudentMutation();

  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [dept, setDept] = useState('Computer Science');
  const [cgpa, setCgpa] = useState('8.5');
  const [comm, setComm] = useState('85');
  const [att, setAtt] = useState('90');
  const [search, setSearch] = useState('');

  if (studentsQuery.isLoading) return <LoadingCard />;

  const students = studentsQuery.data ?? [];
  const filteredStudents = students.filter(
    (s) =>
      s.full_name.toLowerCase().includes(search.toLowerCase()) ||
      s.student_code.toLowerCase().includes(search.toLowerCase()) ||
      (s.department && s.department.toLowerCase().includes(search.toLowerCase()))
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    createStudentMutation.mutate(
      {
        full_name: name,
        email: email,
        department: dept,
        cgpa: parseFloat(cgpa) || 0,
        communication_score: parseFloat(comm) || 0,
        attendance: parseFloat(att) || 0,
      },
      {
        onSuccess: () => {
          setShowModal(false);
          setName('');
          setEmail('');
        },
      }
    );
  };

  const exportCSV = () => {
    const headers = 'ID,Code,Name,Department,CGPA,CommunicationScore,Attendance\n';
    const rows = students.map((s) => `${s.id},${s.student_code},"${s.full_name}","${s.department || ''}",${s.cgpa},${s.communication_score},${s.attendance}`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `careeriq_placement_batch_report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="rounded-3xl border border-accent-500/20 bg-gradient-to-r from-accent-950/40 via-slate-900/60 to-purple-950/30 p-6 backdrop-blur-xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-accent-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent-300 border border-accent-500/30">
                Placement Officer Console
              </span>
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/30">
                Live Batch Monitor
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">Batch Analytics & Placement Cell Admin</h2>
            <p className="mt-1 text-sm text-slate-300">
              Manage student cohorts, monitor placement risk radar, run batch AI evaluations, and export official reports.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={exportCSV}
              type="button"
              className="rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-white/20"
            >
              📥 Export Batch CSV
            </button>
            <button
              onClick={() => setShowModal(true)}
              type="button"
              className="rounded-2xl bg-accent-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-accent-500/20 transition hover:bg-accent-400"
            >
              ➕ Register Student
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Cohort Size" value={String(students.length)} delta="Registered candidates" tone="accent" />
        <StatCard
          label="Top Performers (CGPA > 8.5)"
          value={String(students.filter((s) => s.cgpa >= 8.5).length)}
          delta={`${((students.filter((s) => s.cgpa >= 8.5).length / (students.length || 1)) * 100).toFixed(0)}% of batch`}
          tone="emerald"
        />
        <StatCard
          label="Risk Radar (< 7.0 CGPA)"
          value={String(students.filter((s) => s.cgpa < 7.0).length)}
          delta="Requires mentoring"
          tone="ember"
        />
        <StatCard
          label="Avg Communication Score"
          value={(students.reduce((acc, s) => acc + s.communication_score, 0) / (students.length || 1)).toFixed(1)}
          delta="Out of 100"
          tone="cyan"
        />
      </section>

      {/* Student Roster Table */}
      <SectionCard title="Student Directory & Readiness Status" eyebrow="Placement Cell Management">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="text"
            placeholder="Search by student name, code, or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-2.5 text-sm text-white placeholder-slate-400 outline-none sm:w-80"
          />
          <p className="text-xs text-slate-400">Showing {filteredStudents.length} of {students.length} students</p>
        </div>

        {filteredStudents.length ? (
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/5">
            <table className="w-full text-left text-sm text-slate-200">
              <thead className="border-b border-white/10 bg-slate-950/70 text-xs font-semibold uppercase text-slate-300">
                <tr>
                  <th className="px-4 py-3.5">Code</th>
                  <th className="px-4 py-3.5">Student Name</th>
                  <th className="px-4 py-3.5">Department</th>
                  <th className="px-4 py-3.5">CGPA</th>
                  <th className="px-4 py-3.5">Comm. Score</th>
                  <th className="px-4 py-3.5">Attendance</th>
                  <th className="px-4 py-3.5">Readiness</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredStudents.map((s) => {
                  const readiness = s.cgpa >= 8.0 && s.communication_score >= 75 ? 'High' : s.cgpa >= 7.0 ? 'Medium' : 'Needs Support';
                  const badgeStyle =
                    readiness === 'High'
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                      : readiness === 'Medium'
                      ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
                      : 'bg-rose-500/20 text-rose-400 border-rose-500/30';
                  return (
                    <tr key={s.id} className="transition hover:bg-white/5">
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-accent-300">{s.student_code}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-medium text-white">{s.full_name}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-300">{s.department || 'N/A'}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-white">{s.cgpa.toFixed(2)}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-300">{s.communication_score.toFixed(0)} / 100</td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-300">{s.attendance.toFixed(0)}%</td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeStyle}`}>
                          {readiness}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No students found" message="Try searching with a different term." />
        )}
      </SectionCard>

      {/* Modal for Student Registration */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-3xl border border-white/20 bg-slate-900 p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-white">Register New Student</h3>
            <p className="mt-1 text-xs text-slate-400">Add a new student profile to the placement intelligence database.</p>

            <form onSubmit={handleCreate} className="mt-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-4 py-2.5 text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rahul@college.edu"
                  className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-4 py-2.5 text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Department</label>
                  <select
                    value={dept}
                    onChange={(e) => setDept(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2.5 text-white outline-none"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Electronics & Comm.">Electronics & Comm.</option>
                    <option value="Data Science & AI">Data Science & AI</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">CGPA (0 - 10)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={cgpa}
                    onChange={(e) => setCgpa(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-4 py-2.5 text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Communication (0 - 100)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={comm}
                    onChange={(e) => setComm(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-4 py-2.5 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Attendance %</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={att}
                    onChange={(e) => setAtt(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-4 py-2.5 text-white outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-white/10 px-4 py-2 text-slate-300 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createStudentMutation.isPending}
                  className="rounded-xl bg-accent-500 px-5 py-2 font-semibold text-slate-950 hover:bg-accent-400"
                >
                  {createStudentMutation.isPending ? 'Saving...' : 'Register Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
