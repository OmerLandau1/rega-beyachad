const find = (selector) => document.querySelector(selector);

// Scroll the page to an exact position, smoothly unless the user prefers reduced motion.
function scrollToTop(top) {
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  scrollTo({ top: Math.max(0, Math.round(top)), behavior: smooth ? 'smooth' : 'instant' });
}

// Bind the last two words with a non-breaking space, so a line never ends with a single word.
const keepLastWords = text => String(text).replace(/ ([^ ]+)$/, '\u00a0$1');

function element(tag, className = '', text = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = keepLastWords(text);
  return node;
}

function addChoices(fieldset, id, options, type = 'radio') {
  Object.entries(options).forEach(([value, label]) => {
    const row = element('div', 'form-check');
    const input = element('input', 'form-check-input');
    Object.assign(input, { type, name: id, value, id: `${id}-${value}` });
    const caption = element('label', 'form-check-label', label);
    caption.htmlFor = input.id;
    row.append(input, caption);
    fieldset.append(row);
  });
}

function setInvalid(input, invalid) {
  if (invalid) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
}

function renderFaq(faq) {
  const items = find('#faq-items');
  faq.items.forEach(({ question, answer }) => {
    const details = element('details', 'faq-item');
    details.name = 'faq';
    const summary = element('summary');
    summary.append(element('span', 'h5 d-block mb-0', question));
    details.append(summary, element('p', 'mb-0 faq-answer', answer));
    // Opening a question brings its whole answer onto the screen.
    details.addEventListener('toggle', () => {
      if (!details.open) return;
      requestAnimationFrame(() => {
        const box = details.getBoundingClientRect();
        if (box.bottom > innerHeight - 8) scrollToTop(box.top + scrollY - (innerHeight - box.height - 16));
      });
    });
    items.append(details);
  });
}

// A flip card: the front shows the activity and its duration, the back the explanation and an opening sentence.
function createActivityCard(activity, labels) {
  const card = element('li', 'activity-card');
  const flip = element('button', 'flip-card');
  flip.type = 'button';
  flip.setAttribute('aria-pressed', 'false');

  const front = element('span', 'flip-face flip-front');
  const art = element('img', 'card-art');
  Object.assign(art, { src: `assets/illustrations/transparent/${activity.image}.png`, width: 512, height: 512, alt: '' });
  const frontText = element('span', 'flip-text');
  const title = element('span', 'card-title');
  title.append(keepLastWords(activity.title));
  frontText.append(title, element('span', 'card-meta', `${activity.duration} · ${activity.mode}`), flipHint(labels.flipHint));
  front.append(art, frontText);

  const back = element('span', 'flip-face flip-back');
  back.setAttribute('aria-hidden', 'true');
  const firstStep = element('span', 'card-first-step');
  firstStep.append(element('span', 'card-first-step-label', labels.firstStepLabel), element('span', 'card-first-step-quote', activity.first_step));
  back.append(element('span', 'card-back-title', activity.title), element('span', 'card-description', activity.description), firstStep, flipHint(labels.flipBack));

  flip.append(front, back);
  flip.addEventListener('click', () => {
    const flipped = flip.getAttribute('aria-pressed') !== 'true';
    flip.setAttribute('aria-pressed', String(flipped));
    // Screen readers only get the side that is showing.
    front.setAttribute('aria-hidden', String(flipped));
    back.setAttribute('aria-hidden', String(!flipped));
  });
  card.append(flip);
  return card;
}

function flipHint(text) {
  const hint = element('span', 'flip-hint', text);
  const icon = element('span', 'flip-icon', '↺');
  icon.setAttribute('aria-hidden', 'true');
  hint.prepend(icon);
  return hint;
}

