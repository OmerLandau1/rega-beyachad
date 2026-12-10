// Rega Beyachad: page logic.
// Loads the texts from data/content.json, builds every interactive part of the page,
// restores saved progress (js/progress.js) and reports to the LMS (js/scorm.js).
// Order: small helpers, then one setup function per section in page order,
// then navigation and scroll effects, and finally initialize() which runs it all.

// ---------- Helpers ----------

const find = (selector) => document.querySelector(selector);

// Bind the last two words with a non-breaking space, so a line never ends with a single word.
const keepLastWords = text => String(text).replace(/ ([^ ]+)$/, '\u00a0$1');

// The same rule for text written in the page itself: bind the last two words of every text block.
function bindLastWords(root) {
  root.querySelectorAll('h1, h2, h3, h4, h5, p, li, blockquote, label, legend, a, button, span').forEach(block => {
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    let last;
    while (walker.nextNode()) if (walker.currentNode.data.trim()) last = walker.currentNode;
    if (last) last.data = last.data.replace(/ +([^ ]+\s*)$/, '\u00a0$1');
  });
}

// Create an element with a class and text.
function element(tag, className = '', text = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = keepLastWords(text);
  return node;
}

// Add radio buttons or checkboxes (one per option) to a fieldset.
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

// Mark a form field as invalid for screen readers and for the CSS.
function setInvalid(input, invalid) {
  if (invalid) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
}

// 1 -> "01".
const formatStepNumber = number => String(number).padStart(2, '0');

// Autosave (js/progress.js). Without it the page still works, it only forgets on reload.
const autosave = window.regaProgress || { saved() {}, hasSaved: () => false, register() {}, save() {}, start() {} };
// A stored position is used only when it still fits the content; otherwise start from the first.
const savedIndex = (value, length) => (Number.isInteger(value) && value >= 0 && value < length ? value : 0);

