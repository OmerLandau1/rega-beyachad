const { chromium } = require('C:/Users/omerl/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:"chrome"});
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(process.cwd()+'/index.html').href);
 await page.screenshot({path:'tmp/desktop.png',fullPage:true});
 assert(await page.locator('#case-next').isDisabled());
 await page.locator('#together').check();
 assert.equal(await page.locator('.activity-card').count(),3);
 const desktop=await page.locator('.activity-card').evaluateAll(es=>es.map(e=>({x:e.offsetLeft,y:e.offsetTop})));
 assert.equal(new Set(desktop.map(x=>x.y)).size,1);
 await page.locator('.activity-card').first().focus(); await page.keyboard.press('Enter');
 assert.equal(await page.locator('.activity-card').first().getAttribute('aria-pressed'),'true');
 await page.keyboard.press('Space');
 assert.equal(await page.locator('.activity-card').first().getAttribute('aria-pressed'),'false');
 await page.locator('#quiet').check(); assert((await page.locator('.activity-card').first().innerText()).includes('עיון אישי'));
 await page.locator('#unsure').check(); assert(await page.locator('#ask-first').isVisible()); assert(await page.locator('#learning').isHidden());
 await page.locator('#back-to-question').click(); assert.equal(await page.locator('input[name=preference]:checked').count(),0);
 await page.locator('#together').check(); assert(await page.locator('#learning').isVisible());
 await page.locator('#activity-walk').check(); await page.locator('#practice-form button[type=submit]').click(); assert(await page.locator('#case-next').isDisabled());
 await page.locator('#practice-retry').click(); assert.equal(await page.locator('input[name=activity]:checked').count(),0);
 await page.locator('#activity-photo').check(); await page.locator('#practice-form button[type=submit]').click(); assert(await page.locator('#case-next').isEnabled());
 await page.locator('#case-next').click(); assert(await page.locator('#case-2-title').isVisible());
 await page.locator('#case-next').click(); assert(await page.locator('#case-3-title').isVisible());
 await page.locator('#case-previous').click(); await page.locator('#case-previous').click(); assert(await page.locator('#activity-photo').isChecked());
 await page.locator('#feedback button').click(); await page.locator('#feedback-modal').waitFor({state:'visible'});
 await page.locator('#feedback-form button[type=submit]').click(); assert((await page.locator('#feedback-result').innerText()).includes('נא למלא'));
 await page.locator('#usefulness').selectOption('very'); await page.locator('#will-try-yes').check(); await page.locator('#feedback-form button[type=submit]').click();
 assert((await page.locator('#feedback-result').innerText()).includes('תודה'));
 await page.screenshot({path:'tmp/modal.png'}); await page.keyboard.press('Escape');
 await page.locator('#feedback-modal').waitFor({state:'hidden'});
 await page.locator('#onboarding').scrollIntoViewIfNeeded(); await page.screenshot({path:'tmp/cards-desktop.png'});
 for(const width of [390,320,768,1024]){
  await page.setViewportSize({width,height:900});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth), 'Overflow at '+width);
  if(width<768){const ys=await page.locator('.activity-card').evaluateAll(es=>es.map(e=>e.getBoundingClientRect().top)); assert.equal(new Set(ys).size,3);}
 }
 await page.setViewportSize({width:390,height:844});
 await page.locator('a.navbar-brand').click(); await page.screenshot({path:'tmp/mobile.png',fullPage:true});
 await page.locator('.navbar-toggler').click(); assert(await page.locator('#main-navigation').isVisible());
 const drawer=await page.locator('#main-navigation').boundingBox(); assert(Math.abs(drawer.x+drawer.width-390)<2,'Drawer must be on right');
 await page.screenshot({path:'tmp/drawer.png'});
 await page.keyboard.press('Escape');
 await page.locator('#main-navigation').waitFor({state:'hidden'});
 await page.locator('.navbar-toggler').click(); await page.locator('#main-navigation a[href="#practice"]').click();
 assert(!(await page.locator('#main-navigation').getAttribute('class')).includes('show'));
 const original=fs.readFileSync('css/style.css','utf8');
 const first=await page.locator('#site-styles').getAttribute('href');
 try{fs.writeFileSync('css/style.css',original+'\nbody { --reload-verification: saved; }\n'); await page.reload();
 assert.notEqual(await page.locator('#site-styles').getAttribute('href'),first);
 assert.equal(await page.evaluate(()=>getComputedStyle(document.body).getPropertyValue('--reload-verification').trim()),'saved');
 }finally{fs.writeFileSync('css/style.css',original);}
 await page.reload();
 console.log(JSON.stringify({result:'PASS',widths:[320,390,768,1024,1440],errors,fonts:await page.evaluate(()=>({rubik:document.fonts.check('16px Rubik'),assistant:document.fonts.check('16px Assistant')})),serviceWorkers:await page.evaluate(async()=>location.protocol==='file:'?'No service worker in project':(await navigator.serviceWorker.getRegistrations()).length)}));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});


