// LMS connection (SCORM 1.2) through the pipwerks wrapper (SCORM_API_wrapper.js).
// - Opens the connection and greets the learner by first name.
// - Saves progress in the LMS (cmi.suspend_data, cmi.core.lesson_location) for js/progress.js.
// - Reports the practice answers (cmi.interactions), score and status when the practice is finished.
// - Reports the feedback answers as interactions with result "neutral" (not graded).
// - In preview (browse) and review modes nothing is written.
// - Always leaves with exit = "suspend", so reopening continues the same attempt.
// Every call is guarded, so the site keeps working when it is opened outside an LMS.
(function () {
  const scorm = window.pipwerks && window.pipwerks.SCORM;
  const PASSING_SCORE = 60;
  // Session time is measured from page load.
  const sessionStart = Date.now();

  // Open the connection. Returns true only when a SCORM 1.2 API answered.
  function connectToLms() {
    if (!scorm) return false;
    // The wrapper logs every step to the console; we report only real failures ourselves.
    window.pipwerks.debug.isActive = false;
    // We set cmi.core.exit ourselves (always "suspend", see endSession).
    scorm.handleExitMode = false;
    // We also set the first "incomplete" ourselves, after reading the lesson mode, so that
    // a preview (browse) or a review writes nothing and does not count as an attempt.
    scorm.handleCompletionStatus = false;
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

  // Moodle sends "Last, First": keep only the first name. A name without a comma keeps its first word.
  // A value that does not look like a name (empty, an email, a user id, "undefined") returns '',
  // so the learner gets the general greeting instead of unclear text.
  function getFirstName(rawName) {
    const name = String(rawName)
      .replace(/[\u0000-\u001f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    const commaIndex = name.indexOf(',');
    const firstName = commaIndex < 0 ? name.split(' ')[0] : name.slice(commaIndex + 1).trim();
    const onlyNameCharacters = /^[\p{L}\p{M}'’׳״\- ]{1,40}$/u.test(firstName) && /\p{L}/u.test(firstName);
    const placeholder = /^(undefined|null|none|guest|n\/a)$/i.test(firstName);
    return onlyNameCharacters && !placeholder ? firstName : '';
  }

  const learnerName = getFirstName(readLmsValue('cmi.core.student_name'));
  // "review" (a finished attempt) and "browse" (Moodle's preview) are read-only: the saved progress
  // is shown, but nothing is written, so a preview never uses up an attempt.
  const lessonMode = readLmsValue('cmi.core.lesson_mode');
  const isReviewMode = lessonMode === 'review' || lessonMode === 'browse';
  // A first normal launch moves from "not attempted" to "incomplete", as the wrapper would.
  // A passed status is never lowered.
  let initialStatus = readLmsValue('cmi.core.lesson_status');
  if (isConnected && !isReviewMode && initialStatus === 'not attempted'
      && writeLmsValue('cmi.core.lesson_status', 'incomplete')) {
    initialStatus = 'incomplete';
    commitToLms();
  }
  let texts = null;

  // "שלום דנה!" with a first name; the general greeting from content.json is already in the page without one.
  function showLearnerGreeting(name) {
    const target = document.getElementById('learner-greeting');
    if (!target || !name || !texts || !texts.greeting) return;
    // <bdi> keeps a name in another script (e.g. "Dana") from moving the "!" to the wrong side.
    const [before, after = ''] = texts.greeting.split('{name}');
    const nameNode = document.createElement('bdi');
    nameNode.textContent = name;
    target.replaceChildren(before, nameNode, after);
  }

  // A yellow notice when answers will not be saved: outside the LMS, or in review mode.
  function showLmsNotice(texts) {
    const notice = document.getElementById('lms-notice');
    if (!notice) return;
    const message = !isConnected ? texts.outside : isReviewMode ? texts.review : '';
    const headerMessage = document.getElementById('header-message');
    if (headerMessage) headerMessage.hidden = Boolean(message);
    notice.textContent = message ? keepLastWords(message) : '';
    notice.hidden = !message;
  }

  // Called by script.js once the content has loaded.
  function showStatus(lmsTexts) {
    texts = lmsTexts || null;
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

  // Write all practice answers once, after the existing interactions. The caller commits.
  // Returns true only when every field was accepted.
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
    return allStored;
  }

  // The feedback form, sent when the learner presses "send". It is written as extra
  // interactions after the existing ones, with result "neutral", so it never affects
  // the score or the status. The comment is cut to 255 characters (CMIString255).
  let feedbackReported = false;
  function reportFeedback({ usefulness, intent, comment }) {
    if (!isConnected || isReviewMode || feedbackReported) return false;
    feedbackReported = true;
    let index = parseInt(readLmsValue('cmi.interactions._count'), 10);
    if (!Number.isInteger(index) || index < 0) index = 0;
    const time = formatTime(new Date());
    const text = String(comment || '').replace(/\s+/g, ' ').trim().slice(0, 255);
    const answers = [
      ['feedback_usefulness', 'likert', usefulness],
      ['feedback_intent', 'choice', intent],
      ['feedback_comment', 'fill-in', text]
    ].filter(([, , response]) => response);
    let allStored = true;
    answers.forEach(([id, type, response], position) => {
      const prefix = `cmi.interactions.${index + position}`;
      [['id', id], ['type', type], ['time', time], ['student_response', String(response)], ['result', 'neutral']]
        .forEach(([field, value]) => {
          if (!writeLmsValue(`${prefix}.${field}`, value)) allStored = false;
        });
    });
    return commitToLms() && allStored;
  }

  // Score 0-100, always updated to the latest attempt.
  function reportScore(score) {
    return [
      writeLmsValue('cmi.core.score.min', '0'),
      writeLmsValue('cmi.core.score.max', '100'),
      writeLmsValue('cmi.core.score.raw', String(score))
    ].every(Boolean);
  }

  // passed / failed by the pass mark. A learner who already passed stays passed.
  function reportStatus(score) {
    if (initialStatus === 'passed') return true;
    return writeLmsValue('cmi.core.lesson_status', score >= PASSING_SCORE ? 'passed' : 'failed');
  }

  // Commit everything written so far. Logs the LMS error code when the commit fails.
  function commitToLms() {
    try {
      if (scorm.save()) return true;
      const errorCode = Number(scorm.debug.getCode());
      console.warn(`SCORM commit failed. Error ${errorCode}: ${scorm.debug.getInfo(errorCode)}`);
    } catch (error) {
      console.warn('SCORM commit failed:', error);
    }
    return false;
  }

  // A finished practice: interactions, score and status, then one commit.
  // Returns true only when everything was stored.
  let attemptReported = false;
  function reportAttempt({ score, results }) {
    if (!isConnected || isReviewMode || attemptReported) return false;
    attemptReported = true;
    const interactionsStored = reportInteractions(results);
    const scoreStored = reportScore(score);
    const statusStored = reportStatus(score);
    const committed = commitToLms();
    return interactionsStored && scoreStored && statusStored && committed;
  }

  // Add one sentence after the score: saved, not saved, or why it could not be saved.
  function showSaveResult(saved) {
    const completion = document.getElementById('practice-completion');
    if (!completion || !texts) return;
    const message = !isConnected ? texts.notSavedOutside
      : isReviewMode ? texts.notSavedReview
      : saved ? texts.saved : texts.saveFailed;
    if (message) completion.textContent = keepLastWords(`${completion.textContent} ${message}`);
  }

  // The practice announces a finished attempt; report it once and tell the learner the result.
  let lastReport = null;
  document.addEventListener('practice:completed', event => {
    const saved = reportAttempt(event.detail);
    lastReport = { saved };
    showSaveResult(saved);
  });

  // Saved progress. cmi.suspend_data holds the record from js/progress.js (at most 4096 characters
  // in SCORM 1.2), and cmi.core.lesson_location the section the learner reached.
  const SUSPEND_DATA_LIMIT = 4096;
  const COMMIT_DELAY = 3000;
  let commitTimer;

  // Progress record for js/progress.js (read and write).
  function readProgress() {
    return readLmsValue('cmi.suspend_data');
  }

  // A commit is a request to the LMS server, so frequent changes are grouped into one commit
  // a few seconds later. Important moments (a checked answer, a sent form, leaving the page) commit now.
  function writeProgress(record, location, commitNow = false) {
    if (!isConnected || isReviewMode || sessionEnded) return false;
    if (record.length > SUSPEND_DATA_LIMIT) {
      console.warn(`Progress not saved: ${record.length} characters, the LMS keeps up to ${SUSPEND_DATA_LIMIT}.`);
      return false;
    }
    let stored = writeLmsValue('cmi.suspend_data', record);
    if (location) stored = writeLmsValue('cmi.core.lesson_location', String(location).slice(0, 255)) && stored;
    clearTimeout(commitTimer);
    if (commitNow) return commitToLms() && stored;
    commitTimer = setTimeout(commitToLms, COMMIT_DELAY);
    return stored;
  }

  // CMITimespan: HHHH:MM:SS.SS
  function formatTimespan(milliseconds) {
    const totalSeconds = Math.max(0, milliseconds) / 1000;
    const hours = Math.min(9999, Math.floor(totalSeconds / 3600));
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = (totalSeconds % 60).toFixed(2).padStart(5, '0');
    return `${String(hours).padStart(4, '0')}:${pad(minutes)}:${seconds}`;
  }

  // Leaving the page: write the last progress, the session time and exit=suspend, then close
  // the session once. "suspend" also after the practice is finished, so the LMS keeps the attempt
  // and its saved progress, and reopening continues it rather than starting over.
  // The wrapper commits and calls LMSFinish.
  let sessionEnded = false;
  function endSession() {
    if (!isConnected || sessionEnded) return;
    document.dispatchEvent(new Event('lms:ending'));
    clearTimeout(commitTimer);
    sessionEnded = true;
    if (!isReviewMode) {
      writeLmsValue('cmi.core.session_time', formatTimespan(Date.now() - sessionStart));
      writeLmsValue('cmi.core.exit', 'suspend');
    }
    try {
      scorm.quit();
    } catch (error) {
      console.warn('SCORM quit failed:', error);
    }
  }
  window.addEventListener('pagehide', endSession);
  window.addEventListener('beforeunload', endSession);

  window.regaLms = {
    isConnected, isReviewMode, learnerName, showStatus, readProgress, writeProgress, reportFeedback,
    getLastReport: () => lastReport
  };
})();
