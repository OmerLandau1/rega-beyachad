from pathlib import Path
p=Path('css/style.css');s=p.read_text(encoding='utf-8').replace('.hero .lead {', '.hero { padding-block: clamp(2.5rem, 5vw, 4rem); }\n.hero .lead {',1).replace('width: 100%; max-width: 370px;','width: 100%; max-width: 430px;',1);p.write_text(s,encoding='utf-8')
p=Path('tmp/verify-latest.cjs');s=p.read_text(encoding='utf-8-sig').replace("await p.locator('#feedback').scrollIntoViewIfNeeded();", "await p.locator('#feedback').evaluate(e=>window.scrollTo(0,e.offsetTop));");p.write_text(s,encoding='utf-8')
