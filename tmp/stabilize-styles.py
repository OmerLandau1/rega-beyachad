from pathlib import Path
p=Path('index.html');s=p.read_text(encoding='utf-8').replace('class="practice-slide" aria-labelledby="case-1-title"','class="practice-slide is-active" aria-labelledby="case-1-title"').replace('aria-labelledby="case-2-title" hidden','aria-labelledby="case-2-title" aria-hidden="true" inert').replace('aria-labelledby="case-3-title" hidden','aria-labelledby="case-3-title" aria-hidden="true" inert');p.write_text(s,encoding='utf-8')
p=Path('js/script.js');s=p.read_text(encoding='utf-8').replace('  slides.forEach((slide, index) => { slide.hidden = index !== currentCase; });', '  slides.forEach((slide, index) => {\n    const active = index === currentCase;\n    slide.classList.toggle(\'is-active\', active);\n    slide.setAttribute(\'aria-hidden\', String(!active));\n    slide.inert = !active;\n  });');p.write_text(s,encoding='utf-8')
p=Path('css/style.css');s=p.read_text(encoding='utf-8')
s=s.replace('#recommendation { margin-top: 1.25rem; padding-top: 1.25rem; border-top: 1px solid var(--color-sage); }', '''.choice-panel { display: grid; grid-template-columns: 250px minmax(0, 1fr); gap: 1.5rem; align-items: start; }
#recommendation { min-width: 0; border-inline-start: 1px solid var(--color-sage); padding-inline-start: 1.5rem; }
#recommendation-title { min-height: 2.8em; margin-bottom: .35rem; }
#recommendation-text { min-height: 5.1em; margin-bottom: .75rem; }
.suggestion-stage, .activity-states { display: grid; }
.suggestion-stage > *, .activity-states > * { grid-area: 1 / 1; min-width: 0; }
.suggestion-state { visibility: hidden; pointer-events: none; }
.suggestion-state.is-active { visibility: visible; pointer-events: auto; }
#recommendation-empty { align-self: center; text-align: center; padding: 1rem; color: var(--color-primary); }
''')
s=s.replace('gap: 1.5rem; margin-top: 1.5rem; }','gap: .85rem; margin-top: 0; }',1)
s=s.replace('min-height: 330px; padding: 3.5rem 1.5rem 1.5rem;', 'min-height: 290px; padding: 2.8rem .8rem 1rem;')
s=s.replace('width: 160px; max-width: 100%; height: 160px;', 'width: 120px; max-width: 100%; height: 120px;')
s=s.replace('.ask-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));', '.ask-steps { display: grid; grid-template-columns: 1fr;')
s=s.replace('#practice-progress { margin-bottom: .5rem; }', '''#practice-progress { margin-bottom: .5rem; }
#practice-slides { display: grid; }
.practice-action { display: grid; }
.practice-action > * { grid-area: 1 / 1; }
.is-concealed { visibility: hidden; pointer-events: none; }
.practice-feedback-slot { display: grid; }
.practice-feedback-slot > * { grid-area: 1 / 1; }
.practice-feedback-reserve, .practice-feedback.is-empty { visibility: hidden; pointer-events: none; }
''')
s=s.replace('.practice-slide { display: grid;', '.practice-slide { grid-area: 1 / 1; visibility: hidden; pointer-events: none; display: grid;',1)
s=s.replace('.case-heading { display: contents; }','.practice-slide.is-active { visibility: visible; pointer-events: auto; }\n.case-heading { display: contents; }')
s=s.replace('#case-navigation-note { margin-top: .5rem !important; }','#case-navigation-note { margin-top: .5rem; min-height: 3em; }')
s=s.replace('  .activity-grid { grid-template-columns: 1fr; max-width: 420px; margin-inline: auto; }', '''  .choice-panel { grid-template-columns: 1fr; gap: 1rem; }
  #recommendation { border-inline-start: 0; padding-inline-start: 0; padding-top: 1rem; border-top: 1px solid var(--color-sage); }
  #recommendation-title { min-height: 2.8em; }
  #recommendation-text { min-height: 5.1em; }
  .activity-grid { grid-template-columns: 1fr; max-width: 420px; width: 100%; margin-inline: auto; }
  .card-front { display: grid; grid-template-columns: 76px minmax(0, 1fr); column-gap: .75rem; text-align: right; }
  .card-front .card-art { grid-column: 1; grid-row: 1 / span 2; width: 76px; height: 76px; padding: .3rem; }
  .card-front .card-title, .card-front .card-description { grid-column: 2; }
  .card-title { font-size: 1.1rem; }
  .card-back { text-align: right; }
''')
s=s.replace('  .card-face { min-height: 320px; }','  .card-face { min-height: 160px; padding: 2.5rem .8rem .8rem; }')
# Sidebar needs space on tablets: stack the query and results before it gets cramped.
s=s.replace('@media (max-width: 991.98px) {', '@media (min-width: 768px) and (max-width: 991.98px) { .choice-panel { grid-template-columns: 1fr; } #recommendation { border-inline-start: 0; padding-inline-start: 0; padding-top: 1rem; border-top: 1px solid var(--color-sage); } }\n@media (max-width: 991.98px) {')
p.write_text(s,encoding='utf-8')
p=Path('README.md');s=p.read_text(encoding='utf-8').replace('(`v=4`)','(`v=5`)').replace('במקרה הראשון מוצג משוב מיידי בבחירת תשובה; המעבר נפתח רק לאחר תשובה מתאימה.', 'במקרה הראשון בוחרים תשובה ולוחצים על בדיקה; כפתור ההמשך מופיע רק אחרי תשובה מתאימה. מקום למשוב נשמר גם לפני הבדיקה. המקרים והמסלולים מונחים באותה משבצת פריסה כדי לשמור על גובה יציב, ללא גלילה אוטומטית במעבר.');p.write_text(s,encoding='utf-8')
