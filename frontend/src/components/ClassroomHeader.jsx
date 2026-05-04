const PHASES = {
  introduction: { label: "Introduction", color: "text-sky-400",   dot: "bg-sky-400" },
  practice:     { label: "Pratique",     color: "text-emerald-400", dot: "bg-emerald-400" },
  discussion:   { label: "Discussion",   color: "text-amber-400",  dot: "bg-amber-400" },
  assessment:   { label: "Évaluation",   color: "text-rose-400",   dot: "bg-rose-400" },
};

export default function ClassroomHeader({ classroom, loading, autoPlay, onToggleAutoPlay, onTick, onReset }) {
  const phase = PHASES[classroom?.phase] ?? PHASES.introduction;

  return (
    <header className="sticky top-0 z-20 bg-[#0a0e1a]/90 backdrop-blur-md border-b border-white/5 px-4 py-3">
      <div className="max-w-[1600px] mx-auto flex items-center gap-4 flex-wrap">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <span className="text-2xl">🏫</span>
          <div>
            <div className="text-sm font-bold text-white tracking-tight">Classe Virtuelle</div>
            {classroom && (
              <div className="text-xs text-slate-500 font-mono">
                {classroom.subject} · {classroom.topic}
              </div>
            )}
          </div>
        </div>

        {/* Phase badge */}
        {classroom && (
          <div className={`flex items-center gap-1.5 px-3 py-1 bg-white/5 rounded-full border border-white/10`}>
            <span className={`w-2 h-2 rounded-full ${phase.dot} animate-pulse`} />
            <span className={`text-xs font-medium ${phase.color}`}>{phase.label}</span>
          </div>
        )}

        {/* Tick */}
        {classroom && (
          <span className="text-xs font-mono text-slate-500 px-2 py-1 bg-white/5 rounded-lg">
            Tour #{classroom.tick}
          </span>
        )}

        {/* Progress */}
        {classroom && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Progrès global</span>
            <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${classroom.global_progress}%` }} />
            </div>
            <span className="text-xs text-slate-300 font-mono">{classroom.global_progress?.toFixed(1)}%</span>
          </div>
        )}

        <div className="ml-auto flex items-center gap-2">
          {classroom && (
            <>
              <button onClick={onTick} disabled={loading || autoPlay}
                className="px-3 py-1.5 bg-blue-600/20 border border-blue-500/30 rounded-lg text-blue-300 text-xs hover:bg-blue-600/30 disabled:opacity-40 transition-all">
                {loading ? "…" : "⏭ Tick"}
              </button>
              <button onClick={onToggleAutoPlay}
                className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${
                  autoPlay
                    ? "bg-emerald-600/20 border-emerald-500/40 text-emerald-300"
                    : "bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-500"
                }`}>
                {autoPlay ? "⏸ Pause" : "▶ Auto"}
              </button>
            </>
          )}
          <button onClick={onReset}
            className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-400 text-xs hover:border-slate-500 transition-all">
            ↩ Reset
          </button>
        </div>
      </div>
    </header>
  );
}