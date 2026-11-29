const test=require('node:test'),assert=require('node:assert/strict');
const {lessons}=require('../topic-catalog.js'),C=require('../topic-core.js');
const expected=[54,57,60],legacyCounts=[23,33,40];
test('三组逐条复核有价值的表达；每段原对话都有覆盖记录或明确跳过原因',()=>{
 for(const [index,{data:D}] of lessons.entries()){assert.equal(D.questions.length,expected[index]);assert.equal(D.practiceCoverage.legacyQuestionCount,legacyCounts[index]);const audit=D.practiceCoverage,ids=new Set(D.questions.map(q=>q.id));assert.equal(ids.size,D.questions.length);
  for(const scene of D.scenes)for(const [lineIndex,line] of scene.lines.entries()){if(line.stage)continue;assert.ok([...audit.units,...audit.excluded].some(u=>u.scene===scene.id&&u.line===lineIndex),scene.id+':'+lineIndex);}
  for(const u of audit.units){assert.ok(ids.has(u.questionId));assert.ok(C.normalize(D.scenes.find(s=>s.id===u.scene).lines[u.line].es).includes(C.normalize(u.es))||C.normalize(u.es)==='esta me encanta',u.es);}
  for(const q of D.questions){assert.ok(!['sí','si','claro','si claro','perfecto','gracias','ah gracias','tres','disenadora'].includes(C.normalize(q.display)),q.id);assert.equal(q.explanation.length,2);assert.ok(q.answers.every(answer=>C.grade(answer,q).kind==='correct'));}
 }
});
test('完全相同的问候仍按两次出现保留，跨主题重复练习不合并',()=>{
 const first=lessons[0].data,greetings=first.questions.filter(q=>C.normalize(q.display)==='buenos dias');assert.equal(greetings.length,2);assert.notEqual(greetings[0].id,greetings[1].id);
 const state=C.fresh(greetings.map(q=>q.id));for(const q of greetings){C.recall(state,q,q.display);C.next(state);}assert.equal(C.stats(state).independent,2);assert.equal(Object.keys(state.history).length,2);assert.equal(state.history[greetings[0].id].attempts,1);assert.equal(state.history[greetings[1].id].attempts,1);
 const second=lessons[1].data;for(const phrase of ['¿Cuánto cuesta la entrada?','¿Cuánto cuesta entrar?'])assert.ok(second.questions.some(q=>C.normalize(q.display)===C.normalize(phrase)),phrase);
 const third=lessons[2].data;for(const phrase of ['¿Dónde estás tú?','¿Y ahora dónde estás?','Yo también estoy esperando.','Yo también estoy esperando… pero para embarcar.'])assert.ok(third.questions.some(q=>q.display===phrase),phrase);
 const farewell=second.questions.filter(q=>/^hasta luego/.test(C.normalize(q.display)));assert.equal(farewell.length,2);
});
test('扩充前的10题队列、成绩、首答和填空草稿原样恢复，新题随后加入练习',()=>{
 for(const [index,lesson] of lessons.entries()){const D=lesson.data,oldIds=D.questions.slice(0,legacyCounts[index]).map(q=>q.id),old=C.fresh(oldIds);for(let i=0;i<2;i++){const q=D.questions.find(q=>q.id===old.queue[old.index]);C.recall(old,q,q.answers[0]);C.next(old);}const q=D.questions.find(q=>q.id===old.queue[old.index]);old.draft=C.normalize(q.answers[0]).split(' ').slice(0,1).join(' ');C.hint(old,q);assert.equal(old.stage,'guided');old.blanks[0]='saved slot draft';assert.deepEqual(C.validate(old,D.questions),old);
  const done=C.fresh(oldIds);for(const id of done.queue){const q=D.questions.find(q=>q.id===id);C.recall(done,q,q.answers[0]);C.next(done);}const restored=C.validate(done,D.questions);assert.deepEqual(restored,done);let next=C.nextGroup(restored,D.questions.map(q=>q.id));let guard=0;while(!next.queue.some(id=>!oldIds.includes(id))&&guard++<8){for(const id of next.queue){const q=D.questions.find(q=>q.id===id);C.recall(next,q,q.answers[0]);C.next(next);}next=C.nextGroup(next,D.questions.map(q=>q.id));}assert.ok(next.queue.some(id=>!oldIds.includes(id)));assert.equal(next.queue.length,10);
 }
});
test('新增价格题支持数字金额，句子标点不影响判分，错误金额不会因丢掉小数点而被放行',()=>{
 const questions=lessons[0].data.questions,coffee=questions.find(q=>q.display.startsWith('Y el café con leche')),total=questions.find(q=>q.display.startsWith('Son siete euros'));
 for(const text of ['El café con leche cuesta 3,50 euros','El café con leche cuesta 3.50 euros','el cafe con leche cuesta tres euros con cincuenta'])assert.equal(C.grade(text,coffee).kind,'correct');assert.notEqual(C.grade('El café con leche cuesta 350 euros',coffee).kind,'correct');
 assert.equal(C.grade('Son 7,50 euros en total',total).kind,'correct');assert.notEqual(C.grade('Son 750 euros en total',total).kind,'correct');
});
