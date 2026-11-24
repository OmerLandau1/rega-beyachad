const find = (selector) => document.querySelector(selector);

function element(tag, className = '', text = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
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

function addSelect(container, id, question, choose) {
  const label = element('label', 'form-label fw-semibold', question.title);
  label.htmlFor = id;
  const select = element('select', 'form-select');
  Object.assign(select, { id, name: id, required: question.required });
  select.add(new Option(choose, ''));
  Object.entries(question.options).forEach(([value, text]) => select.add(new Option(text, value)));
  container.append(label, select);
  return select;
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
    items.append(details);
  });
}

const activityImages = { photo: 'photos', word: 'puzzle', notice: 'plant', solo: 'book' };

function createActivityCard(id, activity, ui) {
  const card = element('button', 'activity-card');
  card.type = 'button';
  card.setAttribute('aria-pressed', 'false');
  card.innerHTML = '<span class="activity-card-inner"><span class="card-face card-front"><span class="card-hint"></span><img class="card-art" width="512" height="512" alt=""><span class="card-title"></span><span class="card-description"></span></span><span class="card-face card-back" aria-hidden="true"><span class="card-hint"></span></span></span>';
  const front = card.querySelector('.card-front');
  const back = card.querySelector('.card-back');
  front.querySelector('img').src = `assets/illustrations/transparent/activity-${activityImages[id]}.png`;
  front.querySelector('.card-title').textContent = activity.title;
  front.querySelector('.card-description').textContent = `${activity.duration} · ${activity.mode}`;
  front.querySelector('.card-hint').textContent = ui.cardOpen;
  back.querySelector('.card-hint').textContent = ui.cardClose;
  [activity.description, activity.first_step, activity.stop].forEach(text => back.append(element('span', '', text)));
  card.addEventListener('click', () => {
    const flipped = card.getAttribute('aria-pressed') !== 'true';
    card.setAttribute('aria-pressed', String(flipped));
    front.setAttribute('aria-hidden', String(flipped));
    back.setAttribute('aria-hidden', String(!flipped));
  });
  return card;
}

