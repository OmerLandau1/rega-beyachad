from pathlib import Path
p=Path('css/style.css');s=p.read_text(encoding='utf-8');a=s.index('.choice-panel, .question-card, #practice');b=s.index('#practice .section-heading .eyebrow',a)
restore='''.choice-panel, .question-card, .practice-carousel { background: var(--color-background); border: 1px solid var(--color-primary); border-radius: var(--border-radius); padding: clamp(1.25rem, 3vw, 2rem); }
.step-number { display: inline-flex; justify-content: center; align-items: center; width: 2.8rem; height: 2.8rem; border-radius: 16px; background: var(--color-sage); color: var(--color-primary); font-weight: 700; flex-shrink: 0; }
#preferences-form .question-card { padding: 0; border: 0; }
#recommendation { margin-top: 1.25rem; padding-top: 1.25rem; border-top: 1px solid var(--color-sage); }
legend { float: none; width: auto; }
.form-check { position: relative; margin-bottom: .65rem; padding: .7rem 2.4rem .7rem 1rem; border: 1px solid var(--color-sage); border-radius: 14px; }
.form-check:has(.form-check-input:checked) { background: var(--color-sage); border: 2px solid var(--color-primary); padding: calc(.7rem - 1px) calc(2.4rem - 1px) calc(.7rem - 1px) calc(1rem - 1px); }
.form-check-label { cursor: pointer; display: block; }
.form-check-input { border-color: var(--color-primary); margin-top: .4rem; }
.form-check-input:checked { background-color: var(--color-primary); border-color: var(--color-primary); }
.form-control, .form-select { border-color: var(--color-primary); background-color: var(--color-background); color: var(--color-text); }
.form-message { margin-top: 1rem; margin-bottom: 0; font-weight: 600; }
.form-message:empty { display: none; }
.activity-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.5rem; margin-top: 1.5rem; }
.activity-card { border: 0; background: transparent; padding: 0; color: var(--color-text); text-align: center; perspective: 1000px; border-radius: var(--border-radius); }
.activity-card-inner { display: grid; transform-style: preserve-3d; transition: transform .45s ease; }
.activity-card[aria-pressed="true"] .activity-card-inner { transform: rotateY(180deg); }
.card-face { grid-area: 1 / 1; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .75rem; min-height: 330px; padding: 3.5rem 1.5rem 1.5rem; background: var(--color-sage); border: 1px solid var(--color-primary); border-radius: var(--border-radius); box-shadow: -5px 5px 16px rgb(73 54 40 / 9%), 5px 5px 16px rgb(73 54 40 / 9%); backface-visibility: hidden; }
.activity-card:hover .card-face { background: var(--color-sage-hover); }
.card-back { transform: rotateY(180deg); }
.card-title { font-family: Rubik, Arial, sans-serif; font-size: 1.25rem; font-weight: 400; }
.card-hint { position: absolute; left: 1rem; top: .9rem; display: flex; gap: .35rem; align-items: center; color: var(--color-primary); }
.card-hint > span { font-size: 1.4rem; }
.card-art { width: 160px; max-width: 100%; height: 160px; object-fit: contain; background: var(--color-background); border-radius: 16px; padding: .6rem; }
.card-description { font-size: 1rem; }
.ask-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; padding: 0; margin-bottom: 0; list-style: none; }
.ask-steps li { display: flex; align-items: start; gap: .75rem; }
.ask-steps p { margin: 0; }
#ask-first { border-color: var(--color-sage); }
.stop-panel { display: flex; align-items: center; gap: 1.5rem; padding: 1.25rem 0; border-block: 1px solid var(--color-sage); }
.stop-panel img { width: 110px; height: auto; flex-shrink: 0; }
.stop-panel p:last-child { margin-bottom: 0; }
#practice .section-heading { margin-bottom: .75rem; }
'''
s=s[:a]+restore+s[b:];p.write_text(s,encoding='utf-8')
