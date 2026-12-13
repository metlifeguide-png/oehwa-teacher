const STORAGE_KEY = 'oehwa_v2_state';

const DEFAULT_STATE = {
  lang: 'ja',
  ttsRate: 0.8,
  hintMode: 'auto',
  todayDate: '',
  todaySpoken: 0,
  streak: 0,
  drillCounts: {},
  notes: [],
};

function todayYmd() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const state = { ...DEFAULT_STATE, ...parsed };
    const today = todayYmd();
    if (state.todayDate !== today) {
      if (state.todayDate && state.todaySpoken > 0) state.streak += 1;
      state.todayDate = today;
      state.todaySpoken = 0;
    }
    return state;
  } catch {
    return { ...DEFAULT_STATE, todayDate: todayYmd() };
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function recordSpoken(state, courseId) {
  state.todaySpoken += 1;
  if (courseId) {
    state.drillCounts[courseId] = (state.drillCounts[courseId] || 0) + 1;
  }
  saveState(state);
}

export function addCorrectionNote(state, entry) {
  const exists = state.notes.some(
    (n) => n.lang === entry.lang && n.better === entry.better && !n.mastered
  );
  if (exists) return false;
  state.notes.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    date: todayYmd(),
    mastered: false,
    ...entry,
  });
  saveState(state);
  return true;
}

export function toggleNoteMastered(state, id) {
  const item = state.notes.find((n) => n.id === id);
  if (item) {
    item.mastered = !item.mastered;
    saveState(state);
  }
}

export function deleteNote(state, id) {
  state.notes = state.notes.filter((n) => n.id !== id);
  saveState(state);
}