// ---------- 6. Special situations (FAQ gallery) ----------
// Cards that can be swiped or browsed; each card opens its answer in place.
function renderFaq({ items }) {
  const gallery = find('#faq-gallery');
  const stage = find('#faq-items');
  const status = find('#faq-status');
  const progress = find('#faq-progress');
  let current = 0;
  let pointer;
  let suppressClick = false;

  // Positions are measured from the physical left edge of each illustration.
  const hotspotPositions = [[81, 22], [36, 51], [39, 36], [37, 28], [37, 39]];
  const cards = items.map(({ question, image, actions, answer, quote }, index) => {
    const card = element('article', 'faq-card');
    const media = element('div', 'faq-card-media');
    const scene = element('div', 'faq-scene');
    const [x, y] = hotspotPositions[index];
    media.style.setProperty('--hotspot-x', `${x}%`);
    media.style.setProperty('--hotspot-y', `${y}%`);
    if (image) {
      const illustration = element('img');
      illustration.src = image;
      illustration.alt = '';
      scene.append(illustration);
    }
    const title = element('h3', 'faq-card-title', question);
    title.id = `faq-card-title-${index + 1}`;
    card.setAttribute('aria-labelledby', title.id);

    const panel = element('div', 'faq-answer');
    panel.id = `faq-answer-${index + 1}`;
    panel.hidden = true;
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', title.id);
    const close = element('button', 'faq-answer-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', 'סגירת הסבר');
    close.addEventListener('click', () => closeAnswer(true));
    const copy = element('div', 'faq-answer-copy');
    copy.tabIndex = 0;
    const guidance = actions ? element('ul') : element('p', '', answer);
    if (actions) guidance.append(...actions.map(action => element('li', '', action)));
    copy.append(element('h4', '', 'מה עושים'), guidance,
      element('h4', '', 'מה אפשר לומר'), element('blockquote', '', quote));
    panel.append(close, copy);

    const open = element('button', 'faq-hotspot');
    open.type = 'button';
    const ripple = element('span', 'faq-hotspot-ripple');
    const hint = element('span', 'faq-hotspot-hint', 'לגלות עוד');
    ripple.setAttribute('aria-hidden', 'true');
    hint.setAttribute('aria-hidden', 'true');
    open.append(ripple, hint);
    open.setAttribute('aria-controls', panel.id);
    open.setAttribute('aria-label', `הצגת הסבר. ${question}`);
    open.setAttribute('aria-expanded', 'false');
    open.addEventListener('click', () => {
      if (open.getAttribute('aria-expanded') === 'true') {
        closeAnswer(true);
        return;
      }
      panel.hidden = false;
      panel.inert = false;
      setAnswerOrigin(open, panel);
      panel.dataset.motion = 'opening';
      open.setAttribute('aria-expanded', 'true');
      open.setAttribute('aria-label', `סגירת הסבר. ${question}`);
      close.focus({ preventScroll: true });
    });
    scene.append(open);
    media.append(scene, panel);

    const select = element('button', 'faq-select');
    select.type = 'button';
    select.setAttribute('aria-label', `מעבר לכרטיס. ${question}`);
    select.addEventListener('click', () => {
      showCard(index);
      open.focus({ preventScroll: true });
    });
    const caption = element('div', 'faq-card-caption');
    caption.append(title);
    card.append(media, caption, select);
    stage.append(card);
    return { card, open, panel, select };
  });

  // Open the answer from the card's button, so it seems to grow out of it.
  function setAnswerOrigin(open, panel) {
    const scene = open.offsetParent;
    panel.style.transformOrigin = `${scene.offsetLeft + open.offsetLeft - panel.offsetLeft}px ${scene.offsetTop + open.offsetTop - panel.offsetTop}px`;
  }

  function closeAnswer(restoreFocus = false) {
    const { open, panel } = cards[current];
    if (open.getAttribute('aria-expanded') !== 'true') return;
    open.setAttribute('aria-expanded', 'false');
    open.setAttribute('aria-label', `הצגת הסבר. ${items[current].question}`);
    if (restoreFocus) open.focus({ preventScroll: true });
    panel.inert = true;
    setAnswerOrigin(open, panel);
    panel.dataset.motion = 'closing';

    const animation = panel.getAnimations().find(effect => effect.animationName === 'faq-pop-out');
    if (!animation) {
      panel.hidden = true;
      return;
    }
    animation.finished.then(() => {
      if (panel.dataset.motion === 'closing') panel.hidden = true;
    }, () => {
      // A rapid reopen cancels the closing animation.
      if (panel.dataset.motion === 'closing') panel.hidden = true;
    });
  }

  document.addEventListener('click', event => {
    const { open, panel } = cards[current];
    if (!panel.hidden && !open.contains(event.target) && !panel.contains(event.target)) {
      closeAnswer(panel.contains(document.activeElement));
    }
  });

  // Move to a card (wraps around) and keep focus and the announcement in sync.
  function showCard(index, announce = true) {
    const total = cards.length;
    const next = (index + total) % total;
    const { open, panel } = cards[current];
    const moveFocus = next !== current && (open === document.activeElement || panel.contains(document.activeElement));
    closeAnswer();
    current = next;
    cards.forEach(({ card, open, select }, position) => {
      const distance = (position - current + total) % total;
      const offset = distance > total / 2 ? distance - total : distance;
      card.dataset.offset = String(offset);
      card.inert = Math.abs(offset) > 1;
      open.hidden = offset !== 0;
      select.hidden = offset === 0;
    });
    progress.textContent = `${formatStepNumber(current + 1)} / ${formatStepNumber(total)}`;
    if (announce) status.textContent = `כרטיס ${current + 1} מתוך ${total}. ${items[current].question}`;
    if (moveFocus) cards[current].open.focus({ preventScroll: true });
    autosave.save();
  }

  find('#faq-previous').addEventListener('click', () => showCard(current - 1));
  find('#faq-next').addEventListener('click', () => showCard(current + 1));
  gallery.addEventListener('keydown', event => {
    const destinations = { ArrowRight: current - 1, ArrowLeft: current + 1, Home: 0, End: cards.length - 1 };
    const { panel } = cards[current];
    if (event.key === 'Escape' && !panel.hidden) {
      event.preventDefault();
      closeAnswer(true);
    } else if (!panel.contains(event.target) && Object.hasOwn(destinations, event.key)) {
      event.preventDefault();
      const focusCard = stage.contains(document.activeElement);
      showCard(destinations[event.key]);
      if (focusCard) cards[current].open.focus({ preventScroll: true });
    }
  });

  stage.addEventListener('pointerdown', event => {
    suppressClick = false;
    if (!event.isPrimary || event.button !== 0 || event.target.closest('.faq-hotspot, .faq-answer')) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false };
  });
  stage.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    if (!pointer.dragging) {
      if (Math.abs(dx) < 9 || Math.abs(dx) <= Math.abs(event.clientY - pointer.y)) return;
      pointer.dragging = true;
      stage.setPointerCapture(event.pointerId);
    }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      stage.classList.add('is-dragging');
      stage.style.setProperty('--faq-drag', `${Math.max(-64, Math.min(64, dx * .4))}px`);
    }
  });
  stage.addEventListener('pointerup', event => {
    if (pointer?.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    suppressClick = pointer.dragging;
    if (pointer.dragging && Math.abs(dx) >= 36) showCard(current + (dx > 0 ? 1 : -1));
    endDrag();
  });
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('lostpointercapture', event => {
    if (event.target === stage) endDrag();
  });
  stage.addEventListener('pointerleave', () => {
    if (pointer && !pointer.dragging) endDrag();
  });
  stage.addEventListener('click', event => {
    if (!suppressClick || !event.detail) return;
    event.stopPropagation();
    event.preventDefault();
    suppressClick = false;
  }, { capture: true });

  // Swipe support: reset after the finger or mouse is released.
  function endDrag() {
    pointer = undefined;
    stage.classList.remove('is-dragging');
    stage.style.removeProperty('--faq-drag');
  }

  autosave.register('faq', () => current);
  showCard(savedIndex(autosave.saved('faq'), cards.length), false);
}