function setupMatch({ onboarding, recommendations }) {
  const inputs = [...document.querySelectorAll('.preference-input')];
  const panel = find('#recommendation');
  const title = find('#recommendation-title');
  const cards = find('#activity-cards');
  const dialogArea = find('#ask-dialog');
  const chosenLine = find('#chosen-activity');
  const status = find('#match-status');
  const options = onboarding.questions.preference.options;
  // The one activity the learner picked as "my suggestion"; other parts of the page can follow it.
  let chosenId = null;

  function showSuggestions(value) {
    const group = recommendations.groups[value];
    const items = group.items.map(id => recommendations.cards[id]);
    title.textContent = keepLastWords(group.heading);
    if (group.dialog) {
      // "Not asked yet": practice the conversation instead of reading about it.
      cards.replaceChildren();
      cards.hidden = true;
      renderAskDialog(group);
      status.textContent = `${options[value]}: ${group.heading}.`;
    } else {
      dialogArea.replaceChildren();
      dialogArea.hidden = true;
      cards.hidden = false;
      cards.replaceChildren(...group.items.map(id => {
        const card = createActivityCard(recommendations.cards[id], recommendations);
        card.append(createChooseButton(id));
        return card;
      }));
      // A pick from another group does not fit this preference.
      if (chosenId && !group.items.includes(chosenId)) chooseActivity(null, false);
      updateChosen(false);
      status.textContent = `${options[value]}: ${group.heading}. ${items.map(item => item.title).join(', ')}.`;
    }
    panel.hidden = false;
    // Wait one frame: clicking an option focuses it, and the browser scrolls to the focused option first.
    requestAnimationFrame(landOnSuggestions);
  }

  // "This is my suggestion": a toggle under each card. Picking another card replaces the choice.
  function createChooseButton(id) {
    const button = element('button', 'btn btn-secondary choose-activity');
    button.type = 'button';
    button.dataset.activity = id;
    const icon = element('span', 'choose-icon', '✓');
    icon.setAttribute('aria-hidden', 'true');
    button.append(icon, keepLastWords(recommendations.chooseButton));
    // The card's title gives the button its context for screen readers.
    button.setAttribute('aria-label', `${recommendations.chooseButton}: ${recommendations.cards[id].title}`);
    button.addEventListener('click', () => chooseActivity(chosenId === id ? null : id));
    return button;
  }

  function chooseActivity(id, announce = true) {
    chosenId = id;
    updateChosen(announce);
    document.dispatchEvent(new CustomEvent('activity:chosen', {
      detail: id ? { id, title: recommendations.cards[id].title } : null
    }));
  }

  // Mark the chosen card, and say below the cards what was chosen (or invite a choice).
  function updateChosen(announce) {
    cards.querySelectorAll('.activity-card').forEach(card => {
      const button = card.querySelector('.choose-activity');
      const chosen = button.dataset.activity === chosenId;
      card.classList.toggle('is-chosen', chosen);
      button.setAttribute('aria-pressed', String(chosen));
    });
    const text = chosenId
      ? recommendations.chosen.replace('{title}', recommendations.cards[chosenId].title)
      : recommendations.choosePrompt;
    chosenLine.classList.toggle('has-choice', Boolean(chosenId));
    chosenLine.hidden = false;
    // Only a click is announced; rendering a new group is announced by the match status.
    chosenLine.setAttribute('aria-live', announce ? 'polite' : 'off');
    chosenLine.textContent = keepLastWords(text);
  }

  // A short conversation: ask, listen to the answer, then go to the suggestions that fit it.
  function renderAskDialog(group) {
    const dialog = recommendations.dialog;
    chosenLine.hidden = true;
    dialogArea.hidden = false;

    const steps = element('ol', 'dialog-steps');
    const stepItems = group.items.map((id, index) => {
      const item = element('li', '', recommendations.cards[id].title);
      item.prepend(element('span', 'dialog-step-number', String(index + 1)));
      return item;
    });
    steps.append(...stepItems);
    const markStep = current => stepItems.forEach((item, index) => {
      item.classList.toggle('is-done', index < current);
      if (index === current) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });

    // New lines in the conversation are read out as they appear.
    const thread = element('div', 'dialog-thread');
    thread.setAttribute('aria-live', 'polite');
    const bubble = (who, text, kind) => {
      const line = element('p', `dialog-bubble ${kind}`);
      line.append(element('span', 'dialog-speaker', who), element('span', 'dialog-text', text));
      return line;
    };
    thread.append(bubble(dialog.askLabel, dialog.question, 'from-you'));

    const replies = element('fieldset', 'dialog-replies');
    replies.append(element('legend', 'dialog-prompt', dialog.prompt));
    const replyRow = element('div', 'dialog-reply-buttons');
    Object.entries(dialog.replies).forEach(([key, reply]) => {
      const button = element('button', 'btn btn-secondary', reply.text);
      button.type = 'button';
      button.addEventListener('click', () => answer(key));
      replyRow.append(button);
    });
    replies.append(replyRow);

    function answer(key) {
      const reply = dialog.replies[key];
      replies.remove();
      markStep(2);
      thread.append(bubble(dialog.replyLabel, reply.text, 'from-them'), bubble(dialog.askLabel, reply.response, 'from-you'));
      const decide = element('div', 'dialog-decide');
      decide.append(element('p', 'mb-0', dialog.decide));
      const next = element('button', 'btn btn-primary', reply.next);
      next.type = 'button';
      next.addEventListener('click', () => {
        // Switch the preference above to the answer, as a learner would.
        const input = inputs.find(item => item.value === reply.target);
        input.checked = true;
        showSuggestions(reply.target);
        title.tabIndex = -1;
        title.focus({ preventScroll: true });
      });
      const again = element('button', 'btn btn-link dialog-again', dialog.restart);
      again.type = 'button';
      again.addEventListener('click', () => {
        renderAskDialog(group);
        dialogArea.querySelector('.dialog-reply-buttons button').focus();
      });
      decide.append(next, again);
      dialogArea.append(decide);
      next.focus({ preventScroll: true });
    }

    markStep(0);
    dialogArea.replaceChildren(steps, thread, replies);
  }

  // Show the whole set of cards, keeping as much of the section above it as fits.
  // The page stops at the start of an element, so nothing is left half hidden under the menu bar.
  function landOnSuggestions() {
    const headerBottom = find('.site-header').getBoundingClientRect().bottom;
    const panelBox = panel.getBoundingClientRect();
    if (panelBox.top >= headerBottom && panelBox.bottom <= innerHeight) return; // already fully visible
    const room = innerHeight - headerBottom;
    const section = find('#onboarding');
    const anchors = [section, find('#onboarding-title'), find('#onboarding-hint'), find('.preference-options'), panel];
    // Leave a small gap above the anchor, but never more than the space to the element above it.
    const gapAbove = index => index === 0 ? 0 : Math.max(0, Math.min(12,
      anchors[index].getBoundingClientRect().top - (index === 1 ? section.getBoundingClientRect().top : anchors[index - 1].getBoundingClientRect().bottom)));
    let index = anchors.findIndex((item, i) => panelBox.bottom + 12 - (item.getBoundingClientRect().top - gapAbove(i)) <= room);
    if (index < 0) index = anchors.length - 1;
    scrollToTop(anchors[index].getBoundingClientRect().top + scrollY - headerBottom - gapAbove(index));
  }

  inputs.forEach(input => input.addEventListener('change', () => showSuggestions(input.value)));
}

