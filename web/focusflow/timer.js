/*
 * FocusTimer: the timer's rules, with no knowledge of the page.
 *
 * While running, the timer stores the moment it should end and works out the
 * remaining time from the clock on every read. A late or skipped tick, which
 * is common in background tabs, therefore never makes the timer drift.
 */
class FocusTimer {
  /**
   * @param {{focus: number, break: number}} durations in milliseconds
   * @param {(finishedMode: string) => void} onComplete called once per finished timer
   * @param {() => number} now clock in milliseconds
   */
  constructor(durations, onComplete, now = () => Date.now()) {
    this.durations = { ...durations };
    this.onComplete = onComplete;
    this.now = now;
    this.mode = "focus";
    this.reset();
  }

  /** Milliseconds left, never below zero. */
  get remaining() {
    return this.status === "running" ? Math.max(0, this.endsAt - this.now()) : this.savedRemaining;
  }

  /** Share of the current timer that is left, from 1 down to 0. */
  get fractionLeft() {
    return Math.min(1, this.remaining / this.length);
  }

  /** Starts a new timer or resumes a paused one. */
  start() {
    if (this.status === "running") {
      return;
    }
    this.endsAt = this.now() + this.savedRemaining;
    this.status = "running";
  }

  pause() {
    // Time may have run out since the last tick, so settle that first.
    if (this.tick() || this.status !== "running") {
      return;
    }
    this.savedRemaining = this.remaining;
    this.status = "paused";
  }

  /** Returns to the full duration of the current mode. */
  reset() {
    this.status = "idle";
    this.endsAt = null;
    this.length = this.durations[this.mode];
    this.savedRemaining = this.length;
  }

  /** Switches mode and stops the timer. An unfinished session is not counted. */
  setMode(mode) {
    this.mode = mode;
    this.reset();
  }

  /** A timer already in progress keeps its length; new durations apply next time. */
  setDurations(durations) {
    this.durations = { ...durations };
    if (this.status === "idle") {
      this.reset();
    }
  }

  /** Call regularly. Finishes the timer when its end has passed; returns true if so. */
  tick() {
    if (this.status !== "running" || this.now() < this.endsAt) {
      return false;
    }
    const finishedMode = this.mode;
    this.setMode(finishedMode === "focus" ? "break" : "focus");
    this.onComplete(finishedMode);
    return true;
  }
}