// The steps are listed on the right, each with its label, title and short explanation.
// The box on the left shows the chosen step: its picture and what can be said.
// The first step is open on arrival, and choosing another step only changes the box.
// ---------- 2. Ask first ----------
function setupAsking({ steps }) {
  function scene(asset, className) {
    return Object.assign(element('img', className), { ...asset, alt: '', loading: 'lazy' });
  }

  const list = find('#asking-steps');
  const panel = find('#asking-panel');
  const controls = steps.map(({ title, body, quote, image }, index) => {
    const item = element('li');
    const button = element('button', 'asking-step');
    button.type = 'button';
    button.append(
      element('span', 'asking-chip', `שלב ${index + 1}`),
      element('span', 'asking-step-title', title),
      element('span', 'asking-step-body', body)
    );
    const detail = element('div', 'asking-detail');
    detail.id = `asking-detail-${index + 1}`;
    detail.setAttribute('role', 'region');
    detail.setAttribute('aria-label', title);
    const saying = element('p', 'asking-saying');
    saying.append(element('strong', '', 'אפשר לומר: '), element('q', '', quote));
    detail.append(scene(image, 'asking-media'), saying);
    button.setAttribute('aria-controls', detail.id);
    button.addEventListener('click', () => show(index));
    item.append(button);
    list.append(item);
    panel.append(detail);
    return { button, detail };
  });

  let current = 0;
  function show(active) {
    current = active;
    controls.forEach(({ button, detail }, position) => {
      const selected = position === active;
      button.setAttribute('aria-expanded', String(selected));
      detail.hidden = !selected;
    });
    autosave.save();
  }
  autosave.register('asking', () => current);
  show(savedIndex(autosave.saved('asking'), controls.length));
}

