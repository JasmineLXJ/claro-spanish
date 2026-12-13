const test=require('node:test'),assert=require('node:assert/strict');
const F=require('../topic-practice-core.js'),{lessons}=require('../topic-catalog.js'),M=require('../topic-dialogue-audio.js');
test('三组闪卡来自现有词语、短语和动词，中文提示与西语答案完整，例句引用真实对话',()=>{
 assert.deepEqual(lessons.map(l=>F.buildDeck(l.data).length),[77,83,89]);
 for(const lesson of lessons){const deck=F.buildDeck(lesson.data),lines=lesson.data.scenes.flatMap(s=>s.lines.filter(l=>!l.stage));assert.equal(new Set(deck.map(c=>c.id)).size,deck.length);assert.deepEqual(deck.slice(0,3).map(c=>c.kind),['noun','phrase','verb']);for(const card of deck){assert.ok(card.es&&card.zh);if(card.context){assert.equal(card.context.es,lines[card.context.index].es);assert.equal(card.context.zh,lines[card.context.index].zh);}}}
});
test('翻卡后才可自评，刷新保留当前面、评分和历史，连续点击不会跳过未翻开的卡',()=>{
 const deck=F.buildDeck(lessons[0].data),s=F.fresh(deck);assert.equal(F.rate(s,'known'),false);F.flip(s);assert.equal(F.validate(JSON.parse(JSON.stringify(s)),deck).revealed,true);assert.equal(F.rate(s,'known'),true);assert.equal(s.index,1);assert.equal(F.rate(s,'again'),false);assert.equal(s.index,1);F.flip(s);F.rate(s,'again');const restored=F.validate(JSON.parse(JSON.stringify(s)),deck);assert.equal(restored.history[s.queue[0]].rating,'known');assert.equal(restored.history[s.queue[1]].rating,'again');assert.deepEqual(F.stats(restored),{known:1,again:1,completed:2,total:10,seen:2,weak:1});
});
test('下一组混合新词和待巩固词，也可以只复习未记住的词，评分可更新',()=>{
 const deck=F.buildDeck(lessons[1].data),s=F.fresh(deck);for(let i=0;i<10;i++){F.flip(s);F.rate(s,i<5?'again':'known');}const next=F.nextRound(s,deck);assert.equal(next.queue.length,10);assert.equal(next.queue.filter(id=>!s.history[id]).length,6);assert.equal(new Set(next.queue).size,10);assert.equal(next.round,2);const weak=F.nextRound(s,deck,true);assert.equal(weak.queue.length,5);assert.ok(weak.queue.every(id=>s.history[id].rating==='again'));F.flip(weak);F.rate(weak,'known');assert.equal(weak.history[weak.queue[0]].rating,'known');assert.equal(weak.history[weak.queue[0]].attempts,2);
});
test('损坏或其他组的闪卡记录不被接受，原对象不会被验证过程修改',()=>{
 const deck=F.buildDeck(lessons[0].data),s=F.fresh(deck),copy=JSON.parse(JSON.stringify(s));F.validate(s,deck);assert.deepEqual(s,copy);for(const bad of [{...s,queue:['unknown']},{...s,index:1},{...s,ratings:[]},{...s,history:{[s.queue[0]]:{rating:'known',attempts:0,lastRound:1}}}])assert.throws(()=>F.validate(bad,deck));
});
test('全部171题答案都有已生成的ElevenLabs原句音频，按覆盖来源区分相同问候的角色',()=>{
 let count=0,exact=0,context=0;
 for(const lesson of lessons)for(const q of lesson.data.questions){const a=F.questionAudio(lesson.data,lesson.value,M,q);assert.ok(a,q.id);assert.ok(a.clips.length);for(const c of a.clips){assert.ok(c.src.startsWith('audio/elevenlabs/'));assert.equal(c.baseRate,1);}assert.equal(F.key(a.clips.map(c=>c.text).join(' ')),F.key(a.transcript));count++;if(a.exact){exact++;assert.equal(F.key(a.transcript),F.key(q.display));}else context++;}
 assert.equal(count,171);assert.equal(exact,118);assert.equal(context,53);
 const D=lessons[0].data,a=F.questionAudio(D,'1',M,D.questions.find(q=>q.id==='morning')),b=F.questionAudio(D,'1',M,D.questions.find(q=>q.id==='cafe-extra-order-01-0'));assert.notEqual(a.clips[0].src,b.clips[0].src);assert.equal(a.clips[0].speaker,'Jasmine');assert.equal(b.clips[0].speaker,'Wendy');
});
test('合并答案只播放对应的两句同人物音频，节选与改写答案保留明确的场景原句',()=>{
 const D=lessons[0].data,a=F.questionAudio(D,'1',M,D.questions.find(q=>q.id==='thanks')),b=F.questionAudio(D,'1',M,D.questions.find(q=>q.id==='encourage'));assert.equal(a.clips.length,2);assert.equal(b.clips.length,2);assert.ok([...a.clips,...b.clips].every(c=>c.speaker==='Jasmine'));
 const second=lessons[1].data,c=F.questionAudio(second,'2',M,second.questions.find(q=>q.id==='gaudi-price-26'));assert.equal(c.transcript,'Cuesta veintiséis euros.');assert.equal(c.exact,false);
 const third=lessons[2].data,d=F.questionAudio(third,'3',M,third.questions.find(q=>q.id==='call-delay'));assert.equal(d.transcript,'Hola, Jasmine. Mi vuelo lleva retraso.');assert.equal(d.clips[0].speaker,'Clara');
});
