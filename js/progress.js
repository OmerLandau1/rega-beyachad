// Autosave: the learner's progress is saved after every change and restored when the unit
// is opened again in the same browser (localStorage). Each part of the page registers a function
// that returns its current state; saving collects them all into one record.
// Nothing is saved until script.js has restored the page and called start(), so the setup
// itself never overwrites the stored record.
(function () {
  const KEY = 'rega-progress';
  const VERSION = 1;
  const parts = new Map();
  let started = false;

  function readStored() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY));
      return data && data.v === VERSION ? data : null;
    } catch {
      return null;
    }
  }

  const stored = readStored();

  function save() {
    if (!started) return;
    const data = { v: VERSION };
    parts.forEach((getState, name) => { data[name] = getState(); });
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (error) {
      console.warn('Progress was not saved:', error);
    }
  }

  // Some state changes without an event (the running timer), so save once more on leaving.
  addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') save();
  });

  window.regaProgress = {
    // The stored state of one part, or undefined on a first visit.
    saved: name => (stored ? stored[name] : undefined),
    hasSaved: () => Boolean(stored),
    register(name, getState) { parts.set(name, getState); },
    save,
    start() {
      started = true;
      save();
    }
  };
})();
