type AsyncStateProps = {
  title: string;
  message: string;
};

export function LoadingCard() {
  return (
    <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 backdrop-blur-xl">
      <div className="h-4 w-32 animate-pulse rounded-full bg-white/10" />
      <div className="mt-4 h-8 w-2/3 animate-pulse rounded-full bg-white/10" />
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="h-24 animate-pulse rounded-3xl border border-white/10 bg-white/5" />
        ))}
      </div>
    </div>
  );
}

export function LoadingSection({ title }: { title: string }) {
  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 backdrop-blur-xl">
      <p className="text-xs uppercase tracking-[0.35em] text-accent-400">Loading</p>
      <h2 className="mt-2 text-2xl font-semibold text-white">{title}</h2>
      <div className="mt-5 space-y-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="h-20 animate-pulse rounded-2xl border border-white/10 bg-white/5" />
        ))}
      </div>
    </section>
  );
}

export function ErrorState({ title, message }: AsyncStateProps) {
  return (
    <div className="rounded-[1.5rem] border border-rose-400/30 bg-rose-500/10 p-5 text-rose-100">
      <p className="text-sm uppercase tracking-[0.3em] text-rose-200">{title}</p>
      <p className="mt-2 text-sm text-rose-50">{message}</p>
    </div>
  );
}

export function EmptyState({ title, message }: AsyncStateProps) {
  return (
    <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5 text-slate-200">
      <p className="text-sm uppercase tracking-[0.3em] text-accent-400">{title}</p>
      <p className="mt-2 text-sm text-slate-300">{message}</p>
    </div>
  );
}
