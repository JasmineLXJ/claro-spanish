/* Browser QA only. The production lesson remains buildless and dependency-free.
   PLAYWRIGHT_MODULE=/path/to/playwright CHROME_EXECUTABLE=/path/to/chrome node tools/check-layout.cjs */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.LAYOUT_URL||'http://127.0.0.1:8766/?v=2.7.0';
const out=process.env.LAYOUT_SCREENSHOTS||path.resolve(__dirname,'../../../../.claro-practice-artifacts/layout-2026-11-29');
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{})});
 const page=await browser.newPage({viewport:{width:1440,height:960},deviceScaleFactor:1});
 const errors=[],checks=[];page.on('pageerror',e=>errors.push(e.message));
 const go=async(route='learn')=>{await page.goto(base+'#'+route);await page.waitForTimeout(100);};
 const check=(name)=>checks.push(name);
 try{
  await go();assert.equal(await page.locator('[data-learn-page]:visible').count(),1);assert.equal(await page.evaluate(()=>scrollY),0);
  assert.equal(await page.locator('.site-header').evaluate(el=>getComputedStyle(el).position),'static');
  assert.equal(await page.locator('.learn-pages').evaluate(el=>getComputedStyle(el).position),'sticky');
  assert.equal(await page.locator('.learn-outline').evaluate(el=>getComputedStyle(el).position),'sticky');
  await page.screenshot({path:path.join(out,'top.png')});check('Top: normal-flow clear header; two sticky rails; one current article');
  const banner=await page.locator('.learn-opening').evaluate(el=>el.getBoundingClientRect().bottom+scrollY);
  await page.evaluate(y=>scrollTo(0,y-2),banner);await page.waitForTimeout(30);assert.equal(await page.locator('.site-header.is-floating').count(),0);
  await page.evaluate(y=>scrollTo(0,y+2),banner);await page.waitForTimeout(370);assert.equal(await page.locator('.site-header.is-floating.is-visible').count(),1);
  const panelTop=await page.locator('[data-learn-page="dialogue"]').evaluate(el=>el.getBoundingClientRect().top+scrollY);
  await page.evaluate(()=>scrollTo(0,0));await page.locator('.site-header.is-floating').waitFor({state:'detached',timeout:1500});
  assert.equal(await page.locator('[data-learn-page="dialogue"]').evaluate(el=>el.getBoundingClientRect().top+scrollY),panelTop);
  await page.evaluate(y=>scrollTo(0,y+10),banner);await page.waitForTimeout(40);await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(35);await page.evaluate(y=>scrollTo(0,y+10),banner);await page.waitForTimeout(180);assert.equal(await page.locator('.site-header.is-floating.is-visible').count(),1);check('Header threshold, no layout jump, and cancelled exit on downward reversal');
  await page.locator('.outline-scroll a').nth(1).click();await page.waitForTimeout(370);
  assert.equal(await page.locator('.outline-scroll [aria-current="location"]').innerText(),'从一句夸奖聊起');
  assert.ok(await page.locator('#scene-coffee').evaluate(el=>el.getBoundingClientRect().top>=100));
  assert.equal(Math.round(await page.locator('.learn-pages').evaluate(el=>el.getBoundingClientRect().top)),108);
  await page.screenshot({path:path.join(out,'middle.png')});check('Middle: 20% reading line, active outline and unobscured anchor');
  await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(100);
  assert.equal(await page.locator('.outline-scroll [aria-current]').innerText(),'认识彼此，聊聊自己');
  assert.equal(await page.locator('.lesson-help a').getAttribute('href'),'https://github.com/JasmineLXJ/claro-spanish/issues');
  assert.deepEqual(await page.locator('.article-pagination a').allTextContents(),['主题首页','语法笔记']);
  await page.screenshot({path:path.join(out,'end.png')});check('End: real help channel, titled previous/next navigation, scrolling footer');
  for(const section of ['grammar','verbs','nouns','phrases']){
   await page.locator(`.page-list-scroll a[href="#learn/${section}"]`).click();await page.waitForTimeout(100);
   assert.equal(await page.locator('[data-learn-page]:visible').getAttribute('data-learn-page'),section);
   assert.ok(await page.locator('.outline-scroll a').count()>0);assert.equal(await page.locator('.page-list-scroll [aria-current="page"]').getAttribute('href'),'#learn/'+section);
   assert.equal(await page.evaluate(()=>scrollY),0);
  }check('All five learning sections share navigation and their own outline');
  await page.keyboard.press('/');assert.equal(await page.locator('#lesson-query').evaluate(el=>el===document.activeElement),true);
  await page.locator('#lesson-query').fill('tengo');await page.locator('.search-result').filter({hasText:'动词与变位'}).first().click();await page.waitForTimeout(100);
  assert.equal(await page.locator('[data-learn-page]:visible').getAttribute('data-learn-page'),'verbs');
  assert.ok(await page.locator('#verb-3').evaluate(el=>el.getBoundingClientRect().top>=100));check('Slash search and cross-section result navigation remain functional');
  for(const width of [1440,1200,1101,1024,768,740,390,320]){await page.setViewportSize({width,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`horizontal overflow at ${width}`);}
  await page.setViewportSize({width:1440,height:960});await go('learn/verbs');await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(120);assert.ok(await page.evaluate(()=>{const rail=document.querySelector('.learn-outline').getBoundingClientRect(),layout=document.querySelector('.learn-layout').getBoundingClientRect();return rail.bottom<=layout.bottom+1&&rail.top<108;}));check('No overflow at eight viewport widths; layout end pushes a tall sticky outline upward');
  await page.setViewportSize({width:1440,height:340});await go('learn/verbs');
  assert.equal(await page.locator('.page-list-scroll').getAttribute('data-more-below'),'');assert.equal(await page.locator('.edge-below').isVisible(),true);
  const prevScroll=await page.locator('.page-list-scroll').evaluate(el=>el.scrollTop);
  await page.locator('.edge-below').click();await page.waitForTimeout(400);assert.ok(await page.locator('.page-list-scroll').evaluate(el=>el.scrollTop)>prevScroll);
  assert.equal(await page.locator('.page-list-scroll').getAttribute('data-more-above'),'');assert.equal(await page.locator('.edge-above').getAttribute('tabindex'),'-1');
  await page.locator('.page-list-scroll').evaluate(el=>el.scrollTop=20);await page.waitForFunction(()=>sessionStorage.getItem('claro-learn-pages-scroll')==='20');const stored='20';
  await page.locator('.outline-scroll a').nth(4).click();await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>sessionStorage.getItem('claro-learn-pages-scroll')),stored);check('Independent list scrolling, edge fades/arrows and session scroll restoration');
  await page.setViewportSize({width:900,height:844});assert.equal(await page.locator('.learn-pages').isVisible(),true);assert.equal(await page.locator('.learn-outline').isVisible(),false);assert.equal(await page.locator('.learn-mobile-bar').isVisible(),true);
  await page.setViewportSize({width:390,height:844});await go();if(await page.locator('#lesson-search').isVisible())await page.locator('[data-action="toggle-search"]').click();assert.equal(await page.locator('.learn-pages').isVisible(),false);
  await page.screenshot({path:path.join(out,'phone.png')});await page.locator('[data-layout-action="open-outline"]').click();await page.waitForTimeout(240);assert.equal(await page.locator('.learn-sheet').evaluate(el=>el.open),true);
  assert.equal(await page.locator('.learn-sheet').evaluate(el=>getComputedStyle(el,'::backdrop').backgroundColor),'rgba(0, 0, 0, 0)');
  await page.screenshot({path:path.join(out,'phone-sheet.png')});
  await page.locator('.sheet-list a').nth(1).click();await page.waitForTimeout(150);assert.equal(await page.locator('.learn-sheet').evaluate(el=>el.open),false);assert.equal(await page.locator('#mobile-section-name').innerText(),'从一句夸奖聊起');
  await page.locator('[data-layout-action="open-pages"]').click();await page.keyboard.press('Escape');await page.waitForTimeout(50);assert.equal(await page.locator('.learn-sheet').evaluate(el=>el.open),false);
  await page.locator('[data-layout-action="open-outline"]').click();await page.locator('[data-layout-action="close-sheet"]').click();assert.equal(await page.locator('.learn-sheet').evaluate(el=>el.open),false);
  await page.locator('[data-layout-action="open-pages"]').click();await page.mouse.click(10,100);await page.waitForTimeout(50);assert.equal(await page.locator('.learn-sheet').evaluate(el=>el.open),false);
  await page.locator('[data-layout-action="open-pages"]').click();await page.locator('.sheet-list a[href="#learn/grammar"]').click();await page.waitForTimeout(100);assert.equal(await page.locator('[data-learn-page]:visible').getAttribute('data-learn-page'),'grammar');check('Tablet/phone navigation; sheet links, close, outside click and Esc');
  await page.emulateMedia({reducedMotion:'reduce'});await page.evaluate(()=>scrollTo(0,500));await page.waitForTimeout(30);
  assert.equal(await page.locator('.site-header').evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
  await page.locator('[data-layout-action="open-pages"]').click();assert.equal(await page.locator('.learn-sheet').evaluate(el=>getComputedStyle(el).animationName),'none');await page.keyboard.press('Escape');check('Reduced motion disables header and sheet animations');
  await go('learn/order');assert.equal(await page.locator('[data-learn-page]:visible').getAttribute('data-learn-page'),'dialogue');await go('test');assert.equal(await page.locator('.learn-mobile-bar').count(),0);assert.equal(await page.locator('.site-header.is-floating').count(),0);assert.equal(await page.locator('#recall-form').count(),1);check('Legacy scene links and test route remain functional');
  assert.deepEqual(errors,[]);
  const selectors=await page.evaluate(()=>{const found=[];function walk(rules){for(const r of rules){if(r.selectorText)found.push(r.selectorText);if(r.cssRules)walk(r.cssRules);}}for(const sheet of document.styleSheets)if(sheet.href?.includes('topic-layout.css'))walk(sheet.cssRules);return [...new Set(found)];});
  fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify({checks,errors,selectors},null,2));console.log(JSON.stringify({passed:checks.length,checks,errors,screenshots:out},null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
