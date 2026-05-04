"""
Salle de classe virtuelle - Apprentissage collectif multi-agents
Architecture: Flask REST API + Simulation IA
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
import random
import math
import uuid
from dataclasses import dataclass, field, asdict
from typing import List, Dict, Optional, Tuple
from enum import Enum
import time

app = Flask(__name__)
CORS(app)

# ─── ENUMS & CONSTANTES ───────────────────────────────────────────────────────

class Role(str, Enum):
    STUDENT  = "student"
    TUTOR    = "tutor"      # pair-tuteur
    TEACHER  = "teacher"

class LearningStyle(str, Enum):
    VISUAL    = "visual"
    AUDITORY  = "auditory"
    KINESTHETIC = "kinesthetic"

class GroupDynamic(str, Enum):
    HARMONY   = "harmony"
    CONFLICT  = "conflict"
    ISOLATION = "isolation"
    LEADERSHIP = "leadership"
    TUTORING  = "tutoring"

SUBJECTS = ["Mathématiques", "Sciences", "Littérature", "Histoire", "Informatique"]

# ─── DATACLASSES ──────────────────────────────────────────────────────────────

@dataclass
class Message:
    id: str
    sender_id: str
    sender_name: str
    content: str
    timestamp: float
    msg_type: str = "chat"   # chat | system | feedback | help_request
    target_id: Optional[str] = None

@dataclass
class AgentStudent:
    id: str
    name: str
    level: float          # 0–100
    confidence: float     # 0–100
    engagement: float     # 0–100
    learning_style: str
    social_score: float   # popularité dans le groupe
    knowledge: Dict[str, float] = field(default_factory=dict)
    role: str = Role.STUDENT
    is_struggling: bool = False
    is_leading: bool = False
    interactions: List[str] = field(default_factory=list)  # IDs des agents avec qui il a interagi
    help_requests: int = 0
    help_given: int = 0
    xp: float = 0

@dataclass
class TeacherAgent:
    id: str = "teacher-001"
    name: str = "Prof. Adaptive"
    teaching_style: str = "adaptive"
    current_focus: Optional[str] = None   # ID de l'élève ciblé
    energy: float = 100.0
    interventions: int = 0
    group_attention: Dict[str, float] = field(default_factory=dict)

@dataclass
class ClassroomState:
    session_id: str
    tick: int = 0
    subject: str = "Mathématiques"
    topic: str = "Fractions"
    students: List[AgentStudent] = field(default_factory=list)
    teacher: TeacherAgent = field(default_factory=TeacherAgent)
    messages: List[Message] = field(default_factory=list)
    groups: List[List[str]] = field(default_factory=list)  # listes d'IDs
    dynamics: List[Dict] = field(default_factory=list)
    phase: str = "introduction"   # introduction | practice | discussion | assessment
    global_progress: float = 0.0
    excluded_students: List[str] = field(default_factory=list)
    leaders: List[str] = field(default_factory=list)
    tutors: List[str] = field(default_factory=list)

# ─── ÉTAT GLOBAL ──────────────────────────────────────────────────────────────

classroom: Optional[ClassroomState] = None
NAMES_POOL = [
    "Aina", "Rakoto", "Vola", "Hery", "Fara", "Tiana", "Lova", "Mamy",
    "Nivo", "Rija", "Solo", "Tojo", "Vao", "Zo", "Hasina", "Miora"
]

# ─── FACTORY ──────────────────────────────────────────────────────────────────

def create_student(name: str, level_preset: str = "random") -> AgentStudent:
    presets = {
        "beginner":  (10, 40),
        "average":   (40, 65),
        "advanced":  (65, 95),
        "random":    (10, 95),
    }
    lo, hi = presets.get(level_preset, (10, 95))
    level = random.uniform(lo, hi)
    return AgentStudent(
        id=str(uuid.uuid4())[:8],
        name=name,
        level=level,
        confidence=random.uniform(20, 90),
        engagement=random.uniform(40, 100),
        learning_style=random.choice(list(LearningStyle)),
        social_score=random.uniform(20, 80),
        knowledge={s: random.uniform(5, level) for s in SUBJECTS},
        xp=0,
    )

def create_classroom(num_students: int = 12, subject: str = "Mathématiques") -> ClassroomState:
    names = random.sample(NAMES_POOL, min(num_students, len(NAMES_POOL)))
    students = []
    # Répartition réaliste : 30% faibles, 40% moyens, 30% avancés
    for i, name in enumerate(names):
        ratio = i / len(names)
        preset = "beginner" if ratio < 0.3 else ("advanced" if ratio > 0.7 else "average")
        students.append(create_student(name, preset))

    random.shuffle(students)

    # Former des groupes de 3-4
    groups = []
    for i in range(0, len(students), 4):
        g = [s.id for s in students[i:i+4]]
        groups.append(g)

    teacher = TeacherAgent()

    cs = ClassroomState(
        session_id=str(uuid.uuid4())[:8],
        subject=subject,
        topic=get_topic(subject),
        students=students,
        teacher=teacher,
        groups=groups,
    )
    # Message d'introduction
    cs.messages.append(Message(
        id=str(uuid.uuid4())[:8],
        sender_id=teacher.id,
        sender_name=teacher.name,
        content=f"Bonjour à tous ! Aujourd'hui nous allons étudier **{cs.topic}** en {cs.subject}. Préparez-vous !",
        timestamp=time.time(),
        msg_type="system"
    ))
    return cs

def get_topic(subject: str) -> str:
    topics = {
        "Mathématiques": random.choice(["Fractions", "Algèbre", "Géométrie", "Probabilités"]),
        "Sciences":      random.choice(["Photosynthèse", "Gravité", "ADN", "Énergie"]),
        "Littérature":   random.choice(["Narration", "Métaphores", "Analyse critique"]),
        "Histoire":      random.choice(["Révolution française", "Colonisation", "WW2"]),
        "Informatique":  random.choice(["Algorithmes", "Boucles", "Récursion"]),
    }
    return topics.get(subject, "Introduction")

# ─── MOTEUR DE SIMULATION ─────────────────────────────────────────────────────

def compute_learning_gain(student: AgentStudent, teacher: TeacherAgent, subject: str) -> float:
    """Calcule le gain d'apprentissage selon style, niveau et engagement."""
    base = 0.5
    # L'enseignant adaptatif booste les élèves en difficulté
    if student.is_struggling and teacher.current_focus == student.id:
        base *= 2.5
    # Engagement amplifie l'apprentissage
    engagement_factor = student.engagement / 100
    # Confidence joue sur la rétention
    confidence_factor = 0.5 + (student.confidence / 200)
    gain = base * engagement_factor * confidence_factor * random.uniform(0.8, 1.2)
    return min(gain, 3.0)

