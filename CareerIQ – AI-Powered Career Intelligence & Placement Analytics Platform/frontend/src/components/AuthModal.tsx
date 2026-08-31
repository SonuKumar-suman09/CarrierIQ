import { useState } from 'react';

type UserProfile = {
  name: string;
  email: string;
  role: 'Student Candidate' | 'Placement Officer';
  avatarUrl?: string;
};

type AuthModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserProfile) => void;
};

export function AuthModal({ isOpen, onClose, onLoginSuccess }: AuthModalProps) {
  const [tab, setTab] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'Student Candidate' | 'Placement Officer'>('Student Candidate');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  if (!isOpen) return null;

  const handleGoogleLogin = () => {
    setIsGoogleLoading(true);
    setTimeout(() => {
      setIsGoogleLoading(false);
      onLoginSuccess({
        name: 'Sonu Kumar',
        email: 'sonu.kumar@google.com',
        role: 'Student Candidate',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      });
      onClose();
    }, 1000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLoginSuccess({
      name: fullName || (email.split('@')[0] ?? 'Candidate User'),
      email: email || 'user@careeriq.com',
      role: role,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl border border-white/20 bg-slate-950 p-6 shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-accent-400">CareerIQ Security Portal</span>
            <h3 className="text-2xl font-bold text-white mt-1">
              {tab === 'login' ? 'Account Login' : 'Create Candidate Account'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-full border border-white/10 p-2 text-slate-400 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Google OAuth Login Button */}
        <button
          onClick={handleGoogleLogin}
          disabled={isGoogleLoading}
          type="button"
          className="flex w-full items-center justify-center gap-3 rounded-2xl border border-white/15 bg-white/5 py-3 text-sm font-semibold text-white transition hover:bg-white/10 shadow-lg"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>{isGoogleLoading ? 'Connecting to Google...' : 'Sign in with Google Account'}</span>
        </button>

        <div className="relative flex items-center justify-center">
          <div className="w-full border-t border-white/10" />
          <span className="absolute bg-slate-950 px-3 text-xs text-slate-400">or continue with email</span>
        </div>

        {/* Tab switcher */}
        <div className="flex rounded-xl bg-white/5 p-1 border border-white/10">
          <button
            onClick={() => setTab('login')}
            type="button"
            className={`w-1/2 rounded-lg py-2 text-xs font-bold transition ${tab === 'login' ? 'bg-accent-400 text-slate-950 shadow' : 'text-slate-400'}`}
          >
            Sign In
          </button>
          <button
            onClick={() => setTab('signup')}
            type="button"
            className={`w-1/2 rounded-lg py-2 text-xs font-bold transition ${tab === 'signup' ? 'bg-accent-400 text-slate-950 shadow' : 'text-slate-400'}`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === 'signup' && (
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1 font-semibold">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Sonu Kumar"
                className="w-full rounded-2xl border border-white/10 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none focus:border-accent-400"
              />
            </div>
          )}

          <div>
            <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1 font-semibold">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="candidate@careeriq.com"
              className="w-full rounded-2xl border border-white/10 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none focus:border-accent-400"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1 font-semibold">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-2xl border border-white/10 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none focus:border-accent-400"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1 font-semibold">Account Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as any)}
              className="w-full rounded-2xl border border-white/10 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none focus:border-accent-400"
            >
              <option value="Student Candidate">Student Candidate</option>
              <option value="Placement Officer">Placement Officer (Admin)</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full rounded-2xl bg-accent-500 py-3 text-xs font-bold text-slate-950 hover:bg-accent-400 transition shadow-lg shadow-accent-500/20"
          >
            {tab === 'login' ? 'Sign In to Portal' : 'Register Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
