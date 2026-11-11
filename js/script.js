const choiceButtons = [...document.querySelectorAll('[data-preference-choice]')];
const recommendationText = document.querySelector('#recommendation-text');
const cards = document.querySelector('#activity-cards');
let suggestionScrollFrame;

function cancelSuggestionScroll() {
  cancelAnimationFrame(suggestionScrollFrame);
}

function scrollToSuggestions() {
  const headerHeight = document.querySelector('.site-header').offsetHeight;
  const target = document.querySelector('#recommendation').getBoundingClientRect().top + scrollY - headerHeight - 16;
  const destination = Math.max(0, Math.min(target, document.documentElement.scrollHeight - innerHeight));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo({ top: destination, behavior: 'instant' });
    return;
  }
  const startTop = scrollY;
  const startTime = performance.now();
  function step(now) {
    const progress = Math.min((now - startTime) / 1200, 1);
    const eased = (1 - Math.cos(Math.PI * progress)) / 2;
    window.scrollTo({ top: startTop + (destination - startTop) * eased, behavior: 'instant' });
    if (progress < 1) suggestionScrollFrame = requestAnimationFrame(step);
  }
  suggestionScrollFrame = requestAnimationFrame(step);
}

window.addEventListener('wheel', cancelSuggestionScroll, { passive: true });
window.addEventListener('touchstart', cancelSuggestionScroll, { passive: true });
window.addEventListener('keydown', cancelSuggestionScroll);
const activities = {
  together: [
    { title: 'רגע של זיכרון', image: 'photos', description: 'תמונה אחת, סיפור קטן', text: 'בוחרים יחד תמונה שנעים למטופל להתבונן בה, ומציעים לשתף זיכרון או מחשבה שהיא מעוררת. אפשר גם רק להסתכל, בלי צורך לספר.' },
    { title: 'קוראים יחד', image: 'book', description: 'קטע קצר בקצב שלכם', text: 'מציעים לבחור קטע קצר מתוך ספר או חומר קריאה זמין. אפשר לקרוא יחד בשקט, או להקריא בקול שקט אם זה מתאים לשניכם ואינו מפריע לסביבה.' },
    { title: 'שיחה קטנה', image: 'conversation', description: 'נושא שנעים לשתף', text: 'שואלים אם מתאימה שיחה קצרה, ומציעים נושא קל שנעים למטופל לדבר עליו, כמו תחביב או מקום אהוב. מקשיבים בלי ללחוץ לענות או להמשיך.' }
  ],
  quiet: [
    { title: 'כמה עמודים בשקט', image: 'book', description: 'קריאה אישית למלווה', text: 'אפשר לקרוא לעצמכם כמה עמודים מספר או תוכן זמין. שומרים על השקט ונשארים קשובים למטופל ולקריאה לתור.' },
    { title: 'חידה קטנה', image: 'puzzle', description: 'אתגר קצר לעצמכם', text: 'אפשר לבחור חידה קצרה או תשבץ מתוך חומר זמין או בטלפון ללא קול. פותרים באופן אישי, בלי לבקש מהמטופל להצטרף.' },
    { title: 'רגע לכתיבה', image: 'notebook', description: 'כמה שורות לעצמכם', text: 'אפשר לכתוב מחשבה, רשימה קצרה או רעיון במחברת או בטלפון. זהו עיסוק אישי ושקט שאפשר להניח בצד בכל רגע.' }
  ]
};
const preferenceContent = {
  together: { title: 'רגע קטן של ביחד', description: 'אם המטופל מעוניין, אפשר להציע פעילות קצרה ושקטה בישיבה. בחרו כרטיסייה כדי להכיר את ההצעה.' },
  quiet: { title: 'שקט למטופל, רגע לעצמכם', description: 'כשהמטופל מעדיף לנוח, מכבדים את הבחירה. המלווה יכול לבחור עיסוק אישי ושקט, בלי לבקש ממנו להשתתף.' },
  unsure: { title: 'קודם מגלים מה מתאים', description: 'לפני שבוחרים פעילות, עוצרים לרגע ומבררים עם המטופל מה הוא מעדיף.' }
};

function createActivityCard(activity) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'activity-card';
  card.setAttribute('aria-pressed', 'false');
  const frontLabel = `${activity.title} — ${activity.description} — להסבר`;
  card.setAttribute('aria-label', frontLabel);
  card.innerHTML = `<span class="activity-card-inner"><span class="card-face card-front"><span class="card-hint"><span aria-hidden="true">↶</span>להסבר</span><img class="card-art" src="assets/illustrations/activity-${activity.image}.png" width="512" height="512" alt=""><span class="card-title">${activity.title}</span><span class="card-description">${activity.description}</span></span><span class="card-face card-back" aria-hidden="true"><span class="card-hint"><span aria-hidden="true">↶</span>חזרה</span><span>${activity.text}</span></span></span>`;
  card.addEventListener('click', () => {
    const flipped = card.getAttribute('aria-pressed') !== 'true';
    card.setAttribute('aria-pressed', String(flipped));
    card.querySelector('.card-front').setAttribute('aria-hidden', String(flipped));
    card.querySelector('.card-back').setAttribute('aria-hidden', String(!flipped));
    card.setAttribute('aria-label', flipped ? `${activity.title} — ${activity.text} — חזרה` : frontLabel);
  });
  return card;
}