// ---------- 3. Personal match ----------
// Two answers (together / quiet), each with its own set of activity cards.
function setupMatch({ recommendations }, setActivity) {
  const track = find('#activity-cards');
  const dots = find('#match-dots');
  const previous = find('#match-previous');
  const next = find('#match-next');
  const status = find('#match-status');
  const position = find('#match-position');
  const preferences = [...document.querySelectorAll('input[name="preference"]')];
  let cards, names, current;

  function select(index, announce = true) {
    current = index;
    previous.disabled = index === 0;
    next.disabled = index === cards.length - 1;
    [...dots.children].forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
    position.textContent = keepLastWords(`${formatStepNumber(index + 1)} מתוך ${formatStepNumber(cards.length)}`);
    setActivity(names[index]);
    if (announce) status.textContent = `${names[index]}. ${position.textContent}`;
    autosave.save();
  }

  // A carousel, not a scrolling strip: the row is moved only by the arrows, the dots,
  // a swipe, or a click on the card that peeks from the side.
  function align(behavior) {
    const offset = cards[current].getBoundingClientRect().right - track.getBoundingClientRect().right;
    track.scrollBy({ left: offset, behavior });
  }

  function move(index) {
    if (index < 0 || index >= cards.length || index === current) return;
    select(index);
    align(matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
  }

  // Build the cards of the chosen answer.
  function showGroup(value) {
    const items = recommendations.groups[value].items.map(id => recommendations.cards[id]);
    names = items.map(item => item.title);
    cards = items.map(item => {
      const card = element('li', 'match-card');
      card.append(
        element('h3', '', item.title), element('p', 'match-duration', item.duration),
        element('p', '', item.description), element('h4', '', recommendations.firstStepLabel),
        element('blockquote', '', item.first_step), element('h4', '', recommendations.stopLabel),
        element('p', '', item.stop)
      );
      card.addEventListener('click', () => {
        if (!suppressClick) move(cards.indexOf(card));
      });
      return card;
    });
    track.replaceChildren(...cards);
    track.style.setProperty('--card-count', cards.length);
    dots.replaceChildren(...items.map(({ title }, index) => {
      const dot = element('button', 'match-dot');
      dot.type = 'button';
      dot.setAttribute('aria-label', title);
      dot.addEventListener('click', () => move(index));
      return dot;
    }));
    track.scrollTo({ left: 0, behavior: 'instant' });
    select(0, false);
  }

  // Swipe: dragging toward the right brings the next card (it waits on the left side in Hebrew).
  let swipe;
  let suppressClick = false;
  track.addEventListener('pointerdown', event => {
    suppressClick = false;
    if (event.isPrimary) swipe = { x: event.clientX, y: event.clientY };
  });
  track.addEventListener('pointerup', event => {
    if (!swipe) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = undefined;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    suppressClick = true;
    move(current + (dx > 0 ? 1 : -1));
  });
  track.addEventListener('pointercancel', () => { swipe = undefined; });
  // Keep the current card in place when the width changes.
  new ResizeObserver(() => { if (cards) align('instant'); }).observe(track);
  previous.addEventListener('click', () => move(current - 1));
  next.addEventListener('click', () => move(current + 1));
  preferences.forEach(input => input.addEventListener('change', () => showGroup(input.value)));
  // Restore the saved answer and the suggestion that was on screen.
  const saved = autosave.saved('match');
  const savedPreference = preferences.find(input => input.value === saved?.preference);
  if (savedPreference) savedPreference.checked = true;
  const preference = preferences.find(input => input.checked).value;
  autosave.register('match', () => ({ preference: preferences.find(input => input.checked).value, card: current }));
  showGroup(preference);
  if (savedPreference) select(savedIndex(saved.card, cards.length), false);
}

// ---------- 5. You can stop (timer) ----------
// A five-minute timer. The ring is drawn by the CSS from --timer-progress.
function setupTimer({ timer }) {
  const panel = find('#timer-panel');
  const actions = find('#timer-actions');
  const recovery = find('#timer-recovery');
  const ring = find('#timer-ring');
  const display = find('#timer-elapsed');
  const called = find('#timer-called');
  const stop = find('#timer-stop');
  const restart = find('#timer-restart');
  const resume = find('#timer-resume');
  const status = find('#timer-status');
  const duration = 300_000;
  let elapsed = 0;
  let startedAt;
  let interval;
  let waitingForSection = true;
  let stoppedBy = null;

  // Update the clock text and the ring.
  function paint() {
    const value = Math.min(duration, elapsed + (startedAt === undefined ? 0 : performance.now() - startedAt));
    const seconds = Math.floor(value / 1000);
    display.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    ring.style.setProperty('--timer-progress', `${value / duration * 100}%`);
    if (value === duration && startedAt !== undefined) pause(timer.complete, false);
  }

  function pause(message, canResume = true) {
    if (startedAt !== undefined) elapsed = Math.min(duration, elapsed + performance.now() - startedAt);
    startedAt = undefined;
    clearInterval(interval);
    const focusWasOnAction = actions.contains(document.activeElement);
    panel.dataset.state = canResume ? 'paused' : 'complete';
    called.disabled = stop.disabled = true;
    actions.hidden = true;
    recovery.hidden = false;
    resume.hidden = !canResume;
    if (focusWasOnAction) (canResume ? resume : restart).focus({ preventScroll: true });
    status.textContent = keepLastWords(message);
    paint();
    autosave.save();
  }

  function start(reset = false) {
    waitingForSection = false;
    clearInterval(interval);
    if (reset) elapsed = 0;
    startedAt = performance.now();
    const focusWasOnRecovery = recovery.contains(document.activeElement);
    panel.dataset.state = 'running';
    called.disabled = stop.disabled = false;
    actions.hidden = false;
    recovery.hidden = true;
    resume.hidden = true;
    status.textContent = keepLastWords('הטיימר פועל');
    if (focusWasOnRecovery) stop.focus({ preventScroll: true });
    stoppedBy = null;
    paint();
    interval = setInterval(paint, 200);
    autosave.save();
  }

  const stoppedMessage = button => `הטיימר נעצר · ${button.textContent}`;
  for (const button of [called, stop]) {
    button.addEventListener('click', () => {
      stoppedBy = button.id;
      pause(stoppedMessage(button));
    });
  }
  restart.addEventListener('click', () => start(true));
  resume.addEventListener('click', () => start());

  // The clock starts once, when "אפשר לעצור" becomes the current item in the navigation,
  // whether the learner scrolled there or followed the menu link.
  document.addEventListener('section:current', event => {
    if (waitingForSection && event.detail === 'pause') start();
  });

  // The saved clock. A clock that was running when the page closed comes back stopped,
  // so the learner decides whether to continue it.
  autosave.register('timer', () => ({
    state: panel.dataset.state,
    elapsed: Math.round(Math.min(duration, elapsed + (startedAt === undefined ? 0 : performance.now() - startedAt))),
    stoppedBy
  }));
  const saved = autosave.saved('timer');
  if (saved && ['running', 'paused', 'complete'].includes(saved.state)) {
    waitingForSection = false;
    elapsed = Math.min(duration, Math.max(0, Number(saved.elapsed) || 0));
    const button = [called, stop].find(({ id }) => id === saved.stoppedBy);
    stoppedBy = saved.state === 'paused' && button ? button.id : null;
    if (saved.state === 'complete' || elapsed >= duration) pause(timer.complete, false);
    else pause(button && saved.state === 'paused' ? stoppedMessage(button) : timer.restored);
  }

  return name => { find('#timer-activity').textContent = keepLastWords(name); };
}

// ---------- Layout ----------
// Keep --header-offset equal to the sticky header height, so anchors are not hidden under it.
function setupHeaderOffset() {
  const header = find('.site-header');
  const syncHeaderOffset = () => {
    document.documentElement.style.setProperty('--header-offset', `${header.getBoundingClientRect().height}px`);
  };
  syncHeaderOffset();
  new ResizeObserver(syncHeaderOffset).observe(header);
}

// "How to offer": one step at a time. The steps advance by themselves while the section is on screen,
// and pause while keyboard focus is inside them. The bars below jump to a step and stop the
// automatic change; the button beside them stops or restarts it.
// ---------- 4. How to offer ----------
function setupInvitationStory() {
  const story = find('#invitation-story');
  const steps = [...story.querySelectorAll('.invitation-step')];
  const progress = story.querySelector('.invitation-story-progress');
  const toggle = find('#invitation-autoplay');
  const delay = 4500;
  let active = 0;
  let timer;
  let inView = false;
  let held = false;
  let playing = true;

  const dots = steps.map((step, index) => {
    const dot = element('button', 'invitation-dot');
    dot.type = 'button';
    dot.setAttribute('aria-label', `שלב ${index + 1} מתוך ${steps.length}`);
    dot.addEventListener('click', () => {
      setPlaying(false);
      show(index);
    });
    progress.append(dot);
    return dot;
  });

  function show(index) {
    active = index;
    steps.forEach((step, position) => {
      step.classList.toggle('is-current', position === index);
      step.inert = position !== index;
    });
    dots.forEach((dot, position) => dot.setAttribute('aria-current', String(position === index)));
    autosave.save();
  }

  function schedule() {
    clearTimeout(timer);
    if (!playing || !inView || held) return;
    timer = setTimeout(() => {
      show((active + 1) % steps.length);
      schedule();
    }, delay);
  }

  function setPlaying(value) {
    playing = value;
    toggle.setAttribute('aria-label', playing ? 'עצירת המעבר האוטומטי' : 'הפעלת המעבר האוטומטי');
    // SVG elements have no hidden property, so set the attribute itself.
    toggle.querySelector('.icon-pause').toggleAttribute('hidden', !playing);
    toggle.querySelector('.icon-play').toggleAttribute('hidden', playing);
    schedule();
    autosave.save();
  }

  toggle.addEventListener('click', () => setPlaying(!playing));
  const hold = value => () => { held = value; schedule(); };
  const stage = story.querySelector('.invitation-story-steps');
  stage.addEventListener('focusin', hold(true));
  stage.addEventListener('focusout', hold(false));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      schedule();
    }, { threshold: .3 }).observe(stage);
  }

  const saved = autosave.saved('story');
  autosave.register('story', () => ({ step: active, playing }));
  show(savedIndex(saved?.step, steps.length));
  setPlaying(saved?.playing !== false);
}

