const { chromium } = require('C:/Users/omerl/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {pathToFileURL}=require('node:url'); const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true,channel:'chrome'});const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});await page.goto(pathToFileURL(process.cwd()+'/index.html').href);await page.locator('#together').check();
assert.equal(await page.locator('#preferences-form button').count(),0);assert.equal(await page.locator('#about').count(),0);
assert.deepEqual(await page.locator('main > section').evaluateAll(es=>es.map(e=>e.id)),['home','onboarding','learning','practice','feedback']);
await page.locator('#activity-photo').check();await page.locator('#practice-form button[type=submit]').click();
await page.locator('#practice').screenshot({path:'tmp/practice-refined.png'});
for(const width of [1440,390,320]){await page.setViewportSize({width,height:900});
 for(let c=0;c<3;c++){
  assert.equal(await page.locator('.practice-slide:visible').count(),1);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow case '+c+' width '+width);
  const image=page.locator('.practice-slide:visible img');await image.scrollIntoViewIfNeeded();await image.evaluate(el=>el.decode());
  assert(await image.evaluate(el=>el.naturalWidth===724&&Math.abs(el.width-el.height)<1));
  if(c>0){assert(await page.locator('.practice-slide:visible button').isDisabled());assert.equal(await page.locator('.practice-slide:visible input:enabled').count(),0);}
  if(width!==320)await page.locator('.practice-carousel').screenshot({path:`tmp/case-${c+1}-${width}.png`});
  if(c<2)await page.locator('#case-next').click();
 }
 await page.locator('#case-previous').click();await page.locator('#case-previous').click();
 await page.locator('#feedback button').click();await page.locator('#feedback-modal').waitFor({state:'visible'});
 assert(await page.locator('.modal-content').evaluate(el=>el.scrollWidth<=el.clientWidth));
 assert(await page.locator('.feedback-options .form-check').evaluateAll(es=>es.every(e=>e.getBoundingClientRect().height>=44)));
 if(width===390)await page.locator('.modal-content').screenshot({path:'tmp/modal-mobile-refined.png'});
 await page.keyboard.press('Escape');await page.locator('#feedback-modal').waitFor({state:'hidden'});
}
await page.setViewportSize({width:390,height:900});await page.locator('#unsure').check();assert.equal(await page.locator('.ask-steps li').count(),3);await page.locator('#onboarding').screenshot({path:'tmp/unsure-refined.png'});await page.locator('#back-to-question').click();assert.equal(await page.locator('input[name=preference]:checked').count(),0);
console.log('PASS: section order, placeholders, all case images, first-case feedback, modal layout at 320/390/1440, unsure steps.');await browser.close();})().catch(e=>{console.error(e);process.exit(1)});
