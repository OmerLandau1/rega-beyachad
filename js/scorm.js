// LMS connection (SCORM 1.2) through the pipwerks wrapper.
// Milestone 1: open the connection, greet the learner by name, and explain when answers will not be saved.
// Every call is guarded, so the site keeps working when it is opened outside an LMS.
(function () {
  const scorm = window.pipwerks && window.pipwerks.SCORM;

  // Open the connection. Returns true only when a SCORM 1.2 API answered.
  function connectToLms() {
    if (!scorm) return false;
    // The wrapper logs every step to the console; we report only real failures ourselves.
    window.pipwerks.debug.isActive = false;
    // Look only for the SCORM 1.2 API, never for a 2004 one.
    scorm.version = '1.2';
    try {
      return scorm.init() === true;
    } catch (error) {
      console.warn('SCORM init failed:', error);
      return false;
    }
  }

  const isConnected = connectToLms();

  // Read one CMI field. Returns an empty string when there is no LMS or the read fails.
  function readLmsValue(field) {
    if (!isConnected) return '';
    try {
      const value = scorm.get(field);
      const errorCode = Number(scorm.debug.getCode());
      if (errorCode !== 0) {
        console.warn(`SCORM get "${field}" failed. Error ${errorCode}: ${scorm.debug.getInfo(errorCode)}`);
        return '';
      }
      return value == null ? '' : String(value);
    } catch (error) {
      console.warn(`SCORM get "${field}" failed:`, error);
      return '';
    }
  }

  // Moodle sends "Last, First". Show "First Last"; a name without a comma is shown as it is.
  function formatLearnerName(rawName) {
    const name = String(rawName).replace(/\s+/g, ' ').trim();
    const commaIndex = name.indexOf(',');
    if (commaIndex < 0) return name;
    const lastName = name.slice(0, commaIndex).trim();
    const firstName = name.slice(commaIndex + 1).trim();
    return [firstName, lastName].filter(Boolean).join(' ');
  }

  const learnerName = formatLearnerName(readLmsValue('cmi.core.student_name'));
  const isReviewMode = readLmsValue('cmi.core.lesson_mode') === 'review';

  // "שלום!" without a name, "שלום דנה כהן!" with one.
  function showLearnerGreeting(name) {
    const target = document.getElementById('learner-name');
    if (target) target.textContent = name ? ` ${name}` : '';
  }

  // A yellow notice when answers will not be saved: outside the LMS, or in review mode.
  function showLmsNotice(texts) {
    const notice = document.getElementById('lms-notice');
    if (!notice) return;
    const message = !isConnected ? texts.outside : isReviewMode ? texts.review : '';
    notice.textContent = message;
    notice.hidden = !message;
  }

  // Called by script.js once the content has loaded.
  function showStatus(texts) {
    showLearnerGreeting(learnerName);
    if (texts) showLmsNotice(texts);
  }

  // Write one CMI field. Logs the field and the LMS error code when the LMS refuses it.
  function writeLmsValue(field, value) {
    if (!isConnected) return false;
    try {
      if (scorm.set(field, value)) return true;
      const errorCode = Number(scorm.debug.getCode());
      console.warn(`SCORM set "${field}" failed. Error ${errorCode}: ${scorm.debug.getInfo(errorCode)}`);
    } catch (error) {
      console.warn(`SCORM set "${field}" failed:`, error);
    }
    return false;
  }

  // Option keys become letters by their order in content.json: the first option is "a".
  // Several answers are sorted and joined with commas, e.g. "a,c".
  function toLetters(keys, optionKeys) {
    return keys
      .map(key => String.fromCharCode(97 + optionKeys.indexOf(key)))
      .sort()
      .join(',');
  }

  const pad = number => String(number).padStart(2, '0');
  // CMITime: HH:MM:SS
  function formatTime(date) {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  // One practice result as the interaction fields in the spec's mapping table (part 4).
  function buildInteraction(result, number) {
    const isText = result.type === 'text';
    const toResponse = keys => isText ? keys.join(' ').slice(0, 255) : toLetters(keys, result.optionKeys);
    return {
      id: `Q${number}_${result.id}`,
      type: isText ? 'fill-in' : 'choice',
      time: formatTime(result.checkedAt instanceof Date ? result.checkedAt : new Date()),
      pattern: toResponse(result.correctAnswers),
      response: toResponse(result.answers),
      // SCORM 1.2 has no "partial": a partly correct selection is reported as wrong.
      result: result.state === 'correct' ? 'correct' : 'wrong'
    };
  }

  // Write all practice answers once, after the existing interactions, then commit.
  // Returns true only when every field was stored.
  let interactionsReported = false;
  function reportInteractions(results) {
    if (!isConnected || isReviewMode || interactionsReported) return false;
    interactionsReported = true;
    // Start after earlier attempts, so they are not overwritten.
    let index = parseInt(readLmsValue('cmi.interactions._count'), 10);
    if (!Number.isInteger(index) || index < 0) index = 0;
    let allStored = true;
    results.forEach((result, position) => {
      const interaction = buildInteraction(result, position + 1);
      const prefix = `cmi.interactions.${index + position}`;
      // The id must be written first.
      [
        ['id', interaction.id],
        ['type', interaction.type],
        ['time', interaction.time],
        ['correct_responses.0.pattern', interaction.pattern],
        ['student_response', interaction.response],
        ['result', interaction.result]
      ].forEach(([field, value]) => {
        if (!writeLmsValue(`${prefix}.${field}`, value)) allStored = false;
      });
    });
    if (!scorm.save()) {
      const errorCode = Number(scorm.debug.getCode());
      console.warn(`SCORM commit failed. Error ${errorCode}: ${scorm.debug.getInfo(errorCode)}`);
      allStored = false;
    }
    return allStored;
  }

  // The practice announces a finished attempt; report it once.
  let lastReport = null;
  document.addEventListener('practice:completed', event => {
    lastReport = { interactionsStored: reportInteractions(event.detail.results) };
  });

  window.regaLms = { isConnected, isReviewMode, learnerName, showStatus, getLastReport: () => lastReport };
})();
