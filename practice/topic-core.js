(function(root,factory){if(typeof module==='object')module.exports=factory();else root.ClaroLessonCore=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const GROUP_SIZE=10,ANSWER_REVISION=1;
const normalize=text=>String(text||'').normalize('NFC').toLocaleLowerCase('es').normalize('NFD').replace(/n\u0303/g,'ñ').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9ñ\s]/g,' ').replace(/\s+/g,' ').trim();
const tokens=text=>[...String(text).normalize('NFC').matchAll(/[\p{L}\p{M}\d]+/gu)].map(m=>({word:m[0],key:normalize(m[0]),start:m.index,end:m.index+m[0].length}));
// Sequence alignment counts each occurrence once, and only preserves words in the right order.
function align(input,text){const a=normalize(input).split(' ').filter(Boolean),b=tokens(text),n=a.length,m=b.length,dp=Array.from({length:n+1},()=>Array(m+1).fill(0));for(let i=n;i>=0;i--)for(let j=m;j>=0;j--){if(i===n)dp[i][j]=m-j;else if(j===m)dp[i][j]=n-i;else dp[i][j]=a[i]===b[j].key?dp[i+1][j+1]:1+Math.min(dp[i+1][j+1],dp[i+1][j],dp[i][j+1]);}const matched=new Set();let i=0,j=0,extraAt=null;while(i<n||j<m){if(i<n&&j<m&&a[i]===b[j].key){matched.add(j);i++;j++;}else if(i<n&&j<m&&dp[i][j]===1+dp[i+1][j+1]){i++;j++;}else if(j<m&&dp[i][j]===1+dp[i][j+1])j++;else{extraAt=Math.max(0,j-1);i++;}}return {text,words:b,matched,cost:dp[0][0],extraAt};}
function plan(input,q){const options=q.answers.map((a,i)=>align(input,i===0?q.display:a));options.sort((a,b)=>a.cost-b.cost||b.matched.size-a.matched.size);const best=options[0];if(best.matched.size===best.words.length&&best.cost>0)best.matched.delete(best.extraAt??best.words.length-1);const slots=[],parts=[];let cursor=0;best.words.forEach((w,i)=>{if(!best.matched.has(i)){parts.push({text:best.text.slice(cursor,w.start)});parts.push({slot:slots.length});slots.push(w.word);cursor=w.end;}});parts.push({text:best.text.slice(cursor)});return {parts,slots,matched:best.words.filter((_,i)=>best.matched.has(i)).map(w=>w.word),adjusted:best.extraAt!==null};}
function grade(input,q){const value=normalize(input);if(!value)return {kind:'empty',matched:[]};if(q.answers.some(a=>normalize(a)===value))return {kind:'correct',matched:[]};const matched=plan(input,q).matched;return {kind:matched.length?'partial':'incorrect',matched};}
function fresh(ids,history={},round=1){return {version:3,answerRevision:ANSWER_REVISION,queue:[...new Set(ids)].slice(0,GROUP_SIZE),round,history:JSON.parse(JSON.stringify(history)),index:0,stage:'recall',draft:'',blanks:[],items:{},feedback:null};}
function finish(s,q,outcome){const item=s.items[q.id];if(item.outcome)return;item.outcome=outcome;const prior=s.history[q.id];s.history[q.id]={attempts:(prior?.attempts||0)+1,lastRound:s.round,outcome};}
function recall(s,q,input){const g=grade(input,q);if(g.kind==='empty')return g;s.draft=input;s.items[q.id]={first:input,firstKind:g.kind,assisted:g.kind!=='correct',outcome:null};s.feedback=g;if(g.kind==='correct'){s.stage='feedback';finish(s,q,'independent');}else s.stage='bridge';return g;}
function hint(s,q){if(!s.items[q.id]&&grade(s.draft,q).kind==='correct'){recall(s,q,s.draft);return;}if(!s.items[q.id])s.items[q.id]={first:s.draft,firstKind:grade(s.draft,q).kind==='empty'?null:grade(s.draft,q).kind,assisted:true,outcome:null};s.items[q.id].assisted=true;s.stage='guided';s.blanks=plan(s.items[q.id].first,q).slots.map(()=>'');s.feedback=null;}
function guidedPlan(s,q){return plan(s.items[q.id]?.first||'',q);}
function guided(s,q,values){const slots=guidedPlan(s,q).slots,results=slots.map((a,i)=>normalize(a)===normalize(values[i]));s.blanks=slots.map((_,i)=>String(values[i]||''));const correct=results.every(Boolean);s.feedback={kind:correct?'correct':'guided-error',slots:results};if(correct){s.stage='feedback';finish(s,q,'assisted');}return s.feedback;}
function reveal(s,q){if(!s.items[q.id])s.items[q.id]={first:s.draft,firstKind:null,assisted:true,outcome:null};s.items[q.id].assisted=true;finish(s,q,'revealed');s.stage='feedback';s.feedback={kind:'revealed'};}
function next(s){if(s.stage!=='feedback')return false;s.index++;s.stage=s.index>=s.queue.length?'done':'recall';s.draft='';s.blanks=[];s.feedback=null;return true;}
function stats(s){const items=Object.values(s.items);return {independent:items.filter(i=>i.outcome==='independent').length,assisted:items.filter(i=>i.outcome==='assisted').length,revealed:items.filter(i=>i.outcome==='revealed').length,completed:items.filter(i=>i.outcome).length,total:s.queue.length};}
function nextGroup(s,ids){const unseen=ids.filter(id=>!s.history[id]),weak=ids.filter(id=>s.history[id]&&s.history[id].outcome!=='independent'),strong=ids.filter(id=>s.history[id]?.outcome==='independent');const oldest=(a,b)=>s.history[a].lastRound-s.history[b].lastRound;weak.sort(oldest);strong.sort(oldest);const queue=[],add=list=>{for(const id of list)if(queue.length<GROUP_SIZE&&!queue.includes(id))queue.push(id);};add(weak.slice(0,unseen.length?4:GROUP_SIZE));add(unseen);add(weak);add(strong);return fresh(queue,s.history,s.round+1);}
// An expanded answer bank can make a previously rejected first answer valid.
// Reconcile saved outcomes before rendering, and rebuild obsolete guided slots.
function reviseAnswers(s,map){
 for(const [id,item] of Object.entries(s.items)){
  const q=map.get(id);
  if(item.firstKind==='correct'||grade(item.first,q).kind!=='correct')continue;
  item.firstKind='correct';item.assisted=false;
  if(item.outcome){
   item.outcome='independent';
   if(s.history[id]?.lastRound===s.round)s.history[id].outcome='independent';
  }else finish(s,q,'independent');
  if(id===s.queue[s.index]&&['bridge','guided','feedback'].includes(s.stage)){
   s.stage='feedback';s.feedback={kind:'correct',matched:[]};s.blanks=[];
  }
 }
 if(s.stage==='guided'){
  s.blanks=guidedPlan(s,map.get(s.queue[s.index])).slots.map(()=>'');
  s.feedback=null;
 }
 s.answerRevision=ANSWER_REVISION;
}
function validate(s,questions){const map=new Map(questions.map(q=>[q.id,q])),fail=()=>{throw new Error('无效的主题进度');};if(!s||![2,3].includes(s.version)||!Array.isArray(s.queue)||!s.queue.length||s.queue.length>questions.length||new Set(s.queue).size!==s.queue.length||!s.queue.every(id=>map.has(id)))fail();if(!Number.isInteger(s.index)||s.index<0||s.index>s.queue.length||!['recall','bridge','guided','feedback','done'].includes(s.stage)||typeof s.draft!=='string'||s.draft.length>500||!Array.isArray(s.blanks)||s.blanks.length>50||!s.blanks.every(x=>typeof x==='string'&&x.length<=100)||!s.items||typeof s.items!=='object'||Array.isArray(s.items))fail();if((s.stage==='done')!==(s.index===s.queue.length))fail();for(const [id,item] of Object.entries(s.items)){if(!s.queue.includes(id)||!item||typeof item.first!=='string'||item.first.length>500||![null,'correct','partial','incorrect'].includes(item.firstKind)||typeof item.assisted!=='boolean'||![null,'independent','assisted','revealed'].includes(item.outcome))fail();}if(s.queue.slice(0,s.index).some(id=>!s.items[id]?.outcome))fail();if(s.stage!=='recall'&&s.stage!=='done'&&!s.items[s.queue[s.index]])fail();if(s.stage==='feedback'&&!s.items[s.queue[s.index]]?.outcome)fail();s=JSON.parse(JSON.stringify(s));
 if(s.version===2){const history={};for(const [id,item] of Object.entries(s.items))if(item.outcome)history[id]={attempts:1,lastRound:1,outcome:item.outcome};const start=s.stage==='done'?Math.max(0,s.queue.length-GROUP_SIZE):Math.floor(s.index/GROUP_SIZE)*GROUP_SIZE;s.queue=s.queue.slice(start,start+GROUP_SIZE);s.index-=start;s.items=Object.fromEntries(Object.entries(s.items).filter(([id])=>s.queue.includes(id)));s.version=3;s.round=1;s.history=history;if(s.stage==='guided'){s.blanks=guidedPlan(s,map.get(s.queue[s.index])).slots.map(()=>'');s.feedback=null;}}
 if(s.queue.length>GROUP_SIZE||!Number.isSafeInteger(s.round)||s.round<1||!s.history||typeof s.history!=='object'||Array.isArray(s.history))fail();for(const [id,h] of Object.entries(s.history)){if(!map.has(id)||!h||!Number.isSafeInteger(h.attempts)||h.attempts<1||!Number.isSafeInteger(h.lastRound)||h.lastRound<1||h.lastRound>s.round||!['independent','assisted','revealed'].includes(h.outcome))fail();}if(!Number.isInteger(s.answerRevision??0)||(s.answerRevision??0)<0||(s.answerRevision??0)>ANSWER_REVISION)fail();if((s.answerRevision??0)<ANSWER_REVISION)reviseAnswers(s,map);if(s.stage==='guided'&&s.blanks.length!==guidedPlan(s,map.get(s.queue[s.index])).slots.length)fail();return s;}
return {GROUP_SIZE,normalize,grade,plan,guidedPlan,fresh,recall,hint,guided,reveal,next,stats,nextGroup,validate};
});
