const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const catalog=require('../topic-catalog.js'),C=require('../topic-core.js'),S=require('../topic-search.js'),A=require('../topic-audio.js');
const third=catalog.get('3'),D=third.data,R=third.reading;
test('第三组注册独立数据、阅读索引和进度键，前三组记录不能互认',()=>{
 assert.equal(third.value,'3');assert.equal(D.id,'barcelona-call');assert.equal(new Set(catalog.lessons.map(l=>l.storageKey)).size,3);assert.notEqual(catalog.get('2').scrollKey,third.scrollKey);assert.equal(catalog.get('1').storageKey,'claro-barcelona-lesson-v2');
 for(const lesson of catalog.lessons){const saved=C.fresh(lesson.data.questions.map(q=>q.id));saved.draft='A saved draft';assert.deepEqual(C.validate(saved,lesson.data.questions),saved);for(const other of catalog.lessons)if(other!==lesson)assert.throws(()=>C.validate(saved,other.data.questions));assert.equal(lesson.reading.categories,R.categories);}
 assert.equal(catalog.get('2').reading.groups(D.scenes[0].lines[0]).length,0);
});
test('第三组四个已确认场景、三位说话人及全部45句三语词义对应完整且无重叠',()=>{
 assert.deepEqual(D.scenes.map(s=>s.id),['call','photo','messages','dinner']);const lines=D.scenes.flatMap(s=>s.lines);assert.equal(lines.length,45);assert.deepEqual(new Set(lines.map(l=>l.speaker)),new Set(['Jasmine','Clara','Visitante']));assert.equal(D.speakerLabels.Visitante,'女游客');
 for(const scene of D.scenes){assert.deepEqual(R.turns(scene).flatMap(turn=>turn.lines),scene.lines);for(const line of scene.lines){const groups=R.pairs.get(line.es);assert.ok(groups?.length,line.es);assert.equal(R.groups(line).length,groups.length,line.es);for(const [col,lang] of ['es','en','zh'].entries()){const ranges=groups.map(group=>{assert.equal(group.length,4);assert.ok(R.categories.some(c=>c.id===group[3]));const start=R.locate(line[lang],group[col]);assert.ok(start>=0,line.es+' / '+lang+' / '+group[col]);return [start,start+group[col].length];}).sort((a,b)=>a[0]-b[0]);for(let i=1;i<ranges.length;i++)assert.ok(ranges[i][0]>=ranges[i-1][1],line.es+' / '+lang);assert.equal(R.segments(line,lang).map(part=>part.text).join(''),line[lang]);assert.equal(R.segments(line,lang).filter(part=>part.group!==null).length,groups.length);}}}
 const es=lines.map(l=>l.es).join('\n');for(const phrase of ['En Londres hace mucho viento','Voy andando a la Casa Batlló','En la azotea de la Casa Milà','delante de la Sagrada Familia','el restaurante del hotel','No quiero cenar sola','Yo tampoco'])assert.ok(es.includes(phrase),phrase);assert.ok(!es.includes('¿Qué es la Sagrada Familia?'));
});
test('语法覆盖问词、性数、物主和地域差异，动词例句均有中文及六人称现在时',()=>{
 assert.equal(D.grammar.length,15);for(const [title,example,points,table] of D.grammar){assert.ok(title&&example);assert.ok(points.length>=2&&points.length<=3);assert.ok(points.every(p=>p.length<=70));if(table)for(const row of table.rows)assert.equal(row.length,table.headers.length,title);}
 const text=JSON.stringify(D.grammar).toLocaleLowerCase('es');for(const value of ['cuánta','cuántas','cuáles','美洲','阴性单数','最高级','muchas','estos','su vuelo','永久／暂时','lloviendo','cuando llegues'])assert.ok(text.includes(value),value);
 assert.equal(D.verbs.length,29);for(const v of D.verbs){assert.equal([...v[2].split(' / '),...v[3].split(' / ')].length,6,v[0]);assert.ok(v[4]&&v[5]&&v[6],v[0]);}assert.ok(D.nouns.feminine.some(n=>n[0]==='la foto'));assert.ok(D.nouns.people.some(n=>n[0]==='el turista / la turista'));
});
test('第三组五栏目、全部语法表格及说明进入同一搜索并指向自己的条目',()=>{
 const entries=S.build(D,R.categories);assert.deepEqual(new Set(entries.map(e=>e.section)),new Set(['dialogue','grammar','verbs','nouns','phrases']));
 for(const [title,example,points,table] of D.grammar)for(const term of [example,...points,...(table?.headers||[]),...(table?.rows||[]).flat(),table?.note].filter(Boolean))assert.ok(S.find(entries,term).some(e=>e.section==='grammar'&&e.title===title),term);
 for(const [word,section] of [['Londres','dialogue'],['también','grammar'],['preocupáis','verbs'],['fotografía','nouns'],['Te aviso cuando llegue','phrases']])assert.ok(S.find(entries,word).some(e=>e.section===section),word);
});
test('扩充后的第三组题目支持自然说法、无标点回忆、每轮10句与下一轮新旧混合',()=>{
 const ids=D.questions.map(q=>q.id);assert.equal(ids.length,60);assert.equal(new Set(ids).size,ids.length);let state=C.fresh(ids);
 for(const q of D.questions){assert.ok(!/[（()）]/u.test(q.zh));assert.equal(q.explanation.length,2);assert.equal(C.normalize(q.display),C.normalize(q.answers[0]));assert.deepEqual([...q.hint.matchAll(/\{([^}]+)\}/g)].map(m=>m[1]),q.slots);for(const answer of q.answers){assert.equal(C.grade(answer,q).kind,'correct',q.id);assert.equal(C.grade(answer.replace(/\p{P}/gu,'').toLocaleUpperCase('es'),q).kind,'correct',q.id);}}
 for(let round=0;round<Math.ceil(ids.length/6)+1;round++){assert.equal(state.queue.length,10);for(const [i,id] of state.queue.entries()){const q=D.questions.find(q=>q.id===id);if(round===0&&i<3){C.hint(state,q);C.guided(state,q,C.guidedPlan(state,q).slots);}else C.recall(state,q,q.answers[0]);assert.equal(state.stage,'feedback');C.next(state);}assert.equal(state.stage,'done');assert.deepEqual(C.validate(state,D.questions),state);if(round===0){const next=C.nextGroup(state,ids);assert.ok(next.queue.some(id=>state.history[id]?.outcome==='assisted'));assert.ok(next.queue.some(id=>!state.history[id]));}if(round<Math.ceil(ids.length/6))state=C.nextGroup(state,ids);}
 assert.equal(Object.keys(state.history).length,ids.length);for(const [id,input] of [['like-these','Te gusta estas'],['light','Hay muchos luz'],['this-phone','Con esta móvil']])assert.notEqual(C.grade(input,D.questions.find(q=>q.id==='call-'+id)).kind,'correct');
});
test('第三组首答任意漏词都能形成可恢复的动态填空，已写对的部分不重新要求输入',()=>{
 for(const q of D.questions)for(const answer of q.answers){const words=C.normalize(answer).split(' ');for(let missing=0;missing<words.length;missing++){const state=C.fresh([q.id]);state.draft=words.filter((_,i)=>i!==missing).join(' ');C.hint(state,q);if(state.stage==='feedback')continue;const plan=C.guidedPlan(state,q);assert.ok(plan.slots.length>0,q.id);const restored=plan.parts.map(p=>p.slot===undefined?p.text:plan.slots[p.slot]).join('');assert.equal(C.grade(restored,q).kind,'correct',q.id);assert.deepEqual(C.validate(state,D.questions),state);C.guided(state,q,plan.slots.map(v=>v+'，！'));assert.equal(state.items[q.id].outcome,'assisted');}}
 const q=D.questions.find(q=>q.id==='call-meet-time');for(const text of ['Quedamos a las nueve y media','Quedamos a las 9:30','Nos vemos a las nueve y media'])assert.equal(C.grade(text,q).kind,'correct');
});
test('第三组所有对话、参考答案、动词原形与变位都有可播放固定音频',()=>{
 for(const text of [...D.scenes.flatMap(s=>s.lines.map(l=>l.es)),...D.questions.map(q=>q.display),...D.verbs.flatMap(v=>[v[0],...v[2].split(' / '),...v[3].split(' / ')])]){const key=text.normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('es'),ref=A.entries[key];assert.ok(ref,text);const bytes=fs.readFileSync(path.join(__dirname,'..',ref));assert.ok(bytes.length>500,ref);assert.equal(bytes.subarray(4,8).toString(),'ftyp');}
});