def detect_dynamics(cs: ClassroomState) -> List[Dict]:
    """Détecte et retourne les dynamiques de groupe émergentes."""
    dynamics = []

    for group in cs.groups:
        members = [s for s in cs.students if s.id in group]
        if not members:
            continue

        levels = [m.level for m in members]
        avg = sum(levels) / len(levels)
        std = math.sqrt(sum((l - avg)**2 for l in levels) / len(levels))

        # Forte disparité → risque d'exclusion
        if std > 20:
            weakest = min(members, key=lambda m: m.level)
            strongest = max(members, key=lambda m: m.level)
            dynamics.append({
                "type": GroupDynamic.ISOLATION,
                "group": group,
                "target": weakest.id,
                "description": f"{weakest.name} est isolé(e) — niveau trop éloigné du groupe",
                "severity": "high" if std > 30 else "medium"
            })
            # Pair-tuteur potentiel
            if strongest.confidence > 65 and strongest.social_score > 50:
                dynamics.append({
                    "type": GroupDynamic.TUTORING,
                    "group": group,
                    "target": strongest.id,
                    "description": f"{strongest.name} devient pair-tuteur pour {weakest.name}",
                    "severity": "positive"
                })

        # Leadership : élève très engagé et bon niveau
        leader_candidates = [m for m in members if m.level > 70 and m.engagement > 75]
        for lc in leader_candidates:
            dynamics.append({
                "type": GroupDynamic.LEADERSHIP,
                "group": group,
                "target": lc.id,
                "description": f"{lc.name} prend le lead dans le groupe",
                "severity": "positive"
            })

        # Conflit : deux élèves à forte confidence mais niveau similaire
        high_conf = [m for m in members if m.confidence > 70]
        if len(high_conf) >= 2 and std < 10:
            dynamics.append({
                "type": GroupDynamic.CONFLICT,
                "group": group,
                "target": high_conf[0].id,
                "description": f"Tension entre {high_conf[0].name} et {high_conf[1].name}",
                "severity": "medium"
            })

    return dynamics

