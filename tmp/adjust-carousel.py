from pathlib import Path
p=Path('css/style.css');s=p.read_text(encoding='utf-8');s=s.replace('scroll-padding-top: 100px','scroll-padding-top: 120px')
s=s.replace('.navbar-brand { font-size: 1.5rem;', '.navbar-brand { font-size: 1.8rem;')
s=s.replace('.navbar.container { padding-inline: .75rem; }','.navbar.container { padding: 1.5rem .75rem; }')
s=s.replace('.offcanvas-lg { --bs-offcanvas-bg: var(--color-background); --bs-offcanvas-width: min(340px, 88vw); }', '.navbar .nav-link[aria-current="location"] { background: var(--color-sage); text-decoration: underline; text-underline-offset: .4rem; font-weight: 700; }')
s=s.replace('.activity-guidance { margin-block: 1.25rem; padding-top: 1.25rem; border-top: 1px solid var(--color-sage); }\n.activity-guidance p { margin-bottom: 0; }', '#recommendation { margin-top: 1.25rem; padding-top: 1.25rem; border-top: 1px solid var(--color-sage); }')
a=s.index('.practice-carousel {');b=s.index('.modal-content {',a)
s=s[:a]+'''#practice .section-heading { margin-bottom: .75rem; }
#practice .section-heading .eyebrow { display: none; }
#practice .section-heading h2 { margin-bottom: .25rem; }
#practice .section-heading p { margin-bottom: 0; }
.practice-carousel { padding: 1.25rem; scroll-margin-top: 120px; box-shadow: 0 8px 24px rgb(73 54 40 / 5%); }
#practice-progress { margin-bottom: .5rem; }
.practice-slide { display: grid; grid-template-columns: minmax(0, 1fr) 240px; column-gap: 1.5rem; }
.case-heading { display: contents; }
.case-heading > div, .case-heading > h3 { grid-column: 1; grid-row: 1; align-self: center; }
.case-heading h3 { font-size: 1.4rem; margin-bottom: .5rem; }
.case-heading p { margin-bottom: .5rem; }
.case-illustration { grid-column: 2; grid-row: 1 / span 8; width: 240px; max-width: 100%; height: auto; align-self: center; border-radius: 18px; background: var(--color-background); }
.practice-slide > form, .practice-slide > p, .practice-slide > fieldset, .practice-slide > blockquote, .practice-slide > .content-placeholder { grid-column: 1; }
.practice-slide .form-check { margin-bottom: .4rem; padding-block: .5rem; }
.practice-slide .form-check:has(.form-check-input:checked) { padding-block: calc(.5rem - 1px); }
.practice-feedback { display: flex; gap: .65rem; align-items: start; padding: .75rem; margin-top: .65rem; border: 1px solid var(--color-primary); border-inline-start-width: 5px; border-radius: 16px; background: rgb(204 213 174 / 25%); }
.practice-feedback h4 { margin-bottom: .2rem; }
.practice-feedback p { margin-bottom: 0; }
.feedback-symbol { color: var(--color-primary); font-size: 1.5rem; line-height: 1.2; }
.placeholder-notice { font-weight: 600; margin-bottom: .5rem; }
.speech-bubble { padding: .65rem 1rem; margin-bottom: .5rem; border-radius: 18px 18px 4px 18px; background: var(--color-sage); border: 1px solid var(--color-primary); }
.practice-slide fieldset:disabled .form-check-input, .practice-slide fieldset:disabled .form-check-label { opacity: 1; }
.carousel-navigation { display: flex; justify-content: space-between; align-items: center; gap: .65rem; margin-top: .85rem; padding-top: .75rem; border-top: 1px solid var(--color-sage); }
.case-dots { display: flex; gap: .65rem; list-style: none; padding: 0; margin: 0; }
.case-dot { display: block; width: 13px; height: 13px; border: 1px solid var(--color-primary); border-radius: 50%; }
.case-dots [aria-current="step"] .case-dot { background: var(--color-primary); outline: 2px solid var(--color-primary); outline-offset: 3px; }
#case-navigation-note { margin-top: .5rem !important; }
.content-placeholder { border: 1px dashed var(--color-primary); border-radius: 16px; padding: .65rem 1rem; margin-top: .5rem; }
#feedback { text-align: center; }
#feedback .section-heading p { margin-inline: auto; }
'''+s[b:]
s=s.replace('@media (min-width: 992px) { .offcanvas-lg { flex-grow: 1; } .offcanvas-lg .offcanvas-body { justify-content: flex-end; } }','')
s=s.replace('@media (max-width: 991.98px) { .offcanvas-body .navbar-nav { gap: .5rem; } .offcanvas-body .nav-link { padding-block: .75rem; } .hero-illustration { max-width: 430px; margin-inline: auto; } }', '''@media (max-width: 991.98px) {
  .navbar.container { padding-block: 1rem; }
  .navbar-brand { font-size: 1.6rem; }
  #main-navigation .navbar-nav { display: grid; grid-template-columns: 1fr 1fr; gap: .35rem; padding-top: .75rem; }
  .navbar .nav-link { padding-block: .5rem; text-align: center; }
  .hero-illustration { max-width: 430px; margin-inline: auto; }
}''')
s=s.replace('  .case-heading { gap: .75rem; }\n  .case-illustration { width: 110px; }', '''  #practice .container { padding-inline: 14px; }
  .practice-slide { grid-template-columns: minmax(0, 1fr) 120px; column-gap: .65rem; }
  .case-illustration { grid-row: 1; width: 120px; }
  .case-heading h3 { font-size: 1.15rem; }
  .practice-slide > form, .practice-slide > p, .practice-slide > fieldset, .practice-slide > blockquote, .practice-slide > .content-placeholder { grid-column: 1 / -1; }
  .practice-slide .case-heading p { line-height: 1.5; }
  .carousel-navigation .btn { padding-inline: .9rem; }
  .case-dots { gap: .5rem; }
  .case-dot { width: 11px; height: 11px; }
  #practice .section-heading p { display: none; }''')
s=s.replace('  .choice-panel, .practice-carousel { padding: 1.1rem; }','  .choice-panel, .practice-carousel { padding: 1rem; }')
p.write_text(s,encoding='utf-8')
p=Path('README.md');s=p.read_text(encoding='utf-8').replace('(`v=3`)','(`v=4`)').replace('במקרה הראשון המעבר נפתח רק לאחר תשובה מתאימה.', 'במקרה הראשון מוצג משוב מיידי בבחירת תשובה; המעבר נפתח רק לאחר תשובה מתאימה.');p.write_text(s,encoding='utf-8')