function setupMatch({ onboarding, recommendations, recommendationRules: rules, ui }) {
  const form = find('#match-form');
  const buttons = [...form.querySelectorAll('[data-preference-choice]')];
  const panel = find('#recommendation');
  const note = find('#recommendation-note');
  const cards = find('#activity-cards');
  const status = find('#match-status');
  const guidance = find('#ask-first');
  const followUp = find('#match-follow-up');
  let preference = '';
  onboarding.askFirst.steps.forEach(({ title, body }, index) => {
    const item = element('li');
    const number = element('span', 'step-number', String(index + 1));
    number.setAttribute('aria-hidden', 'true');
    const copy = element('div');
    copy.append(element('h4', '', title), element('p', '', body));
    item.append(number, copy);
    guidance.querySelector('ol').append(item);
  });
  const selects = ['time', 'interest'].map(id => {
    const column = element('div', 'col-12 col-md-6');
    const select = addSelect(column, id, onboarding.questions[id], ui.choose);
    select.setAttribute('aria-describedby', status.id);
    find('#match-questions').append(column);
    return select;
  });
  const [time, interest] = selects;

  function clearRecommendations() {
    panel.hidden = true;
    cards.replaceChildren();
    status.textContent = '';
  }

  function choosePreference(value) {
    preference = value;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.preferenceChoice === value)));
    clearRecommendations();
    guidance.hidden = value !== 'unknown';
    followUp.hidden = !guidance.hidden;
    if (!guidance.hidden) find('#ask-first-title').focus();
  }

  buttons.forEach(button => button.addEventListener('click', () => choosePreference(button.dataset.preferenceChoice)));
  find('#return-to-preference').addEventListener('click', () => {
    choosePreference('');
    buttons[0].focus();
  });

  form.addEventListener('change', event => {
    clearRecommendations();
    setInvalid(event.target, false);
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    clearRecommendations();
    if (preference === 'unknown') {
      find('#ask-first-title').focus();
      return;
    }
    const missing = selects.filter(select => !select.value);
    selects.forEach(select => setInvalid(select, !select.value));
    if (!preference || missing.length) {
      status.textContent = ui.matchRequired;
      (preference ? missing[0] : buttons[0]).focus();
      return;
    }
    const shortTime = rules.shortTimes.includes(time.value);
    const ids = preference === 'quiet' ? rules.quiet : rules.together[interest.value];
    // Keep the interest-based order for longer waits. Prioritize the shortest
    // activity among the same candidates when the available time is limited.
    const ordered = shortTime && preference === 'together'
      ? rules.durationOrder.filter(id => ids.includes(id))
      : ids;
    note.textContent = preference === 'quiet' ? onboarding.quiet_message : shortTime ? recommendations.shortNote : '';
    note.hidden = !note.textContent;
    cards.append(...ordered.map(id => createActivityCard(id, recommendations.cards[id], ui)));
    panel.hidden = false;
    find('#recommendation-title').focus();
  });

  find('#reset-preference').addEventListener('click', () => {
    clearRecommendations();
    buttons.find(button => button.dataset.preferenceChoice === preference).focus();
  });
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

  const feedback = element('p', 'practice-feedback');
  Object.assign(feedback, { id: `${id}-feedback`, tabIndex: -1, hidden: true });
  const prompt = question.prompt || ui.practiceQuestion;
  let controls;
  if (question.type === 'text') {
    const label = element('label', 'form-label fw-semibold', prompt);
    label.htmlFor = id;
    const hint = element('p', 'small mb-2', question.hint);
    hint.id = `${id}-hint`;
    const input = element('input', 'form-control');
    Object.assign(input, { type: 'text', id, name: id, required: true });
    input.setAttribute('aria-describedby', `${hint.id} ${feedback.id}`);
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
      input.setAttribute('aria-describedby', feedback.id);
    });
    copy.append(fieldset);
  }
  copy.append(feedback);
  const image = element('img', 'case-illustration');
  Object.assign(image, { src: `assets/illustrations/transparent/${question.image}.png`, width: 170, height: 170, alt: '', loading: 'lazy' });
  card.append(heading, image, copy);
  return { id, question, card, title, controls, feedback };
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
  const check = find('#practice-check');
  const finish = find('#practice-finish');
  const completion = find('#practice-completion');
  const items = Object.entries(practice.cases).map(([id, question]) => buildPracticeQuestion(id, question, content));
  find('#practice-questions').append(...items.map(({ card }) => card));
  const results = new Map();
  let current = 0;
  let completed = false;

  function updateControls() {
    previous.disabled = current === 0;
    next.setAttribute('aria-disabled', String(!results.has(items[current].id)));
    next.textContent = current === items.length - 1 ? practice.toSummary : practice.next;
    finish.disabled = completed || results.size !== items.length;
  }

  function showQuestion(index, moveFocus = true) {
    current = index;
    items.forEach(({ card }, position) => { card.hidden = position !== index; });
    progress.textContent = practice.progress.replace('{current}', index + 1).replace('{total}', items.length);
    updateControls();
    if (moveFocus) {
      const { title } = items[index];
      title.focus({ preventScroll: true });
      carousel.scrollIntoView({ block: 'start' });
    }
  }

  function clearFeedback({ controls, feedback }) {
    feedback.hidden = true;
    feedback.replaceChildren();
    controls.forEach(input => setInvalid(input, false));
  }

  function invalidateCompletion() {
    completed = false;
    completion.hidden = true;
  }

  function checkCurrentAnswer() {
    const { id, question, controls, feedback } = items[current];
    const answers = controls
      .filter(input => input.type === 'text' || input.checked)
      .map(input => input.value.trim())
      .filter(Boolean);
    const state = gradePracticeAnswer(question, answers);
    const invalid = state === 'empty' || state === 'invalid';
    controls.forEach(input => setInvalid(input, invalid));
    const label = element('strong', '', practice.states[state]);
    const message = state === 'empty' ? practice.empty : question[state];
    feedback.replaceChildren(label, ` · ${message}`);
    feedback.hidden = false;
    if (invalid) results.delete(id);
    else results.set(id, { id, state, answers, answerCount: question.answer.length });

    updateControls();
    status.textContent = results.size === items.length ? practice.ready : '';
    feedback.focus({ preventScroll: true });
    feedback.scrollIntoView({ block: 'nearest' });
  }

  items.forEach(item => {
    item.card.addEventListener('input', () => {
      const wasReady = results.size === items.length;
      results.delete(item.id);
      invalidateCompletion();
      clearFeedback(item);
      updateControls();
      status.textContent = wasReady ? practice.edited : '';
    });
    item.card.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || event.isComposing || event.target.type !== 'text') return;
      event.preventDefault();
      checkCurrentAnswer();
    });
  });

  check.addEventListener('click', checkCurrentAnswer);
  previous.addEventListener('click', () => showQuestion(current - 1));
  next.addEventListener('click', () => {
    if (!results.has(items[current].id)) {
      status.textContent = practice.checkFirst;
      return;
    }
    if (current < items.length - 1) {
      status.textContent = '';
      showQuestion(current + 1);
      return;
    }
    const summary = find('#summary-title');
    location.hash = 'summary';
    summary.focus({ preventScroll: true });
    summary.scrollIntoView({ block: 'start' });
  });

  find('#practice-reset').addEventListener('click', () => {
    results.clear();
    invalidateCompletion();
    items.forEach(item => {
      item.controls.forEach(input => {
        if (input.type === 'text') input.value = '';
        else input.checked = false;
      });
      clearFeedback(item);
    });
    showQuestion(0);
    status.textContent = practice.cleared;
  });

  finish.addEventListener('click', () => {
    if (results.size !== items.length || completed) return;
    const orderedResults = items.map(({ id }) => results.get(id));
    const score = calculatePracticeScore(orderedResults);
    completed = true;
    updateControls();
    completion.textContent = practice.completed.replace('{score}', score);
    completion.hidden = false;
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
  const selectRow = element('div', 'mb-3');
  const usefulness = addSelect(selectRow, 'usefulness', feedback.fields.usefulness, ui.choose);
  selectRow.querySelector('label').append(` (${ui.required})`);
  usefulness.setAttribute('aria-describedby', result.id);

  const fieldset = element('fieldset', 'mb-3 feedback-intent');
  fieldset.append(element('legend', 'h6', `${feedback.fields.intent.title} (${ui.required})`));
  fieldset.setAttribute('aria-describedby', result.id);
  const options = element('div', 'feedback-options');
  addChoices(options, 'intent', feedback.fields.intent.options);
  const intent = options.querySelector('input');
  intent.required = feedback.fields.intent.required;
  fieldset.append(options);

  const commentRow = element('div', 'mb-3');
  const label = element('label', 'form-label', feedback.fields.comment.title);
  label.htmlFor = 'comment';
  const comment = element('textarea', 'form-control');
  Object.assign(comment, { id: 'comment', rows: 3, maxLength: 300, placeholder: feedback.fields.comment.placeholder });
  commentRow.append(label, comment);
  find('#feedback-fields').append(selectRow, fieldset, commentRow);

  function invalidFields() {
    const missingIntent = !fieldset.querySelector('input:checked');
    setInvalid(usefulness, !usefulness.value);
    setInvalid(fieldset, missingIntent);
    return !usefulness.value ? usefulness : missingIntent ? intent : null;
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
function closeMenu() {
  bootstrap.Offcanvas.getOrCreateInstance(navigation).hide();
}
navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    if (innerWidth >= 992 || !navigation.classList.contains('show')) return;
    navigation.addEventListener('hidden.bs.offcanvas', () => {
      const target = document.querySelector(link.hash);
      target.setAttribute('tabindex', '-1');
      target.focus();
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
  if (Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2) current = 'feedback';
  if (current === 'pause') current = 'onboarding';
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
    node.textContent = node.dataset.copy.split('.').reduce((value, key) => value[key], content);
  });
  setupHero();
  renderFaq(content.faq);
  setupMatch(content);
  setupPractice(content);
  setupFeedback(content);
  find('#main-content').hidden = false;
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  updateActiveNavigation();
}

initialize().catch(error => {
  console.error(error);
  find('#content-error').hidden = false;
});
