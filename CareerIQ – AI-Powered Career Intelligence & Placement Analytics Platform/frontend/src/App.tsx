import { useEffect, useState } from 'react';

import { useStudentsQuery } from '@/api/hooks';
import { AuthModal } from '@/components/AuthModal';
import { AdminPortal } from '@/pages/AdminPortal';
import { AssessmentHub } from '@/pages/AssessmentHub';
import { CodingAnalytics } from '@/pages/CodingAnalytics';
import { CompanyRecommendation } from '@/pages/CompanyRecommendation';
import { Dashboard } from '@/pages/Dashboard';
import { InterviewAnalytics } from '@/pages/InterviewAnalytics';
import { PlacementPrediction } from '@/pages/PlacementPrediction';
import { ResumeAnalyzer } from '@/pages/ResumeAnalyzer';
import { SkillGapAnalysis } from '@/pages/SkillGapAnalysis';
import { StudentProfile } from '@/pages/StudentProfile';

import { QuestionBankPage } from '@/pages/QuestionBankPage';
import { SqlPracticePage } from '@/pages/SqlPracticePage';
import { WrongQuestionsPage } from '@/pages/WrongQuestionsPage';

type PageKey =
  | 'dashboard'
  | 'profile'
  | 'resume'
  | 'skills'
  | 'questionbank'
  | 'sqlpractice'
  | 'wrongquestions'
  | 'prediction'
  | 'coding'
  | 'interview'
  | 'recommendations'
  | 'testseries'
  | 'admin';

const navItems: Array<{ key: PageKey; label: string; icon: string }> = [
  { key: 'dashboard', label: 'Dashboard', icon: '📊' },
  { key: 'questionbank', label: '3000+ Question Bank', icon: '📚' },
  { key: 'sqlpractice', label: 'SQL Sandbox', icon: '🗄️' },
  { key: 'wrongquestions', label: 'Wrong Questions Notebook', icon: '📓' },
  { key: 'profile', label: 'Student Profile', icon: '👤' },
  { key: 'resume', label: 'Resume Analyzer', icon: '📄' },
  { key: 'skills', label: 'Skill Gap', icon: '🎯' },
  { key: 'prediction', label: 'What-If Simulator', icon: '⚡' },
  { key: 'coding', label: 'Coding Sandbox', icon: '💻' },
  { key: 'interview', label: 'AI Mock Interview', icon: '🎙️' },
  { key: 'testseries', label: 'Company Test Series', icon: '📝' },
  { key: 'recommendations', label: 'Company Match', icon: '🏢' },
  { key: 'admin', label: 'Admin Console', icon: '⚙️' },
];

