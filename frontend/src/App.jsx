import { useState, useEffect, useCallback, useRef } from "react";
import ClassroomHeader from "./components/ClassroomHeader";
import StudentGrid from "./components/StudentGrid";
import { GroupsPanel } from "./components/Groupspanel";
import { ChatPanel } from "./components/Chatpanel";
import { DynamicsPanel } from "./components/Dynamicspanel";
import { TeacherPanel } from "./components/Teacherpanel";
import SetupModal from "./components/SetupModal";

const API = "http://localhost:5000/api";

export default function App() {
  const [classroom, setClassroom] = useState(null);
  const [loading, setLoading] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [showSetup, setShowSetup] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [intervention, setIntervention] = useState("");
  const intervalRef = useRef(null);
  const presenceTimerRef = useRef(null);
  const timeCountersRef = useRef({});

  // Auto-avance
  useEffect(() => {
    if (autoPlay && classroom) {
      intervalRef.current = setInterval(async () => {
        const res = await fetch(`${API}/classroom/tick`, { method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ steps: 1 })
        });
        const data = await res.json();
        setClassroom(data);
      }, 1500);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [autoPlay, classroom]);

  // Track how long each student has been in the classroom and apply small improvements every 30s
  useEffect(() => {
    // reset counters when classroom changes
    timeCountersRef.current = {};

    if (!classroom) {
      clearInterval(presenceTimerRef.current);
      presenceTimerRef.current = null;
      return;
    }

    presenceTimerRef.current = setInterval(() => {
      // only update state when someone reaches the threshold to avoid extra renders
      let shouldUpdate = false;

      setClassroom(prev => {
        if (!prev || !prev.students) return prev;

        const students = prev.students.map(s => {
          const id = s.id;
          const prevCount = timeCountersRef.current[id] || 0;
          const nextCount = prevCount + 1;
          timeCountersRef.current[id] = nextCount;

            if (nextCount >= 30) {
            // apply modest improvements for staying in class: level, confidence, xp, engagement
            shouldUpdate = true;
            timeCountersRef.current[id] = 0;
            return {
              ...s,
              level: Math.min(100, (s.level || 0) + 2),
              confidence: Math.min(100, (s.confidence || 0) + 3),
              xp: Math.min(100, (s.xp || 0) + 5),
              engagement: Math.min(100, (s.engagement || 0) + 2),
            };
          }

          return s;
        });

        if (shouldUpdate) return { ...prev, students };
        return prev;
      });
    }, 1000);

    return () => {
      clearInterval(presenceTimerRef.current);
      presenceTimerRef.current = null;
    };
  }, [classroom]);

  const createClassroom = useCallback(async (opts) => {
    setLoading(true);
    setShowSetup(false);
    try {
      const res = await fetch(`${API}/classroom/new`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(opts),
      });
      const data = await res.json();
      setClassroom(data);
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setShowSetup(true);
    setClassroom(null);
    setSelectedStudent(null);
    setAutoPlay(false);
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  }, []);

  const advanceTick = useCallback(async () => {
    if (!classroom) return;
    setLoading(true);
    try {
      const res = await fetch(`${API}/classroom/tick`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ steps: 1 }),
      });
      const data = await res.json();
      setClassroom(data);
    } finally {
      setLoading(false);
    }
  }, [classroom]);

  const sendIntervention = useCallback(async () => {
    if (!intervention.trim()) return;
    const res = await fetch(`${API}/classroom/intervene`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: intervention, target_id: selectedStudent?.id }),
    });
    const data = await res.json();
    setClassroom(data);
    setIntervention("");
  }, [intervention, selectedStudent]);

  if (showSetup) return <SetupModal onStart={createClassroom} />;

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-white font-['Space_Grotesk',sans-serif]">
      {/* Background grid */}
      <div className="fixed inset-0 opacity-5 pointer-events-none"
        style={{backgroundImage: "linear-gradient(#4f8ef7 1px, transparent 1px), linear-gradient(90deg, #4f8ef7 1px, transparent 1px)", backgroundSize: "40px 40px"}} />

      <ClassroomHeader
        classroom={classroom}
        loading={loading}
        autoPlay={autoPlay}
        onToggleAutoPlay={() => setAutoPlay(v => !v)}
        onTick={advanceTick}
        onReset={reset}
      />

      {!classroom ? (
        <div className="flex items-center justify-center h-96">
          <div className="text-slate-500 text-xl animate-pulse">Chargement de la salle…</div>
        </div>
      ) : (
        <div className="max-w-400 mx-auto px-4 pb-8 grid grid-cols-12 gap-4 mt-4">
          {/* Colonne gauche */}
          <div className="col-span-12 lg:col-span-3 flex flex-col gap-4">
            <TeacherPanel teacher={classroom.teacher} classroom={classroom} />
            <DynamicsPanel dynamics={classroom.dynamics} students={classroom.students} />
          </div>

          {/* Centre */}
          <div className="col-span-12 lg:col-span-6 flex flex-col gap-4">
            <StudentGrid
              students={classroom.students}
              tutors={classroom.tutors}
              leaders={classroom.leaders}
              excluded={classroom.excluded_students}
              selected={selectedStudent}
              onSelect={setSelectedStudent}
            />
            <GroupsPanel groups={classroom.groups} students={classroom.students}
              tutors={classroom.tutors} />
          </div>

          {/* Colonne droite */}
          <div className="col-span-12 lg:col-span-3 flex flex-col gap-4">
            <ChatPanel
              messages={classroom.messages}
              students={classroom.students}
              selected={selectedStudent}
              intervention={intervention}
              onInterventionChange={setIntervention}
              onSend={sendIntervention}
            />
          </div>
        </div>
      )}
    </div>
  );
}