function selectPreference(preference) {
  cancelSuggestionScroll();
  choiceButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.preferenceChoice === preference)));
  document.querySelector('#recommendation').hidden = !preference;
  document.querySelector('#recommendation-content').hidden = !preference;
  const hasActivities = preference === 'together' || preference === 'quiet';
  document.querySelector('#ask-first').hidden = preference !== 'unsure';
  cards.hidden = !hasActivities;
  cards.className = hasActivities ? 'activity-grid' : '';
  cards.replaceChildren();
  if (preference) {
    document.querySelector('#recommendation-title').textContent = preferenceContent[preference].title;
    recommendationText.textContent = preferenceContent[preference].description;
    if (hasActivities) cards.append(...activities[preference].map(createActivityCard));
  }
  document.querySelector('#preference-announcement').textContent = preference ? `המסלול עודכן: ${preferenceContent[preference].title}.` : 'הבחירה אופסה. אפשר לבחור מצב מחדש.';
  if (preference) scrollToSuggestions();
}
choiceButtons.forEach(button => button.addEventListener('click', () => selectPreference(button.dataset.preferenceChoice)));
document.querySelector('#reset-preference').addEventListener('click', () => {
  selectPreference(null);
  choiceButtons[0].focus();
});

const practiceForm = document.querySelector('#practice-form');
const practiceResult = document.querySelector('#practice-result');
function showPracticeFeedback(symbol, title, text) {
  document.querySelector('#practice-result-symbol').textContent = symbol;
  document.querySelector('#practice-result-title').textContent = title;
  document.querySelector('#practice-result-text').textContent = text;
  practiceResult.classList.remove('is-empty');
}
const check = document.querySelector('#practice-check');
const previous = document.querySelector('#case-previous');
const next = document.querySelector('#case-next');
const slides = [...document.querySelectorAll('.practice-slide')];
let currentCase = 0;
let caseOneComplete = false;
function updateCarousel(moveFocus = false) {
  slides.forEach((slide, index) => {
    const active = index === currentCase;
    slide.classList.toggle('is-active', active);
    slide.setAttribute('aria-hidden', String(!active));
    slide.inert = !active;
  });
  document.querySelector('#practice-progress').textContent = `מקרה ${currentCase + 1} מתוך ${slides.length}`;
  document.querySelectorAll('.case-dots li').forEach((dot, index) => {
    if (index === currentCase) dot.setAttribute('aria-current', 'step');
    else dot.removeAttribute('aria-current');
  });
  previous.disabled = currentCase === 0;
  previous.classList.toggle('is-concealed', currentCase === 0);
  check.classList.toggle('is-concealed', currentCase !== 0 || caseOneComplete);
  next.classList.toggle('is-concealed', currentCase === 0 && !caseOneComplete);
  next.disabled = currentCase === 0 && !caseOneComplete;
  next.textContent = currentCase === slides.length - 1 ? 'לסיום ←' : 'המשך ←';
  document.querySelector('#case-navigation-note').textContent = currentCase === 0 ? (caseOneComplete ? 'התשובה מתאימה. אפשר להמשיך.' : 'בחרו תשובה ולחצו על בדיקה.') : 'תצוגה בלבד — תוכן המקרה טרם הושלם.';
  if (moveFocus) slides[currentCase].querySelector('h3').focus({ preventScroll: true });
}
practiceForm.addEventListener('change', () => {
  caseOneComplete = false;
  practiceResult.classList.add('is-empty');
  check.disabled = false;
  updateCarousel();
});
practiceForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const selected = practiceForm.querySelector('input[name="activity"]:checked');
  if (!selected) return;
  caseOneComplete = selected.value === 'photo';
  if (caseOneComplete) {
    showPracticeFeedback('✓', 'הבחירה מתאימה', 'פעילות משותפת, שקטה ובישיבה מאפשרת גם להפסיק כשמגיע התור.');
  } else {
    showPracticeFeedback('×', 'הבחירה אינה מתאימה למצב', 'חשבו על פעילות משותפת שמתאימה לישיבה ולא מפריעה לסביבה. אפשר לנסות שוב.');
  }
  updateCarousel();
  if (caseOneComplete) next.focus({ preventScroll: true });
});
previous.addEventListener('click', () => { if (currentCase > 0) { currentCase--; updateCarousel(true); } });
next.addEventListener('click', () => {
  if (currentCase === 0 && !caseOneComplete) return;
  if (currentCase < slides.length - 1) { currentCase++; updateCarousel(true); }
  else document.querySelector('#feedback-title').focus();
});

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
// Track the section at the reading line, including the stop section under onboarding.
let scrollUpdatePending = false;
function updateActiveNavigation() {
  const readingLine = document.querySelector('.site-header').offsetHeight + 48;
  const sections = [...document.querySelectorAll('main > section')].filter(section => !section.hidden);
  let current = sections[0].id;
  sections.forEach(section => { if (section.getBoundingClientRect().top <= readingLine) current = section.id; });
  if (Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2) current = 'feedback';
  if (current === 'learning') current = 'onboarding';
  navLinks.forEach(link => {
    if (link.hash === '#' + current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  scrollUpdatePending = false;
}
window.addEventListener('scroll', () => {
  if (!scrollUpdatePending) { scrollUpdatePending = true; requestAnimationFrame(updateActiveNavigation); }
}, { passive: true });
window.addEventListener('resize', updateActiveNavigation);
choiceButtons.forEach(button => button.addEventListener('click', updateActiveNavigation));
updateActiveNavigation();

const feedbackForm = document.querySelector('#feedback-form');
const feedbackResult = document.querySelector('#feedback-result');
feedbackForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const usefulness = feedbackForm.querySelector('#usefulness').value;
  const intent = feedbackForm.querySelector('input[name="will-try"]:checked');
  if (!usefulness || !intent) {
    feedbackResult.textContent = 'נא למלא את שתי שאלות החובה לפני הסיום.';
  } else {
    feedbackResult.textContent = 'תודה על המשוב! זו גרסת הדגמה, ולכן התשובות אינן נשמרות.';
  }
  feedbackResult.focus();
});
