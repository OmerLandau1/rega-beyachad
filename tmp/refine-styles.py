from pathlib import Path
p=Path('css/style.css'); s=p.read_text(encoding='utf-8-sig')
s=s.replace('--color-light-hover: #f1f0e9;', '--color-light-hover: #f1f0e9;\n  --color-sage-hover: #c3cda3;')
s=s.replace('h1.display-5 { font-size: clamp(2rem, 3.6vw, 3rem); }','h1.display-5 { font-size: clamp(2rem, 3vw, 2.25rem); max-width: 440px; }')
s=s.replace('h3 { font-size: 1.25rem; }','h3 { font-size: 1.25rem; }\nh4 { font-family: Rubik, Arial, sans-serif; font-size: 1rem; font-weight: 400; }\n.container { max-width: 1080px; }')
a=s.index('main {'); b=s.index('.section-muted',a)
s=s[:a]+'''main { position: relative; isolation: isolate; }
/* A single quiet curve in a reserved outer rail; no content sits in this rail. */
main::before { content: ''; position: absolute; z-index: -1; pointer-events: none; top: 80px; bottom: 55px; left: max(8px, calc((100% - 1080px) / 2 - 56px)); width: 40px; opacity: .3; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 1200' preserveAspectRatio='none'%3E%3Cpath d='M20 0 C42 100 42 200 20 300 S-2 500 20 600 S42 800 20 900 S-2 1100 20 1200' fill='none' stroke='%23D4A373' stroke-width='1.5' vector-effect='non-scaling-stroke'/%3E%3C/svg%3E") center / 100% 100% no-repeat; }
.section-spacing { padding-block: clamp(1.75rem, 3.5vw, 2.75rem); }
'''+s[b:]
s=s.replace('.narrow-content { max-width: 850px; }\n','')
s=s.replace('.hero .lead { font-size: 1rem; max-width: 530px; }','.hero .lead { font-size: 1rem; max-width: 480px; }\n.hero-illustration { max-width: 370px; margin-inline: auto; }')
s=s.replace('margin-bottom: 1.75rem;', 'margin-bottom: 1.25rem;')
s=s.replace('.info-card, .question-card, .practice-carousel', '.choice-panel, .question-card, .practice-carousel')
s=s.replace('.info-card { border-color: var(--color-sage); }\n.info-card p { margin-bottom: 0; }\n','')
s=s.replace('margin-bottom: 1rem; }\n#preferences-form { max-width: 760px; }','margin-bottom: 0; flex-shrink: 0; }\n#preferences-form .question-card { padding: 0; border: 0; }\n.activity-guidance { margin-block: 1.25rem; padding-top: 1.25rem; border-top: 1px solid var(--color-sage); }\n.activity-guidance p { margin-bottom: 0; }')
s=s.replace('background: #c3cda3;', 'background: var(--color-sage-hover);')
s=s.replace('.error-message { color: var(--color-text); border-inline-start: 4px solid var(--color-primary); padding-inline-start: 1rem; }\n','')
s=s.replace('.card-art { width: 160px; max-width: 100%; height: 140px;', '.card-art { width: 160px; max-width: 100%; height: 160px;')
s=s.replace('.ask-steps { display: flex; gap: 3rem; flex-wrap: wrap; padding-inline-start: 1.5rem; margin-bottom: 1.5rem; }', '''.card-description { font-size: 1rem; }
.ask-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; padding: 0; margin-bottom: 1.25rem; list-style: none; }
.ask-steps li { display: flex; align-items: start; gap: .75rem; }
.ask-steps p { margin: 0; }
#ask-first { border-color: var(--color-sage); }
''')
s=s.replace('gap: 2rem; max-width: 850px; margin: auto; padding: 1.5rem 2rem;', 'gap: 1.5rem; padding: 1.25rem 0;')
s=s.replace('.practice-slide { min-height: 340px; }', '''.case-heading { display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; margin-bottom: 1rem; }
.case-heading h3 { flex: 1; }
.case-illustration { width: 150px; max-width: 32%; height: auto; order: 1; border-radius: 18px; background: var(--color-background); }
.practice-feedback { display: flex; gap: .8rem; align-items: start; padding: 1rem; margin-top: 1.25rem; border: 1px solid var(--color-primary); border-inline-start-width: 5px; border-radius: 16px; background: rgb(204 213 174 / 25%); }
.practice-feedback h4 { margin-bottom: .35rem; }
.practice-feedback p { margin-bottom: 0; }
.feedback-symbol { color: var(--color-primary); font-size: 1.5rem; line-height: 1.2; }
.placeholder-notice { font-weight: 600; }
.speech-bubble { position: relative; padding: 1rem 1.25rem; border-radius: 18px 18px 4px 18px; background: var(--color-sage); border: 1px solid var(--color-primary); }
.practice-slide fieldset:disabled .form-check-input, .practice-slide fieldset:disabled .form-check-label { opacity: 1; }
''')
s=s.replace('margin-top: 2rem; padding-top: 1.25rem;', 'margin-top: 1.5rem; padding-top: 1rem;')
s=s.replace('.modal-dialog { max-width: 620px; }', '''.modal-dialog { max-width: 620px; }
.feedback-options { display: flex; flex-wrap: wrap; gap: .65rem; }
.feedback-options .form-check { min-width: 90px; margin-bottom: 0; flex: 1 0 auto; }
.feedback-intent legend { font-size: 1rem; }
''')
s=s.replace('  .section-spacing { padding-block: 3rem; }','  main .container { padding-inline: 24px; }')
s=s.replace('  .ask-steps { flex-direction: column; gap: .75rem; }','  .ask-steps { grid-template-columns: 1fr; gap: 1rem; }')
s=s.replace('  main::before, main::after { width: 32px; transform: none; }\n  main::before { right: -26px; }\n  main::after { left: -26px; }', '  main::before { left: 5px; width: 9px; opacity: .25; }\n  .case-heading { gap: .75rem; }\n  .case-illustration { width: 110px; }\n  .choice-panel, .practice-carousel { padding: 1.1rem; }')
# Keep rail outside content also on intermediate widths.
s=s.replace('@media (max-width: 991.98px) {', '@media (min-width: 768px) and (max-width: 1199.98px) { main .container { padding-inline: 56px; } }\n@media (max-width: 991.98px) {')
p.write_text(s,encoding='utf-8')
p=Path('js/script.js'); s=p.read_text(encoding='utf-8-sig').replace("const preferencesError = document.querySelector('#preferences-error');\n",'')
s=s.replace('function showRecommendations(moveFocus = false)', 'function showRecommendations()').replace('  preferencesError.hidden = true;\n','')
s=s.replace('${activity.title}</span></span><span class="card-face card-back"', '${activity.title}</span><span class="card-description">${activity.description || \'תיאור קצר — להשלמה.\'}</span></span><span class="card-face card-back"')
s=s.replace("image: 'photos', text: 'אפשר", "image: 'photos', description: 'פעילות משותפת ושקטה', text: 'אפשר")
s=s.replace("image: 'book', text: 'אם", "image: 'book', description: 'עיסוק אישי ושקט למלווה', text: 'אם")
s=s.replace("activity.title + ' — להסבר'", "activity.title + ' — ' + (activity.description || 'תיאור קצר — להשלמה.') + ' — להסבר'")
a=s.index('  if (moveFocus) document.querySelector'); b=s.index("document.querySelector('#back-to-question')",a)
s=s[:a]+"}\npreferencesForm.addEventListener('change', showRecommendations);\npreferencesForm.addEventListener('submit', (event) => event.preventDefault());\n"+s[b:]
s=s.replace("const retry = document.querySelector('#practice-retry');", "const retry = document.querySelector('#practice-retry');\nfunction showPracticeFeedback(symbol, title, text) {\n  document.querySelector('#practice-result-symbol').textContent = symbol;\n  document.querySelector('#practice-result-title').textContent = title;\n  document.querySelector('#practice-result-text').textContent = text;\n  practiceResult.hidden = false;\n}")
s=s.replace("practiceResult.textContent = '';", 'practiceResult.hidden = true;')
s=s.replace("practiceResult.textContent = '! כדי לבדוק את התשובה, בחרו אפשרות אחת.';", "showPracticeFeedback('!', 'בחרו אפשרות אחת', 'כדי לבדוק את התשובה, בחרו אפשרות אחת.');")
s=s.replace("practiceResult.textContent = '✓ הבחירה מתאימה. פעילות משותפת, שקטה ובישיבה מאפשרת גם להפסיק כשמגיע התור.';", "showPracticeFeedback('✓', 'הבחירה מתאימה', 'פעילות משותפת, שקטה ובישיבה מאפשרת גם להפסיק כשמגיע התור.');")
s=s.replace("practiceResult.textContent = '× הבחירה אינה מתאימה למצב. חשבו על פעילות משותפת שמתאימה לישיבה ולא מפריעה לסביבה. אפשר לנסות שוב.';", "showPracticeFeedback('×', 'הבחירה אינה מתאימה למצב', 'חשבו על פעילות משותפת שמתאימה לישיבה ולא מפריעה לסביבה. אפשר לנסות שוב.');")
p.write_text(s,encoding='utf-8')
