import type { ReactNode } from 'react';

type SectionCardProps = {
  title: string;
  eyebrow?: string;
  action?: ReactNode;
  children: ReactNode;
};

export function SectionCard({ title, eyebrow, action, children }: SectionCardProps) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-900/60 p-6 sm:p-8 shadow-2xl shadow-black/40 backdrop-blur-2xl transition hover:border-slate-700/80">
      {/* Top Subtle Gradient Accent Line */}
      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 border-b border-slate-800/60 mb-6">
        <div>
          {eyebrow ? (
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-cyan-400">
              {eyebrow}
            </p>
          ) : null}
          <h2 className="mt-1 text-xl font-bold tracking-tight text-white sm:text-2xl">{title}</h2>
        </div>
        {action ? <div>{action}</div> : null}
      </div>

      <div>{children}</div>
    </section>
  );
}
