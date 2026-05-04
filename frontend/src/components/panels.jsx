// ─── GroupsPanel ─────────────────────────────────────────────────────────────
export function GroupsPanel({ groups, students, tutors }) {
  const getStudent = (id) => students.find(s => s.id === id);

  return (
    <div className="bg-[#111827]/80 border border-white/5 rounded-2xl p-4">
      <h2 className="text-sm font-semibold text-slate-300 mb-3">🔗 Groupes de travail</h2>
      <div className="grid grid-cols-2 gap-3">
        {groups.map((group, gi) => {
          const members = group.map(getStudent).filter(Boolean);
          const avg = members.reduce((a, s) => a + s.level, 0) / members.length;
          const hasTutor = members.some(m => tutors.includes(m.id));

          return (
            <div key={gi} className={`p-3 rounded-xl border ${hasTutor ? "border-purple-500/30 bg-purple-500/5" : "border-white/5 bg-slate-800/30"}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-400">Groupe {gi + 1}</span>
                <div className="flex items-center gap-1">
                  {hasTutor && <span className="text-[9px] text-purple-400 border border-purple-500/30 px-1 rounded">tuteur</span>}
                  <span className="text-[9px] font-mono text-slate-500">moy. {avg.toFixed(0)}%</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                {members.map(m => (
                  <div key={m.id} className="flex items-center gap-1 px-2 py-0.5 bg-slate-700/50 rounded-md">
                    <div className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: m.level > 70 ? "#10b981" : m.level < 35 ? "#ef4444" : "#3b82f6" }} />
                    <span className="text-[10px] text-slate-300">{m.name}</span>
                  </div>
                ))}
              </div>
              {/* Niveau moyen bar */}
              <div className="mt-2 h-1 bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full"
                  style={{ width: `${avg}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── TeacherPanel ─────────────────────────────────────────────────────────────
export function TeacherPanel({ teacher, classroom }) {
  const focusStudent = classroom?.students?.find(s => s.id === teacher?.current_focus);

  return (
    <div className="bg-[#111827]/80 border border-white/5 rounded-2xl p-4">
      <h2 className="text-sm font-semibold text-slate-300 mb-3">👨‍🏫 Enseignant Adaptatif</h2>

      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-700 flex items-center justify-center text-lg">
          🎓
        </div>
        <div>
          <div className="text-sm font-semibold text-white">{teacher?.name}</div>
          <div className="text-xs text-slate-500">{teacher?.teaching_style}</div>
        </div>
      </div>

      <div className="space-y-2 text-xs">
        <div className="flex justify-between text-slate-400">
          <span>Interventions</span>
          <span className="text-white font-mono">{teacher?.interventions ?? 0}</span>
        </div>
        <div className="flex justify-between text-slate-400">
          <span>Élèves leaders</span>
          <span className="text-amber-400 font-mono">{classroom?.leaders?.length ?? 0}</span>
        </div>
        <div className="flex justify-between text-slate-400">
          <span>Pairs tuteurs</span>
          <span className="text-purple-400 font-mono">{classroom?.tutors?.length ?? 0}</span>
        </div>
        <div className="flex justify-between text-slate-400">
          <span>Élèves exclus</span>
          <span className="text-red-400 font-mono">{classroom?.excluded_students?.length ?? 0}</span>
        </div>
      </div>

      {focusStudent && (
        <div className="mt-3 p-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <div className="text-[10px] text-blue-400 mb-0.5">Attention sur</div>
          <div className="text-xs text-white font-medium">{focusStudent.name}</div>
          <div className="text-[10px] text-slate-500">Niveau {focusStudent.level.toFixed(0)}% · Eng. {focusStudent.engagement.toFixed(0)}%</div>
        </div>
      )}
    </div>
  );
}

// ─── DynamicsPanel ─────────────────────────────────────────────────────────────
const DYNAMIC_STYLES = {
  isolation:   { bg: "bg-red-500/10",    border: "border-red-500/30",    icon: "⚠️", color: "text-red-400" },
  tutoring:    { bg: "bg-purple-500/10", border: "border-purple-500/30", icon: "🤝", color: "text-purple-300" },
  leadership:  { bg: "bg-amber-500/10",  border: "border-amber-500/30",  icon: "⭐", color: "text-amber-300" },
  conflict:    { bg: "bg-orange-500/10", border: "border-orange-500/30", icon: "⚡", color: "text-orange-300" },
  harmony:     { bg: "bg-emerald-500/10",border: "border-emerald-500/30",icon: "✨", color: "text-emerald-300" },
};

export function DynamicsPanel({ dynamics }) {
  if (!dynamics?.length) {
    return (
      <div className="bg-[#111827]/80 border border-white/5 rounded-2xl p-4">
        <h2 className="text-sm font-semibold text-slate-300 mb-3">🌊 Dynamiques de groupe</h2>
        <p className="text-xs text-slate-600 text-center py-4">En attente d'interactions…</p>
      </div>
    );
  }

  return (
    <div className="bg-[#111827]/80 border border-white/5 rounded-2xl p-4">
      <h2 className="text-sm font-semibold text-slate-300 mb-3">🌊 Dynamiques émergentes</h2>
      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
        {dynamics.map((d, i) => {
          const style = DYNAMIC_STYLES[d.type] ?? DYNAMIC_STYLES.harmony;
          return (
            <div key={i} className={`p-2 rounded-lg border ${style.bg} ${style.border}`}>
              <div className="flex items-start gap-2">
                <span className="text-sm mt-0.5">{style.icon}</span>
                <div>
                  <div className={`text-[10px] font-semibold uppercase tracking-wide ${style.color}`}>
                    {d.type}
                  </div>
                  <div className="text-[11px] text-slate-300 leading-snug">{d.description}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── ChatPanel ─────────────────────────────────────────────────────────────────
const MSG_STYLE = {
  system:       "text-slate-400 italic text-center text-[10px]",
  feedback:     "text-blue-300",
  chat:         "text-slate-200",
  help_request: "text-orange-300",
};

export function ChatPanel({ messages, students, selected, intervention, onInterventionChange, onSend }) {
  const getStudent = (id) => students?.find(s => s.id === id);

  return (
    <div className="bg-[#111827]/80 border border-white/5 rounded-2xl p-4 flex flex-col h-full min-h-96">
      <h2 className="text-sm font-semibold text-slate-300 mb-3">💬 Flux de classe</h2>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 mb-3 max-h-[400px]">
        {messages?.slice().reverse().map(m => {
          if (m.msg_type === "system") {
            return (
              <div key={m.id} className="text-center">
                <span className="text-[10px] text-slate-500 italic bg-slate-800/50 px-2 py-0.5 rounded-full">
                  {m.content}
                </span>
              </div>
            );
          }
          const isTeacher = m.sender_id.startsWith("teacher") || m.sender_id.startsWith("user");
          const target = m.target_id ? getStudent(m.target_id) : null;

          return (
            <div key={m.id} className={`flex gap-2 items-start ${isTeacher ? "flex-row-reverse" : ""}`}>
              <div className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold flex-shrink-0 ${isTeacher ? "bg-indigo-700" : "bg-slate-700"}`}>
                {m.sender_name[0]}
              </div>
              <div className={`max-w-[80%] ${isTeacher ? "items-end" : "items-start"} flex flex-col`}>
                <div className={`text-[10px] text-slate-500 mb-0.5 ${isTeacher ? "text-right" : ""}`}>
                  {m.sender_name}{target ? ` → ${target.name}` : ""}
                </div>
                <div className={`px-2.5 py-1.5 rounded-xl text-[11px] leading-snug
                  ${isTeacher ? "bg-indigo-600/20 text-indigo-200" : "bg-slate-700/60 text-slate-200"}
                  ${m.msg_type === "feedback" ? "border border-blue-500/30" : ""}`}>
                  {m.content}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Intervention */}
      <div className="border-t border-white/5 pt-3">
        {selected && (
          <div className="text-[10px] text-blue-400 mb-1 flex items-center gap-1">
            <span>→</span> Ciblant <strong>{selected.name}</strong>
          </div>
        )}
        <div className="flex gap-2">
          <input
            value={intervention}
            onChange={e => onInterventionChange(e.target.value)}
            onKeyDown={e => e.key === "Enter" && onSend()}
            placeholder={selected ? `Parler à ${selected.name}…` : "Intervenir dans la classe…"}
            className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
          />
          <button onClick={onSend}
            className="px-3 py-2 bg-blue-600 rounded-lg text-xs hover:bg-blue-500 transition-colors">
            ↵
          </button>
        </div>
      </div>
    </div>
  );
}