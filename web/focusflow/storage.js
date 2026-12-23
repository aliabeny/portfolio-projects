/*
 * Reading and writing FocusFlow data in localStorage.
 *
 * Everything read back is checked, because stored data can be missing, edited
 * by hand, or left over from another version.
 */
const FocusStorage = (() => {
  const KEYS = {
    tasks: "focusflow.tasks",
    sessions: "focusflow.sessions",
    settings: "focusflow.settings"
  };

  const LIMITS = {
    focusMinutes: { min: 1, max: 180 },
    breakMinutes: { min: 1, max: 60 }
  };

  const DEFAULT_SETTINGS = {
    focusMinutes: 25,
    breakMinutes: 5,
    autoStart: false,
    playSound: true
  };

  function read(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  }

  /** Returns false when the browser refuses to store data. */
  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  const isCount = (value) => Number.isSafeInteger(value) && value >= 0;

  const isValidMinutes = (name, value) =>
    Number.isInteger(value) && value >= LIMITS[name].min && value <= LIMITS[name].max;

  /** The local calendar date, such as "2025-03-09". */
  function todayKey(date = new Date()) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
  }

  function loadTasks() {
    const saved = read(KEYS.tasks);
    if (!Array.isArray(saved)) {
      return [];
    }
    return saved
      .filter((task) => task && typeof task.id === "string" && typeof task.text === "string")
      .map(({ id, text, done }) => ({ id, text, done: done === true }));
  }

  /** Session counts, with today's count starting again on a new day. */
  function loadSessions() {
    const saved = read(KEYS.sessions) ?? {};
    const day = todayKey();
    const total = isCount(saved.total) ? saved.total : 0;
    const today = saved.day === day && isCount(saved.today) ? saved.today : 0;
    return { day, today, total: Math.max(total, today) };
  }

  function loadSettings() {
    const saved = read(KEYS.settings) ?? {};
    const settings = { ...DEFAULT_SETTINGS };
    for (const name of Object.keys(LIMITS)) {
      if (isValidMinutes(name, saved[name])) {
        settings[name] = saved[name];
      }
    }
    for (const name of ["autoStart", "playSound"]) {
      if (typeof saved[name] === "boolean") {
        settings[name] = saved[name];
      }
    }
    return settings;
  }

  return {
    KEYS,
    LIMITS,
    isValidMinutes,
    todayKey,
    loadTasks,
    loadSessions,
    loadSettings,
    saveTasks: (tasks) => write(KEYS.tasks, tasks),
    saveSessions: (sessions) => write(KEYS.sessions, sessions),
    saveSettings: (settings) => write(KEYS.settings, settings)
  };
})();
