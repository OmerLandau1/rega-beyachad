from pathlib import Path
p=Path('index.html');s=p.read_text(encoding='utf-8');s=s.replace('style.css?v=3','style.css?v=4').replace('container py-3','container')
s=s.replace('data-bs-toggle="offcanvas"','data-bs-toggle="collapse"').replace('aria-controls="main-navigation" aria-label=', 'aria-controls="main-navigation" aria-expanded="false" aria-label=')
s=s.replace('<div class="offcanvas-lg offcanvas-start" tabindex="-1" id="main-navigation" aria-labelledby="navigation-title">','<div class="collapse navbar-collapse" id="main-navigation">')
a=s.index('        <div class="offcanvas-header">');b=s.index('        <ul class="navbar-nav',a);s=s[:a]+s[b:];s=s.replace('        </ul>\n        </div>\n      </div>','        </ul>\n      </div>',1)
s=s.replace('        <div class="activity-guidance" aria-labelledby="activity-guidance-title"><h3 id="activity-guidance-title">בחירת פעילות מתאימה</h3><p>בוחרים פעילות קצרה, שקטה, בישיבה ובלי להפריע לממתינים אחרים.</p></div>\n','')
s=s.replace('            <button id="back-to-question" class="btn btn-secondary" type="button">חזרה לשאלה</button>\n','')
s=s.replace('          <button class="btn btn-primary mt-3" type="submit">בדיקת תשובה</button>\n','').replace('          <button id="practice-retry" class="btn btn-secondary mt-3" type="button" hidden>ניסיון נוסף</button>\n','')
s=s.replace('          <button class="btn btn-primary mt-3" type="button" disabled>בדיקת תשובה — לא זמינה</button>\n','')
s=s.replace('<div class="carousel-navigation"><button id="case-previous" class="btn btn-secondary" type="button" disabled>→ הקודם</button><button id="case-next" class="btn btn-primary" type="button" disabled>הבא ←</button></div>', '''<div class="carousel-navigation"><button id="case-previous" class="btn btn-secondary" type="button" disabled>→ הקודם</button>
          <ol class="case-dots" aria-label="שלושת מקרי התרגול"><li aria-current="step"><span class="case-dot" aria-hidden="true"></span><span class="visually-hidden">מקרה 1 מתוך 3</span></li><li><span class="case-dot" aria-hidden="true"></span><span class="visually-hidden">מקרה 2 מתוך 3</span></li><li><span class="case-dot" aria-hidden="true"></span><span class="visually-hidden">מקרה 3 מתוך 3</span></li></ol>
          <button id="case-next" class="btn btn-primary" type="button" disabled>הבא ←</button></div>''')
s=s.replace('המעבר למקרה הבא ייפתח אחרי תשובה מתאימה.', 'בחרו אפשרות לקבלת משוב מיידי.')
p.write_text(s,encoding='utf-8')
p=Path('js/script.js');s=p.read_text(encoding='utf-8');a=s.index("document.querySelector('#back-to-question')");b=s.index('const practiceForm',a);s=s[:a]+s[b:];s=s.replace("const retry = document.querySelector('#practice-retry');\n",'')
s=s.replace("  previous.disabled = currentCase === 0;", "  document.querySelectorAll('.case-dots li').forEach((dot, index) => {\n    if (index === currentCase) dot.setAttribute('aria-current', 'step');\n    else dot.removeAttribute('aria-current');\n  });\n  previous.disabled = currentCase === 0;")
s=s.replace("'המעבר למקרה הבא ייפתח אחרי תשובה מתאימה.'", "'בחרו אפשרות לקבלת משוב מיידי.'")
s=s.replace("  if (moveFocus) slides[currentCase].querySelector('h3').focus();", "  if (moveFocus) {\n    document.querySelector('.practice-carousel').scrollIntoView({ block: 'start' });\n    slides[currentCase].querySelector('h3').focus({ preventScroll: true });\n  }")
a=s.index("practiceForm.addEventListener('change'");b=s.index("previous.addEventListener",a)
s=s[:a]+'''practiceForm.addEventListener('submit', (event) => event.preventDefault());
practiceForm.addEventListener('change', () => {
  const selected = practiceForm.querySelector('input[name="activity"]:checked');
  caseOneComplete = selected?.value === 'photo';
  if (caseOneComplete) {
    showPracticeFeedback('✓', 'הבחירה מתאימה', 'פעילות משותפת, שקטה ובישיבה מאפשרת גם להפסיק כשמגיע התור.');
  } else {
    showPracticeFeedback('×', 'הבחירה אינה מתאימה למצב', 'חשבו על פעילות משותפת שמתאימה לישיבה ולא מפריעה לסביבה. אפשר לנסות שוב.');
  }
  updateCarousel();
});
'''+s[b:]
a=s.index('const navigation =');b=s.index('const feedbackForm',a)
s=s[:a]+'''const navigation = document.querySelector('#main-navigation');
const menuToggle = document.querySelector('.navbar-toggler');
const navLinks = [...navigation.querySelectorAll('a')];
function closeMenu() {
  bootstrap.Collapse.getOrCreateInstance(navigation, { toggle: false }).hide();
}
navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    if (innerWidth >= 992 || !navigation.classList.contains('show')) return;
    navigation.addEventListener('hidden.bs.collapse', () => {
      const target = document.querySelector(link.hash);
      target.setAttribute('tabindex', '-1');
      target.focus();
    }, { once: true });
    closeMenu();
  });
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navigation.classList.contains('show')) {
    closeMenu();
    menuToggle.focus();
  }
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.site-header') && navigation.classList.contains('show')) closeMenu();
});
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
preferencesForm.addEventListener('change', updateActiveNavigation);
updateActiveNavigation();

'''+s[b:];p.write_text(s,encoding='utf-8')
