(function(root,factory){if(typeof module==='object')module.exports=factory();else root.ClaroPractice=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const GROUP_SIZE=10;
const key=text=>String(text||'').normalize('NFC').toLocaleLowerCase('es').replace(/[\p{P}\p{S}]/gu,' ').replace(/\s+/g,' ').trim();
const audioKey=text=>String(text||'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('es');
function sources(D,lesson,audio){let index=0;return D.scenes.flatMap(scene=>{let position=0;return scene.lines.flatMap((line,rawIndex)=>{if(line.stage)return [];const id=`${lesson}:${scene.id}:${position++}`,candidate=audio?.entries?.[id],clip=candidate&&candidate.text===line.es&&candidate.speaker===line.speaker?candidate:null;return [{...line,id,scene:scene.id,rawIndex,index:index++,clip}];});});}
function questionAudio(D,lesson,audio,q){
 const all=sources(D,lesson,audio).filter(s=>s.clip),units=(D.practiceCoverage?.units||[]).filter(u=>u.questionId===q.id),owned=units.flatMap(u=>all.filter(s=>s.scene===u.scene&&s.rawIndex===u.line));
 const exact=owned.find(s=>key(s.es)===key(q.display))||all.find(s=>key(s.es)===key(q.display));
 const result=list=>{const unique=[...new Map(list.map(s=>[s.id,s])).values()],transcript=unique.map(s=>s.es).join(' ');return {clips:unique.map(s=>s.clip),lineIds:unique.map(s=>s.id),transcript,exact:key(transcript)===key(q.display)};};
 if(exact)return result([exact]);
 const parts=q.display.split(/(?<=[.!?])\s+/u).filter(Boolean),speaker=owned[0]?.speaker;
 if(parts.length>1){const matches=parts.map(part=>all.find(s=>key(s.es)===key(part)&&s.speaker===speaker)||all.find(s=>key(s.es)===key(part)));if(matches.every(Boolean))return result(matches);}
 if(owned.length)return result(owned);
 const contains=all.filter(s=>(' '+key(s.es)+' ').includes(' '+key(q.display)+' ')).sort((a,b)=>a.es.length-b.es.length);
 return contains.length?result([contains[0]]):null;
}
function buildDeck(D){
 const lines=D.scenes.flatMap(s=>s.lines.filter(l=>!l.stage)),seen=new Set(),pools=[[],[],[]];
 function add(pool,kind,es,zh,example=''){
  const id=kind+':'+audioKey(es);if(seen.has(id))return;seen.add(id);
  const variants=[example,...es.split(/\s*(?:\/|→)\s*/u)].filter(Boolean).map(text=>key(text).replace(/^(?:el|la|los|las|un|una|unos|unas)\s+/u,''));
  const context=variants.flatMap(part=>lines.map((line,index)=>({line,index})).filter(({line})=>part&&(' '+key(line.es)+' ').includes(' '+part+' ')))[0];
  pools[pool].push({id,kind,es,zh,context:context?{...context.line,index:context.index}:null});
 }
 for(const rows of Object.values(D.nouns))for(const [es,zh] of rows)add(0,'noun',es,zh);
 for(const [,rows] of D.phrases)for(const [es,zh] of rows)add(1,'phrase',es,zh);
 for(const [es,zh,,,example] of D.verbs)add(2,'verb',es,zh,example);
 const deck=[];for(let i=0;i<Math.max(...pools.map(p=>p.length));i++)for(const pool of pools)if(pool[i])deck.push(pool[i]);return deck;
}
function fresh(deck,history={},round=1,queue=deck.map(c=>c.id)){return {version:1,round,queue:[...new Set(queue)].slice(0,GROUP_SIZE),index:0,revealed:false,ratings:{},history:JSON.parse(JSON.stringify(history))};}
function validate(state,deck){
 const ids=new Set(deck.map(c=>c.id)),validRating=r=>['known','again'].includes(r),fail=()=>{throw Error('无效的闪卡进度');};
 if(!state||state.version!==1||!Number.isSafeInteger(state.round)||state.round<1||!Array.isArray(state.queue)||!state.queue.length||state.queue.length>GROUP_SIZE||new Set(state.queue).size!==state.queue.length||!state.queue.every(id=>ids.has(id))||!Number.isInteger(state.index)||state.index<0||state.index>state.queue.length||typeof state.revealed!=='boolean'||!state.ratings||typeof state.ratings!=='object'||Array.isArray(state.ratings)||!state.history||typeof state.history!=='object'||Array.isArray(state.history))fail();
 for(const [id,rating] of Object.entries(state.ratings))if(!state.queue.slice(0,state.index).includes(id)||!validRating(rating))fail();
 if(state.queue.slice(0,state.index).some(id=>!validRating(state.ratings[id])))fail();
 for(const [id,h] of Object.entries(state.history))if(!ids.has(id)||!h||!validRating(h.rating)||!Number.isSafeInteger(h.attempts)||h.attempts<1||!Number.isSafeInteger(h.lastRound)||h.lastRound<1||h.lastRound>state.round)fail();
 return JSON.parse(JSON.stringify(state));
}
function flip(state){if(state.index>=state.queue.length)return false;state.revealed=true;return true;}
function rate(state,rating){if(!state.revealed||state.index>=state.queue.length||!['known','again'].includes(rating))return false;const id=state.queue[state.index];state.ratings[id]=rating;state.history[id]={rating,attempts:(state.history[id]?.attempts||0)+1,lastRound:state.round};state.index++;state.revealed=false;return true;}
function stats(state){const ratings=Object.values(state.ratings);return {known:ratings.filter(r=>r==='known').length,again:ratings.filter(r=>r==='again').length,completed:state.index,total:state.queue.length,seen:Object.keys(state.history).length,weak:Object.values(state.history).filter(h=>h.rating==='again').length};}
function nextRound(state,deck,weakOnly=false){
 const ids=deck.map(c=>c.id),unseen=ids.filter(id=>!state.history[id]),oldest=(a,b)=>state.history[a].lastRound-state.history[b].lastRound,weak=ids.filter(id=>state.history[id]?.rating==='again').sort(oldest),known=ids.filter(id=>state.history[id]?.rating==='known').sort(oldest),queue=[];
 const add=list=>{for(const id of list)if(queue.length<GROUP_SIZE&&!queue.includes(id))queue.push(id);};
 if(weakOnly&&weak.length)add(weak);else{add(weak.slice(0,unseen.length?4:GROUP_SIZE));add(unseen);add(weak);add(known);}
 return fresh(deck,state.history,state.round+1,queue);
}
return {GROUP_SIZE,key,audioKey,sources,questionAudio,buildDeck,fresh,validate,flip,rate,stats,nextRound};
});