def teacher_adapt(cs: ClassroomState):
    """L'enseignant adapte son comportement selon l'état de la classe."""
    teacher = cs.teacher

    # Identifier les élèves en difficulté
    struggling = [s for s in cs.students if s.level < 35 or s.engagement < 30]
    if struggling:
        target = min(struggling, key=lambda s: s.level + s.engagement)
        teacher.current_focus = target.id
        target.is_struggling = True

        cs.messages.append(Message(
            id=str(uuid.uuid4())[:8],
            sender_id=teacher.id,
            sender_name=teacher.name,
            content=f"*s'approche de {target.name}* Tu veux qu'on reprenne ce point ensemble ?",
            timestamp=time.time(),
            msg_type="feedback",
            target_id=target.id
        ))
        teacher.interventions += 1

    # Féliciter les leaders
    leaders = [s for s in cs.students if s.level > 80 and s.engagement > 80]
    for leader in leaders[:1]:
        leader.is_leading = True
        if leader.id not in cs.leaders:
            cs.leaders.append(leader.id)
            cs.messages.append(Message(
                id=str(uuid.uuid4())[:8],
                sender_id=teacher.id,
                sender_name=teacher.name,
                content=f"Excellent {leader.name} ! Tu peux aider tes camarades ? 🌟",
                timestamp=time.time(),
                msg_type="feedback",
                target_id=leader.id
            ))

def simulate_peer_interactions(cs: ClassroomState):
    """Simule les interactions entre pairs dans les groupes."""
    for group in cs.groups:
        members = [s for s in cs.students if s.id in group]
        if len(members) < 2:
            continue

        # Pair-tuteur aide un élève faible
        tutors_in_group = [m for m in members if m.level > 65 and m.social_score > 45]
        weak_in_group   = [m for m in members if m.level < 40]

        for tutor in tutors_in_group[:1]:
            for weak in weak_in_group[:1]:
                if random.random() > 0.5:
                    # Le tuteur aide
                    gain = random.uniform(0.3, 1.2)
                    weak.level = min(100, weak.level + gain)
                    weak.confidence = min(100, weak.confidence + 0.5)
                    tutor.xp += 2
                    tutor.help_given += 1
                    weak.help_requests += 1
                    if tutor.id not in cs.tutors:
                        cs.tutors.append(tutor.id)

                    dialogues = [
                        f"{tutor.name} → {weak.name} : « Regarde, si tu décomposes comme ça... »",
                        f"{tutor.name} explique pas à pas à {weak.name}",
                        f"{weak.name} demande de l'aide à {tutor.name} ✋",
                        f"{tutor.name} partage ses notes avec {weak.name} 📝",
                    ]
                    cs.messages.append(Message(
                        id=str(uuid.uuid4())[:8],
                        sender_id=tutor.id,
                        sender_name=tutor.name,
                        content=random.choice(dialogues),
                        timestamp=time.time(),
                        msg_type="chat",
                        target_id=weak.id
                    ))

