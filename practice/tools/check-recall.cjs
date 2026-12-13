const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {lessons}=require('../topic-catalog.js'),C=require('../topic-core.js'),F=require('../topic-practice-core.js'),M=require('../topic-dialogue-audio.js');
const base=process.env.RECALL_URL||'http://127.0.0.1:8769/',out=process.env.RECALL_SCREENSHOTS||path.resolve(__dirname,'../../../../.claro-practice-artifacts/recall-2026-12-13');
const fixtures=lessons.map(lesson=>{const q=lesson.data.questions.find(q=>C.normalize(q.display).split(' ').length>=5),quiz=C.fresh([q.id]);C.recall(quiz,q,C.normalize(q.display).split(' ')[0]);C.hint(quiz,q);quiz.blanks[0]='Saved draft';return {key:lesson.storageKey,record:{quiz,rate:.8,openSections:['dialogue']}};});
(async()=>{
 fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--mute-audio']});
 const context=await browser.newContext({viewport:{width:1440,height:960}}),page=await context.newPage(),errors=[],checks=[],audioChecks=[];
 page.on('pageerror',e=>errors.push(e.message));
 await context.addInitScript(fixtures=>{for(const {key,record} of fixtures)if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(record));const Original=window.Audio;window.__recallAudio=[];window.Audio=class extends Original{constructor(src){super(src);this.createdSrc=src;this.started=false;this.endedOnce=false;this.addEventListener('playing',()=>{this.started=true;this.startedRate=this.playbackRate;});this.addEventListener('ended',()=>{this.endedOnce=true;});window.__recallAudio.push(this);}};},fixtures);
 const go=async(lesson,route)=>{await page.goto(base+'?lesson='+lesson+'#'+route);await page.waitForLoadState('load');};
 const get=async key=>page.evaluate(key=>localStorage.getItem(key),key);
 const shot=async name=>{await page.mouse.move(0,0);await page.screenshot({path:path.join(out,name+'.png')});};
 const inject=async(lesson,quiz)=>page.evaluate(({key,quiz})=>{const old=JSON.parse(localStorage.getItem(key));const value=JSON.stringify({...old,quiz});localStorage.setItem(key,value);window.dispatchEvent(new StorageEvent('storage',{key,newValue:value}));},{key:lesson.storageKey,quiz});
 async function playAnswer(button,expected){
  const count=await page.evaluate(()=>window.__recallAudio.length);await button.click();
  if(expected.clips.length>1)await page.waitForFunction(({n,length})=>window.__recallAudio.length===n+length&&window.__recallAudio.at(-1).endedOnce,{n:count,length:expected.clips.length},{timeout:15000});
  else await page.waitForFunction(n=>{const a=window.__recallAudio.at(-1);return window.__recallAudio.length===n+1&&a.started&&(a.currentTime>.01||a.endedOnce);},count,{timeout:10000});
  const actual=await page.evaluate(n=>window.__recallAudio.slice(n).map(a=>({src:a.createdSrc,rate:a.startedRate})),count);
  assert.deepEqual(actual.map(x=>x.src),expected.clips.map(c=>c.src));assert.ok(actual.every(x=>x.rate===.8));
  if(await button.getAttribute('aria-pressed')==='true')await button.click();assert.equal(await button.getAttribute('aria-pressed'),'false');return actual;
 }
 try{
  for(const [i,lesson] of lessons.entries()){
   await go(lesson.value,'test');await page.locator('.practice-modules').waitFor();assert.equal(await page.locator('#recall-answer').count(),0);assert.deepEqual(JSON.parse(await get(lesson.storageKey)),fixtures[i].record);
   if(i===0)await shot('hub-desktop');
   await page.locator('a[href="#test/cards"]').click();await page.locator('[data-action="flash-flip"]').waitFor();assert.equal(await page.locator('.flash-answer').count(),0);
   await page.locator('[data-action="flash-flip"]').focus();await page.keyboard.press('Enter');await page.locator('.flash-answer').waitFor();await page.reload();await page.locator('.flash-answer').waitFor();
   if(i===0){await shot('card-back');await page.setViewportSize({width:390,height:844});await shot('card-phone');await page.setViewportSize({width:1440,height:960});}
   await page.locator('[data-action="flash-rate"][data-rating="known"]').click();
   for(let j=1;j<10;j++){await page.locator('[data-action="flash-flip"]').click();await page.locator('[data-action="flash-rate"][data-rating="'+(j%2?'again':'known')+'"]').click();}
   assert.deepEqual(await page.locator('.flash-stats .stat strong').allTextContents(),['5','5']);
   await page.locator('[data-action="flash-weak"]').click();const state=JSON.parse(await get(lesson.storageKey+'-flashcards-v1'));assert.equal(state.queue.length,5);assert.equal(state.round,2);assert.ok(state.queue.every(id=>state.history[id].rating==='again'));assert.deepEqual(JSON.parse(await get(lesson.storageKey)),fixtures[i].record);
   await go(lesson.value,'test/sentences');await page.locator('[data-slot]').first().waitFor();assert.equal(await page.locator('[data-slot]').first().inputValue(),'Saved draft');await page.reload();assert.equal(await page.locator('[data-slot]').first().inputValue(),'Saved draft');
  }
  checks.push('All three modules open on a choice screen; flashcard reveal, keyboard operation, refresh, self-ratings and weak-only review work while old sentence queues and saved blanks remain unchanged');
  await go('1','test/cards');await page.locator('#lesson-choice').selectOption('2');await page.waitForURL(url=>url.searchParams.get('lesson')==='2'&&url.hash==='#test/cards');assert.equal(await page.locator('[data-action="flash-flip"]').count(),1);await page.locator('#lesson-choice').selectOption('3');await page.waitForURL(url=>url.searchParams.get('lesson')==='3'&&url.hash==='#test/cards');await page.goBack();await page.waitForURL(url=>url.searchParams.get('lesson')==='2'&&url.hash==='#test/cards');
  checks.push('Switching lessons and browser back preserve the selected flashcard module and use each lesson’s independent progress');
  await go('1','test/cards');const second=await context.newPage();second.on('pageerror',e=>errors.push(e.message));await second.goto(base+'?lesson=1#test/cards');await second.locator('[data-action="flash-flip"]').waitFor();await page.locator('[data-action="flash-flip"]').click();await page.locator('[data-action="flash-rate"][data-rating="known"]').click();await second.waitForFunction(()=>document.querySelector('.progress-copy')?.textContent.includes('2 / 5'));assert.deepEqual(JSON.parse(await get(lessons[0].storageKey)),fixtures[0].record);await second.close();
  checks.push('Flashcard progress syncs across tabs without overwriting sentence progress');
  await go('1','test/sentences');const saved=JSON.parse(await get(lessons[0].storageKey)).quiz,q=lessons[0].data.questions.find(q=>q.id===saved.queue[0]),plan=C.guidedPlan(saved,q);for(const [i,word] of plan.slots.entries())await page.locator('[data-slot]').nth(i).fill(word);await page.locator('#guided-form button[type="submit"]').click();await page.locator('[data-action="next"]').click();assert.equal(await page.locator('.result-list [data-source="question"]').count(),1);await playAnswer(page.locator('.result-list [data-source="question"]').first(),F.questionAudio(lessons[0].data,'1',M,q));await shot('sentence-results');
  checks.push('Existing guided sentence exercises still complete correctly and the final result list plays the existing ElevenLabs answer audio');
  for(const lesson of lessons){
   await go(lesson.value,'test/sentences');
   for(const q of lesson.data.questions){const quiz=C.fresh([q.id]);C.recall(quiz,q,q.answers[0]);await inject(lesson,quiz);const a=F.questionAudio(lesson.data,lesson.value,M,q);assert.ok(a);assert.equal(await page.locator('.reference .scene-reference').count(),a.exact?0:1);if(!a.exact)assert.equal(await page.locator('.scene-reference .reference-top p').innerText(),a.transcript);
    const actual=await playAnswer(page.locator('.reference [data-source="question"]').first(),a);audioChecks.push({lesson:lesson.value,id:q.id,exact:a.exact,transcript:a.transcript,played:actual});
    if(q.id==='gaudi-price-26'||q.id==='call-delay'){await shot(q.id+'-answer');await page.setViewportSize({width:390,height:844});await shot(q.id+'-phone');await page.setViewportSize({width:1440,height:960});}
   }
   console.log(JSON.stringify({lesson:lesson.value,answerAudioChecked:lesson.data.questions.length}));
  }
  assert.equal(audioChecks.length,171);checks.push('All 171 answer-review buttons actually play their correct ElevenLabs sources, including role-specific repeated greetings, 53 clearly labeled original-scene references and two combined answers');
  await go('1','test/cards');for(const route of ['test','test/cards','test/sentences']){await go('1',route);for(const width of [320,390,768,1101,1440]){await page.setViewportSize({width,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route+' '+width);}}
  await page.emulateMedia({reducedMotion:'reduce'});await go('1','test');assert.equal(await page.locator('.practice-modules .path-card').first().evaluate(el=>getComputedStyle(el).transitionDuration),'0s');await page.setViewportSize({width:390,height:844});await shot('hub-phone');checks.push('New modules fit 320 / 390 / 768 / 1101 / 1440 px and respect reduced motion');
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify({passed:checks.length,checks,errors,audioChecks,flashcardCounts:lessons.map(l=>F.buildDeck(l.data).length)},null,2)+'\n');console.log(JSON.stringify({passed:checks.length,answersPlayed:audioChecks.length,errors,output:out}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
