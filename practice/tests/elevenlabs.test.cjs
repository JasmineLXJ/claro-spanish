const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {lessons}=require('../topic-catalog.js'),M=require('../topic-dialogue-audio.js');
const key=t=>t.normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('es');
function asset(clip){assert.equal(clip.baseRate,1);assert.ok(clip.src.startsWith('audio/elevenlabs/'));const raw=fs.readFileSync(path.resolve(__dirname,'..',clip.src));assert.ok(raw.length>500);assert.ok(raw.subarray(0,3).toString()==='ID3'||(raw[0]===255&&(raw[1]&224)===224));const hash=crypto.createHash('sha256').update(raw).digest('hex');assert.ok(clip.src.includes(hash.slice(0,16)));}
test('三组全部169句对话使用正确人物的固定ElevenLabs音频',()=>{
 const voices={Jasmine:'Olivia - Friendly & Natural',Wendy:'Alma - Soothing & Warm',Clara:'Clara - young, warm and friendly',Visitante:'Lucia España'};let total=0;
 for(const lesson of lessons)for(const scene of lesson.data.scenes)for(const [i,line] of scene.lines.filter(l=>!l.stage).entries()){
  const clip=M.entries[`${lesson.value}:${scene.id}:${i}`];assert.ok(clip);assert.equal(clip.text,line.es);assert.equal(clip.speaker,line.speaker);assert.equal(clip.voice,voices[line.speaker]);asset(clip);total++;
 }
 assert.equal(total,169);assert.equal(Object.keys(M.entries).length,total);assert.ok(Object.keys(M.entries).every(k=>/^[123]:/.test(k)));
 assert.notEqual(M.entries['1:order:0'].src,M.entries['1:order:1'].src);
 assert.equal(M.entries['1:meet:13'].src,M.entries['1:meet:15'].src);
 assert.notEqual(M.entries['1:meet:13'].src,M.entries['1:meet:16'].src);
});
test('630个动词按钮有完整西语词条音频，重复词形跨三组共用',()=>{
 let total=0;const shared=new Map();
 for(const lesson of lessons)for(const verb of lesson.data.verbs)for(const text of [verb[0],...verb[2].split(' / '),...verb[3].split(' / ')]){
  const normalized=key(text),clip=M.verbs[`${lesson.value}:${normalized}`];assert.ok(clip);assert.equal(clip.text,text);assert.equal(clip.voice,'Olivia - Friendly & Natural');assert.equal(clip.voiceId,'3nShTcrliYQyNpVzUwha');asset(clip);if(shared.has(normalized))assert.equal(clip.src,shared.get(normalized));shared.set(normalized,clip.src);total++;
 }
 assert.equal(total,630);assert.equal(shared.size,462);assert.equal(Object.keys(M.verbs).length,total);assert.ok(Object.keys(M.verbs).every(k=>/^[123]:/.test(k)));
});