function setupHero() {
  const header = find('.site-header');
  const syncHeaderOffset = () => {
    document.documentElement.style.setProperty('--header-offset', `${header.getBoundingClientRect().height}px`);
  };
  syncHeaderOffset();
  new ResizeObserver(syncHeaderOffset).observe(header);

  const art = find('.hero-art');
  const images = [...art.querySelectorAll('.hero-illustration')];
  const toggle = find('#hero-toggle');
  const announcement = find('#hero-announcement');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 4000;
  let current = 0;
  let playing = !reducedMotion.matches;
  let visible = false;
  let hovered = false;
  let elapsed = 0;
  let lastFrame;
  let frame;

  const bars = images.map((image, index) => {
    const bar = element('button', 'hero-bar');
    bar.type = 'button';
    bar.setAttribute('aria-controls', 'hero-illustrations');
    bar.setAttribute('aria-label', `איור ${index + 1} מתוך ${images.length}. ${image.alt}`);
    bar.addEventListener('click', () => {
      playing = false;
      showImage(index, true);
      updateRotation();
    });
    return bar;
  });
  find('#hero-bars').append(...bars);

  function showImage(index, announce = false) {
    current = (index + images.length) % images.length;
    elapsed = 0;
    images.forEach((image, position) => {
      const active = position === current;
      image.classList.toggle('is-current', active);
      image.setAttribute('aria-hidden', String(!active));
      if (active) bars[position].setAttribute('aria-current', 'true');
      else bars[position].removeAttribute('aria-current');
      bars[position].style.setProperty('--progress', position < current ? '1' : '0');
    });
    if (announce) announcement.textContent = `איור ${current + 1} מתוך ${images.length}. ${images[current].alt}`;
  }

  function animateProgress(now) {
    elapsed += Math.max(0, now - lastFrame);
    lastFrame = now;
    if (elapsed >= duration) showImage(current + 1);
    else bars[current].style.setProperty('--progress', String(elapsed / duration));
    frame = requestAnimationFrame(animateProgress);
  }

  function updateRotation() {
    cancelAnimationFrame(frame);
    toggle.hidden = reducedMotion.matches;
    const label = playing ? 'השהיית החלפה' : 'הפעלת החלפה';
    toggle.dataset.playing = String(playing);
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    if (playing && visible && !hovered && !document.hidden) {
      lastFrame = performance.now();
      frame = requestAnimationFrame(animateProgress);
    }
  }

  toggle.addEventListener('click', () => {
    playing = !playing;
    updateRotation();
  });
  art.addEventListener('focusin', event => {
    if (event.target === toggle) return;
    playing = false;
    updateRotation();
  });
  const controls = art.querySelector('.hero-controls');
  controls.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = true;
    updateRotation();
  });
  controls.addEventListener('pointerleave', () => {
    hovered = false;
    updateRotation();
  });
  document.addEventListener('visibilitychange', updateRotation);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) playing = false;
    updateRotation();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateRotation();
  }).observe(art);

  showImage(0);
  updateRotation();
}