export default function App() {
  const [page, setPage] = useState<PageKey>('dashboard');
  const [studentId, setStudentId] = useState<number | undefined>();
  const [searchQuery, setSearchQuery] = useState('');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const [currentUser, setCurrentUser] = useState<{
    name: string;
    email: string;
    role: string;
    avatarUrl?: string;
  } | null>({
    name: 'Sonu Kumar',
    email: 'sonu.kumar@careeriq.local',
    role: 'Student Candidate',
  });

  const studentsQuery = useStudentsQuery();

  useEffect(() => {
    if (!studentId && studentsQuery.data?.length) {
      setStudentId(studentsQuery.data[0].id);
    }
  }, [studentId, studentsQuery.data]);

  const activeStudent = studentsQuery.data?.find((student) => student.id === studentId) ?? studentsQuery.data?.[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 antialiased flex flex-col justify-between selection:bg-cyan-500/30">
      
      {/* 📍 REALISTIC PROFESSIONAL STICKY HEADER NAVBAR */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-2xl shadow-xl shadow-black/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            
            {/* Left: Brand Identity Logo */}
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setPage('dashboard')}>
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 via-cyan-500 to-emerald-400 p-0.5 shadow-lg shadow-indigo-500/20">
                <div className="flex h-full w-full items-center justify-center rounded-[0.85rem] bg-slate-950 text-base font-extrabold text-cyan-400">
                  IQ
                </div>
              </div>
              <div className="hidden sm:block">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-extrabold tracking-tight text-white">CareerIQ</span>
                  <span className="rounded-full bg-cyan-500/10 px-2 py-0.5 text-[10px] font-bold text-cyan-400 border border-cyan-500/30">
                    ENTERPRISE 4.0
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-medium -mt-0.5">Real-Time Placement Ecosystem</p>
              </div>
            </div>

            {/* Center: Search Bar Input */}
            <div className="hidden md:flex flex-1 max-w-sm items-center">
              <div className="relative w-full">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">🔍</span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search candidate skills, metrics, tests..."
                  className="w-full rounded-2xl border border-slate-800 bg-slate-900/80 pl-9 pr-4 py-1.5 text-xs text-white placeholder-slate-400 outline-none focus:border-cyan-400 transition"
                />
              </div>
            </div>

            {/* Right: Candidate Switcher, Notifications & Auth */}
            <div className="flex items-center gap-3">
              
              {/* Candidate Switcher Dropdown */}
              <div className="hidden lg:flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs text-slate-300">
                <span className="text-slate-400 font-semibold">Candidate:</span>
                <select
                  className="bg-transparent font-bold text-cyan-300 outline-none cursor-pointer"
                  value={studentId ?? ''}
                  onChange={(e) => setStudentId(Number(e.target.value))}
                >
                  {studentsQuery.data?.map((student) => (
                    <option key={student.id} value={student.id} className="bg-slate-950 text-white">
                      {student.full_name} ({student.student_code})
                    </option>
                  ))}
                </select>
              </div>

              {/* Notification Bell */}
              <div className="relative">
                <button
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  type="button"
                  className="relative rounded-2xl border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:text-white hover:border-slate-700 transition"
                >
                  🔔
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white animate-pulse">
                    3
                  </span>
                </button>

                {isNotificationsOpen && (
                  <div className="absolute right-0 mt-3 w-80 rounded-3xl border border-slate-800 bg-slate-950 p-4 shadow-2xl z-50 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-xs font-bold text-white">Live Placement Notifications</span>
                      <span className="text-[10px] text-cyan-400 font-semibold">Real-Time Sync</span>
                    </div>
                    <div className="space-y-2 text-xs text-slate-300">
                      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-2.5">
                        <p className="font-semibold text-white">🎉 New Job Drive Posted</p>
                        <p className="text-[11px] text-slate-400">Google SDE-1 Drive open for CS batch (32.5 LPA)</p>
                      </div>
                      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-2.5">
                        <p className="font-semibold text-white">⚡ Mock Interview Graded</p>
                        <p className="text-[11px] text-slate-400">Sonu Kumar scored 94/100 in Technical System Design</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* User Account / Auth Trigger Button */}
              <button
                onClick={() => setIsAuthOpen(true)}
                type="button"
                className="flex items-center gap-2 rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-cyan-500/10 to-indigo-500/10 px-3.5 py-1.5 text-xs font-bold text-cyan-300 hover:border-cyan-400 transition shadow-lg shadow-cyan-500/10"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-400 text-slate-950 text-[10px] font-black">
                  {currentUser?.name ? currentUser.name.charAt(0) : 'S'}
                </span>
                <span className="hidden sm:inline">{currentUser ? currentUser.name : 'Sign In'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 📍 SECONDARY STICKY NAVIGATION TABS */}
        <div className="border-t border-slate-800/60 bg-slate-950/90 backdrop-blur-xl">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <nav className="flex gap-1.5 overflow-x-auto py-2.5 no-scrollbar">
              {navItems.map((item) => {
                const isActive = page === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setPage(item.key)}
                    className={`flex items-center gap-2 whitespace-nowrap rounded-2xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/25 font-bold scale-[1.02]'
                        : 'bg-slate-900/60 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800/80'
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* 📍 MAIN STRUCTURED PAGE CONTAINER WITH EQUAL PADDING */}
      <main className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 flex-1">
        {page === 'dashboard' ? <Dashboard /> : null}
        {page === 'questionbank' ? <QuestionBankPage studentId={activeStudent?.id} /> : null}
        {page === 'sqlpractice' ? <SqlPracticePage /> : null}
        {page === 'wrongquestions' ? <WrongQuestionsPage studentId={activeStudent?.id} /> : null}
        {page === 'profile' ? <StudentProfile studentId={activeStudent?.id} /> : null}
        {page === 'resume' ? <ResumeAnalyzer studentId={activeStudent?.id} /> : null}
        {page === 'skills' ? <SkillGapAnalysis studentId={activeStudent?.id} /> : null}
        {page === 'prediction' ? <PlacementPrediction studentId={activeStudent?.id} /> : null}
        {page === 'coding' ? <CodingAnalytics studentId={activeStudent?.id} /> : null}
        {page === 'interview' ? <InterviewAnalytics studentId={activeStudent?.id} /> : null}
        {page === 'testseries' ? <AssessmentHub /> : null}
        {page === 'recommendations' ? <CompanyRecommendation studentId={activeStudent?.id} /> : null}
        {page === 'admin' ? <AdminPortal /> : null}
      </main>

      {/* Auth Modal Popup */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={(user) => setCurrentUser(user)}
      />

      {/* 📍 PROFESSIONAL FOOTER */}
      <footer className="w-full border-t border-slate-800/80 bg-slate-950 py-8 backdrop-blur-2xl mt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-400 font-bold border border-cyan-500/30">
              IQ
            </div>
            <div>
              <p className="font-bold text-white text-sm">CareerIQ Enterprise Placement Ecosystem</p>
              <p className="text-[11px] text-slate-400">Real-time candidate evaluation, mock interviews & corporate recruitment platform.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-300">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" /> FastAPI 0.115</span>
            <span>⚛️ React 18 & Vite</span>
            <span>🛡️ Enterprise Security</span>
            <span>📊 Real-Time Analytics</span>
          </div>

          <p className="text-[11px]">© 2026 CareerIQ Systems Inc. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