// ---------- 7. Practice ----------
// Build one question card (radio, checkbox or short text answer).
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
  const media = element('img', 'practice-media');
  Object.assign(media, { src: question.illustration, alt: '', loading: 'lazy', decoding: 'async' });
  card.append(heading, media, copy);
  return { id, question, card, title, controls, shown: null, retried: false };
}

// Returns empty / invalid / incorrect / partial / correct.
function gradePracticeAnswer(question, answers) {
  if (!answers.length) return 'empty';
  if (question.type === 'text' && !/^[א-ת]+$/u.test(answers[0])) return 'invalid';
  const allSelectedAreCorrect = answers.every(answer => question.answer.includes(answer));
  if (!allSelectedAreCorrect) return 'incorrect';
  return answers.length === question.answer.length ? 'correct' : 'partial';
}

// Score 0-100 for the whole practice.
function calculatePracticeScore(results) {
  // Each question is equally weighted. A partial selection earns proportional credit.
  const points = results.reduce((total, { state, answers, answerCount }) => {
    if (state === 'correct') return total + 1;
    if (state === 'partial') return total + answers.length / answerCount;
    return total;
  }, 0);
  return Math.round(points * 100 / results.length);
}

// The practice carousel: one question at a time, check, one retry, then the summary.
function setupPractice(content) {
  const { practice } = content;
  const carousel = find('#practice-carousel');
  const progress = find('#practice-progress');
  const status = find('#practice-status');
  const previous = find('#practice-previous');
  const next = find('#practice-next');
  const finish = find('#practice-finish');
  const finishHelp = find('#practice-finish-help');
  const finishProgress = find('#practice-finish-progress');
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

  // Show the feedback line under the question (correct / partial / incorrect).
  function renderFeedback(item) {
    feedback.classList.toggle('is-empty', !item.shown);
    feedback.dataset.state = item.shown?.state || '';
    if (!item.shown) { feedbackMessage.replaceChildren(); return; }
    feedbackMessage.replaceChildren(element('strong', '', practice.states[item.shown.state]), ` · ${keepLastWords(item.shown.message)}`);
  }
  find('#practice-questions').append(...items.map(({ card }) => card));
  const results = new Map();
  let current = 0;
  let completed = false;
  let score = null;

  const readAnswers = ({ controls }) => controls
    .filter(input => input.type === 'text' || input.checked)
    .map(input => input.value.trim())
    .filter(Boolean);

  // Put saved answers back into the form controls.
  function writeAnswers({ controls }, answers) {
    controls.forEach(input => {
      if (input.type === 'text') input.value = answers[0] || '';
      else input.checked = answers.includes(input.value);
    });
  }

  // A final answer: counted in the score and locked.
  function recordResult(item, state, answers, checkedAt = new Date()) {
    const { id, question } = item;
    results.set(id, {
      id, state, answers, answerCount: question.answer.length,
      // Reporting details for the LMS (js/scorm.js); grading does not use them.
      type: question.type || 'single',
      optionKeys: Object.keys(question.options || {}),
      correctAnswers: question.answer,
      checkedAt
    });
    lockAnswer(item);
  }

  // Previous / check / next buttons for the current question.
  function updateControls() {
    previous.disabled = current === 0;
    const checked = results.has(items[current].id);
    next.textContent = !checked ? practice.check : current === items.length - 1 ? practice.toSummary : practice.next;
    next.classList.toggle('is-advance', checked);
    const allAnswered = results.size === items.length;
    finishHelp.hidden = allAnswered;
    finish.disabled = !allAnswered;
    finish.hidden = completed;
    finishProgress.textContent = keepLastWords(practice.finishProgress.replace('{current}', formatStepNumber(results.size)).replace('{total}', formatStepNumber(items.length)));
  }

  function showQuestion(index, moveFocus = true) {
    current = index;
    // All questions share one grid cell; only the current one is visible and interactive.
    items.forEach(({ card }, position) => {
      card.classList.toggle('is-current', position === index);
      card.inert = position !== index;
    });
    progress.textContent = keepLastWords(practice.progress.replace('{current}', formatStepNumber(index + 1)).replace('{total}', formatStepNumber(items.length)));
    renderFeedback(items[index]);
    updateControls();
    saveProgress();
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

  // Keep the final answer fixed once it is checked.
  function lockAnswer({ card, controls }) {
    controls.forEach(input => {
      if (input.type === 'text') input.readOnly = true;
      else input.disabled = true;
    });
    card.classList.add('is-locked');
  }

  // Each question has one more try: a first wrong or partial answer only says to try again,
  // and stays open. The second checked answer is final and is the one that counts.
  function checkCurrentAnswer() {
    const item = items[current];
    const { question, controls } = item;
    const answers = readAnswers(item);
    const state = gradePracticeAnswer(question, answers);
    const invalid = state === 'empty' || state === 'invalid';
    controls.forEach(input => setInvalid(input, invalid));
    const firstMiss = (state === 'incorrect' || state === 'partial') && !item.retried;
    if (firstMiss) item.retried = true;
    const message = state === 'empty' ? practice.empty : firstMiss ? practice.tryAgain : question[state];
    item.shown = { state, message };
    renderFeedback(item);
    if (!invalid && !firstMiss) recordResult(item, state, answers);

    updateControls();
    autosave.save({ commitNow: results.has(item.id) });
    // Announce the feedback without moving the page; focus stays on the action button.
    status.textContent = `${practice.states[state]}. ${message}${results.size === items.length ? ' ' + practice.ready : ''}`;
  }

  items.forEach(item => {
    // Before the check, editing clears a "missing answer" or "invalid input" message.
    item.card.addEventListener('input', () => {
      if (!results.has(item.id)) clearFeedback(item);
      saveProgress();
    });
    item.card.addEventListener('change', saveProgress);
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
    score = calculatePracticeScore(orderedResults);
    showCompleted();
    saveProgress();
    completion.focus();
    // Report the completed attempt before opening the feedback dialog.
    carousel.dispatchEvent(new CustomEvent('practice:completed', {
      bubbles: true,
      detail: { completed: true, score, maxScore: 100, results: orderedResults }
    }));
    bootstrap.Modal.getOrCreateInstance(find('#feedback-modal')).show(find('#feedback-trigger'));
  });

  function showCompleted() {
    completed = true;
    updateControls();
    completion.textContent = keepLastWords(practice.completed.replace('{score}', score));
    completion.hidden = false;
    feedbackRow.hidden = false;
  }

  // Saved per question: the answer on screen, whether the extra try was used, whether the answer
  // is final, and which feedback was showing. The grade is worked out again from the answer.
  function saveProgress() { autosave.save(); }
  autosave.register('practice', () => ({
    current,
    completed,
    items: Object.fromEntries(items.map(item => [item.id, {
      answers: readAnswers(item),
      retried: item.retried,
      final: results.has(item.id),
      shown: item.shown ? item.shown.state : null,
      checkedAt: results.get(item.id)?.checkedAt.getTime()
    }]))
  }));

  // Restore a saved practice. A finished practice comes back finished and locked:
  // the score is shown again, and nothing is reported to the LMS a second time.
  const saved = autosave.saved('practice');
  if (saved && saved.items) {
    items.forEach(item => {
      const entry = saved.items[item.id];
      if (!entry || !Array.isArray(entry.answers)) return;
      writeAnswers(item, entry.answers.map(String));
      item.retried = Boolean(entry.retried);
      const answers = readAnswers(item);
      const state = gradePracticeAnswer(item.question, answers);
      if (entry.final && state !== 'empty' && state !== 'invalid') {
        recordResult(item, state, answers, new Date(entry.checkedAt || Date.now()));
        item.shown = { state, message: item.question[state] };
      } else if (['empty', 'invalid', 'incorrect', 'partial'].includes(entry.shown)) {
        const invalid = entry.shown === 'empty' || entry.shown === 'invalid';
        const message = entry.shown === 'empty' ? practice.empty : invalid ? item.question.invalid : practice.tryAgain;
        item.shown = { state: entry.shown, message };
        item.controls.forEach(input => setInvalid(input, invalid));
      }
    });
    if (saved.completed && results.size === items.length) {
      score = calculatePracticeScore(items.map(({ id }) => results.get(id)));
      showCompleted();
    }
  }

  showQuestion(savedIndex(saved?.current, items.length), false);
  // The score of a finished practice, or null.
  return () => (completed ? score : null);
}

// ---------- 8. Feedback form ----------
// Validates the form; on send, reports the answers to the LMS (not graded).
function setupFeedback({ feedback, ui }) {
  const form = find('#feedback-form');
  const result = find('#feedback-result');
  const fields = find('#feedback-fields');
  const submit = form.querySelector('[type="submit"]');
  let submitted = false;

  find('#feedback-modal').addEventListener('hidden.bs.modal', () => {
    find('#feedback-trigger').focus({ preventScroll: true });
  });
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
  Object.assign(comment, { id: 'comment', rows: 4, maxLength: 255, placeholder: feedback.fields.comment.placeholder });
  commentRow.append(label, comment);
  fields.append(scale, fieldset, commentRow);

  // The answers already chosen are saved as they are filled in, and a sent form stays sent.
  const checkedValue = name => form.querySelector(`input[name="${name}"]:checked`)?.value || null;
  autosave.register('feedback', () => ({
    usefulness: checkedValue('usefulness'),
    intent: checkedValue('intent'),
    comment: comment.value,
    sent: submitted
  }));
  function showSent() {
    submitted = true;
    fields.hidden = true;
    submit.hidden = true;
    result.textContent = feedback.success;
  }
  const saved = autosave.saved('feedback');
  if (saved?.sent) showSent();
  else if (saved) {
    ['usefulness', 'intent'].forEach(name => {
      const input = form.querySelector(`input[name="${name}"][value="${CSS.escape(String(saved[name]))}"]`);
      if (input) input.checked = true;
    });
    comment.value = String(saved.comment || '').slice(0, comment.maxLength);
  }
  form.addEventListener('input', () => autosave.save());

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
    if (submitted) return;
    const missing = invalidFields();
    if (missing) {
      result.textContent = feedback.validation;
      missing.focus();
      return;
    }
    const responses = new FormData(form);
    const answers = {
      usefulness: responses.get('usefulness'),
      intent: responses.get('intent'),
      comment: comment.value.trim()
    };
    // Inside the LMS the answers go to the course system as well. Not part of the score.
    // Blocked browser storage is fine when the course system already has the answers.
    let stored = window.regaLms?.reportFeedback?.(answers) === true;
    try {
      const key = `rega-feedback:${Date.now()}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem(key, JSON.stringify(answers));
      stored = true;
    } catch {}
    if (!stored) {
      result.textContent = feedback.saveError;
      result.focus();
      return;
    }
    form.reset();
    showSent();
    autosave.save({ commitNow: true });
    result.focus();
  });
  return () => submitted;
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
// Close the mobile menu (offcanvas) after a link is chosen.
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
let currentSection;
// Highlight the menu link of the section on screen, and shade the header after scrolling.
function updateActiveNavigation() {
  scrollUpdatePending = false;
  if (find('#main-content').hidden) return;
  const header = find('.site-header');
  header.classList.toggle('is-scrolled', scrollY > 12);
  const readingLine = header.offsetHeight + 48;
  const sections = [...document.querySelectorAll('main > section')].filter(section => !section.hidden);
  let current = sections[0].id;
  sections.forEach(section => { if (section.getBoundingClientRect().top <= readingLine) current = section.id; });
  if (Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2) current = 'summary';
  if (current !== currentSection) {
    currentSection = current;
    document.dispatchEvent(new CustomEvent('section:current', { detail: current }));
  }
  navLinks.forEach(link => {
    if (link.hash === '#' + current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', () => {
  if (!scrollUpdatePending) { scrollUpdatePending = true; requestAnimationFrame(updateActiveNavigation); }
}, { passive: true });
window.addEventListener('resize', updateActiveNavigation);

// Fade sections in as they scroll into view.
function setupScrollReveal() {
  if (!('IntersectionObserver' in window)) return;

  // The main blocks of every section. With reduced motion the CSS keeps only the fade.
  const blocks = document.querySelectorAll([
    'main > .section-spacing .section-heading > :is(h2, p)',
    '.preference-hint', '.preference-options', '.recommendation-panel',
    '#asking .asking-layout',
    '.invitation-story-steps', '.invitation-story-controls',
    '.stop-panel',
    '.faq-gallery',
    '.practice-carousel',
    '.summary-copy > :is(h2, p)', '.summary-steps > li', '.finish-row'
  ].join(', '));

  // A block appears once it is well inside the screen (its top above the lowest fifth),
  // so the effect is seen rather than finished below the fold.
  // Each block appears once, the first time it is reached.
  const reveal = target => {
    target.classList.remove('is-awaiting-scroll');
    observer.unobserve(target);
  };
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => { if (isIntersecting) reveal(target); });
  }, { rootMargin: '0px 0px -20% 0px' });
  // When scrolling stops (after a menu jump, or at the end of the page), show whatever is on screen.
  let settle;
  window.addEventListener('scroll', () => {
    clearTimeout(settle);
    settle = setTimeout(() => {
      document.querySelectorAll('.is-awaiting-scroll').forEach(block => {
        const { top, bottom } = block.getBoundingClientRect();
        if (top < innerHeight - 8 && bottom > 0) reveal(block);
      });
    }, 160);
  }, { passive: true });

  blocks.forEach(block => {
    if (block.matches(':focus-within')) return;
    // A block already on screen when the page opens (a refresh or a link to a section lands
    // there directly) plays at once; the others wait until they are scrolled to.
    const { top, bottom } = block.getBoundingClientRect();
    if (block.getClientRects().length && top < innerHeight && bottom > 0) {
      block.classList.add('scroll-reveal');
      return;
    }
    block.classList.add('scroll-reveal', 'is-awaiting-scroll');
    block.addEventListener('focusin', () => {
      block.classList.remove('scroll-reveal', 'is-awaiting-scroll');
      observer.unobserve(block);
    }, { once: true });
    observer.observe(block);
  });
}

// ---------- Start ----------
// Load the texts: data/content.json, or data/content.local.js when opened from a file.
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

// Fill the texts, set up every section, restore saved progress and start autosave.
async function initialize() {
  const content = await loadContent();
  document.querySelectorAll('[data-copy]').forEach(node => {
    node.textContent = keepLastWords(node.dataset.copy.split('.').reduce((value, key) => value[key], content));
  });
  bindLastWords(document.body);
  setupHeaderOffset();
  renderFaq(content.faq);
  setupAsking(content.asking);
  setupMatch(content, setupTimer(content.pause));
  const practiceScore = setupPractice(content);
  const feedbackSent = setupFeedback(content);
  // Learner name and the "answers will not be saved" notice (js/scorm.js); the site works without it.
  window.regaLms?.showStatus(content.lms);
  find('#main-content').hidden = false;
  setupInvitationStory();
  // A returning learner lands where they stopped; otherwise a link to a section lands there.
  // The notice comes first, since it changes the header height that the landing depends on.
  const savedSection = autosave.saved('section');
  showResumeNotice(content.progress, savedSection, practiceScore(), feedbackSent());
  const landing = document.getElementById(savedSection) ? savedSection : location.hash.slice(1);
  if (landing && document.getElementById(landing)) {
    if (savedSection) history.scrollRestoration = 'manual';
    document.documentElement.style.setProperty('--header-offset', `${find('.site-header').getBoundingClientRect().height}px`);
    // Instant: a smooth scroll on load is cut short while the page is still settling.
    (landing === 'practice' ? sectionLanding('#practice') : document.getElementById(landing)).scrollIntoView({ behavior: 'instant' });
  }
  setupScrollReveal();
  updateActiveNavigation();
  autosave.register('section', () => currentSection);
  document.addEventListener('section:current', () => autosave.save());
  autosave.start();
}

// A returning learner is told what was kept: where the unit continues, or that the practice
// is already finished with its score. Not shown on a first visit, or when nothing was done yet.
function showResumeNotice(texts, section, score, feedbackSent) {
  const notice = find('#resume-notice');
  if (!texts || !autosave.hasSaved()) return;
  let message = '';
  if (score !== null) {
    // Outside the LMS the score was never stored there, so the line does not say it was saved.
    const finished = window.regaLms?.isConnected ? texts.completed : texts.completedOutside;
    // In review mode the feedback is not saved, so the line does not invite to fill it in.
    const noFeedback = feedbackSent || window.regaLms?.isReviewMode;
    message = `${finished.replace('{score}', score)} ${noFeedback ? texts.reviewAgainFeedbackSent : texts.reviewAgain}`;
  } else if (section && section !== 'home') {
    const heading = document.querySelector(`#${section} :is(h1, h2)`);
    if (heading) message = texts.resumed.replace('{section}', heading.textContent.trim());
  }
  if (!message) return;
  find('#resume-message').textContent = keepLastWords(message);
  const close = notice.querySelector('.resume-close');
  close.setAttribute('aria-label', texts.close);
  close.addEventListener('click', () => { notice.hidden = true; });
  notice.hidden = false;
}

initialize().catch(error => {
  console.error(error);
  find('#content-error').hidden = false;
});