function buildPracticeQuestion(id, question, { ui }) {
  const card = element('article', 'practice-card');
  const title = element('h3', '', question.title);
  Object.assign(title, { id: `${id}-title`, tabIndex: -1 });
  title.setAttribute('aria-describedby', 'practice-progress');
  card.setAttribute('aria-labelledby', title.id);
  const heading = element('div', 'practice-card-heading');
  heading.append(title, element('p', 'mb-0', question.story));
  const copy = element('div', 'practice-card-answer');

  const prompt = question.prompt || ui.practiceQuestion;
  let controls;
  if (question.type === 'text') {
    const label = element('label', 'form-label fw-semibold', prompt);
    label.htmlFor = id;
    const hint = element('p', 'small mb-2', question.hint);
    hint.id = `${id}-hint`;
    const input = element('input', 'form-control');
    // maxLength keeps the answer within the 255 characters an LMS stores, so it is never cut silently.
    Object.assign(input, { type: 'text', id, name: id, required: true, maxLength: 255 });
    input.setAttribute('aria-describedby', `${hint.id} practice-feedback`);
    controls = [input];
    copy.append(label, hint, input);
  } else {
    const fieldset = element('fieldset');
    fieldset.append(element('legend', 'h5', prompt));
    const multiple = question.type === 'multiple';
    addChoices(fieldset, id, question.options, multiple ? 'checkbox' : 'radio');
    controls = [...fieldset.querySelectorAll('input')];
    controls.forEach(input => {
      input.required = !multiple;
      input.setAttribute('aria-describedby', 'practice-feedback');
    });
    copy.append(fieldset);
  }
  const image = element('img', 'case-illustration');
  Object.assign(image, { src: `assets/illustrations/transparent/${question.image}.png`, width: 280, height: 280, alt: '', loading: 'lazy' });
  card.append(heading, image, copy);
  return { id, question, card, title, controls, shown: null };
}

function gradePracticeAnswer(question, answers) {
  if (!answers.length) return 'empty';
  if (question.type === 'text' && !/^[א-ת]+$/u.test(answers[0])) return 'invalid';
  const allSelectedAreCorrect = answers.every(answer => question.answer.includes(answer));
  if (!allSelectedAreCorrect) return 'incorrect';
  return answers.length === question.answer.length ? 'correct' : 'partial';
}

