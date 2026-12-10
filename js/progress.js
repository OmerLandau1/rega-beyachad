// Autosave: the learner's progress is saved after every change and restored when the unit
// is opened again. Inside the LMS it is kept in the LMS (js/scorm.js: cmi.suspend_data), so it
// follows the learner to another device; outside it, in this browser (localStorage), so it
// works on the same device and browser. Each part of the page registers a function
// that returns its current state; saving collects them all into one record.
// Nothing is saved until script.js has restored the page and called start(), so the setup
// itself never overwrites the stored record.
(function () {
  const KEY = 'rega-progress';
  const VERSION = 1;
  const parts = new Map();
  // scorm.js runs before this file. In the LMS, the browser's storage is not used at all.
  const lms = window.regaLms && window.regaLms.isConnected ? window.regaLms : null;
  let started = false;

  // The stored record, or null if there is none or it is from an older version.
  function readStored() {
    try {
      const data = JSON.parse(lms ? lms.readProgress() : localStorage.getItem(KEY));
      return data && data.v === VERSION ? data : null;
    } catch {
      return null;
    }
  }

  const stored = readStored();

  // commitNow: send it to the LMS server at once rather than a few seconds later.
  function save({ commitNow = false } = {}) {
    if (!started) return;
    const data = { v: VERSION };
    parts.forEach((getState, name) => { data[name] = getState(); });
    if (lms) {
      lms.writeProgress(JSON.stringify(data), data.section, commitNow);
      return;
    }
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (error) {
      console.warn('Progress was not saved:', error);
    }
  }

  // Some state changes without an event (the running timer), so save once more on leaving:
  // before the LMS session closes, and when the page is hidden (a phone may close it later).
  const saveNow = () => save({ commitNow: true });
  document.addEventListener('lms:ending', saveNow);
  addEventListener('pagehide', saveNow);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveNow();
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
