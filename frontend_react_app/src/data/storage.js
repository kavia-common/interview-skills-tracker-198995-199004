/**
 * Local storage data layer (single-user, offline-first).
 * Entities:
 * - skills: { id, name, category, level(1-5), targetLevel(1-5), notes, createdAt, updatedAt }
 * - sessions: { id, date(YYYY-MM-DD), skillId, durationMinutes, difficulty(1-5), notes, createdAt, updatedAt }
 * - feedback: { id, date(YYYY-MM-DD), sessionId, source, sentiment(positive|neutral|negative), strengths, improvements, createdAt, updatedAt }
 * - goals: { id, title, skillId, targetDate(YYYY-MM-DD), targetLevel(1-5), status(active|done), notes, createdAt, updatedAt }
 */

const KEY = "ist.v1";

/** Defensive JSON parse */
function safeParse(json, fallback) {
  try {
    const parsed = JSON.parse(json);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function nowIso() {
  return new Date().toISOString();
}

function uid(prefix) {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

function defaultState() {
  return {
    version: 1,
    skills: [],
    sessions: [],
    feedback: [],
    goals: []
  };
}

function loadRaw() {
  const raw = window.localStorage.getItem(KEY);
  if (!raw) return defaultState();
  const state = safeParse(raw, defaultState());
  return { ...defaultState(), ...state };
}

function saveRaw(state) {
  window.localStorage.setItem(KEY, JSON.stringify(state));
}

/** Initialize with a small starter dataset once. */
function ensureSeeded(state) {
  if (state.skills.length || state.sessions.length || state.goals.length || state.feedback.length) return state;

  const t = nowIso();
  const s1 = { id: uid("skill"), name: "Behavioral STAR stories", category: "Behavioral", level: 2, targetLevel: 4, notes: "Craft 6 stories.", createdAt: t, updatedAt: t };
  const s2 = { id: uid("skill"), name: "System design", category: "Technical", level: 1, targetLevel: 3, notes: "Practice trade-offs and diagrams.", createdAt: t, updatedAt: t };
  const s3 = { id: uid("skill"), name: "Coding speed", category: "Technical", level: 3, targetLevel: 4, notes: "Warm-up drills.", createdAt: t, updatedAt: t };

  const sess1 = { id: uid("sess"), date: new Date().toISOString().slice(0, 10), skillId: s3.id, durationMinutes: 45, difficulty: 3, notes: "Arrays + strings drills.", createdAt: t, updatedAt: t };
  const fb1 = { id: uid("fb"), date: new Date().toISOString().slice(0, 10), sessionId: sess1.id, source: "Self", sentiment: "neutral", strengths: "More consistent on edge cases.", improvements: "Reduce time spent on setup.", createdAt: t, updatedAt: t };
  const g1 = { id: uid("goal"), title: "Reach level 4 on STAR stories", skillId: s1.id, targetDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10), targetLevel: 4, status: "active", notes: "Write and rehearse 6 stories.", createdAt: t, updatedAt: t };

  return {
    ...state,
    skills: [s1, s2, s3],
    sessions: [sess1],
    feedback: [fb1],
    goals: [g1]
  };
}

// PUBLIC_INTERFACE
export function getSnapshot() {
  /** Returns the current persisted state snapshot (seeded). */
  const loaded = loadRaw();
  const seeded = ensureSeeded(loaded);
  if (seeded !== loaded) saveRaw(seeded);
  return seeded;
}

function updateState(mutator) {
  const prev = getSnapshot();
  const next = mutator(prev);
  saveRaw(next);
  return next;
}

// ----- Skills -----
// PUBLIC_INTERFACE
export function listSkills() {
  /** Returns skills sorted by updatedAt desc. */
  const { skills } = getSnapshot();
  return [...skills].sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
}

// PUBLIC_INTERFACE
export function createSkill(input) {
  /** Creates a skill. */
  const t = nowIso();
  const skill = {
    id: uid("skill"),
    name: input.name.trim(),
    category: input.category?.trim() || "General",
    level: Number(input.level ?? 1),
    targetLevel: Number(input.targetLevel ?? Math.max(1, Number(input.level ?? 1))),
    notes: input.notes?.trim() || "",
    createdAt: t,
    updatedAt: t
  };

  return updateState((s) => ({ ...s, skills: [skill, ...s.skills] }));
}

// PUBLIC_INTERFACE
export function updateSkill(id, patch) {
  /** Updates a skill by id. */
  const t = nowIso();
  return updateState((s) => {
    const skills = s.skills.map((sk) => (sk.id === id ? { ...sk, ...patch, updatedAt: t } : sk));
    return { ...s, skills };
  });
}

// PUBLIC_INTERFACE
export function deleteSkill(id) {
  /** Deletes a skill and cascades related sessions/feedback/goals. */
  return updateState((s) => {
    const sessions = s.sessions.filter((x) => x.skillId !== id);
    const sessionIds = new Set(sessions.map((x) => x.id));
    const feedback = s.feedback.filter((f) => sessionIds.has(f.sessionId));
    const goals = s.goals.filter((g) => g.skillId !== id);

    return {
      ...s,
      skills: s.skills.filter((sk) => sk.id !== id),
      sessions,
      feedback,
      goals
    };
  });
}

// ----- Sessions -----
// PUBLIC_INTERFACE
export function listSessions() {
  /** Returns sessions sorted by date desc then updatedAt desc. */
  const { sessions } = getSnapshot();
  return [...sessions].sort((a, b) => {
    const c = (b.date || "").localeCompare(a.date || "");
    if (c !== 0) return c;
    return (b.updatedAt || "").localeCompare(a.updatedAt || "");
  });
}

// PUBLIC_INTERFACE
export function createSession(input) {
  /** Creates a practice session. */
  const t = nowIso();
  const session = {
    id: uid("sess"),
    date: input.date,
    skillId: input.skillId,
    durationMinutes: Number(input.durationMinutes ?? 30),
    difficulty: Number(input.difficulty ?? 3),
    notes: input.notes?.trim() || "",
    createdAt: t,
    updatedAt: t
  };

  return updateState((s) => ({ ...s, sessions: [session, ...s.sessions] }));
}

// PUBLIC_INTERFACE
export function updateSession(id, patch) {
  /** Updates a practice session. */
  const t = nowIso();
  return updateState((s) => ({
    ...s,
    sessions: s.sessions.map((se) => (se.id === id ? { ...se, ...patch, updatedAt: t } : se))
  }));
}

// PUBLIC_INTERFACE
export function deleteSession(id) {
  /** Deletes a session and related feedback. */
  return updateState((s) => ({
    ...s,
    sessions: s.sessions.filter((se) => se.id !== id),
    feedback: s.feedback.filter((f) => f.sessionId !== id)
  }));
}

// ----- Feedback -----
// PUBLIC_INTERFACE
export function listFeedback() {
  /** Returns feedback sorted by date desc then updatedAt desc. */
  const { feedback } = getSnapshot();
  return [...feedback].sort((a, b) => {
    const c = (b.date || "").localeCompare(a.date || "");
    if (c !== 0) return c;
    return (b.updatedAt || "").localeCompare(a.updatedAt || "");
  });
}

// PUBLIC_INTERFACE
export function createFeedback(input) {
  /** Creates feedback tied to a session. */
  const t = nowIso();
  const item = {
    id: uid("fb"),
    date: input.date,
    sessionId: input.sessionId,
    source: input.source?.trim() || "Peer",
    sentiment: input.sentiment || "neutral",
    strengths: input.strengths?.trim() || "",
    improvements: input.improvements?.trim() || "",
    createdAt: t,
    updatedAt: t
  };
  return updateState((s) => ({ ...s, feedback: [item, ...s.feedback] }));
}

// PUBLIC_INTERFACE
export function updateFeedback(id, patch) {
  /** Updates feedback. */
  const t = nowIso();
  return updateState((s) => ({
    ...s,
    feedback: s.feedback.map((f) => (f.id === id ? { ...f, ...patch, updatedAt: t } : f))
  }));
}

// PUBLIC_INTERFACE
export function deleteFeedback(id) {
  /** Deletes feedback by id. */
  return updateState((s) => ({ ...s, feedback: s.feedback.filter((f) => f.id !== id) }));
}

// ----- Goals -----
// PUBLIC_INTERFACE
export function listGoals() {
  /** Returns goals sorted by status (active first) then targetDate asc. */
  const { goals } = getSnapshot();
  return [...goals].sort((a, b) => {
    const aRank = a.status === "done" ? 1 : 0;
    const bRank = b.status === "done" ? 1 : 0;
    if (aRank !== bRank) return aRank - bRank;
    return (a.targetDate || "").localeCompare(b.targetDate || "");
  });
}

// PUBLIC_INTERFACE
export function createGoal(input) {
  /** Creates a goal. */
  const t = nowIso();
  const goal = {
    id: uid("goal"),
    title: input.title.trim(),
    skillId: input.skillId || "",
    targetDate: input.targetDate || new Date().toISOString().slice(0, 10),
    targetLevel: Number(input.targetLevel ?? 3),
    status: input.status || "active",
    notes: input.notes?.trim() || "",
    createdAt: t,
    updatedAt: t
  };

  return updateState((s) => ({ ...s, goals: [goal, ...s.goals] }));
}

// PUBLIC_INTERFACE
export function updateGoal(id, patch) {
  /** Updates a goal by id. */
  const t = nowIso();
  return updateState((s) => ({
    ...s,
    goals: s.goals.map((g) => (g.id === id ? { ...g, ...patch, updatedAt: t } : g))
  }));
}

// PUBLIC_INTERFACE
export function deleteGoal(id) {
  /** Deletes a goal. */
  return updateState((s) => ({ ...s, goals: s.goals.filter((g) => g.id !== id) }));
}

// ----- Derived helpers -----
// PUBLIC_INTERFACE
export function computeDashboardMetrics() {
  /** Computes small dashboard metrics for cards/charts. */
  const snap = getSnapshot();
  const skills = snap.skills;
  const sessions = snap.sessions;

  const avgLevel = skills.length ? skills.reduce((sum, s) => sum + Number(s.level || 0), 0) / skills.length : 0;
  const avgTarget = skills.length ? skills.reduce((sum, s) => sum + Number(s.targetLevel || 0), 0) / skills.length : 0;

  const last7 = sessions.filter((s) => {
    const d = new Date(`${s.date}T00:00:00Z`).getTime();
    return d >= Date.now() - 7 * 86400000;
  });

  const minutes7 = last7.reduce((sum, s) => sum + Number(s.durationMinutes || 0), 0);

  const activeGoals = snap.goals.filter((g) => g.status !== "done").length;

  return {
    totalSkills: skills.length,
    avgLevel,
    avgTarget,
    sessions7: last7.length,
    minutes7,
    activeGoals
  };
}