function calculatePracticeScore(results) {
  // Each question is equally weighted. A partial selection earns proportional credit.
  const points = results.reduce((total, { state, answers, answerCount }) => {
    if (state === 'correct') return total + 1;
    if (state === 'partial') return total + answers.length / answerCount;
    return total;
  }, 0);
  return Math.round(points * 100 / results.length);
}

function setupPractice(content) {
  const { practice } = content;
  const carousel = find('#practice-carousel');
  const progress = find('#practice-progress');
  const status = find('#practice-status');
  const previous = find('#practice-previous');
  const next = find('#practice-next');
  const finish = find('#practice-finish');
  const finishHelp = find('#practice-finish-help');
  const feedbackRow = find('#feedback');
  const completion = find('#practice-completion');
  const items = Object.entries(practice.cases).map(([id, question]) => buildPracticeQuestion(id, question, content));
  // One feedback area next to the action button. An invisible copy of the longest possible
  // message reserves its space, so showing feedback never moves anything on the page.
  const feedback = find('#practice-feedback');
  const feedbackMessage = feedback.querySelector('.feedback-message');
  const longest = items
    .flatMap(({ question }) => ['correct', 'partial', 'incorrect', 'invalid'].map(key => question[key] || ''))
    .concat(practice.empty)
    .sort((a, b) => b.length - a.length)[0];
  feedback.querySelector('.feedback-sizer').textContent = keepLastWords(`${practice.states.incorrect} · ${longest}`);

  function renderFeedback(item) {
    feedback.classList.toggle('is-empty', !item.shown);
    if (!item.shown) { feedbackMessage.replaceChildren(); return; }
    feedbackMessage.replaceChildren(element('strong', '', practice.states[item.shown.state]), ` · ${keepLastWords(item.shown.message)}`);
  }
  find('#practice-questions').append(...items.map(({ card }) => card));
  const results = new Map();
  let current = 0;
  let completed = false;

  function updateControls() {
    previous.disabled = current === 0;
    const checked = results.has(items[current].id);
    next.textContent = !checked ? practice.check : current === items.length - 1 ? practice.toSummary : practice.next;
    next.classList.toggle('is-advance', checked);
    const allAnswered = results.size === items.length;
    finishHelp.hidden = allAnswered;
    finish.hidden = !allAnswered || completed;
  }

  function showQuestion(index, moveFocus = true) {
    current = index;
    // All questions share one grid cell; only the current one is visible and interactive.
    items.forEach(({ card }, position) => {
      card.classList.toggle('is-current', position === index);
      card.inert = position !== index;
    });
    progress.textContent = practice.progress.replace('{current}', index + 1).replace('{total}', items.length);
    renderFeedback(items[index]);
    updateControls();
    if (moveFocus) {
      const { title } = items[index];
      title.focus({ preventScroll: true });
      // Scroll only when part of the question box is off screen.
      const headerBottom = find('.site-header').getBoundingClientRect().bottom;
      const box = carousel.getBoundingClientRect();
      if (box.top < headerBottom || box.bottom > innerHeight) carousel.scrollIntoView({ block: 'start' });
    }
  }

  function clearFeedback(item) {
    const { controls } = item;
    item.shown = null;
    if (item === items[current]) renderFeedback(item);
    controls.forEach(input => setInvalid(input, false));
  }

  // One attempt per question: after a valid check the answer can no longer change.
  function lockAnswer({ card, controls }) {
    controls.forEach(input => {
      if (input.type === 'text') input.readOnly = true;
      else input.disabled = true;
    });
    card.classList.add('is-locked');
  }

  function checkCurrentAnswer() {
    const { id, question, controls } = items[current];
    const answers = controls
      .filter(input => input.type === 'text' || input.checked)
      .map(input => input.value.trim())
      .filter(Boolean);
    const state = gradePracticeAnswer(question, answers);
    const invalid = state === 'empty' || state === 'invalid';
    controls.forEach(input => setInvalid(input, invalid));
    const message = state === 'empty' ? practice.empty : question[state];
    items[current].shown = { state, message };
    renderFeedback(items[current]);
    if (!invalid) {
      results.set(id, {
        id, state, answers, answerCount: question.answer.length,
        // Reporting details for the LMS (js/scorm.js); grading does not use them.
        type: question.type || 'single',
        optionKeys: Object.keys(question.options || {}),
        correctAnswers: question.answer,
        checkedAt: new Date()
      });
      lockAnswer(items[current]);
    }

    updateControls();
    // Announce the feedback without moving the page; focus stays on the action button.
    status.textContent = `${practice.states[state]}. ${message}${results.size === items.length ? ' ' + practice.ready : ''}`;
  }

  items.forEach(item => {
    // Before the check, editing clears a "missing answer" or "invalid input" message.
    item.card.addEventListener('input', () => {
      if (!results.has(item.id)) clearFeedback(item);
    });
    item.card.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || event.isComposing || event.target.type !== 'text' || results.has(item.id)) return;
      event.preventDefault();
      checkCurrentAnswer();
    });
  });

  // Desktop links to the practice: land on the question box when the heading doesn't fit with it.
  document.querySelectorAll('a[href="#practice"]').forEach(link => link.addEventListener('click', event => {
    if (navigation.classList.contains('show')) return; // the mobile menu handles its own links
    if (sectionLanding('#practice') === find('#practice')) return;
    event.preventDefault();
    history.pushState(null, '', '#practice');
    sectionLanding('#practice').scrollIntoView({ block: 'start' });
  }));

  previous.addEventListener('click', () => showQuestion(current - 1));
  next.addEventListener('click', () => {
    if (!results.has(items[current].id)) {
      checkCurrentAnswer();
      return;
    }
    if (current < items.length - 1) {
      status.textContent = '';
      showQuestion(current + 1);
      return;
    }
    const summary = find('#summary-title');
    history.pushState(null, '', '#summary');
    summary.focus({ preventScroll: true });
    // Land on the start of the section, so the whole summary is on screen.
    find('#summary').scrollIntoView({ block: 'start' });
  });

  finish.addEventListener('click', () => {
    if (results.size !== items.length || completed) return;
    const orderedResults = items.map(({ id }) => results.get(id));
    const score = calculatePracticeScore(orderedResults);
    completed = true;
    updateControls();
    completion.textContent = keepLastWords(practice.completed.replace('{score}', score));
    completion.hidden = false;
    feedbackRow.hidden = false;
    completion.focus();
    // A future SCORM adapter can listen here and report the completed attempt.
    carousel.dispatchEvent(new CustomEvent('practice:completed', {
      bubbles: true,
      detail: { completed: true, score, maxScore: 100, results: orderedResults }
    }));
  });

  showQuestion(0, false);
}

