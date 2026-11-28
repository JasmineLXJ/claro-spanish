(() => {
'use strict';
const SCROLL_KEY='claro-learn-pages-scroll';
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const behavior=()=>reduced()?'instant':'smooth';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function mount(root,{pages,current}){
 const controller=new AbortController(),signal=controller.signal;
 const header=document.querySelector('.site-header'),opening=root.querySelector('.learn-opening');
 const panel=root.querySelector(`[data-learn-page="${current}"]`),pageList=root.querySelector('.page-list-scroll');
 const outline=root.querySelector('.outline-scroll'),sheet=root.querySelector('.learn-sheet'),sheetList=sheet.querySelector('.sheet-list');
 const currentTitle=pages.find(([id])=>id===current)[1];
 const candidates={dialogue:'.dialogue-scene',grammar:'.knowledge-card',verbs:'tbody[id]',nouns:'.noun-group',phrases:'.phrases'};
 const headings=[...panel.querySelectorAll(candidates[current])].map(el=>({el,id:el.id,title:(el.querySelector('h3,.verb-name>span')?.textContent||currentTitle).trim()}));
 let frame=0,enterFrame=0,exitTimer=0,active='',sheetMode='',disposed=false,lastY=window.scrollY,holdHeader=false;
 const listen=(el,type,fn,options={})=>el.addEventListener(type,fn,{...options,signal});
 const link=(h,mode)=>`<a href="#learn/${current}/${h.id}" data-section="${escape(h.id)}" ${mode==='sheet'?'data-sheet-link':''}>${escape(h.title)}</a>`;
 outline.innerHTML=headings.map(h=>link(h,'outline')).join('');
 const storeScroll=()=>{try{sessionStorage.setItem(SCROLL_KEY,String(pageList.scrollTop));}catch{}};
 function keepVisible(container,entry,center=false){
  if(!entry)return;
  const box=container.getBoundingClientRect(),item=entry.getBoundingClientRect();
  if(center)container.scrollTop+=item.top-box.top-(container.clientHeight-item.height)/2;
  else if(item.top<box.top+8)container.scrollTop+=item.top-box.top-8;
  else if(item.bottom>box.bottom-8)container.scrollTop+=item.bottom-box.bottom+8;
 }
 function edges(){
  const above=pageList.scrollTop>2,below=pageList.scrollTop+pageList.clientHeight<pageList.scrollHeight-2;
  for(const el of [pageList,pageList.parentElement]){el.toggleAttribute('data-more-above',above);el.toggleAttribute('data-more-below',below);}
 }
 function showHeader(show){
  if(show){
   clearTimeout(exitTimer);
   if(!header.classList.contains('is-floating')){
    header.classList.add('is-floating');
    enterFrame=requestAnimationFrame(()=>{if(!disposed)header.classList.add('is-visible');});
   }else header.classList.add('is-visible');
  }else if(header.classList.contains('is-floating')){
   cancelAnimationFrame(enterFrame);header.classList.remove('is-visible');
   // Do not restart this timer on each scroll event during the exit.
   if(!exitTimer)exitTimer=setTimeout(()=>{header.classList.remove('is-floating');exitTimer=0;},reduced()?0:120);
  }
  if(show)exitTimer=0;
 }
 function update(){
  frame=0;if(disposed)return;
  const y=window.scrollY;if(y<lastY||y===0)holdHeader=false;else if(y>lastY&&exitTimer)holdHeader=true;lastY=y;
  showHeader(opening.getBoundingClientRect().bottom<=0||holdHeader);edges();
  const line=window.innerHeight*.2,visible=headings.filter(h=>h.el.getClientRects().length);
  let selected=visible[0]||headings[0];
  for(const h of visible)if(h.el.getBoundingClientRect().top<=line)selected=h;
  const next=selected?.id||'';
  if(active!==next||!root.querySelector('#mobile-section-name').textContent){
   active=next;root.querySelector('#mobile-section-name').textContent=selected?.title||currentTitle;
   for(const a of root.querySelectorAll('[data-section]')){
    if(a.dataset.section===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
   }
   keepVisible(outline,outline.querySelector('[aria-current]'));
  }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update);}
 function closeSheet(){if(sheet.open)sheet.close();}
 function openSheet(mode){
  sheetMode=mode;sheet.querySelector('h2').textContent=mode==='pages'?'课前学习':'本页目录';
  sheetList.innerHTML=mode==='pages'?pages.map(([id,title])=>`<a href="#learn/${id}" data-sheet-link ${id===current?'aria-current="page"':''}>${escape(title)}</a>`).join(''):headings.map(h=>link(h,'sheet')).join('');
  if(mode==='outline')sheetList.querySelector(`[data-section="${active}"]`)?.setAttribute('aria-current','location');
  sheet.showModal();document.body.classList.add('learn-sheet-open');
  requestAnimationFrame(()=>sheetList.querySelector('[aria-current]')?.scrollIntoView({block:'center',behavior:'instant'}));
 }
 listen(root,'click',e=>{
  const control=e.target.closest('[data-layout-action]');
  if(control){
   const action=control.dataset.layoutAction;
   if(action==='open-pages')openSheet('pages');
   if(action==='open-outline')openSheet('outline');
   if(action==='close-sheet')closeSheet();
   if(action==='list-up'||action==='list-down')pageList.scrollBy({top:pageList.clientHeight*.6*(action==='list-up'?-1:1),behavior:behavior()});
  }
  const a=e.target.closest('a[data-section],a[data-sheet-link]');
  if(a){
   closeSheet();
   // Re-selecting the current anchor must still open the panel and reach it.
   if(a.hash===location.hash){e.preventDefault();panel.open=true;const target=document.getElementById(a.dataset.section||`section-${current}`);target?.scrollIntoView({block:'start',behavior:behavior()});}
  }
 });
 listen(sheet,'click',e=>{if(e.target!==sheet)return;const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSheet();});
 listen(sheet,'close',()=>{document.body.classList.remove('learn-sheet-open');root.querySelector(`[data-layout-action="open-${sheetMode}"]`)?.focus({preventScroll:true});});
 listen(window,'keydown',e=>{if(e.key!=='/'||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||sheet.open||e.target.closest('input,textarea,select,[contenteditable="true"]'))return;e.preventDefault();const search=root.querySelector('#lesson-search');if(search.hidden)root.querySelector('[data-action="toggle-search"]').click();root.querySelector('#lesson-query').focus();});
 listen(window,'scroll',schedule,{passive:true});listen(window,'resize',schedule);
 listen(pageList,'scroll',()=>{edges();storeScroll();},{passive:true});listen(panel,'toggle',schedule);
 const observer=new ResizeObserver(schedule);observer.observe(root);observer.observe(pageList);
 try{const previous=Number(sessionStorage.getItem(SCROLL_KEY));if(Number.isFinite(previous))pageList.scrollTop=previous;}catch{}
 keepVisible(pageList,pageList.querySelector('[aria-current="page"]'));edges();schedule();
 return ()=>{disposed=true;storeScroll();closeSheet();controller.abort();observer.disconnect();cancelAnimationFrame(frame);cancelAnimationFrame(enterFrame);clearTimeout(exitTimer);header.classList.remove('is-floating','is-visible');document.body.classList.remove('learn-sheet-open');};
}
window.ClaroLearnLayout={mount};
})();
