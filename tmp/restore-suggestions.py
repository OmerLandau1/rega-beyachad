from pathlib import Path
p=Path('index.html');s=p.read_text(encoding='utf-8').replace('style.css?v=6','style.css?v=7').replace('<div id="recommendation">','<div id="recommendation" hidden>').replace('          <p id="recommendation-empty">ההצעות יופיעו כאן לאחר הבחירה.</p>\n','');p.write_text(s,encoding='utf-8')
p=Path('js/script.js');s=p.read_text(encoding='utf-8').replace("  element.classList.toggle('is-active', active);", "  element.hidden = !active;")
s=s.replace("  document.querySelector('#recommendation-empty').hidden = Boolean(selected);", "  document.querySelector('#recommendation').hidden = !selected;")
s=s.replace("  recommendationText.textContent = unsure ?", "  recommendationText.textContent = unsure ?",1)
a=s.index('\n}\nObject.entries(activities)');s=s[:a]+'''
  requestAnimationFrame(() => {
    const target = document.querySelector('#recommendation');
    const headerHeight = document.querySelector('.site-header').offsetHeight;
    const top = target.getBoundingClientRect().top + scrollY - headerHeight - 16;
    window.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });'''+s[a:];p.write_text(s,encoding='utf-8')
p=Path('css/style.css');s=p.read_text(encoding='utf-8');a=s.index('.choice-panel { display: grid;');b=s.index('\nlegend {',a)
s=s[:a]+'''#recommendation { margin-top: 1.25rem; padding-top: 1.25rem; border-top: 1px solid var(--color-sage); }
#recommendation-title { margin-bottom: .5rem; }
#recommendation-text { margin-bottom: 1rem; }
'''+s[b:]
s=s.replace('min-height: 290px; padding: 2.8rem .8rem 1rem;', 'min-height: 330px; padding: 3.5rem 1.5rem 1.5rem;').replace('width: 120px; max-width: 100%; height: 120px;', 'width: 160px; max-width: 100%; height: 160px;',1).replace('.ask-steps { display: grid; grid-template-columns: 1fr;', '.ask-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));',1)
s='\n'.join(line for line in s.split('\n') if not line.startswith('@media (min-width: 768px) and (max-width: 991.98px)'))
a=s.index('  .choice-panel { grid-template-columns: 1fr;');b=s.index('  main .container',a)
s=s[:a]+'''  .activity-grid { grid-template-columns: 1fr; max-width: 420px; width: 100%; margin-inline: auto; }
'''+s[b:]
s=s.replace('  .card-face { min-height: 160px; padding: 2.5rem .8rem .8rem; }','  .card-face { min-height: 320px; }')
p.write_text(s,encoding='utf-8')
p=Path('README.md');s=p.read_text(encoding='utf-8').replace('(`v=5`)','(`v=7`)').replace('המקרים והמסלולים מונחים באותה משבצת פריסה כדי לשמור על גובה יציב, ללא גלילה אוטומטית במעבר.', 'מקרי התרגול מונחים באותה משבצת פריסה כדי לשמור על גובה יציב, ללא גלילה אוטומטית במעבר. ההצעות מופיעות מתחת לשאלת הבירור לאחר בחירה, עם גלילה עדינה לתחילתן (ללא אנימציה בהעדפת הפחתת תנועה).');p.write_text(s,encoding='utf-8')
