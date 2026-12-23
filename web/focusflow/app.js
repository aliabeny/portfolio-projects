/* FocusFlow: connects the timer, tasks and settings to the page. */
(() => {
  "use strict";

  const APP_NAME = "FocusFlow";
  const TICK_INTERVAL_MS = 250;
  const MAX_SESSION_MARKS = 24;
  const MODE_NAMES = { focus: "Focus", break: "Break" };
  const PHASES = {
    focus: { idle: "Ready to focus", running: "Focusing", paused: "Focus paused" },
    break: { idle: "Ready for a break", running: "On a break", paused: "Break paused" }
  };

  const byId = (id) => document.getElementById(id);
  const elements = {
    timer: byId("timer"),
    tank: byId("tank"),
    times: document.querySelectorAll("[data-time]"),
    phases: document.querySelectorAll("[data-phase]"),
    ticks: document.querySelectorAll("[data-ticks]"),
    modeButtons: document.querySelectorAll("[data-mode-button]"),
    toggle: byId("toggle-button"),
    reset: byId("reset-button"),
    announcer: byId("announcer"),
    sessionsToday: byId("sessions-today"),
    sessionsTotal: byId("sessions-total"),
    sessionMarks: byId("session-marks"),
    storageNotice: byId("storage-notice"),
    tasksHeading: byId("tasks-heading"),
    taskSummary: byId("task-summary"),
    taskForm: byId("task-form"),
    taskInput: byId("task-input"),
    taskError: byId("task-error"),
    taskList: byId("task-list"),
    taskTemplate: byId("task-template"),
    emptyState: byId("empty-state"),
    settingsForm: byId("settings-form"),
    focusMinutes: byId("focus-minutes"),
    breakMinutes: byId("break-minutes"),
    autoStart: byId("auto-start"),
    playSound: byId("play-sound"),
    settingsMessage: byId("settings-message")
  };

  let settings = FocusStorage.loadSettings();
  let sessions = FocusStorage.loadSessions();
  let tasks = FocusStorage.loadTasks();
  let intervalId = null;
  let drawnTickLength = null;
  let audioContext = null;

  const toDurations = ({ focusMinutes, breakMinutes }) => ({
    focus: focusMinutes * 60000,
    break: breakMinutes * 60000
  });

  const timer = new FocusTimer(toDurations(settings), onTimerComplete);

  /** Shows or hides the storage warning after each attempt to save. */
  function reportSave(succeeded) {
    elements.storageNotice.hidden = succeeded;
  }

  function announce(message) {
    elements.announcer.textContent = message;
  }

  function setText(nodes, text) {
    for (const node of nodes) {
      if (node.textContent !== text) {
        node.textContent = text;
      }
    }
  }

  // ---------- Timer ----------

  /** Rounds up, so the display reaches 00:00 only when time is really up. */
  function formatTime(milliseconds) {
    const seconds = Math.ceil(milliseconds / 1000);
    const pad = (number) => String(number).padStart(2, "0");
    return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
  }

  function renderTimer() {
    const { mode, status } = timer;
    const time = formatTime(timer.remaining);

    elements.timer.dataset.mode = mode;
    elements.timer.dataset.status = status;
    elements.timer.dataset.long = String(time.length > 5);
    elements.tank.style.setProperty("--level", timer.fractionLeft.toFixed(4));
    setText(elements.times, time);
    setText(elements.phases, PHASES[mode][status]);
    renderTicks();

    for (const button of elements.modeButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.modeButton === mode));
    }
    setText([elements.toggle], { idle: "Start", running: "Pause", paused: "Resume" }[status]);
    elements.reset.disabled = status === "idle";

    document.title = {
      idle: APP_NAME,
      running: `${time} ${MODE_NAMES[mode]} | ${APP_NAME}`,
      paused: `Paused ${time} | ${APP_NAME}`
    }[status];
  }

  /** Draws the minute scale on the side of the tank. */
  function renderTicks() {
    if (drawnTickLength === timer.length) {
      return;
    }
    drawnTickLength = timer.length;
    const minutes = timer.length / 60000;
    const step = [1, 2, 5, 10, 15, 30].find((size) => minutes / size <= 6);
    for (const container of elements.ticks) {
      container.replaceChildren();
      for (let minute = step; minute < minutes; minute += step) {
        const tick = document.createElement("span");
        tick.textContent = minute;
        tick.style.bottom = `${(minute / minutes) * 100}%`;
        container.append(tick);
      }
    }
  }

  function updateInterval() {
    if (timer.status === "running" && intervalId === null) {
      intervalId = setInterval(onTick, TICK_INTERVAL_MS);
    } else if (timer.status !== "running" && intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  function refreshTimer() {
    updateInterval();
    renderTimer();
  }

  function onTick() {
    timer.tick();
    refreshTimer();
  }

  function onTimerComplete(finishedMode) {
    if (finishedMode === "focus") {
      // Read the latest counts first, in case another tab has changed them.
      sessions = FocusStorage.loadSessions();
      sessions.today += 1;
      sessions.total += 1;
      reportSave(FocusStorage.saveSessions(sessions));
      renderSessions();
    }
    if (settings.playSound) {
      playChime();
    }
    if (settings.autoStart) {
      timer.start();
    }
    const finished = finishedMode === "focus" ? "Focus session finished." : "Break finished.";
    const next = finishedMode === "focus" ? "break" : "focus session";
    announce(`${finished} ${settings.autoStart ? `Your ${next} has started.` : `Your ${next} is ready to start.`}`);
  }

  function onToggle() {
    if (timer.status === "running") {
      timer.pause();
      if (timer.status === "paused") {
        announce(`Paused with ${formatTime(timer.remaining)} left.`);
      }
    } else {
      const action = timer.status === "paused" ? "resumed" : "started";
      prepareAudio();
      timer.start();
      announce(`${MODE_NAMES[timer.mode]} ${action}.`);
    }
    refreshTimer();
  }

  function onReset() {
    timer.reset();
    refreshTimer();
    // The reset button is now disabled, so hand keyboard focus to Start.
    elements.toggle.focus();
    announce(`Timer reset to ${formatTime(timer.remaining)}.`);
  }

  function onModeChange(mode) {
    if (mode === timer.mode) {
      return;
    }
    timer.setMode(mode);
    refreshTimer();
    announce(`${MODE_NAMES[mode]} timer set to ${formatTime(timer.remaining)}.`);
  }

  // ---------- Sound ----------

  /** Browsers allow audio only after a click or key press, so set it up on Start. */
  function prepareAudio() {
    const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
    if (!settings.playSound || !AudioContextClass) {
      return;
    }
    audioContext ??= new AudioContextClass();
    if (audioContext.state === "suspended") {
      audioContext.resume().catch(() => {});
    }
  }

  function playChime() {
    if (!audioContext) {
      return;
    }
    [523.25, 659.25, 783.99].forEach((frequency, index) => {
      const startsAt = audioContext.currentTime + index * 0.22;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, startsAt);
      gain.gain.exponentialRampToValueAtTime(0.25, startsAt + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startsAt + 0.9);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(startsAt);
      oscillator.stop(startsAt + 1);
    });
  }

  // ---------- Sessions ----------

  function renderSessions() {
    elements.sessionsToday.textContent = sessions.today;
    elements.sessionsTotal.textContent = sessions.total;
    const marks = Math.min(sessions.today, MAX_SESSION_MARKS);
    elements.sessionMarks.replaceChildren(
      ...Array.from({ length: marks }, () => document.createElement("i"))
    );
  }

  /** Starts today's count again if the page is left open past midnight. */
  function refreshSessionDay() {
    if (sessions.day !== FocusStorage.todayKey()) {
      sessions = { ...sessions, day: FocusStorage.todayKey(), today: 0 };
      renderSessions();
    }
  }

  // ---------- Tasks ----------

  function createTaskId() {
    // crypto.randomUUID is not available on every page opened from disk.
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  function saveTasks() {
    reportSave(FocusStorage.saveTasks(tasks));
  }

  function createTaskItem(task) {
    const item = elements.taskTemplate.content.firstElementChild.cloneNode(true);
    const checkbox = item.querySelector("input");
    const deleteButton = item.querySelector(".delete");
    item.dataset.id = task.id;
    checkbox.checked = task.done;
    item.querySelector(".task-text").textContent = task.text;
    deleteButton.setAttribute("aria-label", `Delete task: ${task.text}`);
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      saveTasks();
      renderTaskSummary();
    });
    deleteButton.addEventListener("click", () => deleteTask(task.id));
    return item;
  }

  function renderTasks() {
    elements.taskList.replaceChildren(...tasks.map(createTaskItem));
    renderTaskSummary();
  }

  function renderTaskSummary() {
    const done = tasks.filter((task) => task.done).length;
    elements.taskSummary.textContent = tasks.length > 0 ? `${done} of ${tasks.length} done` : "";
    elements.taskList.hidden = tasks.length === 0;
    elements.emptyState.hidden = tasks.length > 0;
  }

  function showTaskError(message) {
    elements.taskError.textContent = message;
    elements.taskInput.setAttribute("aria-invalid", String(message !== ""));
  }

  function onAddTask(event) {
    event.preventDefault();
    const text = elements.taskInput.value.trim();
    elements.taskInput.focus();
    if (text === "") {
      showTaskError("Type a task before adding it.");
      return;
    }
    tasks.push({ id: createTaskId(), text, done: false });
    elements.taskInput.value = "";
    showTaskError("");
    saveTasks();
    renderTasks();
  }

  function deleteTask(id) {
    const position = tasks.findIndex((task) => task.id === id);
    if (position === -1) {
      return;
    }
    tasks.splice(position, 1);
    saveTasks();
    renderTasks();
    // Keep keyboard users in place: next task, else the last one, else the input.
    const buttons = elements.taskList.querySelectorAll(".delete");
    (buttons[Math.min(position, buttons.length - 1)] ?? elements.taskInput).focus();
  }

  // ---------- Settings ----------

  function fillSettingsForm() {
    elements.focusMinutes.value = settings.focusMinutes;
    elements.breakMinutes.value = settings.breakMinutes;
    elements.autoStart.checked = settings.autoStart;
    elements.playSound.checked = settings.playSound;
  }

  function showSettingsMessage(message, invalidInput = null) {
    for (const input of [elements.focusMinutes, elements.breakMinutes]) {
      input.setAttribute("aria-invalid", String(input === invalidInput));
    }
    elements.settingsMessage.classList.toggle("error", invalidInput !== null);
    elements.settingsMessage.textContent = message;
    invalidInput?.focus();
  }

  function onSaveSettings(event) {
    event.preventDefault();
    const fields = [
      ["focusMinutes", elements.focusMinutes, "Focus"],
      ["breakMinutes", elements.breakMinutes, "Break"]
    ];
    for (const [name, input, label] of fields) {
      if (!FocusStorage.isValidMinutes(name, input.valueAsNumber)) {
        const { min, max } = FocusStorage.LIMITS[name];
        showSettingsMessage(`${label} minutes must be a whole number from ${min} to ${max}.`, input);
        return;
      }
    }
    settings = {
      focusMinutes: elements.focusMinutes.valueAsNumber,
      breakMinutes: elements.breakMinutes.valueAsNumber,
      autoStart: elements.autoStart.checked,
      playSound: elements.playSound.checked
    };
    reportSave(FocusStorage.saveSettings(settings));
    applySettings();
    showSettingsMessage(
      timer.status === "idle"
        ? "Settings saved."
        : "Settings saved. New lengths apply after the current timer."
    );
  }

  function applySettings() {
    timer.setDurations(toDurations(settings));
    if (timer.status === "running") {
      prepareAudio();
    }
    refreshTimer();
  }

  // ---------- Start-up ----------

  elements.toggle.addEventListener("click", onToggle);
  elements.reset.addEventListener("click", onReset);
  for (const button of elements.modeButtons) {
    button.addEventListener("click", () => onModeChange(button.dataset.modeButton));
  }
  elements.taskForm.addEventListener("submit", onAddTask);
  elements.taskInput.addEventListener("input", () => showTaskError(""));
  elements.settingsForm.addEventListener("submit", onSaveSettings);

  // Background tabs tick slowly, so catch up as soon as the page is visible.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      onTick();
      refreshSessionDay();
    }
  });
  setInterval(refreshSessionDay, 60000);

  // Keep data in step when FocusFlow is open in more than one tab.
  window.addEventListener("storage", (event) => {
    const changed = (key) => event.key === key || event.key === null;
    if (changed(FocusStorage.KEYS.tasks)) {
      tasks = FocusStorage.loadTasks();
      renderTasks();
    }
    if (changed(FocusStorage.KEYS.sessions)) {
      sessions = FocusStorage.loadSessions();
      renderSessions();
    }
    if (changed(FocusStorage.KEYS.settings)) {
      settings = FocusStorage.loadSettings();
      fillSettingsForm();
      applySettings();
    }
  });

  fillSettingsForm();
  renderSessions();
  renderTasks();
  refreshTimer();
})();