def advance_tick(cs: ClassroomState):
    """Avance d'un tick la simulation."""
    cs.tick += 1

    # Phases de la leçon
    phases = ["introduction", "practice", "discussion", "assessment"]
    phase_idx = min(cs.tick // 5, len(phases) - 1)
    cs.phase = phases[phase_idx]

    # Mise à jour des élèves
    for student in cs.students:
        gain = compute_learning_gain(student, cs.teacher, cs.subject)
        student.level = min(100, student.level + gain)
        student.knowledge[cs.subject] = min(100, student.knowledge.get(cs.subject, 0) + gain)

        # Engagement fluctue
        student.engagement = max(0, min(100,
            student.engagement + random.uniform(-3, 5) - (0.5 if student.is_struggling else 0)
        ))
        # XP
        student.xp += gain * student.engagement / 100

    # Interactions pair-tuteur
    if cs.tick % 2 == 0:
        simulate_peer_interactions(cs)

    # Comportement enseignant
    teacher_adapt(cs)

    # Dynamiques de groupe
    cs.dynamics = detect_dynamics(cs)

    # Élèves exclus (engagement très bas + isolés)
    cs.excluded_students = [
        s.id for s in cs.students
        if s.engagement < 15 and s.is_struggling
    ]

    # Progrès global
    cs.global_progress = sum(s.level for s in cs.students) / (len(cs.students) * 100) * 100

    # Message de phase
    phase_messages = {
        "practice":    "Passons à la pratique ! Formez vos groupes et travaillez sur les exercices.",
        "discussion":  "Partageons vos découvertes ! Qui veut présenter son travail ?",
        "assessment":  "C'est l'heure de l'évaluation. Montrez ce que vous avez appris !",
    }
    if cs.phase in phase_messages and cs.tick % 5 == 0:
        cs.messages.append(Message(
            id=str(uuid.uuid4())[:8],
            sender_id=cs.teacher.id,
            sender_name=cs.teacher.name,
            content=phase_messages[cs.phase],
            timestamp=time.time(),
            msg_type="system"
        ))

# ─── SÉRIALISATION ─────────────────────────────────────────────────────────────

def serialize_classroom(cs: ClassroomState) -> dict:
    return {
        "session_id": cs.session_id,
        "tick": cs.tick,
        "subject": cs.subject,
        "topic": cs.topic,
        "phase": cs.phase,
        "global_progress": round(cs.global_progress, 2),
        "excluded_students": cs.excluded_students,
        "leaders": cs.leaders,
        "tutors": cs.tutors,
        "teacher": {
            "id": cs.teacher.id,
            "name": cs.teacher.name,
            "teaching_style": cs.teacher.teaching_style,
            "current_focus": cs.teacher.current_focus,
            "energy": cs.teacher.energy,
            "interventions": cs.teacher.interventions,
        },
        "students": [
            {
                "id": s.id,
                "name": s.name,
                "level": round(s.level, 1),
                "confidence": round(s.confidence, 1),
                "engagement": round(s.engagement, 1),
                "learning_style": s.learning_style,
                "social_score": round(s.social_score, 1),
                "role": (
                    Role.TUTOR if s.id in cs.tutors
                    else Role.STUDENT
                ),
                "is_struggling": s.is_struggling,
                "is_leading": s.is_leading,
                "is_excluded": s.id in cs.excluded_students,
                "help_requests": s.help_requests,
                "help_given": s.help_given,
                "xp": round(s.xp, 1),
                "knowledge": {k: round(v, 1) for k, v in s.knowledge.items()},
            }
            for s in cs.students
        ],
        "groups": cs.groups,
        "dynamics": cs.dynamics,
        "messages": [
            {
                "id": m.id,
                "sender_id": m.sender_id,
                "sender_name": m.sender_name,
                "content": m.content,
                "timestamp": m.timestamp,
                "msg_type": m.msg_type,
                "target_id": m.target_id,
            }
            for m in cs.messages[-30:]   # 30 derniers messages
        ],
    }

# ─── ROUTES API ───────────────────────────────────────────────────────────────

@app.route("/api/classroom/new", methods=["POST"])
def new_classroom():
    global classroom
    body = request.get_json(silent=True) or {}
    num_students = int(body.get("num_students", 12))
    subject = body.get("subject", random.choice(SUBJECTS))
    classroom = create_classroom(num_students=num_students, subject=subject)
    return jsonify(serialize_classroom(classroom))

@app.route("/api/classroom/state", methods=["GET"])
def get_state():
    if not classroom:
        return jsonify({"error": "Pas de session active"}), 404
    return jsonify(serialize_classroom(classroom))

@app.route("/api/classroom/tick", methods=["POST"])
def tick():
    if not classroom:
        return jsonify({"error": "Pas de session active"}), 404
    body = request.get_json(silent=True) or {}
    steps = min(int(body.get("steps", 1)), 10)
    for _ in range(steps):
        advance_tick(classroom)
    return jsonify(serialize_classroom(classroom))

@app.route("/api/classroom/intervene", methods=["POST"])
def intervene():
    """L'utilisateur envoie un message en tant qu'enseignant."""
    if not classroom:
        return jsonify({"error": "Pas de session active"}), 404
    body = request.get_json(silent=True) or {}
    content = body.get("content", "")
    target_id = body.get("target_id")

    if not content:
        return jsonify({"error": "Contenu vide"}), 400

    msg = Message(
        id=str(uuid.uuid4())[:8],
        sender_id="user-teacher",
        sender_name="Vous (Prof)",
        content=content,
        timestamp=time.time(),
        msg_type="feedback",
        target_id=target_id
    )
    classroom.messages.append(msg)

    # Si ciblé, boost l'élève
    if target_id:
        student = next((s for s in classroom.students if s.id == target_id), None)
        if student:
            student.confidence = min(100, student.confidence + 5)
            student.engagement = min(100, student.engagement + 8)

    return jsonify(serialize_classroom(classroom))

@app.route("/api/subjects", methods=["GET"])
def get_subjects():
    return jsonify(SUBJECTS)

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "version": "1.0.0"})

# ─── MAIN ─────────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    app.run(debug=True, port=5000)