function setupFeedback({ feedback, ui }) {
  const form = find('#feedback-form');
  const result = find('#feedback-result');
  const scale = element('fieldset', 'feedback-field');
  scale.append(element('legend', 'feedback-legend', `${feedback.fields.usefulness.title} (${ui.required})`));
  const scaleHint = element('p', 'feedback-hint', feedback.fields.usefulness.scale);
  scaleHint.id = 'usefulness-hint';
  scale.setAttribute('aria-describedby', `${scaleHint.id} ${result.id}`);
  const scaleOptions = element('div', 'feedback-scale');
  addChoices(scaleOptions, 'usefulness', feedback.fields.usefulness.options);
  const usefulness = scaleOptions.querySelector('input');
  scale.append(scaleHint, scaleOptions);

  const fieldset = element('fieldset', 'feedback-field');
  fieldset.append(element('legend', 'feedback-legend', `${feedback.fields.intent.title} (${ui.required})`));
  fieldset.setAttribute('aria-describedby', result.id);
  const options = element('div', 'feedback-options');
  addChoices(options, 'intent', feedback.fields.intent.options);
  const intent = options.querySelector('input');
  intent.required = feedback.fields.intent.required;
  fieldset.append(options);

  const commentRow = element('div', 'feedback-field');
  const label = element('label', 'feedback-legend', feedback.fields.comment.title);
  label.htmlFor = 'comment';
  const comment = element('textarea', 'form-control');
  Object.assign(comment, { id: 'comment', rows: 4, maxLength: 300, placeholder: feedback.fields.comment.placeholder });
  commentRow.append(label, comment);
  find('#feedback-fields').append(scale, fieldset, commentRow);

  function invalidFields() {
    const missingScale = !scale.querySelector('input:checked');
    const missingIntent = !fieldset.querySelector('input:checked');
    setInvalid(scale, missingScale);
    setInvalid(fieldset, missingIntent);
    return missingScale ? usefulness : missingIntent ? intent : null;
  }

  form.addEventListener('change', () => {
    if (result.textContent === feedback.validation) invalidFields();
    else result.textContent = '';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const missing = invalidFields();
    if (missing) {
      result.textContent = feedback.validation;
      missing.focus();
      return;
    }
    form.reset();
    result.textContent = feedback.success;
    result.focus();
  });
}

