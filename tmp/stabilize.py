from pathlib import Path
p=Path('index.html');s=p.read_text(encoding='utf-8').replace('style.css?v=4','style.css?v=5')
s=s.replace('<div id="recommendation" hidden>','<div id="recommendation">').replace('<h3 id="recommendation-title" tabindex="-1"></h3>','<h3 id="recommendation-title" tabindex="-1">ההצעות שלכם</h3>').replace('<p id="recommendation-text" role="status" aria-live="polite"></p>','<p id="recommendation-text" role="status" aria-live="polite">בחרו תשובה כדי לראות את ההצעות המתאימות.</p>\n          <div class="suggestion-stage">\n          <p id="recommendation-empty">ההצעות יופיעו כאן לאחר הבחירה.</p>')
s=s.replace('<div id="activity-cards" class="activity-grid"></div>','<div id="activity-cards" class="activity-states"></div>')
s=s.replace('<div id="ask-first" class="question-card" hidden>','<div id="ask-first" class="question-card suggestion-state" aria-hidden="true" inert>')
s=s.replace('            </ol>\n          </div>\n        </div>', '            </ol>\n          </div>\n          </div>\n        </div>',1)
s=s.replace('aria-labelledby="learning-title" hidden','aria-labelledby="learning-title"')
a=s.index('          <div id="practice-result"');b=s.index('\n        </form>',a)
actual=s[a:b].replace(' tabindex="-1" hidden',' tabindex="-1"').replace('class="practice-feedback"','class="practice-feedback is-empty"')
reserve='''          <div class="practice-feedback-reserve practice-feedback" aria-hidden="true"><span class="feedback-symbol">×</span><div><h4>הבחירה אינה מתאימה למצב</h4><p>חשבו על פעילות משותפת שמתאימה לישיבה ולא מפריעה לסביבה. אפשר לנסות שוב.</p></div></div>
          <div class="practice-feedback-reserve practice-feedback" aria-hidden="true"><span class="feedback-symbol">✓</span><div><h4>הבחירה מתאימה</h4><p>פעילות משותפת, שקטה ובישיבה מאפשרת גם להפסיק כשמגיע התור.</p></div></div>'''
s=s[:a]+'          <div class="practice-feedback-slot">\n'+reserve+'\n'+actual+'\n          </div>'+s[b:]
s=s.replace('<button id="case-previous" class="btn btn-secondary" type="button" disabled>','<button id="case-previous" class="btn btn-secondary is-concealed" type="button" disabled>')
s=s.replace('<button id="case-next" class="btn btn-primary" type="button" disabled>הבא ←</button>', '<div class="practice-action"><button id="practice-check" class="btn btn-primary" type="submit" form="practice-form" disabled>בדיקת תשובה</button><button id="case-next" class="btn btn-primary is-concealed" type="button" disabled>המשך ←</button></div>')
s=s.replace('בחרו אפשרות לקבלת משוב מיידי.', 'בחרו תשובה ולחצו על בדיקה.')
s=s.replace('class="small mt-3 mb-0"','class="small mb-0"')
p.write_text(s,encoding='utf-8')
p=Path('js/script.js');s=p.read_text(encoding='utf-8');s=s.replace("const learning = document.querySelector('#learning');\n",'')
a=s.index('function showRecommendations()');b=s.index("  if (!unsure) activities[selected.value].forEach",a)
s=s[:a]+'''function setSuggestionState(element, active) {
  element.classList.toggle('is-active', active);
  element.setAttribute('aria-hidden', String(!active));
  element.inert = !active;
}
function showRecommendations() {
  const selected = preferencesForm.querySelector('input:checked');
  document.querySelector('#recommendation-empty').hidden = Boolean(selected);
  document.querySelectorAll('[data-preference]').forEach(group => setSuggestionState(group, group.dataset.preference === selected?.value));
  setSuggestionState(document.querySelector('#ask-first'), selected?.value === 'unsure');
  if (!selected) return;
  const unsure = selected.value === 'unsure';
  document.querySelector('#recommendation-title').textContent = unsure ? 'לפני שמציעים, מבררים' : selected.value === 'together' ? 'רגע של פעילות משותפת' : 'רגע של שקט — גם למלווה';
  recommendationText.textContent = unsure ? 'לפני שמציעים פעילות, כדאי לשאול: "מתאים לך שנעשה משהו קטן יחד, או שעדיף לנוח?"' : selected.value === 'together' ? 'שלוש הצעות לפעילות משותפת. לחצו על כרטיסייה להסבר.' : 'שלוש הצעות לעיסוק אישי ושקט למלווה. לחצו על כרטיסייה להסבר.';
}
Object.entries(activities).forEach(([preference, items]) => {
  const group = document.createElement('div');
  group.className = 'activity-grid suggestion-state';
  group.dataset.preference = preference;
  setSuggestionState(group, false);
  cards.append(group);
  items.forEach((activity) => {
'''+s[b+len('  if (!unsure) activities[selected.value].forEach((activity) => {\n'):]
s=s.replace('    cards.append(card);\n  });\n}', '    group.append(card);\n  });\n});',1)
s=s.replace("  practiceResult.hidden = false;", "  practiceResult.classList.remove('is-empty');")
s=s.replace("const previous = document.querySelector('#case-previous');", "const check = document.querySelector('#practice-check');\nconst previous = document.querySelector('#case-previous');")
s=s.replace("  previous.disabled = currentCase === 0;", "  previous.disabled = currentCase === 0;\n  previous.classList.toggle('is-concealed', currentCase === 0);\n  check.classList.toggle('is-concealed', currentCase !== 0 || caseOneComplete);\n  next.classList.toggle('is-concealed', currentCase === 0 && !caseOneComplete);")
s=s.replace("? 'לסיום ←' : 'הבא ←'", "? 'לסיום ←' : 'המשך ←'")
s=s.replace("'בחרו אפשרות לקבלת משוב מיידי.'", "'בחרו תשובה ולחצו על בדיקה.'")
a=s.index('  if (moveFocus) {');b=s.index("previous.addEventListener",a)
s=s[:a]+'''  if (moveFocus) slides[currentCase].querySelector('h3').focus({ preventScroll: true });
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
'''+s[b:]
p.write_text(s,encoding='utf-8')
