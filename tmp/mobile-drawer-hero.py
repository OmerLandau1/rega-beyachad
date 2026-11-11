from pathlib import Path
p=Path('index.html');s=p.read_text(encoding='utf-8').replace('style.css?v=7','style.css?v=8').replace('data-bs-toggle="collapse"','data-bs-toggle="offcanvas"',1)
s=s.replace('<div class="collapse navbar-collapse" id="main-navigation">','''<div class="offcanvas-lg offcanvas-start" tabindex="-1" id="main-navigation" aria-labelledby="navigation-title">
        <div class="offcanvas-header"><h2 class="h5" id="navigation-title">תפריט</h2><button class="close-control" type="button" data-bs-dismiss="offcanvas" data-bs-target="#main-navigation" aria-label="סגירת תפריט"><span aria-hidden="true">×</span><span>סגירה</span></button></div>
        <div class="offcanvas-body">''')
s=s.replace('        </ul>\n      </div>','        </ul>\n        </div>\n      </div>',1)
s=s.replace('<div class="row align-items-center g-4">\n          <div class="col-lg-7">','<div class="hero-layout">\n          <div class="hero-copy">',1)
a=s.index('            <a class="btn btn-primary btn-lg"');b=s.index('\n          </div>',a);actions=s[a:b];s=s[:a]+s[b:]
s=s.replace('<div class="col-lg-5">','<div class="hero-art">',1)
a=s.index('\n        </div>\n      </div>\n    </section>');s=s[:a]+'\n          <div class="hero-actions">\n'+actions+'\n          </div>'+s[a:];p.write_text(s,encoding='utf-8')
p=Path('css/style.css');s=p.read_text(encoding='utf-8');s=s.replace('.close-control {', '.offcanvas-lg { --bs-offcanvas-bg: var(--color-background); --bs-offcanvas-width: min(300px, 84vw); }\n.close-control {',1)
s=s.replace('.hero .lead {', '''.hero-layout { display: grid; grid-template-columns: 7fr 5fr; gap: 1.5rem; }
.hero-copy { grid-column: 1; grid-row: 1; align-self: end; }
.hero-copy .lead { margin-bottom: 0 !important; }
.hero-actions { grid-column: 1; grid-row: 2; }
.hero-art { grid-column: 2; grid-row: 1 / span 2; align-self: center; }
.hero .lead {''',1)
s=s.replace('@media (min-width: 768px) and (max-width: 1199.98px)', '@media (min-width: 992px) { .offcanvas-lg { flex-grow: 1; } .offcanvas-lg .offcanvas-body { justify-content: flex-end; } }\n@media (min-width: 768px) and (max-width: 1199.98px)',1)
s=s.replace('  #main-navigation .navbar-nav { display: grid; grid-template-columns: 1fr 1fr; gap: .35rem; padding-top: .75rem; }', '  #main-navigation .navbar-nav { gap: .35rem; width: 100%; }')
s=s.replace('  .navbar .nav-link { padding-block: .5rem; text-align: center; }', '''  .navbar .nav-link { padding-block: .75rem; text-align: right; }
  .hero-layout { grid-template-columns: 1fr; gap: 1.25rem; }
  .hero-copy { grid-column: 1; grid-row: 1; }
  .hero-art { grid-column: 1; grid-row: 2; }
  .hero-actions { grid-column: 1; grid-row: 3; text-align: center; }''')
p.write_text(s,encoding='utf-8')
p=Path('js/script.js');s=p.read_text(encoding='utf-8').replace("bootstrap.Collapse.getOrCreateInstance(navigation, { toggle: false }).hide();", "bootstrap.Offcanvas.getOrCreateInstance(navigation).hide();").replace("'hidden.bs.collapse'", "'hidden.bs.offcanvas'")
a=s.index("document.addEventListener('keydown'");b=s.index('// Track the section',a);s=s[:a]+'''navigation.addEventListener('show.bs.offcanvas', () => menuToggle.setAttribute('aria-expanded', 'true'));
navigation.addEventListener('hidden.bs.offcanvas', () => menuToggle.setAttribute('aria-expanded', 'false'));
'''+s[b:];p.write_text(s,encoding='utf-8')
p=Path('README.md');s=p.read_text(encoding='utf-8').replace('(`v=7`)','(`v=8`)');p.write_text(s,encoding='utf-8')
