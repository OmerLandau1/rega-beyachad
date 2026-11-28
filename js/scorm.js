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

  window.regaLms = { isConnected, isReviewMode, learnerName, showStatus };
})();
