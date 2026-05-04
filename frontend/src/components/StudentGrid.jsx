function LevelBar({ value, color = "bg-blue-500" }) {
  return (
    <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
      <div className={`h-full ${color} rounded-full transition-all duration-700`}
        style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  );
}

function RoleBadge({ student, tutors, leaders, excluded }) {
  if (excluded.includes(student.id))
    return <span className="text-[9px] px-1.5 py-0.5 bg-red-500/20 text-red-400 rounded-full border border-red-500/30">exclu</span>;
  if (tutors.includes(student.id))
    return <span className="text-[9px] px-1.5 py-0.5 bg-purple-500/20 text-purple-300 rounded-full border border-purple-500/30">tuteur</span>;
  if (leaders.includes(student.id))
    return <span className="text-[9px] px-1.5 py-0.5 bg-amber-500/20 text-amber-300 rounded-full border border-amber-500/30">leader</span>;
  if (student.is_struggling)
    return <span className="text-[9px] px-1.5 py-0.5 bg-orange-500/20 text-orange-400 rounded-full border border-orange-500/30">en diff.</span>;
  return null;
}

const STYLE_ICON = { visual: "👁", auditory: "👂", kinesthetic: "🤸" };

export default function StudentGrid({ students, tutors, leaders, excluded, selected, onSelect }) {
  return (
    <div className="bg-[#111827]/80 border border-white/5 rounded-2xl p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-slate-300">👥 Élèves ({students.length})</h2>
        <div className="flex gap-3 text-[10px] text-slate-500">
          <span><span className="text-amber-400">■</span> leader</span>
          <span><span className="text-purple-400">■</span> tuteur</span>
          <span><span className="text-red-400">■</span> exclu</span>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
        {students.map(s => {
          const isSelected = selected?.id === s.id;
          const isExcluded = excluded.includes(s.id);
          const isTutor = tutors.includes(s.id);
          const isLeader = leaders.includes(s.id);

          let borderColor = "border-white/5";
          if (isSelected) borderColor = "border-blue-500/60";
          else if (isExcluded) borderColor = "border-red-500/30";
          else if (isTutor) borderColor = "border-purple-500/30";
          else if (isLeader) borderColor = "border-amber-500/30";

          return (
            <button key={s.id} onClick={() => onSelect(isSelected ? null : s)}
              className={`text-left p-3 rounded-xl border ${borderColor} transition-all duration-200
                ${isSelected ? "bg-blue-500/10" : "bg-slate-800/50 hover:bg-slate-700/50"}
                ${isExcluded ? "opacity-60" : ""}`}>

              {/* Avatar row */}
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-sm font-bold text-white">
                    {s.name[0]}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white leading-none">{s.name}</div>
                    <div className="text-[9px] text-slate-500 mt-0.5">{STYLE_ICON[s.learning_style]} {s.learning_style}</div>
                  </div>
                </div>
                <RoleBadge student={s} tutors={tutors} leaders={leaders} excluded={excluded} />
              </div>

              {/* Stats */}
              <div className="space-y-1.5">
                <div>
                  <div className="flex justify-between text-[9px] text-slate-500 mb-0.5">
                    <span>Niveau</span><span className="text-slate-300">{s.level.toFixed(0)}%</span>
                  </div>
                  <LevelBar value={s.level}
                    color={s.level > 70 ? "bg-emerald-500" : s.level < 35 ? "bg-red-500" : "bg-blue-500"} />
                </div>
                <div>
                  <div className="flex justify-between text-[9px] text-slate-500 mb-0.5">
                    <span>Engagement</span><span className="text-slate-300">{s.engagement.toFixed(0)}%</span>
                  </div>
                  <LevelBar value={s.engagement}
                    color={s.engagement > 60 ? "bg-indigo-500" : "bg-orange-500"} />
                </div>
                <div>
                  <div className="flex justify-between text-[9px] text-slate-500 mb-0.5">
                    <span>Confiance</span><span className="text-slate-300">{s.confidence.toFixed(0)}%</span>
                  </div>
                  <LevelBar value={s.confidence} color="bg-violet-500" />
                </div>
              </div>

              {/* XP */}
              <div className="mt-2 flex justify-between items-center">
                <span className="text-[9px] text-slate-600 font-mono">XP: {s.xp.toFixed(0)}</span>
                <div className="flex gap-1">
                  {s.help_given > 0 && (
                    <span title="Aide donnée" className="text-[9px] text-purple-400">↑{s.help_given}</span>
                  )}
                  {s.help_requests > 0 && (
                    <span title="Aide reçue" className="text-[9px] text-sky-400">?{s.help_requests}</span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}