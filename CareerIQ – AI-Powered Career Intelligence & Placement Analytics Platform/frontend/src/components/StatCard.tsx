type StatCardProps = {
  label: string;
  value: string;
  delta: string;
  tone: 'accent' | 'emerald' | 'ember' | 'cyan' | 'indigo' | 'rose';
  icon?: string;
};

const toneStyles: Record<StatCardProps['tone'], { border: string; bg: string; text: string; badge: string }> = {
  accent: {
    border: 'border-cyan-500/30 hover:border-cyan-400/60',
    bg: 'bg-slate-900/80',
    text: 'text-cyan-400',
    badge: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20',
  },
  emerald: {
    border: 'border-emerald-500/30 hover:border-emerald-400/60',
    bg: 'bg-slate-900/80',
    text: 'text-emerald-400',
    badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
  },
  ember: {
    border: 'border-amber-500/30 hover:border-amber-400/60',
    bg: 'bg-slate-900/80',
    text: 'text-amber-400',
    badge: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
  },
  cyan: {
    border: 'border-sky-500/30 hover:border-sky-400/60',
    bg: 'bg-slate-900/80',
    text: 'text-sky-400',
    badge: 'bg-sky-500/10 text-sky-300 border-sky-500/20',
  },
  indigo: {
    border: 'border-indigo-500/30 hover:border-indigo-400/60',
    bg: 'bg-slate-900/80',
    text: 'text-indigo-400',
    badge: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20',
  },
  rose: {
    border: 'border-rose-500/30 hover:border-rose-400/60',
    bg: 'bg-slate-900/80',
    text: 'text-rose-400',
    badge: 'bg-rose-500/10 text-rose-300 border-rose-500/20',
  },
};

export function StatCard({ label, value, delta, tone, icon }: StatCardProps) {
  const currentTone = toneStyles[tone] || toneStyles.accent;

  return (
    <div
      className={`group relative flex flex-col justify-between rounded-3xl border ${currentTone.border} ${currentTone.bg} p-6 shadow-xl backdrop-blur-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl`}
    >
      <div>
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {label}
          </p>
          {icon ? <span className="text-xl">{icon}</span> : null}
        </div>
        <h3 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
          {value}
        </h3>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between">
        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${currentTone.badge}`}>
          {delta}
        </span>
        <span className="text-[11px] font-bold text-slate-400 group-hover:text-white transition">
          Live Metric ↗
        </span>
      </div>
    </div>
  );
}
