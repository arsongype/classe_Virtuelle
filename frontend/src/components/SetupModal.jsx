import { useState, useMemo, useCallback, memo } from "react";

const SUBJECTS = ["Mathématiques", "Sciences", "Littérature", "Histoire", "Informatique"];

const SubjectButton = memo(function SubjectButton({ subject, selected, onToggle }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onToggle(subject)}
      className={`py-2 px-3 rounded-lg text-xs font-medium border transition-all ${
        selected
          ? "bg-blue-600 border-blue-500 text-white"
          : "bg-slate-800 border-slate-700 text-slate-400 hover:border-blue-500/50"
      }`}>
      {subject}
    </button>
  );
});

export default function SetupModal({ onStart }) {
  const [numStudents, setNumStudents] = useState(12);
  const [selectedSubjects, setSelectedSubjects] = useState([SUBJECTS[0], SUBJECTS[1]]);
  const [numTeachers, setNumTeachers] = useState(1);

  const toggleSubject = useCallback((s) => {
    setSelectedSubjects(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  }, []);

  const selectedSet = useMemo(() => new Set(selectedSubjects), [selectedSubjects]);
  const selectedCount = selectedSubjects.length;
  const canStart = selectedCount >= 1;

  return (
    <div className="min-h-screen bg-[#0a0e1a] flex items-center justify-center p-4">
      <div className="relative max-w-lg w-full">
        {/* Glow */}
        <div className="absolute inset-0 bg-blue-500/10 blur-3xl rounded-full" />

        <div className="relative bg-[#111827] border border-blue-500/20 rounded-2xl p-8 shadow-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">🏫</div>
            <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">
              Salle de Classe Virtuelle
            </h1>
            <p className="text-slate-400 text-sm leading-relaxed">
              Simulation d'apprentissage collectif avec agents IA adaptatifs.
              Observez l'émergence de dynamiques : tuteurs pairs, leaders, exclusion…
            </p>
          </div>


          {/* Config */}
          <div className="space-y-5 mb-8">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Nombre d'élèves
              </label>
              <div className="flex items-center gap-4">
                <input type="range" min="6" max="16" value={numStudents}
                  onChange={e => setNumStudents(+e.target.value)}
                  className="flex-1 accent-blue-500" />
                <span className="w-8 text-center text-blue-400 font-bold text-lg">{numStudents}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Répartition réaliste : 30% débutants · 40% moyens · 30% avancés
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Matières</label>
              <div className="grid grid-cols-3 gap-2">
                {SUBJECTS.map(s => (
                  <SubjectButton key={s} subject={s} selected={selectedSet.has(s)} onToggle={toggleSubject} />
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-2">Sélectionnées: <span className="text-blue-300 font-medium">{selectedCount}</span></p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Nombre de profs adaptatifs</label>
              <div className="flex items-center gap-4">
                <input type="range" min="1" max="4" value={numTeachers}
                  onChange={e => setNumTeachers(+e.target.value)}
                  className="flex-1 accent-blue-500" />
                <span className="w-8 text-center text-blue-400 font-bold text-lg">{numTeachers}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onStart({ num_students: numStudents, subjects: selectedSubjects, num_teachers: numTeachers })}
            disabled={!canStart}
            className={`w-full py-3 rounded-xl font-semibold text-white transition-all shadow-lg text-sm tracking-wide ${canStart ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-blue-500/20' : 'bg-slate-700/40 cursor-not-allowed opacity-60'}`}>
            ▶  Démarrer la simulation
          </button>
        </div>
      </div>
    </div>
  );
}