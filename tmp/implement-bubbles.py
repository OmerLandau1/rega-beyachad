from pathlib import Path
import json
p=Path('index.html');s=p.read_text(encoding='utf-8')
# Save unrelated sections for an exact scope check after the edit.
unchanged={}
for name,end in [('home','onboarding'),('practice','feedback')]:
    a=s.index('    <section id="'+name+'"');b=s.index('    <section id="'+end+'"',a);unchanged[name]=s[a:b]
unchanged['tail']=s[s.index('    <section id="feedback"'):]
Path('tmp/bubble-scope-before.json').write_text(json.dumps(unchanged),encoding='utf-8')
s=s.replace('style.css?v=13','style.css?v=14')
a=s.index('    <section id="onboarding"');b=s.index('    <section id="learning"',a)
s=s[:a]+'''    <section id="onboarding" class="section-spacing section-muted" aria-labelledby="onboarding-title">
      <div class="container">
        <div class="section-heading"><h2 id="onboarding-title">מה מתאים ברגע הזה?</h2><p>לפני שמציעים פעילות, שואלים את המטופל מה מתאים לו עכשיו. גם רצון בשקט ובמנוחה הוא בחירה שמכבדים.</p></div>
        <div class="preference-bubbles" role="group" aria-labelledby="onboarding-title">
          <button class="preference-bubble" type="button" data-preference-choice="together" aria-pressed="false" aria-controls="recommendation">
            <span class="bubble-art"><img src="assets/illustrations/people-shared-activity.png" width="724" height="724" alt=""></span>
            <span class="bubble-label">פעילות משותפת</span><span class="bubble-selected" aria-hidden="true">✓ נבחר</span>
          </button>
          <button class="preference-bubble" type="button" data-preference-choice="quiet" aria-pressed="false" aria-controls="recommendation">
            <span class="bubble-art"><img src="assets/illustrations/people-quiet-waiting.png" width="724" height="724" alt=""></span>
            <span class="bubble-label">שקט ומנוחה</span><span class="bubble-selected" aria-hidden="true">✓ נבחר</span>
          </button>
          <button class="preference-bubble" type="button" data-preference-choice="unsure" aria-pressed="false" aria-controls="recommendation">
            <span class="bubble-art"><img src="assets/illustrations/activity-conversation.png" width="512" height="512" alt=""></span>
            <span class="bubble-label">עדיין לא ביררנו</span><span class="bubble-selected" aria-hidden="true">✓ נבחר</span>
          </button>
        </div>
        <p id="preference-announcement" class="visually-hidden" role="status" aria-live="polite" aria-atomic="true"></p>
        <div id="recommendation" class="recommendation-panel" role="region" aria-label="הצעות בהתאם לבחירה">
          <p id="recommendation-empty" class="mb-0">בחרו את המצב שמתאים כרגע, ונציג הצעות בהתאם.</p>
          <div id="recommendation-content" hidden>
            <h3 id="recommendation-title"></h3>
            <p id="recommendation-text"></p>
            <div id="activity-cards"></div>
            <div id="ask-first" hidden>
              <ol class="ask-steps">
                <li><span class="step-number" aria-hidden="true">1</span><div><h4>שואלים</h4><p>אפשר לשאול: מתאים לך לעשות משהו קטן יחד, או שעדיף כרגע שקט ומנוחה?</p></div></li>
                <li><span class="step-number" aria-hidden="true">2</span><div><h4>מקשיבים</h4><p>נותנים מקום לתשובה, בלי לנסות לשכנע. גם חוסר רצון בפעילות הוא בחירה שמכבדים.</p></div></li>
                <li><span class="step-number" aria-hidden="true">3</span><div><h4>בוחרים בהתאם</h4><p>חוזרים לאפשרויות למעלה ובוחרים את המצב שמתאים לתשובת המטופל. אפשר לשנות את הבחירה בהמשך.</p></div></li>
              </ol>
              <button id="reset-preference" class="btn btn-secondary mt-4" type="button">ביררנו, נחזור לבחירה</button>
            </div>
          </div>
        </div>
      </div>
    </section>

'''+s[b:]
s=s.replace('aria-labelledby="learning-title">','aria-labelledby="learning-title" hidden>',1)
s=s.replace('מפסיקים בנוחות כשמגיע התור או כשהמשתתף מבקש להפסיק.', 'כשמגיע התור או כשהמטופל מבקש להפסיק, מניחים את הפעילות בצד. אין צורך להשלים אותה, ואפשר לשנות את הבחירה גם באמצע.',1)
p.write_text(s,encoding='utf-8')
p=Path('js/script.js');s=p.read_text(encoding='utf-8');a=s.index('const practiceForm');Path('tmp/bubble-js-tail-before.txt').write_text(s[a:],encoding='utf-8')
head='''const choiceButtons = [...document.querySelectorAll('[data-preference-choice]')];
const recommendationText = document.querySelector('#recommendation-text');
const cards = document.querySelector('#activity-cards');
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
  choiceButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.preferenceChoice === preference)));
  document.querySelector('#recommendation-empty').hidden = Boolean(preference);
  document.querySelector('#recommendation-content').hidden = !preference;
  const hasActivities = preference === 'together' || preference === 'quiet';
  document.querySelector('#learning').hidden = !hasActivities;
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
}
choiceButtons.forEach(button => button.addEventListener('click', () => selectPreference(button.dataset.preferenceChoice)));
document.querySelector('#reset-preference').addEventListener('click', () => {
  selectPreference(null);
  choiceButtons[0].focus();
});

'''
s=head+s[a:];s=s.replace("preferencesForm.addEventListener('change', updateActiveNavigation);", "choiceButtons.forEach(button => button.addEventListener('click', updateActiveNavigation));")
p.write_text(s,encoding='utf-8')
