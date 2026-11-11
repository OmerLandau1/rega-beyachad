from pathlib import Path
p=Path('css/style.css');s=p.read_text(encoding='utf-8');s=s.replace('.choice-panel, .question-card, .practice-carousel {','.practice-carousel {',1).replace('#preferences-form .question-card { padding: 0; border: 0; }\n','')
s=s.replace('#recommendation { margin-top: 1.25rem; padding-top: 1.25rem; border-top: 1px solid var(--color-sage); }', '''.preference-bubbles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(.75rem, 3vw, 2rem); max-width: 740px; margin-inline: auto; }
.preference-bubble { display: flex; flex-direction: column; align-items: center; gap: .5rem; min-width: 0; padding: .5rem .25rem; background: transparent; border: 0; border-radius: 18px; color: var(--color-text); font-weight: 600; }
.bubble-art { display: grid; place-items: center; width: 100%; max-width: 160px; aspect-ratio: 1; padding: .65rem; background: var(--color-background); border: 2px solid var(--color-sage); border-radius: 50%; box-shadow: -4px 4px 12px rgb(73 54 40 / 8%), 4px 4px 12px rgb(73 54 40 / 8%); transition: transform .18s ease, border-color .18s ease; }
.bubble-art img { display: block; width: 100%; height: 100%; min-height: 0; object-fit: contain; border-radius: 12px; }
.bubble-label { min-height: 3.4em; display: flex; align-items: center; justify-content: center; text-align: center; }
.bubble-selected { visibility: hidden; min-height: 1.7em; color: var(--color-primary); }
.preference-bubble[aria-pressed="true"] .bubble-art { border-color: var(--color-primary); }
.preference-bubble[aria-pressed="true"] .bubble-selected { visibility: visible; }
@media (hover: hover) { .preference-bubble:hover .bubble-art { transform: translateY(-3px); border-color: var(--color-primary); } }
#recommendation { margin-top: 1.25rem; padding: clamp(1rem, 3vw, 1.75rem); background: var(--color-background); border: 1px solid var(--color-sage); border-radius: var(--border-radius); }
''')
s=s.replace('.activity-card-inner { display: grid;', '.activity-card-inner { display: grid; height: 100%;',1)
s=s.replace('.ask-steps li { display: flex; align-items: start; gap: .75rem; }', '.ask-steps li { display: flex; align-items: start; gap: .75rem; min-width: 0; }')
s=s.replace('#ask-first { border-color: var(--color-sage); }\n','')
s=s.replace(':is(.practice-slide, #preferences-form)', '.practice-slide')
s=s.replace('  .choice-panel, .practice-carousel { padding: 1rem; }','  .practice-carousel { padding: 1rem; }')
s=s.replace('@media (prefers-reduced-motion: reduce)', '@media (max-width: 359.98px) { .preference-bubbles { grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); } }\n@media (prefers-reduced-motion: reduce)',1)
p.write_text(s,encoding='utf-8')