const navigation = document.querySelector('#main-navigation');
const menuToggle = document.querySelector('.navbar-toggler');
const navLinks = [...navigation.querySelectorAll('a')];
// Where a section link should land. The practice lands on its question box when the
// heading and the box don't both fit on screen, so the whole question and its buttons are visible.
function sectionLanding(hash) {
  const target = document.querySelector(hash);
  if (hash !== '#practice') return target;
  const box = find('#practice-carousel');
  const needed = box.getBoundingClientRect().bottom - target.getBoundingClientRect().top;
  return needed <= innerHeight - find('.site-header').offsetHeight ? target : box;
}
function closeMenu() {
  bootstrap.Offcanvas.getOrCreateInstance(navigation).hide();
}
navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    if (innerWidth >= 992 || !navigation.classList.contains('show')) return;
    navigation.addEventListener('hidden.bs.offcanvas', () => {
      const target = document.querySelector(link.hash);
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      sectionLanding(link.hash).scrollIntoView({ block: 'start' });
    }, { once: true });
    closeMenu();
  });
});
navigation.addEventListener('show.bs.offcanvas', () => menuToggle.setAttribute('aria-expanded', 'true'));
navigation.addEventListener('hidden.bs.offcanvas', () => menuToggle.setAttribute('aria-expanded', 'false'));
// Track the section at the reading line, and reflect it in the navigation.
let scrollUpdatePending = false;
function updateActiveNavigation() {
  scrollUpdatePending = false;
  if (find('#main-content').hidden) return;
  const readingLine = find('.site-header').offsetHeight + 48;
  const sections = [...document.querySelectorAll('main > section')].filter(section => !section.hidden);
  let current = sections[0].id;
  sections.forEach(section => { if (section.getBoundingClientRect().top <= readingLine) current = section.id; });
  if (Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2) current = 'summary';
  if (current === 'pause') current = 'invitation';
  navLinks.forEach(link => {
    if (link.hash === '#' + current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', () => {
  if (!scrollUpdatePending) { scrollUpdatePending = true; requestAnimationFrame(updateActiveNavigation); }
}, { passive: true });
window.addEventListener('resize', updateActiveNavigation);

async function loadContent() {
  // Browsers block fetch() from file:// pages. Use the generated local copy.
  if (location.protocol === 'file:') {
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'data/content.local.js';
      script.onload = resolve;
      script.onerror = () => reject(new Error('Could not load the local content script'));
      document.head.append(script);
    });
    return window.regaLocalContent;
  }

  const response = await fetch('data/content.json');
  if (!response.ok) throw new Error(`Content request failed (${response.status})`);
  return response.json();
}

async function initialize() {
  const content = await loadContent();
  document.querySelectorAll('[data-copy]').forEach(node => {
    node.textContent = keepLastWords(node.dataset.copy.split('.').reduce((value, key) => value[key], content));
  });
  setupHero();
  renderFaq(content.faq);
  setupMatch(content);
  setupPractice(content);
  setupFeedback(content);
  // Learner name and the "answers will not be saved" notice (js/scorm.js); the site works without it.
  window.regaLms?.showStatus(content.lms);
  find('#main-content').hidden = false;
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  updateActiveNavigation();
}

initialize().catch(error => {
  console.error(error);
  find('#content-error').hidden = false;
});
