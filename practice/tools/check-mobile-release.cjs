const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {lessons}=require('../topic-catalog.js'),C=require('../topic-core.js'),F=require('../topic-practice-core.js');
const base=process.env.MOBILE_URL||'http://127.0.0.1:8769/',out=process.env.MOBILE_SCREENSHOTS||path.resolve(__dirname,'../../../../.claro-practice-artifacts/mobile-release-2026-12-13');
const devices=[{width:320,height:568},{width:360,height:800},{width:375,height:667},{width:390,height:844},{width:412,height:915},{width:430,height:932},{width:812,height:375},{width:375,height:420}];
const engines=(process.env.MOBILE_ENGINES||'chromium,webkit').split(',');
(async()=>{
 fs.mkdirSync(out,{recursive:true});const checks=[],errors=[];
 for(const engine of engines){
  const browser=await (engine==='webkit'?webkit:chromium).launch({headless:true,...(engine==='chromium'?{executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--mute-audio','--disable-gpu']}:{})});
  try{
   for(const viewport of devices){
    const context=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1}),page=await context.newPage();page.on('pageerror',e=>errors.push({engine,viewport,message:e.message}));
    const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const route=async(route,selector)=>{await page.evaluate(route=>{location.hash='#'+route;},route);await page.locator(selector).first().waitFor();await settle();};
    const inject=async(lesson,quiz)=>page.evaluate(({key,quiz})=>{const value=JSON.stringify({quiz,rate:.8,openSections:['dialogue']});localStorage.setItem(key,value);window.dispatchEvent(new StorageEvent('storage',{key,newValue:value}));},{key:lesson.storageKey,quiz});
    const flash=async(lesson,state)=>page.evaluate(({key,state})=>{const value=JSON.stringify(state);localStorage.setItem(key,value);window.dispatchEvent(new StorageEvent('storage',{key,newValue:value}));},{key:lesson.storageKey+'-flashcards-v1',state});
    async function inspect(lesson,state,actions=[]){
     await page.evaluate(()=>scrollTo(0,0));await settle();
     const overflow=await page.evaluate(()=>{
      const viewport=innerWidth,items=[];
      for(const el of document.querySelectorAll('main h1, main h2, main p, main button, main input, main textarea, main .path-card, .site-header select')){
       const r=el.getBoundingClientRect(),style=getComputedStyle(el);if(r.width<2||r.height<2||style.visibility==='hidden'||style.display==='none')continue;
       if(r.left< -1.5||r.right>viewport+1.5)items.push({tag:el.tagName,class:el.className,text:(el.textContent||el.getAttribute('aria-label')||'').slice(0,90),left:r.left,right:r.right});
      }
      return {documentWidth:document.documentElement.scrollWidth,viewport,items};
     });
     assert.ok(overflow.documentWidth<=viewport.width+1,JSON.stringify({engine,viewport,lesson:lesson.value,state,overflow}));
     assert.deepEqual(overflow.items,[],JSON.stringify({engine,viewport,lesson:lesson.value,state,overflow}));
     for(const selector of actions){
      const target=page.locator(selector).first();await target.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest'}));await settle();
      const hit=await target.evaluate(el=>{const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,top=document.elementFromPoint(x,y);return {ok:x>=0&&x<innerWidth&&y>=0&&y<innerHeight&&!!top&&(el===top||el.contains(top)),width:r.width,height:r.height,coveredBy:top?.outerHTML.slice(0,160),target:el.outerHTML.slice(0,160)};});
      assert.ok(hit.ok,JSON.stringify({engine,viewport,lesson:lesson.value,state,selector,hit}));
     }
     if(viewport.width===390&&lesson.value==='3'&&['modules','flash-back','feedback','results'].includes(state)){
      await page.evaluate(()=>scrollTo(0,0));await settle();await page.screenshot({path:path.join(out,engine+'-'+state+'-phone.png')});
     }
     checks.push({engine,viewport,lesson:lesson.value,state,actions:actions.length});
    }
    for(const lesson of lessons){
     await page.goto(base+'?lesson='+lesson.value+'#test');await page.locator('.practice-modules').waitFor();await inspect(lesson,'modules',['a[href="#test/cards"]','a[href="#test/sentences"]']);
     const deck=F.buildDeck(lesson.data),long=deck.reduce((a,b)=>a.es.length+a.zh.length*2>b.es.length+b.zh.length*2?a:b),state=F.fresh(deck,{},1,[long.id]);await flash(lesson,state);
     await route('test/cards','[data-action="flash-flip"]');await inspect(lesson,'flash-front',['[data-action="flash-flip"]']);await page.locator('[data-action="flash-flip"]').tap();await page.locator('.flash-answer').waitFor();await inspect(lesson,'flash-back',['[data-rating="again"]','[data-rating="known"]',...(long.context?['.flash-context [data-action="play"]']:[])]);
     await page.locator('[data-rating="known"]').tap();await page.locator('.flash-stats').waitFor();await inspect(lesson,'flash-results',['[data-action="flash-next"]','a[href="#test/sentences"]']);
     const q=lesson.data.questions.reduce((a,b)=>a.display.length+a.zh.length>b.display.length+b.zh.length?a:b),quiz=C.fresh([q.id]);await inject(lesson,quiz);await route('test/sentences','#recall-answer');await inspect(lesson,'sentence-input',['#recall-answer','#recall-form [type="submit"]','[data-action="hint"]']);await page.locator('#recall-answer').tap();await inspect(lesson,'sentence-focused',['#recall-answer']);
     C.recall(quiz,q,C.normalize(q.display).split(' ').slice(0,2).join(' '));C.hint(quiz,q);await inject(lesson,quiz);await page.locator('[data-slot]').first().waitFor();await inspect(lesson,'guided-input',['[data-slot]','#guided-form [type="submit"]','[data-action="reveal"]']);
     const answer=C.fresh([q.id]);C.recall(answer,q,q.answers[0]);await inject(lesson,answer);await page.locator('.reference').waitFor();await inspect(lesson,'feedback',['.reference [data-action="play"]','[data-action="next"]']);
     const done=C.fresh(lesson.data.questions.map(q=>q.id));for(const id of done.queue){const q=lesson.data.questions.find(q=>q.id===id);C.recall(done,q,q.answers[0]);C.next(done);}await inject(lesson,done);await page.locator('.result-list').waitFor();await inspect(lesson,'results',['[data-action="next-group"]','.result-list [data-action="play"]']);
     await route('learn/dialogue','.dialogue-utterance');await inspect(lesson,'dialogue',['.dialogue-utterance [data-action="play"]','#rate-choice']);
     await route('learn/verbs','.word-audio');await inspect(lesson,'verbs',['.word-audio','.lesson-end .button']);
    }
    await context.close();console.log(JSON.stringify({engine,viewport,checkedStates:checks.filter(c=>c.engine===engine&&c.viewport.width===viewport.width&&c.viewport.height===viewport.height).length}));
   }
  }finally{await browser.close();}
 }
 assert.deepEqual(errors,[]);const report={passed:checks.length,engines,devices,checks,errors,checkedAt:new Date().toISOString()};fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({passed:checks.length,engines,devices:devices.length,errors,output:out}));
})().catch(e=>{console.error(e);process.exitCode=1;});
